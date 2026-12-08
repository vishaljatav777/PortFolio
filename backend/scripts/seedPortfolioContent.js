/**
 * Non-destructive CMS Seed & Migration Script
 * Usage: node scripts/seedPortfolioContent.js
 *
 * Safeguards:
 * - Never overwrites existing customized profile, resume, skills, education,
 *   achievements, or project records.
 * - Only populates empty CMS collections or backfills missing visibility fields.
 */

import { config } from '../src/config/env.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { Project } from '../src/models/Project.js';
import { PortfolioProfile } from '../src/models/PortfolioProfile.js';
import { Skill } from '../src/models/Skill.js';
import { Education } from '../src/models/Education.js';
import { Experience } from '../src/models/Experience.js';
import { Achievement } from '../src/models/Achievement.js';
import { ResumeConfig } from '../src/models/ResumeConfig.js';
import { INITIAL_PROJECTS } from '../src/constants/projects.js';
import {
  INITIAL_ACHIEVEMENTS,
  INITIAL_EDUCATION,
  INITIAL_PROFILE,
  INITIAL_RESUME_CONFIG,
  INITIAL_SKILLS,
} from '../src/constants/portfolioDefaults.js';
import { logger } from '../src/utils/logger.js';

async function seedIfEmpty(Model, items, label) {
  await Model.createIndexes();
  const count = await Model.countDocuments();
  if (count > 0) {
    logger.info(`${label}: ${count} existing record(s) preserved (skipped seed).`);
    return;
  }
  if (!Array.isArray(items) || items.length === 0) {
    logger.info(`${label}: no default records to seed.`);
    return;
  }
  await Model.insertMany(items);
  logger.info(`${label}: seeded ${items.length} default record(s).`);
}

async function seed() {
  if (!config.mongodbUri) {
    logger.error('Error: MONGODB_URI is not set.');
    process.exit(1);
  }

  try {
    const connected = await connectDB();
    if (!connected) {
      logger.error('Unable to connect to MongoDB for CMS seeding.');
      process.exit(1);
    }

    // Backfill status/isVisible on legacy Project documents without modifying custom fields
    await Project.createIndexes();
    await Project.updateMany(
      { status: { $exists: false } },
      { $set: { status: 'published' } }
    );
    await Project.updateMany(
      { isVisible: { $exists: false } },
      { $set: { isVisible: true } }
    );

    const projectCount = await Project.countDocuments();
    if (projectCount === 0) {
      await Project.insertMany(
        INITIAL_PROJECTS.map((project) => ({
          ...project,
          overview: '',
          images: [],
          videoUrl: '',
          status: 'published',
          isVisible: true,
        }))
      );
      logger.info(`Projects: seeded ${INITIAL_PROJECTS.length} initial project(s).`);
    } else {
      logger.info(`Projects: ${projectCount} existing record(s) preserved and backfilled.`);
    }

    // Singleton Profile & Resume Config ($setOnInsert only)
    await PortfolioProfile.createIndexes();
    await PortfolioProfile.updateOne(
      { key: 'primary' },
      { $setOnInsert: INITIAL_PROFILE },
      { upsert: true }
    );

    await ResumeConfig.createIndexes();
    await ResumeConfig.updateOne(
      { key: 'primary' },
      { $setOnInsert: INITIAL_RESUME_CONFIG },
      { upsert: true }
    );

    await seedIfEmpty(Skill, INITIAL_SKILLS, 'Skills');
    await seedIfEmpty(Education, INITIAL_EDUCATION, 'Education');
    await Experience.createIndexes();
    await seedIfEmpty(Achievement, INITIAL_ACHIEVEMENTS, 'Achievements');

    logger.info('Non-destructive CMS seeding completed successfully.');
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    logger.error('Failed to seed CMS content:', error.message);
    await disconnectDB().catch(() => {});
    process.exit(1);
  }
}

seed();
