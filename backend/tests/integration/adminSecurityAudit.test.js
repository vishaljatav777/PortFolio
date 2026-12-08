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
import { PortfolioProfile } from '../../src/models/PortfolioProfile.js';
import { ResumeConfig } from '../../src/models/ResumeConfig.js';
import { invalidatePortfolioContentCache } from '../../src/services/portfolioContentService.js';

describe('Phase 7 Adversarial Admin Security & Data Protection Suite', () => {
  const originalReadyStateDesc = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');

  afterEach(() => {
    invalidatePortfolioContentCache();
    if (originalReadyStateDesc) {
      Object.defineProperty(mongoose.connection, 'readyState', originalReadyStateDesc);
    } else {
      delete mongoose.connection.readyState;
    }
  });

  it('denies unauthenticated access across every protected admin resource route', async () => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 1,
    });

    const protectedGets = [
      '/api/admin/overview',
      '/api/admin/profile',
      '/api/admin/resume',
      '/api/admin/projects',
      '/api/admin/skills',
      '/api/admin/education',
      '/api/admin/experience',
      '/api/admin/achievements',
      '/api/admin/contacts',
      '/api/admin/ratings',
    ];

    for (const route of protectedGets) {
      const res = await request(app).get(route);
      assert.equal(res.status, 401, `Expected 401 on GET ${route}`);
      assert.equal(res.body.success, false);
    }

    const protectedWrites = [
      ['put', '/api/admin/profile'],
      ['put', '/api/admin/resume'],
      ['post', '/api/admin/projects'],
      ['patch', '/api/admin/projects/calc'],
      ['delete', '/api/admin/projects/calc'],
      ['post', '/api/admin/skills'],
      ['post', '/api/admin/education'],
      ['post', '/api/admin/experience'],
      ['post', '/api/admin/achievements'],
      ['patch', '/api/admin/contacts/65f1a2b3c4d5e6f7a8b9c0d1'],
      ['delete', '/api/admin/ratings/65f1a2b3c4d5e6f7a8b9c0d1'],
    ];

    for (const [method, route] of protectedWrites) {
      const res = await request(app)[method](route).send({});
      assert.equal(res.status, 401, `Expected 401 on ${method.toUpperCase()} ${route}`);
    }
  });

  it('rejects expired sessions, forged CSRF tokens, malformed ObjectIds, invalid enums, and duplicate slugs', async () => {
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
    const origProjCreate = Project.create;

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
      lean: async () => {
        const found = sessionsByHash.get(query.sessionHash);
        if (!found || found.revokedAt !== null || found.expiresAt <= new Date()) {
          return null;
        }
        return found;
      },
    });
    AdminAuditLog.create = async () => ({});
    Project.create = async () => {
      const dupErr = new Error('E11000 duplicate key');
      dupErr.code = 11000;
      throw dupErr;
    };

    try {
      const loginRes = await request(app)
        .post('/api/admin/auth/login')
        .send({ email: 'admin@example.com', password: 'Sovereign#Empire2026!' });
      const cookiePair = loginRes.headers['set-cookie'][0].split(';')[0];
      const csrfToken = loginRes.body.data.csrfToken;

      // 1. Security headers + no-store on sensitive response
      assert.ok(loginRes.headers['x-content-type-options']);
      assert.equal(loginRes.headers['cache-control'], 'no-store');

      // 2. Forged CSRF token rejected with 403 across all mutation methods
      const forgedRes = await request(app)
        .put('/api/admin/resume')
        .set('Cookie', cookiePair)
        .set('X-CSRF-Token', 'forged-token-value')
        .send({ sourceUrl: '/Resume.pdf' });
      assert.equal(forgedRes.status, 403);

      // 3. XSS URL payload blocked with 400
      const xssProjectRes = await request(app)
        .post('/api/admin/projects')
        .set('Cookie', cookiePair)
        .set('X-CSRF-Token', csrfToken)
        .send({
          id: 'xss-proj',
          title: 'XSS Test',
          description: 'Testing XSS protocol validation.',
          liveLink: 'javascript:alert(document.cookie)',
        });
      assert.equal(xssProjectRes.status, 400);

      // 4. Duplicate project slug triggers 409 Conflict
      const dupProjectRes = await request(app)
        .post('/api/admin/projects')
        .set('Cookie', cookiePair)
        .set('X-CSRF-Token', csrfToken)
        .send({
          id: 'calculator',
          title: 'Duplicate Slug',
          description: 'Attempting duplicate slug creation.',
        });
      assert.equal(dupProjectRes.status, 409);

      // 5. Malformed ObjectId param fails safely with 400 (not 500)
      const badIdRes = await request(app)
        .delete('/api/admin/skills/not-an-object-id')
        .set('Cookie', cookiePair)
        .set('X-CSRF-Token', csrfToken);
      assert.equal(badIdRes.status, 400);

      // 6. Invalid enum status on contact inbox rejected with 400
      const badEnumRes = await request(app)
        .patch('/api/admin/contacts/65f1a2b3c4d5e6f7a8b9c0d1')
        .set('Cookie', cookiePair)
        .set('X-CSRF-Token', csrfToken)
        .send({ status: 'hacked' });
      assert.equal(badEnumRes.status, 400);

      // 7. Expired session rejected with 401
      for (const s of sessionsByHash.values()) {
        s.expiresAt = new Date(Date.now() - 1000);
      }
      const expiredRes = await request(app)
        .get('/api/admin/overview')
        .set('Cookie', cookiePair);
      assert.equal(expiredRes.status, 401);
    } finally {
      AdminUser.findOne = origUserFindOne;
      AdminUser.updateOne = origUserUpdateOne;
      AdminUser.findById = origUserFindById;
      AdminSession.create = origSessionCreate;
      AdminSession.findOne = origSessionFindOne;
      AdminAuditLog.create = origAuditCreate;
      Project.create = origProjCreate;
    }
  });

  it('never leaks draft or hidden CMS records via GET /api/portfolio', async () => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 1,
    });

    const origProfileFindOne = PortfolioProfile.findOne;
    const origResumeFindOne = ResumeConfig.findOne;
    const origProjExists = Project.exists;
    const origProjFind = Project.find;
    const origSkillExists = Skill.exists;
    const origSkillFind = Skill.find;
    const origEduExists = Education.exists;
    const origExpExists = Experience.exists;
    const origAchExists = Achievement.exists;

    PortfolioProfile.findOne = () => ({ lean: async () => null });
    ResumeConfig.findOne = () => ({ lean: async () => null });
    Project.exists = async () => ({ _id: '1' });
    Project.find = (filter) => ({
      sort: () => ({
        lean: async () => {
          // Verify strict public filter object is enforced
          assert.deepEqual(filter, { status: { $ne: 'draft' }, isVisible: { $ne: false } });
          return [{ id: 'pub-proj', title: 'Published', status: 'published', isVisible: true }];
        },
      }),
    });
    Skill.exists = async () => ({ _id: '1' });
    Skill.find = (filter) => ({
      sort: () => ({
        lean: async () => {
          assert.deepEqual(filter, { status: { $ne: 'draft' }, isVisible: { $ne: false } });
          return [{ name: 'React', category: 'Frontend', status: 'published', isVisible: true }];
        },
      }),
    });
    Education.exists = async () => null;
    Experience.exists = async () => null;
    Achievement.exists = async () => null;

    try {
      const res = await request(app).get('/api/portfolio');
      assert.equal(res.status, 200);
      assert.equal(res.body.data.projects.length, 1);
      assert.equal(res.body.data.projects[0].id, 'pub-proj');
      assert.equal(res.body.data.skills.length, 1);
      assert.equal(res.body.data.skills[0].name, 'React');
    } finally {
      PortfolioProfile.findOne = origProfileFindOne;
      ResumeConfig.findOne = origResumeFindOne;
      Project.exists = origProjExists;
      Project.find = origProjFind;
      Skill.exists = origSkillExists;
      Skill.find = origSkillFind;
      Education.exists = origEduExists;
      Experience.exists = origExpExists;
      Achievement.exists = origAchExists;
    }
  });

  it('enforces login IP rate limiting (429) on repeated authentication failures', async () => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 1,
    });
    const origUserFindOne = AdminUser.findOne;
    AdminUser.findOne = async () => null;

    try {
      const attackerIp = '203.0.113.99';
      for (let i = 0; i < 8; i += 1) {
        const res = await request(app)
          .post('/api/admin/auth/login')
          .set('X-Forwarded-For', attackerIp)
          .send({ email: 'attacker@example.com', password: 'WrongPassword1!' });
        assert.equal(res.status, 401);
      }

      const blockedRes = await request(app)
        .post('/api/admin/auth/login')
        .set('X-Forwarded-For', attackerIp)
        .send({ email: 'attacker@example.com', password: 'WrongPassword1!' });

      assert.equal(blockedRes.status, 429);
      assert.equal(blockedRes.body.success, false);
    } finally {
      AdminUser.findOne = origUserFindOne;
    }
  });
});
