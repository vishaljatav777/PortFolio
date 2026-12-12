import { extractRequestOrigin, isOriginAllowed } from '../utils/corsOrigin.js';
import { config } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import {
  hashCsrfToken,
  safeEqualHex,
  verifyAdminSessionToken,
} from '../services/adminAuthService.js';

export function parseCookieHeader(cookieHeader = '') {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return cookies;

  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const rawValue = part.slice(eqIndex + 1).trim();
    try {
      cookies[key] = decodeURIComponent(rawValue);
    } catch {
      cookies[key] = rawValue;
    }
  }

  return cookies;
}

export async function requireAdminAuth(req, res, next) {
  try {
    const cookies = parseCookieHeader(req.headers.cookie);
    const rawSessionToken = cookies[config.adminAuth.cookieName];

    const verified = await verifyAdminSessionToken(rawSessionToken);
    req.admin = verified.admin;
    req.adminSession = verified.session;
    req.adminCsrfToken = verified.csrfToken;
    next();
  } catch (err) {
    next(err);
  }
}

const SAFE_HTTP_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function requireAdminOrigin(req, _res, next) {
  if (SAFE_HTTP_METHODS.has(req.method)) {
    next();
    return;
  }

  const origin = extractRequestOrigin(req);
  if (!origin) {
    next();
    return;
  }

  if (!isOriginAllowed(origin, config)) {
    next(new AppError('Origin validation failed. Untrusted request origin.', 403));
    return;
  }

  next();
}

export function requireAdminCsrf(req, res, next) {
  if (SAFE_HTTP_METHODS.has(req.method)) {
    next();
    return;
  }

  const providedToken = req.get('X-CSRF-Token');
  const expectedHash = req.adminSession?.csrfTokenHash || '';

  if (!providedToken || !expectedHash) {
    next(new AppError('CSRF validation failed. Missing security token.', 403));
    return;
  }

  const providedHash = hashCsrfToken(providedToken);
  if (!safeEqualHex(providedHash, expectedHash)) {
    next(new AppError('CSRF validation failed. Invalid security token.', 403));
    return;
  }

  next();
}
