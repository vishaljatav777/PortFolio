import { config } from '../config/env.js';
import { logger } from '../utils/logger.js';

export function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const isOperational = Boolean(err.isOperational);
  const isDev = config.env === 'development';

  if (statusCode >= 500 && !isOperational) {
    logger.error('Unhandled Application Error:', err);
  } else if (statusCode >= 500) {
    logger.warn(`Operational Server Error (${statusCode}):`, err.message);
  }

  const publicMessage =
    !isDev && !isOperational && statusCode >= 500
      ? 'Internal Server Error'
      : err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    status: err.status || 'error',
    message: publicMessage,
    ...(isDev && { stack: err.stack }),
  });
}

