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
import { Contact } from '../../src/models/Contact.js';
import { WebsiteRating } from '../../src/models/WebsiteRating.js';

describe('Phase 2 Admin Auth REST Integration', () => {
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
    const origContactCount = Contact.countDocuments;
    const origRatingCount = WebsiteRating.countDocuments;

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
      Contact.countDocuments = origContactCount;
      WebsiteRating.countDocuments = origRatingCount;
    }
  });
});
