import crypto from 'node:crypto';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load single root .env file
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const env = process.env.NODE_ENV || 'development';
const isProduction = env === 'production';

const parsedCorsOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// In development/test without an explicit secret, generate an ephemeral per-process secret
// so zero static fallback secrets exist in source code. In production, missing secrets fail closed.
const ephemeralDevSecret = !isProduction ? crypto.randomBytes(32).toString('hex') : '';
const configuredSessionSecret = (process.env.ADMIN_SESSION_SECRET || '').trim();
const sessionSecret = configuredSessionSecret || ephemeralDevSecret;

const rawSameSite = (process.env.ADMIN_COOKIE_SAME_SITE || 'lax').trim().toLowerCase();
const cookieSameSite = ['lax', 'strict', 'none'].includes(rawSameSite) ? rawSameSite : 'lax';

export const config = {
  env,
  isProduction,
  port: parseInt(process.env.PORT, 10) || 5000,
  corsOrigin: parsedCorsOrigins,
  mongodbUri: process.env.MONGODB_URI || '',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    to: process.env.CONTACT_EMAIL_TO || '',
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  },
  analyticsSalt: process.env.ANALYTICS_SALT || 'portfolio-privacy-salt-v1',
  adminAuth: {
    cookieName: 'portfolio_admin_session',
    sessionSecret,
    hasValidSessionSecret: configuredSessionSecret.length >= 32 || !isProduction,
    sessionTtlMs: parseInt(process.env.ADMIN_SESSION_TTL_MS, 10) || 12 * 60 * 60 * 1000,
    cookieSameSite,
    maxFailedAttempts: 5,
    lockoutMs: 15 * 60 * 1000,
  },
};
