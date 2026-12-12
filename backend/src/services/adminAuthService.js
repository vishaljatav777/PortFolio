import crypto from 'node:crypto';
import { config } from '../config/env.js';
import { isDbConnected } from '../config/db.js';
import { AdminUser } from '../models/AdminUser.js';
import { AdminSession } from '../models/AdminSession.js';
import { AdminLoginThrottle } from '../models/AdminLoginThrottle.js';
import { AdminAuditLog } from '../models/AdminAuditLog.js';
import { AppError } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';
import { hashPassword, verifyPassword } from '../utils/passwordHash.js';

// Precomputed dummy scrypt hash to equalize timing when account does not exist
const DUMMY_PASSWORD_HASH =
  'scrypt$16384$8$1$0123456789abcdef0123456789abcdef$' +
  '0'.repeat(128);

export function deriveLoginThrottleKey(email, ipAddress = '') {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanIp = String(ipAddress || '').trim() || 'unknown-ip';
  return crypto
    .createHmac('sha256', config.adminAuth.sessionSecret)
    .update(`throttle:${cleanEmail}:${cleanIp}`)
    .digest('hex');
}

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

async function recordFailedLoginAttempt(throttleKey, adminId = null) {
  const now = new Date();
  const lockWindowMs = config.adminAuth.lockoutMs;
  const maxAttempts = config.adminAuth.maxFailedAttempts;

  const current = await AdminLoginThrottle.findOne({ throttleKey }).lean();
  const nextAttempts = (current?.failedAttempts || 0) + 1;
  const shouldLock = nextAttempts >= maxAttempts;
  const lockUntil = shouldLock ? new Date(now.getTime() + lockWindowMs) : null;
  const expiresAt = new Date(now.getTime() + lockWindowMs);

  await AdminLoginThrottle.updateOne(
    { throttleKey },
    {
      $set: {
        failedAttempts: shouldLock ? 0 : nextAttempts,
        lockUntil,
        expiresAt,
      },
    },
    { upsert: true }
  );

  if (adminId) {
    await recordAdminAudit({
      adminId,
      action: shouldLock ? 'LOGIN_LOCKED' : 'LOGIN_FAILED',
      entityType: 'auth',
      summary: shouldLock
        ? 'Per-IP/email login throttled after maximum failed attempts'
        : 'Failed admin login attempt',
    });
  }
}

function deriveSessionIpDigest(ipAddress = '') {
  const cleanIp = String(ipAddress || '').trim();
  if (!cleanIp || !config.adminAuth.sessionSecret) return '';
  return crypto
    .createHmac('sha256', config.adminAuth.sessionSecret)
    .update(`session-ip:${cleanIp}`)
    .digest('hex');
}

async function issueAdminSession({ admin, userAgent = '', ipAddress = '', now = new Date() }) {
  const plainAdmin = typeof admin?.toObject === 'function' ? admin.toObject() : admin;
  const rawSessionToken = crypto.randomBytes(32).toString('hex');
  const sessionHash = hashSessionToken(rawSessionToken);
  const csrfToken = deriveSessionCsrfToken(sessionHash);
  const csrfTokenHash = hashCsrfToken(csrfToken);
  const expiresAt = new Date(Date.now() + config.adminAuth.sessionTtlMs);

  const session = await AdminSession.create({
    sessionHash,
    adminId: plainAdmin._id,
    csrfTokenHash,
    tokenVersion: plainAdmin.tokenVersion ?? 0,
    expiresAt,
    userAgent: String(userAgent || '').slice(0, 160),
    ipAddress: deriveSessionIpDigest(ipAddress),
  });

  return {
    session,
    rawSessionToken,
    csrfToken,
    expiresAt,
    admin: {
      id: String(plainAdmin._id),
      email: plainAdmin.email,
      role: plainAdmin.role,
      lastLoginAt: plainAdmin.lastLoginAt || now,
    },
  };
}

export async function authenticateAdmin({ email, password, userAgent = '', ipAddress = '' }) {
  assertAdminAuthReady();

  const now = new Date();
  const throttleKey = deriveLoginThrottleKey(email, ipAddress);
  const existingThrottle = await AdminLoginThrottle.findOne({ throttleKey }).lean();

  if (existingThrottle?.lockUntil && new Date(existingThrottle.lockUntil) > now) {
    throw new AppError(
      'Too many failed login attempts from this network. Please try again later.',
      429
    );
  }

  const admin = await AdminUser.findOne({ email });

  if (!admin) {
    await verifyPassword(password, DUMMY_PASSWORD_HASH);
    await recordFailedLoginAttempt(throttleKey, null);
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await verifyPassword(password, admin.passwordHash);
  if (!isMatch) {
    await recordFailedLoginAttempt(throttleKey, admin._id);
    throw new AppError('Invalid email or password.', 401);
  }

  // Successful credential check: clear only this IP/email throttle bucket & update lastLoginAt
  await Promise.all([
    AdminLoginThrottle.deleteOne({ throttleKey }),
    AdminUser.updateOne(
      { _id: admin._id },
      {
        $set: {
          lastLoginAt: now,
        },
      }
    ),
  ]);

  const plainAdmin = typeof admin?.toObject === 'function' ? admin.toObject() : admin;
  const issued = await issueAdminSession({
    admin: { ...plainAdmin, lastLoginAt: now },
    userAgent,
    ipAddress,
    now,
  });

  await recordAdminAudit({
    adminId: admin._id,
    action: 'LOGIN_SUCCESS',
    entityType: 'auth',
    entityId: issued.session._id,
    summary: 'Admin signed in successfully',
  });

  return {
    rawSessionToken: issued.rawSessionToken,
    csrfToken: issued.csrfToken,
    expiresAt: issued.expiresAt,
    admin: issued.admin,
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

export async function changeAdminPassword({
  adminId,
  currentPassword,
  newPassword,
  userAgent = '',
  ipAddress = '',
}) {
  assertAdminAuthReady();

  const admin = await AdminUser.findById(adminId).lean();
  if (!admin || admin.role !== 'admin') {
    throw new AppError('Admin access revoked or unavailable.', 401);
  }

  const matches = await verifyPassword(currentPassword, admin.passwordHash);
  if (!matches) {
    await recordAdminAudit({
      adminId: admin._id,
      action: 'PASSWORD_CHANGE_FAILED',
      entityType: 'auth',
      summary: 'Rejected password change due to incorrect current password',
    });
    throw new AppError('Current password is incorrect.', 400);
  }

  const now = new Date();
  const newPasswordHash = await hashPassword(newPassword);
  const nextTokenVersion = (admin.tokenVersion ?? 0) + 1;

  await Promise.all([
    AdminUser.updateOne(
      { _id: admin._id },
      {
        $set: {
          passwordHash: newPasswordHash,
          tokenVersion: nextTokenVersion,
        },
      }
    ),
    AdminSession.updateMany({ adminId: admin._id, revokedAt: null }, { $set: { revokedAt: now } }),
  ]);

  const issued = await issueAdminSession({
    admin: {
      _id: admin._id,
      email: admin.email,
      role: admin.role,
      tokenVersion: nextTokenVersion,
      lastLoginAt: admin.lastLoginAt || now,
    },
    userAgent,
    ipAddress,
    now,
  });

  await recordAdminAudit({
    adminId: admin._id,
    action: 'PASSWORD_CHANGED',
    entityType: 'auth',
    entityId: issued.session._id,
    summary: 'Admin password updated and prior sessions revoked',
  });

  return {
    rawSessionToken: issued.rawSessionToken,
    csrfToken: issued.csrfToken,
    expiresAt: issued.expiresAt,
    admin: issued.admin,
  };
}

export async function revokeAllAdminSessions(adminId) {
  assertAdminAuthReady();

  if (!adminId) {
    throw new AppError('Admin access revoked or unavailable.', 401);
  }

  const now = new Date();
  await Promise.all([
    AdminUser.updateOne({ _id: adminId }, { $inc: { tokenVersion: 1 } }),
    AdminSession.updateMany({ adminId, revokedAt: null }, { $set: { revokedAt: now } }),
  ]);

  await recordAdminAudit({
    adminId,
    action: 'SESSIONS_REVOKED_ALL',
    entityType: 'auth',
    summary: 'All active admin sessions revoked',
  });
}

export function buildSessionCookieHeader(
  rawSessionToken,
  maxAgeMs = config.adminAuth.sessionTtlMs,
  runtimeConfig = config
) {
  const maxAgeSeconds = Math.max(0, Math.floor(maxAgeMs / 1000));
  const sameSite = runtimeConfig.adminAuth.cookieSameSite;
  const sameSiteValue = sameSite.charAt(0).toUpperCase() + sameSite.slice(1);
  const parts = [
    `${runtimeConfig.adminAuth.cookieName}=${encodeURIComponent(rawSessionToken)}`,
    'HttpOnly',
    'Path=/api/admin',
    `Max-Age=${maxAgeSeconds}`,
    `SameSite=${sameSiteValue}`,
  ];

  if (runtimeConfig.isStrictProd || sameSite === 'none') {
    parts.push('Secure');
  }

  return parts.join('; ');
}

export function buildClearSessionCookieHeader(runtimeConfig = config) {
  const sameSite = runtimeConfig.adminAuth.cookieSameSite;
  const sameSiteValue = sameSite.charAt(0).toUpperCase() + sameSite.slice(1);
  const parts = [
    `${runtimeConfig.adminAuth.cookieName}=`,
    'HttpOnly',
    'Path=/api/admin',
    'Max-Age=0',
    `SameSite=${sameSiteValue}`,
  ];

  if (runtimeConfig.isStrictProd || sameSite === 'none') {
    parts.push('Secure');
  }

  return parts.join('; ');
}
