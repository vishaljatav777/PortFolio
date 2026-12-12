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
  buildClearSessionCookieHeader,
  buildSessionCookieHeader,
  verifyAdminSessionToken,
} from '../../src/services/adminAuthService.js';
import { AdminUser } from '../../src/models/AdminUser.js';
import { AdminSession } from '../../src/models/AdminSession.js';
import { AdminAuditLog } from '../../src/models/AdminAuditLog.js';
import { installLoginThrottleStub } from '../helpers/throttleStub.js';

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

  it('tracks failed login attempts per IP+email without locking out legitimate owner on another IP', async () => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 1,
    });

    const passwordHash = await hashPassword('Sovereign#Empire2026!');
    const mockAdmin = new AdminUser({
      email: 'admin@example.com',
      passwordHash,
      role: 'admin',
      tokenVersion: 0,
    });

    const origFindOne = AdminUser.findOne;
    const origUpdateOne = AdminUser.updateOne;
    const origAuditCreate = AdminAuditLog.create;
    const origSessionCreate = AdminSession.create;
    const throttleStub = installLoginThrottleStub();

    AdminUser.findOne = async () => mockAdmin;
    AdminUser.updateOne = async () => ({ modifiedCount: 1 });
    AdminAuditLog.create = async () => ({});
    AdminSession.create = async (doc) => {
      const candidate = new AdminSession(doc);
      const validationErr = candidate.validateSync();
      if (validationErr) throw validationErr;
      return candidate;
    };

    try {
      // Attacker makes 5 wrong guesses from 198.51.100.10
      for (let i = 0; i < 5; i += 1) {
        await assert.rejects(
          () =>
            authenticateAdmin({
              email: 'admin@example.com',
              password: 'WrongPassword1!',
              ipAddress: '198.51.100.10',
            }),
          { statusCode: 401 }
        );
      }

      // Attacker IP is locked out with 429 even with correct guess
      await assert.rejects(
        () =>
          authenticateAdmin({
            email: 'admin@example.com',
            password: 'Sovereign#Empire2026!',
            ipAddress: '198.51.100.10',
          }),
        { statusCode: 429 }
      );

      // Legitimate owner authenticating from 203.0.113.5 succeeds immediately (no DoS!)
      const ownerResult = await authenticateAdmin({
        email: 'admin@example.com',
        password: 'Sovereign#Empire2026!',
        ipAddress: '203.0.113.5',
      });
      assert.equal(ownerResult.admin.email, 'admin@example.com');
    } finally {
      AdminUser.findOne = origFindOne;
      AdminUser.updateOne = origUpdateOne;
      AdminAuditLog.create = origAuditCreate;
      AdminSession.create = origSessionCreate;
      throttleStub.restore();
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

  it('builds strict first-party HttpOnly, Secure, SameSite=Lax cookies without Domain in production', () => {
    const prodRuntimeConfig = {
      isStrictProd: true,
      adminAuth: {
        cookieName: 'portfolio_admin_session',
        cookieSameSite: 'lax',
        sessionTtlMs: 43200000,
      },
    };

    const setCookie = buildSessionCookieHeader('token-value', 43200000, prodRuntimeConfig);
    assert.match(setCookie, /^portfolio_admin_session=token-value;/);
    assert.match(setCookie, /;\s*HttpOnly(?:;|$)/);
    assert.match(setCookie, /;\s*Secure(?:;|$)/);
    assert.match(setCookie, /;\s*SameSite=Lax(?:;|$)/);
    assert.match(setCookie, /;\s*Path=\/api\/admin(?:;|$)/);
    assert.doesNotMatch(setCookie, /;\s*Domain=/i);

    const clearCookie = buildClearSessionCookieHeader(prodRuntimeConfig);
    assert.match(clearCookie, /Max-Age=0/);
    assert.match(clearCookie, /;\s*Secure(?:;|$)/);
    assert.match(clearCookie, /;\s*SameSite=Lax(?:;|$)/);
    assert.doesNotMatch(clearCookie, /;\s*Domain=/i);
  });
});
