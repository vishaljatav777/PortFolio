const LOCAL_DEV_ORIGINS = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
]);

/**
 * Extracts the browser Origin header (falling back to Referer origin when absent).
 * Returns '__invalid_origin__' for malformed Referer values so callers fail closed.
 */
export function extractRequestOrigin(req) {
  const rawOrigin = typeof req?.get === 'function' ? req.get('origin') : req?.headers?.origin;
  if (typeof rawOrigin === 'string' && rawOrigin.trim()) {
    return rawOrigin.trim();
  }

  const rawReferer = typeof req?.get === 'function' ? req.get('referer') : req?.headers?.referer;
  if (typeof rawReferer === 'string' && rawReferer.trim()) {
    try {
      return new URL(rawReferer.trim()).origin;
    } catch {
      return '__invalid_origin__';
    }
  }

  return '';
}

/**
 * Evaluates whether a request origin matches the active strict CORS allowlist.
 */
export function isOriginAllowed(origin, runtimeConfig) {
  if (!origin) return true;
  if (origin === '__invalid_origin__' || origin === 'null') return false;

  if (runtimeConfig.isStrictProd) {
    return runtimeConfig.corsOrigin.some(
      (allowedOrigin) => allowedOrigin !== '*' && origin === allowedOrigin
    );
  }

  if (LOCAL_DEV_ORIGINS.has(origin)) {
    return true;
  }

  return runtimeConfig.corsOrigin.some(
    (allowedOrigin) => allowedOrigin === '*' || origin === allowedOrigin
  );
}
