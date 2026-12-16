/**
 * Legacy Project-Only Upsert Script
 *
 * Prefer `node scripts/seedPortfolioContent.js` (`npm --prefix backend run seed:cms`)
 * as the canonical non-destructive seeder for all CMS collections.
 */

import { config } from '../src/config/env.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { Project } from '../src/models/Project.js';
import { INITIAL_PROJECTS } from '../src/constants/projects.js';
import { logger } from '../src/utils/logger.js';

async function seed() {
  if (!config.mongodbUri) {
    logger.error('Error: MONGODB_URI is not set.');
    process.exit(1);
  }

  try {
    const connected = await connectDB();
    if (!connected) {
      logger.error('Unable to connect to MongoDB for seeding.');
      process.exit(1);
    }

    await Project.createIndexes();

    for (const project of INITIAL_PROJECTS) {
      await Project.findOneAndUpdate(
        { id: project.id },
        { $set: project },
        { upsert: true, returnDocument: 'after', runValidators: true }
      );
      logger.info(`Seeded project: ${project.title}`);
    }

    logger.info('Database seeding completed successfully.');
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    logger.error('Failed to seed database:', error.message);
    await disconnectDB().catch(() => {});
    process.exit(1);
  }
}

seed();

