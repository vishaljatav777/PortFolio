import crypto from 'node:crypto';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load single root .env file
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const env = process.env.NODE_ENV || 'development';
const isHostedEnv = Boolean(
  process.env.RENDER || process.env.VERCEL || process.env.RAILWAY_ENVIRONMENT
);
const isProduction = env === 'production';
const isStrictProd = isProduction || isHostedEnv;

const parsedCorsOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const rawTrustProxyHops = Number.parseInt(process.env.TRUST_PROXY_HOPS ?? '1', 10);
const trustProxyHops =
  Number.isFinite(rawTrustProxyHops) && rawTrustProxyHops >= 0 && rawTrustProxyHops <= 5
    ? rawTrustProxyHops
    : 1;

// Only synthesize an ephemeral per-process secret in local dev/test; hosted/production environments fail closed.
const ephemeralDevSecret = !isStrictProd ? crypto.randomBytes(32).toString('hex') : '';
const configuredSessionSecret = (process.env.ADMIN_SESSION_SECRET || '').trim();
const sessionSecret = configuredSessionSecret || ephemeralDevSecret;

const DEFAULT_DEV_ANALYTICS_SALT = 'portfolio-privacy-salt-v1';

export function isAnalyticsSaltValid(salt, strictProd = isStrictProd) {
  const cleaned = String(salt || '').trim();
  if (!strictProd) {
    return cleaned.length > 0;
  }
  return cleaned.length >= 24 && cleaned !== DEFAULT_DEV_ANALYTICS_SALT;
}

const configuredAnalyticsSalt = (process.env.ANALYTICS_SALT || '').trim();
const resolvedAnalyticsSalt = configuredAnalyticsSalt || (!isStrictProd ? DEFAULT_DEV_ANALYTICS_SALT : '');
const hasValidAnalyticsSalt = isAnalyticsSaltValid(resolvedAnalyticsSalt, isStrictProd);

const rawSameSite = (process.env.ADMIN_COOKIE_SAME_SITE || 'lax').trim().toLowerCase();
const cookieSameSite = ['lax', 'strict', 'none'].includes(rawSameSite) ? rawSameSite : 'lax';

export const config = {
  env,
  isProduction,
  isHostedEnv,
  isStrictProd,
  trustProxyHops,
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
  analyticsSalt: resolvedAnalyticsSalt,
  hasValidAnalyticsSalt,
  adminAuth: {
    cookieName: 'portfolio_admin_session',
    sessionSecret,
    hasValidSessionSecret: configuredSessionSecret.length >= 32 || !isStrictProd,
    sessionTtlMs: parseInt(process.env.ADMIN_SESSION_TTL_MS, 10) || 12 * 60 * 60 * 1000,
    cookieSameSite,
    maxFailedAttempts: 5,
    lockoutMs: 15 * 60 * 1000,
  },
};
