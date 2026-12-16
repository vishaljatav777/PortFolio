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
import { PortfolioProfile } from '../../src/models/PortfolioProfile.js';
import { Contact } from '../../src/models/Contact.js';
import { WebsiteRating } from '../../src/models/WebsiteRating.js';
import {
  validateAchievementPayload,
  validateProjectPayload,
  validateSafeUrl,
} from '../../src/validators/adminCmsValidator.js';
import { installLoginThrottleStub } from '../helpers/throttleStub.js';

describe('Admin CMS CRUD & Validation API', () => {
  const originalReadyStateDesc = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');

  afterEach(() => {
    if (originalReadyStateDesc) {
      Object.defineProperty(mongoose.connection, 'readyState', originalReadyStateDesc);
    } else {
      delete mongoose.connection.readyState;
    }
  });

  it('rejects XSS javascript:/data: URLs and malformed project slugs', () => {
    assert.throws(() => validateSafeUrl('javascript:alert(1)', { fieldName: 'Live URL' }), {
      statusCode: 400,
    });
    assert.throws(() => validateSafeUrl('data:text/html,<script>', { fieldName: 'Image URL' }), {
      statusCode: 400,
    });
    assert.throws(() => validateSafeUrl('//evil.example.com/x.png', { fieldName: 'Image URL' }), {
      statusCode: 400,
    });
    assert.equal(validateSafeUrl('/projects/calculator.webp', { fieldName: 'Image URL' }), '/projects/calculator.webp');
    assert.equal(validateSafeUrl('https://github.com/vishaljatav777', { fieldName: 'Code URL' }), 'https://github.com/vishaljatav777');

    assert.throws(
      () =>
        validateProjectPayload({
          id: 'Invalid Slug With Spaces',
          title: 'Test Project',
          description: 'Description long enough for test validation.',
        }),
      { statusCode: 400 }
    );

    const normalizedFull = validateProjectPayload({
      id: 'clean-put',
      title: 'Clean PUT Project',
      description: 'Valid description for full replacement check.',
      customSections: [{ title: 'Indexing', body: '- B-Tree indexes', order: 2 }],
    });
    assert.equal(normalizedFull.architecture, '');
    assert.deepEqual(normalizedFull.customSections, [
      { title: 'Indexing', body: '- B-Tree indexes', order: 2 },
    ]);

    const normalizedAch = validateAchievementPayload({
      title: 'Cloud Finalist',
      issuer: 'Google Cloud',
      description: 'Earned featured verification badge.',
      featured: true,
    });
    assert.equal(normalizedAch.featured, true);

    for (const validCount of [0, 1, 2, 3, 4, 7, 8]) {
      const sections = Array.from({ length: validCount }, (_, idx) => ({
        title: `Section ${idx + 1}`,
        body: `Body ${idx + 1}`,
        order: idx,
      }));
      const res = validateProjectPayload({
        id: `project-count-${validCount}`,
        title: `Count ${validCount}`,
        description: 'Valid description for section count check.',
        customSections: sections,
      });
      assert.equal(res.customSections.length, validCount);
    }

    assert.throws(
      () =>
        validateProjectPayload({
          id: 'project-count-9',
          title: 'Too Many Sections',
          description: 'Valid description for nine-section rejection.',
          customSections: Array.from({ length: 9 }, (_, idx) => ({
            title: `Section ${idx + 1}`,
            body: `Detail ${idx + 1}`,
            order: idx,
          })),
        }),
      { statusCode: 400, message: /more than 8 custom sections/i }
    );
  });

  it('enforces authentication and CSRF on all CMS CRUD endpoints', async () => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 1,
    });

    const passwordHash = await hashPassword('Sovereign#Empire2026!');
    const adminId = new mongoose.Types.ObjectId();
    const sessionsByHash = new Map();
    const storedProjects = [];
    const auditLogs = [];

    const origUserFindOne = AdminUser.findOne;
    const origUserUpdateOne = AdminUser.updateOne;
    const origUserFindById = AdminUser.findById;
    const origSessionCreate = AdminSession.create;
    const origSessionFindOne = AdminSession.findOne;
    const origAuditCreate = AdminAuditLog.create;
    const origProjFind = Project.find;
    const origProjCreate = Project.create;
    const origProjUpdate = Project.findOneAndUpdate;
    const origProjDelete = Project.findOneAndDelete;
    const origSkillCreate = Skill.create;
    const origProfileUpsert = PortfolioProfile.findOneAndUpdate;
    const origContactUpdate = Contact.findByIdAndUpdate;
    const origRatingUpdate = WebsiteRating.findByIdAndUpdate;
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
    AdminAuditLog.create = async (entry) => {
      auditLogs.push(entry);
      return entry;
    };

    Project.find = () => ({ sort: () => ({ lean: async () => storedProjects }) });
    Project.create = async (doc) => {
      const saved = { _id: new mongoose.Types.ObjectId(), ...doc };
      storedProjects.push(saved);
      return { ...saved, toObject: () => saved };
    };
    Project.findOneAndUpdate = (_query, update) => ({
      lean: async () => {
        const idx = storedProjects.findIndex((p) => p.id === 'cms-demo');
        if (idx === -1) return null;
        storedProjects[idx] = { ...storedProjects[idx], ...update.$set };
        return storedProjects[idx];
      },
    });
    Project.findOneAndDelete = () => ({
      lean: async () => {
        const idx = storedProjects.findIndex((p) => p.id === 'cms-demo');
        if (idx === -1) return null;
        return storedProjects.splice(idx, 1)[0];
      },
    });

    Skill.create = async (doc) => ({
      _id: new mongoose.Types.ObjectId(),
      ...doc,
      toObject: () => doc,
    });
    PortfolioProfile.findOneAndUpdate = (_f, update) => ({
      lean: async () => update.$set,
    });
    Contact.findByIdAndUpdate = (id, update) => ({
      lean: async () => ({ _id: id, name: 'Recruiter', ...update.$set }),
    });
    WebsiteRating.findByIdAndUpdate = (id, update) => ({
      select: () => ({
        lean: async () => ({ _id: id, rating: 5, ...update.$set }),
      }),
    });

    try {
      // Unauthenticated POST blocked
      const unauthPost = await request(app)
        .post('/api/admin/projects')
        .send({ id: 'x', title: 'Test', description: 'Valid long description' });
      assert.equal(unauthPost.status, 401);

      const loginRes = await request(app)
        .post('/api/admin/auth/login')
        .send({ email: 'admin@example.com', password: 'Sovereign#Empire2026!' });

      const cookiePair = loginRes.headers['set-cookie'][0].split(';')[0];
      const csrfToken = loginRes.body.data.csrfToken;

      // Missing CSRF header blocked with 403
      const noCsrfRes = await request(app)
        .post('/api/admin/projects')
        .set('Cookie', cookiePair)
        .send({
          id: 'cms-demo',
          title: 'CMS Demo',
          description: 'Full stack CMS integration project.',
        });
      assert.equal(noCsrfRes.status, 403);

      // Valid project create -> 201
      const createRes = await request(app)
        .post('/api/admin/projects')
        .set('Cookie', cookiePair)
        .set('X-CSRF-Token', csrfToken)
        .send({
          id: 'cms-demo',
          title: 'CMS Demo',
          description: 'Full stack CMS integration project.',
          status: 'draft',
          tags: ['React', 'Express'],
        });
      assert.equal(createRes.status, 201);
      assert.equal(createRes.body.data.status, 'draft');

      // Publish via PATCH -> 200
      const patchRes = await request(app)
        .patch('/api/admin/projects/cms-demo')
        .set('Cookie', cookiePair)
        .set('X-CSRF-Token', csrfToken)
        .send({ status: 'published' });
      assert.equal(patchRes.status, 200);
      assert.equal(patchRes.body.data.status, 'published');

      // Contact status & rating moderation updates succeed with valid ObjectIds
      const validOid = new mongoose.Types.ObjectId().toString();
      const contactRes = await request(app)
        .patch(`/api/admin/contacts/${validOid}`)
        .set('Cookie', cookiePair)
        .set('X-CSRF-Token', csrfToken)
        .send({ status: 'read' });
      assert.equal(contactRes.status, 200);
      assert.equal(contactRes.body.data.status, 'read');

      const ratingRes = await request(app)
        .patch(`/api/admin/ratings/${validOid}`)
        .set('Cookie', cookiePair)
        .set('X-CSRF-Token', csrfToken)
        .send({ moderationStatus: 'approved' });
      assert.equal(ratingRes.status, 200);
      assert.equal(ratingRes.body.data.moderationStatus, 'approved');

      // Delete project -> 200
      const delRes = await request(app)
        .delete('/api/admin/projects/cms-demo')
        .set('Cookie', cookiePair)
        .set('X-CSRF-Token', csrfToken);
      assert.equal(delRes.status, 200);

      assert.ok(auditLogs.some((l) => l.action === 'PROJECT_CREATED'));
      assert.ok(auditLogs.some((l) => l.action === 'PROJECT_UPDATED'));
      assert.ok(auditLogs.some((l) => l.action === 'PROJECT_DELETED'));
    } finally {
      AdminUser.findOne = origUserFindOne;
      AdminUser.updateOne = origUserUpdateOne;
      AdminUser.findById = origUserFindById;
      AdminSession.create = origSessionCreate;
      AdminSession.findOne = origSessionFindOne;
      AdminAuditLog.create = origAuditCreate;
      Project.find = origProjFind;
      Project.create = origProjCreate;
      Project.findOneAndUpdate = origProjUpdate;
      Project.findOneAndDelete = origProjDelete;
      Skill.create = origSkillCreate;
      PortfolioProfile.findOneAndUpdate = origProfileUpsert;
      Contact.findByIdAndUpdate = origContactUpdate;
      WebsiteRating.findByIdAndUpdate = origRatingUpdate;
      throttleStub.restore();
    }
  });
});
