import crypto from 'node:crypto';
import { config } from '../config/env.js';
import { isDbConnected } from '../config/db.js';
import { AdminUser } from '../models/AdminUser.js';
import { AdminSession } from '../models/AdminSession.js';
import { AdminAuditLog } from '../models/AdminAuditLog.js';
import { AppError } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';
import { verifyPassword } from '../utils/passwordHash.js';

// Precomputed dummy scrypt hash to equalize timing when account does not exist
const DUMMY_PASSWORD_HASH =
  'scrypt$16384$8$1$0123456789abcdef0123456789abcdef$' +
  '0'.repeat(128);

export function assertAdminAuthReady() {
  if (!isDbConnected() || !config.adminAuth.hasValidSessionSecret || !config.adminAuth.sessionSecret) {
    throw new AppError('Admin authentication service is temporarily unavailable.', 503);
  }
}

export function hashSessionToken(rawToken) {
  return crypto
    .createHmac('sha256', config.adminAuth.sessionSecret)
    .update(`session:${String(rawToken || '')}`)
    .digest('hex');
}

export function hashCsrfToken(rawCsrfToken) {
  return crypto
    .createHash('sha256')
    .update(String(rawCsrfToken || ''))
    .digest('hex');
}

export function deriveSessionCsrfToken(sessionHash) {
  return crypto
    .createHmac('sha256', config.adminAuth.sessionSecret)
    .update(`csrf:${String(sessionHash || '')}`)
    .digest('hex');
}

export function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length === 0 || a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
}

export async function recordAdminAudit({ adminId, action, entityType, entityId = '', summary, metadata = null }) {
  if (!adminId || !isDbConnected()) return;
  try {
    await AdminAuditLog.create({
      adminId,
      action,
      entityType,
      entityId: String(entityId || ''),
      summary,
      metadata,
    });
  } catch (err) {
    logger.warn('Failed to write admin audit log:', err.message);
  }
}

export async function authenticateAdmin({ email, password, userAgent = '', ipAddress = '' }) {
  assertAdminAuthReady();

  const admin = await AdminUser.findOne({ email });
  const now = new Date();

  if (!admin) {
    await verifyPassword(password, DUMMY_PASSWORD_HASH);
    throw new AppError('Invalid email or password.', 401);
  }

  if (admin.lockUntil && admin.lockUntil > now) {
    throw new AppError(
      'Account temporarily locked due to repeated failed attempts. Please try again later.',
      429
    );
  }

  const isMatch = await verifyPassword(password, admin.passwordHash);
  if (!isMatch) {
    const nextFailedAttempts = (admin.failedLoginAttempts || 0) + 1;
    const shouldLock = nextFailedAttempts >= config.adminAuth.maxFailedAttempts;

    await AdminUser.updateOne(
      { _id: admin._id },
      {
        $set: {
          failedLoginAttempts: shouldLock ? 0 : nextFailedAttempts,
          lockUntil: shouldLock ? new Date(Date.now() + config.adminAuth.lockoutMs) : null,
        },
      }
    );

    await recordAdminAudit({
      adminId: admin._id,
      action: shouldLock ? 'LOGIN_LOCKED' : 'LOGIN_FAILED',
      entityType: 'auth',
      summary: shouldLock
        ? 'Admin login locked after maximum failed attempts'
        : 'Failed admin login attempt',
    });

    throw new AppError('Invalid email or password.', 401);
  }

  // Successful credential check: reset lockout counters & issue session
  await AdminUser.updateOne(
    { _id: admin._id },
    {
      $set: {
        failedLoginAttempts: 0,
        lockUntil: null,
        lastLoginAt: now,
      },
    }
  );

  const rawSessionToken = crypto.randomBytes(32).toString('hex');
  const sessionHash = hashSessionToken(rawSessionToken);
  const csrfToken = deriveSessionCsrfToken(sessionHash);
  const csrfTokenHash = hashCsrfToken(csrfToken);
  const expiresAt = new Date(Date.now() + config.adminAuth.sessionTtlMs);

  const session = await AdminSession.create({
    sessionHash,
    adminId: admin._id,
    csrfTokenHash,
    tokenVersion: admin.tokenVersion ?? 0,
    expiresAt,
    userAgent: String(userAgent || '').slice(0, 300),
    ipAddress: String(ipAddress || '').slice(0, 64),
  });

  await recordAdminAudit({
    adminId: admin._id,
    action: 'LOGIN_SUCCESS',
    entityType: 'auth',
    entityId: session._id,
    summary: 'Admin signed in successfully',
  });

  return {
    rawSessionToken,
    csrfToken,
    expiresAt,
    admin: {
      id: String(admin._id),
      email: admin.email,
      role: admin.role,
      lastLoginAt: now,
    },
  };
}

export async function verifyAdminSessionToken(rawSessionToken) {
  assertAdminAuthReady();

  if (!rawSessionToken || typeof rawSessionToken !== 'string') {
    throw new AppError('Authentication required.', 401);
  }

  const sessionHash = hashSessionToken(rawSessionToken);
  const now = new Date();

  const session = await AdminSession.findOne({
    sessionHash,
    revokedAt: null,
    expiresAt: { $gt: now },
  }).lean();

  if (!session) {
    throw new AppError('Session expired or invalid. Please sign in again.', 401);
  }

  const admin = await AdminUser.findById(session.adminId).lean();
  if (
    !admin ||
    admin.role !== 'admin' ||
    (session.tokenVersion ?? 0) !== (admin.tokenVersion ?? 0)
  ) {
    throw new AppError('Admin access revoked or unavailable.', 401);
  }

  const csrfToken = deriveSessionCsrfToken(sessionHash);

  return {
    admin: {
      id: String(admin._id),
      email: admin.email,
      role: admin.role,
      lastLoginAt: admin.lastLoginAt || null,
    },
    session,
    csrfToken,
  };
}

export async function revokeAdminSession(sessionId, adminId) {
  assertAdminAuthReady();

  if (sessionId) {
    await AdminSession.updateOne(
      { _id: sessionId, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
  }

  if (adminId) {
    await recordAdminAudit({
      adminId,
      action: 'LOGOUT',
      entityType: 'auth',
      entityId: sessionId || '',
      summary: 'Admin signed out',
    });
  }
}

export function buildSessionCookieHeader(rawSessionToken, maxAgeMs = config.adminAuth.sessionTtlMs) {
  const maxAgeSeconds = Math.max(0, Math.floor(maxAgeMs / 1000));
  const sameSite = config.adminAuth.cookieSameSite;
  const sameSiteValue = sameSite.charAt(0).toUpperCase() + sameSite.slice(1);
  const parts = [
    `${config.adminAuth.cookieName}=${encodeURIComponent(rawSessionToken)}`,
    'HttpOnly',
    'Path=/api/admin',
    `Max-Age=${maxAgeSeconds}`,
    `SameSite=${sameSiteValue}`,
  ];

  if (config.isProduction || sameSite === 'none') {
    parts.push('Secure');
  }

  return parts.join('; ');
}

export function buildClearSessionCookieHeader() {
  const sameSite = config.adminAuth.cookieSameSite;
  const sameSiteValue = sameSite.charAt(0).toUpperCase() + sameSite.slice(1);
  const parts = [
    `${config.adminAuth.cookieName}=`,
    'HttpOnly',
    'Path=/api/admin',
    'Max-Age=0',
    `SameSite=${sameSiteValue}`,
  ];

  if (config.isProduction || sameSite === 'none') {
    parts.push('Secure');
  }

  return parts.join('; ');
}
