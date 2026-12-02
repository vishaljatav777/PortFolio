import { logger } from '../utils/logger.js';

/**
 * Lightweight HTTP access logger (omits request bodies and headers to avoid leaking PII/secrets).
 */
export function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    logger.info(`${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs.toFixed(1)}ms`);
  });

  next();
}
