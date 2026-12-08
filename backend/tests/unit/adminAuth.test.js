import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { hashPassword, verifyPassword } from '../../src/utils/passwordHash.js';
import {
  validateAdminLoginInput,
  validateStrongPassword,
} from '../../src/validators/adminAuthValidator.js';
import { parseCookieHeader } from '../../src/middleware/adminAuthMiddleware.js';
import {
  authenticateAdmin,
  verifyAdminSessionToken,
} from '../../src/services/adminAuthService.js';
import { AdminUser } from '../../src/models/AdminUser.js';
import { AdminSession } from '../../src/models/AdminSession.js';
import { AdminAuditLog } from '../../src/models/AdminAuditLog.js';

describe('Phase 2 Admin Security Unit Suite', () => {
  const originalReadyStateDesc = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');

  afterEach(() => {
    if (originalReadyStateDesc) {
      Object.defineProperty(mongoose.connection, 'readyState', originalReadyStateDesc);
    } else {
      delete mongoose.connection.readyState;
    }
  });

  it('hashes passwords with unique per-user salts using scrypt and verifies timing-safely', async () => {
    const hashA = await hashPassword('Sovereign#Empire2026!');
    const hashB = await hashPassword('Sovereign#Empire2026!');

    assert.ok(hashA.startsWith('scrypt$'));
    assert.notEqual(hashA, hashB);
    assert.equal(await verifyPassword('Sovereign#Empire2026!', hashA), true);
    assert.equal(await verifyPassword('WrongPassword!23', hashA), false);
    assert.equal(await verifyPassword('', hashA), false);
    assert.equal(await verifyPassword('test', 'invalid-hash-format'), false);
  });

  it('enforces strong admin credentials and input validation rules', () => {
    assert.throws(() => validateAdminLoginInput({ email: 'not-email', password: 'Password123!' }), {
      statusCode: 400,
    });
    assert.throws(() => validateAdminLoginInput({ email: 'admin@example.com', password: 'short' }), {
      statusCode: 400,
    });
    assert.throws(() => validateStrongPassword('weakpass123'), { statusCode: 400 });
    assert.doesNotThrow(() => validateStrongPassword('Sovereign#Empire2026!'));

    const normalized = validateAdminLoginInput({
      email: '  ADMIN@Example.com ',
      password: 'Password123!',
    });
    assert.equal(normalized.email, 'admin@example.com');
  });

  it('fails closed (503) when database is disconnected during authentication', async () => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 0,
    });

    await assert.rejects(
      () => authenticateAdmin({ email: 'admin@example.com', password: 'Password123!' }),
      { statusCode: 503 }
    );

    await assert.rejects(() => verifyAdminSessionToken('any-token'), { statusCode: 503 });
  });

  it('tracks failed login attempts and locks out brute-force attempts cleanly', async () => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 1,
    });

    const passwordHash = await hashPassword('Sovereign#Empire2026!');
    const mockAdmin = {
      _id: new mongoose.Types.ObjectId(),
      email: 'admin@example.com',
      passwordHash,
      role: 'admin',
      tokenVersion: 0,
      failedLoginAttempts: 4,
      lockUntil: null,
    };

    const origFindOne = AdminUser.findOne;
    const origUpdateOne = AdminUser.updateOne;
    const origAuditCreate = AdminAuditLog.create;

    let capturedUpdate = null;
    AdminUser.findOne = async () => mockAdmin;
    AdminUser.updateOne = async (_filter, update) => {
      capturedUpdate = update;
      return { modifiedCount: 1 };
    };
    AdminAuditLog.create = async () => ({});

    try {
      await assert.rejects(
        () => authenticateAdmin({ email: 'admin@example.com', password: 'WrongPassword1!' }),
        { statusCode: 401 }
      );
      assert.ok(capturedUpdate.$set.lockUntil instanceof Date);
      assert.equal(capturedUpdate.$set.failedLoginAttempts, 0);

      // Next request while locked returns 429
      mockAdmin.lockUntil = capturedUpdate.$set.lockUntil;
      await assert.rejects(
        () =>
          authenticateAdmin({
            email: 'admin@example.com',
            password: 'Sovereign#Empire2026!',
          }),
        { statusCode: 429 }
      );
    } finally {
      AdminUser.findOne = origFindOne;
      AdminUser.updateOne = origUpdateOne;
      AdminAuditLog.create = origAuditCreate;
    }
  });

  it('rejects sessions whose tokenVersion no longer matches AdminUser', async () => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 1,
    });

    const origSessionFindOne = AdminSession.findOne;
    const origUserFindById = AdminUser.findById;

    AdminSession.findOne = () => ({
      lean: async () => ({
        _id: 'sess-1',
        adminId: 'admin-1',
        tokenVersion: 1,
        csrfTokenHash: 'abc',
        expiresAt: new Date(Date.now() + 60000),
        revokedAt: null,
      }),
    });
    AdminUser.findById = () => ({
      lean: async () => ({
        _id: 'admin-1',
        email: 'admin@example.com',
        role: 'admin',
        tokenVersion: 2,
      }),
    });

    try {
      await assert.rejects(() => verifyAdminSessionToken('raw-session-token'), {
        statusCode: 401,
      });
    } finally {
      AdminSession.findOne = origSessionFindOne;
      AdminUser.findById = origUserFindById;
    }
  });

  it('parses cookie headers accurately', () => {
    const parsed = parseCookieHeader('foo=bar; portfolio_admin_session=abc%3D123; theme=dark');
    assert.equal(parsed.foo, 'bar');
    assert.equal(parsed.portfolio_admin_session, 'abc=123');
    assert.equal(parsed.theme, 'dark');
  });
});
