import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app, { isOriginAllowed } from '../../src/app.js';
import { errorHandler } from '../../src/middleware/errorMiddleware.js';
import { isStrictObjectId } from '../../src/utils/objectId.js';
import { installLoginThrottleStub } from '../helpers/throttleStub.js';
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
import { PortfolioProfile } from '../../src/models/PortfolioProfile.js';
import { ResumeConfig } from '../../src/models/ResumeConfig.js';
import { WebsiteRating } from '../../src/models/WebsiteRating.js';
import { invalidatePortfolioContentCache } from '../../src/services/portfolioContentService.js';

describe('Admin API Security & Data Protection Suite', () => {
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

      // 7. Empty PATCH payload rejected cleanly with 400
      const emptyPatchRes = await request(app)
        .patch('/api/admin/projects/cms-demo')
        .set('Cookie', cookiePair)
        .set('X-CSRF-Token', csrfToken)
        .send({});
      assert.equal(emptyPatchRes.status, 400);

      // 8. Unknown-fields-only PATCH rejected cleanly with 400
      const unknownPatchRes = await request(app)
        .patch('/api/admin/projects/cms-demo')
        .set('Cookie', cookiePair)
        .set('X-CSRF-Token', csrfToken)
        .send({ unknownField: 'evil' });
      assert.equal(unknownPatchRes.status, 400);

      // 9. Expired session rejected with 401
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
      throttleStub.restore();
    }
  });

  it('never leaks draft or hidden CMS records via GET /api/portfolio', async (t) => {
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
    ResumeConfig.findOne = () => ({
      lean: async () => ({ isVisible: false, sourceUrl: 'https://example.com/hidden.pdf' }),
    });
    t.mock.method(Faq, 'exists', async () => ({ _id: '1' }));
    t.mock.method(Faq, 'find', (filter) => ({
      sort: () => ({
        lean: async () => {
          assert.deepEqual(filter, { status: { $ne: 'draft' }, isVisible: { $ne: false } });
          return [];
        },
      }),
    }));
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
      assert.deepEqual(res.body.data.faqs, []);
      assert.deepEqual(res.body.data.resume, { isVisible: false });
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
    const throttleStub = installLoginThrottleStub();
    AdminUser.findOne = async () => null;

    try {
      const attackerIp = '203.0.113.99';
      for (let i = 0; i < 8; i += 1) {
        const res = await request(app)
          .post('/api/admin/auth/login')
          .set('X-Forwarded-For', attackerIp)
          .send({ email: `attacker-${i}@example.com`, password: 'WrongPassword1!' });
        assert.equal(res.status, 401);
      }

      const blockedRes = await request(app)
        .post('/api/admin/auth/login')
        .set('X-Forwarded-For', attackerIp)
        .send({ email: 'attacker-final@example.com', password: 'WrongPassword1!' });

      assert.equal(blockedRes.status, 429);
      assert.equal(blockedRes.body.success, false);
    } finally {
      AdminUser.findOne = origUserFindOne;
      throttleStub.restore();
    }
  });

  it('enforces strict CORS allowlist, 24-hex ObjectId validation, and safe Mongoose error mapping', () => {
    // Strict CORS allowlist checks
    assert.equal(
      isOriginAllowed('https://evil.example', { isStrictProd: true, corsOrigin: ['https://app.example'] }),
      false
    );
    assert.equal(
      isOriginAllowed('https://evil.example', { isStrictProd: true, corsOrigin: ['*'] }),
      false
    );
    assert.equal(
      isOriginAllowed('https://evil.example', { isStrictProd: false, corsOrigin: [] }),
      false
    );
    assert.equal(
      isOriginAllowed('http://localhost:5173', { isStrictProd: false, corsOrigin: [] }),
      true
    );
    assert.equal(
      isOriginAllowed('https://app.example', { isStrictProd: true, corsOrigin: ['https://app.example'] }),
      true
    );

    // 12-char slug does not falsely pass ObjectId validation (prevents CastError)
    assert.equal(isStrictObjectId('calculator12'), false);
    assert.equal(isStrictObjectId('not-valid-object-id'), false);
    assert.equal(isStrictObjectId('65f1a2b3c4d5e6f7a8b9c0d1'), true);

    // Error middleware maps CastError / ValidationError safely to 400
    const mockRes = () => {
      const state = { code: 0, body: null };
      return {
        state,
        status(code) {
          state.code = code;
          return this;
        },
        json(payload) {
          state.body = payload;
          return this;
        },
      };
    };

    const castRes = mockRes();
    errorHandler({ name: 'CastError', message: 'Cast to ObjectId failed' }, {}, castRes, () => {});
    assert.equal(castRes.state.code, 400);
    assert.equal(castRes.state.body.message, 'Invalid identifier format.');

    const valRes = mockRes();
    errorHandler(
      { name: 'ValidationError', errors: { title: { message: 'Title is invalid.' } } },
      {},
      valRes,
      () => {}
    );
    assert.equal(valRes.state.code, 400);
    assert.equal(valRes.state.body.message, 'Title is invalid.');

    const parseRes = mockRes();
    errorHandler({ type: 'entity.parse.failed', message: 'Unexpected token' }, {}, parseRes, () => {});
    assert.equal(parseRes.state.code, 400);
    assert.equal(parseRes.state.body.message, 'Invalid JSON request payload.');
  });

  it('enforces HTTP CORS rejection for untrusted origins and signed-cookie/moderation rules on /api/ratings', async () => {
    // 1. Live Express CORS enforcement
    const evilCorsRes = await request(app)
      .get('/api/projects')
      .set('Origin', 'https://evil-attacker.example');
    assert.equal(evilCorsRes.status, 403);
    assert.equal(evilCorsRes.headers['access-control-allow-origin'], undefined);

    const goodCorsRes = await request(app)
      .get('/api/projects')
      .set('Origin', 'http://localhost:5173');
    assert.equal(goodCorsRes.status, 200);
    assert.equal(goodCorsRes.headers['access-control-allow-origin'], 'http://localhost:5173');
    assert.equal(goodCorsRes.headers['access-control-allow-credentials'], 'true');

    // 2. Live HTTP /api/ratings signed cookie dedup + moderation exclusion + cookieless IP cap
    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 1,
    });

    const origCount = WebsiteRating.countDocuments;
    const origCreate = WebsiteRating.create;
    const origAgg = WebsiteRating.aggregate;
    const origFindByIdAndUpdate = WebsiteRating.findByIdAndUpdate;
    const origUserFindOne = AdminUser.findOne;
    const origUserUpdateOne = AdminUser.updateOne;
    const origUserFindById = AdminUser.findById;
    const origSessionCreate = AdminSession.create;
    const origSessionFindOne = AdminSession.findOne;
    const origAuditCreate = AdminAuditLog.create;
    const throttleStub = installLoginThrottleStub();

    const storedRatings = [];
    const seenHashes = new Set();
    const sessionsByHash = new Map();
    const passwordHash = await hashPassword('Sovereign#Empire2026!');
    const adminId = new mongoose.Types.ObjectId();
    const mockAdmin = {
      _id: adminId,
      email: 'admin@example.com',
      passwordHash,
      role: 'admin',
      tokenVersion: 0,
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

    WebsiteRating.countDocuments = async ({ ipHash }) =>
      storedRatings.filter((r) => r.ipHash === ipHash).length;
    WebsiteRating.create = async (doc) => {
      if (seenHashes.has(doc.raterHash)) {
        const dupErr = new Error('E11000 duplicate key');
        dupErr.code = 11000;
        throw dupErr;
      }
      seenHashes.add(doc.raterHash);
      const saved = { _id: new mongoose.Types.ObjectId(), ...doc };
      storedRatings.push(saved);
      return saved;
    };
    WebsiteRating.aggregate = async (pipeline) => {
      assert.deepEqual(pipeline[0], { $match: { moderationStatus: { $ne: 'rejected' } } });
      const active = storedRatings.filter((r) => r.moderationStatus !== 'rejected');
      const counts = new Map();
      for (const r of active) {
        counts.set(r.rating, (counts.get(r.rating) || 0) + 1);
      }
      return Array.from(counts.entries()).map(([_id, count]) => ({ _id, count }));
    };
    WebsiteRating.findByIdAndUpdate = (id, update) => ({
      select: () => ({
        lean: async () => {
          const item = storedRatings.find((r) => String(r._id) === String(id));
          if (!item) return null;
          Object.assign(item, update.$set);
          return { ...item };
        },
      }),
    });

    try {
      // First visitor rating succeeds and returns HttpOnly signed cookie
      const firstPost = await request(app)
        .post('/api/ratings')
        .send({ rating: 5, feedback: 'Top craftsmanship.', visitorId: 'v_initial_01' });
      assert.equal(firstPost.status, 201);
      assert.equal(firstPost.body.data.totalRatings, 1);
      const cookieHeader = firstPost.headers['set-cookie']?.[0];
      assert.ok(cookieHeader);
      assert.match(cookieHeader, /^portfolio_rater_id=/);
      assert.match(cookieHeader, /HttpOnly/i);
      const raterCookiePair = cookieHeader.split(';')[0];

      // Replay with valid cookie and spoofed visitorId -> 409 Conflict
      const replayRes = await request(app)
        .post('/api/ratings')
        .set('Cookie', raterCookiePair)
        .send({ rating: 1, feedback: 'Spoof attempt', visitorId: 'v_spoofed_02' });
      assert.equal(replayRes.status, 409);

      // Cookieless spam from same IP hits 24h cap (remaining 2 succeed, 4th -> 429)
      for (let i = 1; i < 3; i += 1) {
        const okRes = await request(app)
          .post('/api/ratings')
          .send({ rating: 4, feedback: `Clean ${i}`, visitorId: `v_anon_${i}` });
        assert.equal(okRes.status, 201);
      }
      const throttledRes = await request(app)
        .post('/api/ratings')
        .send({ rating: 1, feedback: 'Over quota', visitorId: 'v_anon_flood' });
      assert.equal(throttledRes.status, 429);

      // Admin login & reject first 5-star rating -> excluded from public GET /api/ratings
      const loginRes = await request(app)
        .post('/api/admin/auth/login')
        .send({ email: 'admin@example.com', password: 'Sovereign#Empire2026!' });
      const adminCookie = loginRes.headers['set-cookie'][0].split(';')[0];
      const adminCsrf = loginRes.body.data.csrfToken;

      const rejectRes = await request(app)
        .patch(`/api/admin/ratings/${storedRatings[0]._id}`)
        .set('Cookie', adminCookie)
        .set('X-CSRF-Token', adminCsrf)
        .send({ moderationStatus: 'rejected' });
      assert.equal(rejectRes.status, 200);
      assert.equal(rejectRes.body.data.moderationStatus, 'rejected');

      const publicStatsRes = await request(app).get('/api/ratings');
      assert.equal(publicStatsRes.status, 200);
      assert.equal(publicStatsRes.body.data.totalRatings, 2);
      assert.equal(publicStatsRes.body.data.averageRating, 4);
    } finally {
      WebsiteRating.countDocuments = origCount;
      WebsiteRating.create = origCreate;
      WebsiteRating.aggregate = origAgg;
      WebsiteRating.findByIdAndUpdate = origFindByIdAndUpdate;
      AdminUser.findOne = origUserFindOne;
      AdminUser.updateOne = origUserUpdateOne;
      AdminUser.findById = origUserFindById;
      AdminSession.create = origSessionCreate;
      AdminSession.findOne = origSessionFindOne;
      AdminAuditLog.create = origAuditCreate;
      throttleStub.restore();
    }
  });
});
