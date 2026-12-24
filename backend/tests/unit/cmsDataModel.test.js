import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { Project } from '../../src/models/Project.js';
import { AdminUser } from '../../src/models/AdminUser.js';
import { AdminSession } from '../../src/models/AdminSession.js';
import { PortfolioProfile } from '../../src/models/PortfolioProfile.js';
import { Skill } from '../../src/models/Skill.js';
import { Education } from '../../src/models/Education.js';
import { Experience } from '../../src/models/Experience.js';
import { Achievement } from '../../src/models/Achievement.js';
import { Faq } from '../../src/models/Faq.js';
import { ResumeConfig } from '../../src/models/ResumeConfig.js';
import { AdminAuditLog } from '../../src/models/AdminAuditLog.js';
import { PUBLIC_PROJECT_FILTER, getAllProjects, getProjectById } from '../../src/services/projectService.js';
import {
  getPublicPortfolioContent,
  invalidatePortfolioContentCache,
} from '../../src/services/portfolioContentService.js';
import { INITIAL_EXPERIENCES, INITIAL_PROFILE } from '../../src/constants/portfolioDefaults.js';

describe('CMS Architecture & Data Model Suite', () => {
  const originalReadyStateDesc = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');

  afterEach(() => {
    invalidatePortfolioContentCache();
    if (originalReadyStateDesc) {
      Object.defineProperty(mongoose.connection, 'readyState', originalReadyStateDesc);
    } else {
      delete mongoose.connection.readyState;
    }
  });

  it('extends Project schema compatibly with status, isVisible, overview, gallery images, and videoUrl', () => {
    const doc = new Project({
      id: 'sample-project',
      title: 'Sample Project',
      description: 'Sample project description for schema verification.',
    });

    assert.equal(doc.status, 'published');
    assert.equal(doc.isVisible, true);
    assert.equal(doc.overview, '');
    assert.deepEqual(Array.from(doc.images), []);
    assert.deepEqual(Array.from(doc.customSections), []);
    assert.equal(doc.videoUrl, '');

    const ach = new Achievement({
      title: 'Featured Hackathon',
      issuer: 'MANIT',
      description: 'Secured finalist milestone in engineering sprint.',
    });
    assert.equal(ach.featured, false);
  });

  it('defines all required CMS and Admin security models with expected collections and TTL index', () => {
    assert.equal(AdminUser.collection.name, 'admin_users');
    assert.equal(AdminSession.collection.name, 'admin_sessions');
    assert.equal(PortfolioProfile.collection.name, 'portfolio_profiles');
    assert.equal(Skill.collection.name, 'skills');
    assert.equal(Education.collection.name, 'educations');
    assert.equal(Experience.collection.name, 'experiences');
    assert.equal(Achievement.collection.name, 'achievements');
    assert.equal(Faq.collection.name, 'faqs');
    assert.equal(ResumeConfig.collection.name, 'resume_configs');
    assert.equal(AdminAuditLog.collection.name, 'admin_audit_logs');

    const sessionIndexes = AdminSession.schema.indexes();
    const ttlIndex = sessionIndexes.find(([, opts]) => opts && opts.expireAfterSeconds === 0);
    assert.ok(ttlIndex, 'AdminSession should configure expireAfterSeconds: 0 on expiresAt');
  });

  it('prevents draft or hidden projects from leaking publicly when DB contains managed projects', async () => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 1,
    });

    const originalExists = Project.exists;
    const originalFind = Project.find;
    const originalFindOne = Project.findOne;

    let capturedFilter = null;
    Project.exists = async () => ({ _id: 'existing' });
    Project.find = (filter) => {
      capturedFilter = filter;
      return {
        sort: () => ({
          lean: async () => [],
        }),
      };
    };
    Project.findOne = () => ({
      lean: async () => null,
    });

    try {
      const publicList = await getAllProjects();
      assert.deepEqual(capturedFilter, PUBLIC_PROJECT_FILTER);
      assert.deepEqual(publicList, []);

      // If project exists in DB as draft/hidden, getProjectById returns null instead of fallback leak
      const hiddenProject = await getProjectById('calculator');
      assert.equal(hiddenProject, null);

      // A removed default slug must also stay gone while other CMS projects exist.
      Project.exists = async (filter) => Object.keys(filter).length ? null : { _id: 'other' };
      assert.equal(await getProjectById('calculator'), null);
      Project.exists = async () => null;
      assert.equal((await getProjectById('calculator')).id, 'calculator');
    } finally {
      Project.exists = originalExists;
      Project.find = originalFind;
      Project.findOne = originalFindOne;
    }
  });

  it('returns authentic fallback defaults when disconnected without fabricating experience records', async () => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 0,
    });

    const payload = await getPublicPortfolioContent();
    assert.equal(payload.profile.fullName, INITIAL_PROFILE.fullName);
    assert.ok(payload.skills.length > 0);
    assert.ok(payload.education.length > 0);
    assert.ok(payload.achievements.length > 0);
    assert.deepEqual(payload.experience, INITIAL_EXPERIENCES);
    assert.equal(payload.resume.isVisible, true);
  });

  it('caches connected public portfolio queries and clears cache upon invalidation', async () => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 1,
    });

    let profileQueries = 0;
    const origProfileFindOne = PortfolioProfile.findOne;
    const origResumeFindOne = ResumeConfig.findOne;
    const origProjectExists = Project.exists;
    const origSkillExists = Skill.exists;
    const origEducationExists = Education.exists;
    const origExperienceExists = Experience.exists;
    const origAchievementExists = Achievement.exists;
    const origFaqExists = Faq.exists;

    PortfolioProfile.findOne = () => ({
      lean: async () => {
        profileQueries += 1;
        return { ...INITIAL_PROFILE };
      },
    });
    ResumeConfig.findOne = () => ({ lean: async () => null });
    Project.exists = async () => null;
    Skill.exists = async () => null;
    Education.exists = async () => null;
    Experience.exists = async () => null;
    Achievement.exists = async () => null;
    Faq.exists = async () => null;

    try {
      await getPublicPortfolioContent();
      await getPublicPortfolioContent();
      assert.equal(profileQueries, 1);

      invalidatePortfolioContentCache();
      await getPublicPortfolioContent();
      assert.equal(profileQueries, 2);
    } finally {
      PortfolioProfile.findOne = origProfileFindOne;
      ResumeConfig.findOne = origResumeFindOne;
      Project.exists = origProjectExists;
      Skill.exists = origSkillExists;
      Education.exists = origEducationExists;
      Experience.exists = origExperienceExists;
      Achievement.exists = origAchievementExists;
      Faq.exists = origFaqExists;
    }
  });
});
