import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/app.js';
import { hashPassword } from '../../src/utils/passwordHash.js';
import { AdminUser } from '../../src/models/AdminUser.js';
import { AdminSession } from '../../src/models/AdminSession.js';
import { AdminAuditLog } from '../../src/models/AdminAuditLog.js';
import { Project } from '../../src/models/Project.js';
import { Skill } from '../../src/models/Skill.js';
import { Education } from '../../src/models/Education.js';
import { Experience } from '../../src/models/Experience.js';
import { Achievement } from '../../src/models/Achievement.js';
import { Faq } from '../../src/models/Faq.js';
import { Contact } from '../../src/models/Contact.js';
import { WebsiteRating } from '../../src/models/WebsiteRating.js';
import { installLoginThrottleStub } from '../helpers/throttleStub.js';

describe('Admin Authentication REST API', () => {
  const originalReadyStateDesc = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');

  afterEach(() => {
    if (originalReadyStateDesc) {
      Object.defineProperty(mongoose.connection, 'readyState', originalReadyStateDesc);
    } else {
      delete mongoose.connection.readyState;
    }
  });

  it('blocks unauthenticated requests and provides no public signup endpoint', async () => {
    const meRes = await request(app).get('/api/admin/auth/me');
    assert.ok([401, 503].includes(meRes.status));
    assert.equal(meRes.body.success, false);

    const registerRes = await request(app)
      .post('/api/admin/auth/register')
      .send({ email: 'attacker@example.com', password: 'Password123!' });
    assert.equal(registerRes.status, 404);
  });

  it('authenticates via HttpOnly cookie, enforces CSRF on logout, and revokes session', async () => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 1,
    });

    const passwordHash = await hashPassword('Sovereign#Empire2026!');
    const adminId = new mongoose.Types.ObjectId();
    const sessionsByHash = new Map();

    const origUserFindOne = AdminUser.findOne;
    const origUserUpdateOne = AdminUser.updateOne;
    const origUserFindById = AdminUser.findById;
    const origSessionCreate = AdminSession.create;
    const origSessionFindOne = AdminSession.findOne;
    const origSessionUpdateOne = AdminSession.updateOne;
    const origAuditCreate = AdminAuditLog.create;
    const throttleStub = installLoginThrottleStub();

    const mockAdmin = {
      _id: adminId,
      email: 'admin@example.com',
      passwordHash,
      role: 'admin',
      tokenVersion: 0,
      failedLoginAttempts: 0,
      lockUntil: null,
      lastLoginAt: null,
    };

    AdminUser.findOne = async ({ email }) => (email === mockAdmin.email ? mockAdmin : null);
    AdminUser.updateOne = async () => ({ modifiedCount: 1 });
    AdminUser.findById = (id) => ({
      lean: async () => (String(id) === String(adminId) ? mockAdmin : null),
    });
    AdminSession.create = async (doc) => {
      const saved = { _id: new mongoose.Types.ObjectId(), ...doc, revokedAt: null };
      sessionsByHash.set(doc.sessionHash, saved);
      return saved;
    };
    AdminSession.findOne = (query) => ({
      lean: async () => {
        const found = sessionsByHash.get(query.sessionHash);
        if (!found || found.revokedAt !== null || found.expiresAt <= new Date()) {
          return null;
        }
        return found;
      },
    });
    AdminSession.updateOne = async (filter, update) => {
      for (const s of sessionsByHash.values()) {
        if (String(s._id) === String(filter._id)) {
          Object.assign(s, update.$set);
        }
      }
      return { modifiedCount: 1 };
    };
    AdminAuditLog.create = async () => ({});

    try {
      const loginRes = await request(app)
        .post('/api/admin/auth/login')
        .send({ email: 'admin@example.com', password: 'Sovereign#Empire2026!' });

      assert.equal(loginRes.status, 200);
      assert.equal(loginRes.body.success, true);
      assert.equal(loginRes.body.data.admin.email, 'admin@example.com');
      assert.ok(loginRes.body.data.csrfToken);

      const cookies = loginRes.headers['set-cookie'];
      assert.ok(Array.isArray(cookies) && cookies.length > 0);
      assert.ok(cookies[0].includes('HttpOnly'));
      assert.ok(cookies[0].includes('portfolio_admin_session='));

      const cookiePair = cookies[0].split(';')[0];

      // GET /me works with cookie
      const meRes = await request(app)
        .get('/api/admin/auth/me')
        .set('Cookie', cookiePair);
      assert.equal(meRes.status, 200);
      assert.equal(meRes.body.data.admin.email, 'admin@example.com');

      // POST /logout without X-CSRF-Token rejected with 403
      const csrfFailRes = await request(app)
        .post('/api/admin/auth/logout')
        .set('Cookie', cookiePair);
      assert.equal(csrfFailRes.status, 403);

      // POST /logout with valid CSRF succeeds and revokes session
      const logoutRes = await request(app)
        .post('/api/admin/auth/logout')
        .set('Cookie', cookiePair)
        .set('X-CSRF-Token', loginRes.body.data.csrfToken);
      assert.equal(logoutRes.status, 200);
      assert.equal(logoutRes.body.success, true);

      // Reusing old cookie after logout fails 401
      const afterLogoutRes = await request(app)
        .get('/api/admin/auth/me')
        .set('Cookie', cookiePair);
      assert.equal(afterLogoutRes.status, 401);
    } finally {
      AdminUser.findOne = origUserFindOne;
      AdminUser.updateOne = origUserUpdateOne;
      AdminUser.findById = origUserFindById;
      AdminSession.create = origSessionCreate;
      AdminSession.findOne = origSessionFindOne;
      AdminSession.updateOne = origSessionUpdateOne;
      AdminAuditLog.create = origAuditCreate;
      throttleStub.restore();
    }
  });

  it('protects GET /api/admin/overview and returns dashboard counts when authenticated', async () => {
    const unauthRes = await request(app).get('/api/admin/overview');
    assert.ok([401, 503].includes(unauthRes.status));

    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 1,
    });

    const passwordHash = await hashPassword('Sovereign#Empire2026!');
    const adminId = new mongoose.Types.ObjectId();
    const sessionsByHash = new Map();

    const origUserFindOne = AdminUser.findOne;
    const origUserUpdateOne = AdminUser.updateOne;
    const origUserFindById = AdminUser.findById;
    const origSessionCreate = AdminSession.create;
    const origSessionFindOne = AdminSession.findOne;
    const origAuditCreate = AdminAuditLog.create;
    const origAuditFind = AdminAuditLog.find;
    const origProjectCount = Project.countDocuments;
    const origSkillCount = Skill.countDocuments;
    const origEducationCount = Education.countDocuments;
    const origExperienceCount = Experience.countDocuments;
    const origAchievementCount = Achievement.countDocuments;
    const origFaqCount = Faq.countDocuments;
    const origContactCount = Contact.countDocuments;
    const origRatingCount = WebsiteRating.countDocuments;
    const throttleStub = installLoginThrottleStub();

    const mockAdmin = {
      _id: adminId,
      email: 'admin@example.com',
      passwordHash,
      role: 'admin',
      tokenVersion: 0,
      failedLoginAttempts: 0,
      lockUntil: null,
    };

    AdminUser.findOne = async () => mockAdmin;
    AdminUser.updateOne = async () => ({ modifiedCount: 1 });
    AdminUser.findById = () => ({ lean: async () => mockAdmin });
    AdminSession.create = async (doc) => {
      const saved = { _id: new mongoose.Types.ObjectId(), ...doc, revokedAt: null };
      sessionsByHash.set(doc.sessionHash, saved);
      return saved;
    };
    AdminSession.findOne = (query) => ({
      lean: async () => sessionsByHash.get(query.sessionHash) || null,
    });
    AdminAuditLog.create = async () => ({});
    AdminAuditLog.find = () => ({
      sort: () => ({
        limit: () => ({
          select: () => ({
            lean: async () => [
              {
                _id: 'log-1',
                action: 'LOGIN_SUCCESS',
                entityType: 'auth',
                summary: 'Admin signed in successfully',
                createdAt: new Date().toISOString(),
              },
            ],
          }),
        }),
      }),
    });

    Project.countDocuments = async (filter) => {
      if (!filter || Object.keys(filter).length === 0) return 6;
      if (filter.status === 'draft') return 1;
      return 5;
    };
    Skill.countDocuments = async () => 18;
    Education.countDocuments = async () => 2;
    Experience.countDocuments = async () => 0;
    Achievement.countDocuments = async () => 3;
    Faq.countDocuments = async () => 3;
    Contact.countDocuments = async (filter) => (filter?.status === 'new' ? 2 : 4);
    WebsiteRating.countDocuments = async (filter) =>
      filter?.moderationStatus === 'pending' ? 1 : 5;

    try {
      const loginRes = await request(app)
        .post('/api/admin/auth/login')
        .send({ email: 'admin@example.com', password: 'Sovereign#Empire2026!' });

      const cookiePair = loginRes.headers['set-cookie'][0].split(';')[0];
      const overviewRes = await request(app)
        .get('/api/admin/overview')
        .set('Cookie', cookiePair);

      assert.equal(overviewRes.status, 200);
      assert.equal(overviewRes.body.success, true);
      assert.deepEqual(overviewRes.body.data.projects, { total: 6, published: 5, draft: 1 });
      assert.equal(overviewRes.body.data.inbox.unreadContacts, 2);
      assert.equal(overviewRes.body.data.inbox.pendingRatings, 1);
      assert.equal(overviewRes.body.data.recentUpdates.length, 1);
    } finally {
      AdminUser.findOne = origUserFindOne;
      AdminUser.updateOne = origUserUpdateOne;
      AdminUser.findById = origUserFindById;
      AdminSession.create = origSessionCreate;
      AdminSession.findOne = origSessionFindOne;
      AdminAuditLog.create = origAuditCreate;
      AdminAuditLog.find = origAuditFind;
      Project.countDocuments = origProjectCount;
      Skill.countDocuments = origSkillCount;
      Education.countDocuments = origEducationCount;
      Experience.countDocuments = origExperienceCount;
      Achievement.countDocuments = origAchievementCount;
      Faq.countDocuments = origFaqCount;
      Contact.countDocuments = origContactCount;
      WebsiteRating.countDocuments = origRatingCount;
      throttleStub.restore();
    }
  });

  it('enforces Origin validation, rotates password across sessions, and revokes all sessions on demand', async () => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 1,
    });

    const passwordHash = await hashPassword('Sovereign#Empire2026!');
    const adminId = new mongoose.Types.ObjectId();
    const sessionsByHash = new Map();

    const origUserFindOne = AdminUser.findOne;
    const origUserUpdateOne = AdminUser.updateOne;
    const origUserFindById = AdminUser.findById;
    const origSessionCreate = AdminSession.create;
    const origSessionFindOne = AdminSession.findOne;
    const origSessionUpdateMany = AdminSession.updateMany;
    const origAuditCreate = AdminAuditLog.create;
    const throttleStub = installLoginThrottleStub();

    const mockAdmin = {
      _id: adminId,
      email: 'admin@example.com',
      passwordHash,
      role: 'admin',
      tokenVersion: 0,
      lastLoginAt: null,
    };

    AdminUser.findOne = async () => mockAdmin;
    AdminUser.updateOne = async (_filter, update) => {
      if (update?.$set) {
        Object.assign(mockAdmin, update.$set);
      }
      if (update?.$inc?.tokenVersion) {
        mockAdmin.tokenVersion += update.$inc.tokenVersion;
      }
      return { modifiedCount: 1 };
    };
    AdminUser.findById = () => ({ lean: async () => mockAdmin });
    AdminSession.create = async (doc) => {
      const saved = { _id: new mongoose.Types.ObjectId(), ...doc, revokedAt: null };
      sessionsByHash.set(doc.sessionHash, saved);
      return saved;
    };
    AdminSession.findOne = (query) => ({
      lean: async () => {
        const found = sessionsByHash.get(query.sessionHash);
        if (!found || found.revokedAt !== null || found.expiresAt <= new Date()) {
          return null;
        }
        return found;
      },
    });
    AdminSession.updateMany = async (filter, update) => {
      for (const s of sessionsByHash.values()) {
        if (String(s.adminId) === String(filter.adminId) && s.revokedAt === null) {
          s.revokedAt = update.$set.revokedAt;
        }
      }
      return { modifiedCount: 1 };
    };
    AdminAuditLog.create = async () => ({});

    try {
      // Untrusted Origin blocked cleanly on login (even with valid CORS not triggered)
      const evilOriginRes = await request(app)
        .post('/api/admin/auth/login')
        .set('Origin', 'https://evil-attacker.example')
        .send({ email: 'admin@example.com', password: 'Sovereign#Empire2026!' });
      assert.ok([403].includes(evilOriginRes.status));

      // Trusted local dev Origin succeeds and sets HttpOnly + SameSite=Lax + Path=/api/admin cookie
      const login1 = await request(app)
        .post('/api/admin/auth/login')
        .set('Origin', 'http://localhost:5173')
        .send({ email: 'admin@example.com', password: 'Sovereign#Empire2026!' });
      assert.equal(login1.status, 200);
      const setCookie1 = login1.headers['set-cookie'][0];
      assert.match(setCookie1, /HttpOnly/i);
      assert.match(setCookie1, /Path=\/api\/admin/);
      assert.match(setCookie1, /SameSite=Lax/i);

      const cookie1 = setCookie1.split(';')[0];
      const csrf1 = login1.body.data.csrfToken;

      // Untrusted Origin blocked on authenticated state-changing call even with valid CSRF
      const evilMutateRes = await request(app)
        .post('/api/admin/auth/change-password')
        .set('Origin', 'https://evil-attacker.example')
        .set('Cookie', cookie1)
        .set('X-CSRF-Token', csrf1)
        .send({
          currentPassword: 'Sovereign#Empire2026!',
          newPassword: 'Black#Sovereign2027!',
        });
      assert.equal(evilMutateRes.status, 403);

      // Wrong current password returns 400 safely
      const wrongCurrentRes = await request(app)
        .post('/api/admin/auth/change-password')
        .set('Origin', 'http://localhost:5173')
        .set('Cookie', cookie1)
        .set('X-CSRF-Token', csrf1)
        .send({
          currentPassword: 'Wrong#Password2026!',
          newPassword: 'Black#Sovereign2027!',
        });
      assert.equal(wrongCurrentRes.status, 400);

      // Valid password change updates hash, bumps tokenVersion, revokes prior cookie, issues new cookie
      const changeRes = await request(app)
        .post('/api/admin/auth/change-password')
        .set('Origin', 'http://localhost:5173')
        .set('Cookie', cookie1)
        .set('X-CSRF-Token', csrf1)
        .send({
          currentPassword: 'Sovereign#Empire2026!',
          newPassword: 'Black#Sovereign2027!',
        });
      assert.equal(changeRes.status, 200);
      assert.equal(mockAdmin.tokenVersion, 1);

      const cookie2 = changeRes.headers['set-cookie'][0].split(';')[0];
      const csrf2 = changeRes.body.data.csrfToken;
      assert.notEqual(cookie2, cookie1);
      assert.notEqual(csrf2, csrf1);

      // Previous session cookie is now invalid (401)
      const oldSessionMe = await request(app).get('/api/admin/auth/me').set('Cookie', cookie1);
      assert.equal(oldSessionMe.status, 401);

      // New rotated session cookie stays authenticated (200)
      const newSessionMe = await request(app).get('/api/admin/auth/me').set('Cookie', cookie2);
      assert.equal(newSessionMe.status, 200);

      // Revoke all sessions increments tokenVersion, clears cookie, and invalidates current cookie
      const revokeAllRes = await request(app)
        .post('/api/admin/auth/revoke-all')
        .set('Origin', 'http://localhost:5173')
        .set('Cookie', cookie2)
        .set('X-CSRF-Token', csrf2);
      assert.equal(revokeAllRes.status, 200);
      assert.equal(mockAdmin.tokenVersion, 2);

      const postRevokeMe = await request(app).get('/api/admin/auth/me').set('Cookie', cookie2);
      assert.equal(postRevokeMe.status, 401);
    } finally {
      AdminUser.findOne = origUserFindOne;
      AdminUser.updateOne = origUserUpdateOne;
      AdminUser.findById = origUserFindById;
      AdminSession.create = origSessionCreate;
      AdminSession.findOne = origSessionFindOne;
      AdminSession.updateMany = origSessionUpdateMany;
      AdminAuditLog.create = origAuditCreate;
      throttleStub.restore();
    }
  });
});
