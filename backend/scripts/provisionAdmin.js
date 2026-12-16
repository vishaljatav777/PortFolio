/**
 * Initial Admin Provisioning & Password Rotation CLI Script
 *
 * Security design:
 * - Zero hardcoded or default passwords in source control.
 * - Accepts credentials via interactive terminal prompt OR one-time CLI env vars
 *   (`ADMIN_PROVISION_EMAIL`, `ADMIN_PROVISION_PASSWORD`) during secure shell setup.
 *
 * Usage:
 *   node scripts/provisionAdmin.js
 */

import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { config } from '../src/config/env.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { AdminUser } from '../src/models/AdminUser.js';
import { AdminAuditLog } from '../src/models/AdminAuditLog.js';
import { hashPassword } from '../src/utils/passwordHash.js';
import {
  validateAdminLoginInput,
  validateStrongPassword,
} from '../src/validators/adminAuthValidator.js';
import { logger } from '../src/utils/logger.js';

async function readCredentialsFromPromptOrEnv() {
  const envEmail = process.env.ADMIN_PROVISION_EMAIL;
  const envPassword = process.env.ADMIN_PROVISION_PASSWORD;

  if (envEmail && envPassword) {
    return { email: envEmail, password: envPassword };
  }

  if (!input.isTTY) {
    throw new Error(
      'Interactive TTY unavailable. Set ADMIN_PROVISION_EMAIL and ADMIN_PROVISION_PASSWORD for one-time provisioning.'
    );
  }

  const rl = readline.createInterface({ input, output });
  try {
    const email = await rl.question('Admin Email: ');
    const password = await rl.question(
      'Strong Admin Password (min 12 chars, upper/lower/digit/symbol): '
    );
    return { email, password };
  } finally {
    rl.close();
  }
}

async function provision() {
  if (!config.mongodbUri) {
    logger.error('Error: MONGODB_URI is not set.');
    process.exit(1);
  }

  try {
    const raw = await readCredentialsFromPromptOrEnv();
    const { email } = validateAdminLoginInput({ email: raw.email, password: raw.password });
    validateStrongPassword(raw.password);

    const connected = await connectDB();
    if (!connected) {
      logger.error('Unable to connect to MongoDB for admin provisioning.');
      process.exit(1);
    }

    await AdminUser.createIndexes();
    const passwordHash = await hashPassword(raw.password);

    const existing = await AdminUser.findOne({ email });
    const admin = await AdminUser.findOneAndUpdate(
      { email },
      {
        $set: {
          passwordHash,
          role: 'admin',
          failedLoginAttempts: 0,
          lockUntil: null,
        },
        $inc: { tokenVersion: 1 },
      },
      { upsert: true, returnDocument: 'after' }
    );

    await AdminAuditLog.create({
      adminId: admin._id,
      action: existing ? 'ADMIN_CREDENTIALS_UPDATED' : 'ADMIN_PROVISIONED',
      entityType: 'auth',
      entityId: String(admin._id),
      summary: existing
        ? `Updated credentials for admin account ${email}`
        : `Provisioned initial admin account ${email}`,
    });

    logger.info(`Admin account ready for: ${admin.email}`);
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    logger.error('Admin provisioning failed:', error.message);
    await disconnectDB().catch(() => {});
    process.exit(1);
  }
}

provision();
