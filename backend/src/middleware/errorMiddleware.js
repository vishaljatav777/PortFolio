import { config } from '../config/env.js';
import { logger } from '../utils/logger.js';

function normalizeError(err) {
  if (!err) {
    return { statusCode: 500, isOperational: false, status: 'error', message: 'Internal Server Error' };
  }

  if (err.name === 'CastError') {
    return {
      statusCode: 400,
      isOperational: true,
      status: 'fail',
      message: 'Invalid identifier format.',
    };
  }

  if (err.name === 'ValidationError') {
    const firstIssue = Object.values(err.errors || {})[0];
    return {
      statusCode: 400,
      isOperational: true,
      status: 'fail',
      message: firstIssue?.message || 'Validation failed for submitted data.',
    };
  }

  if (err.type === 'entity.parse.failed') {
    return {
      statusCode: 400,
      isOperational: true,
      status: 'fail',
      message: 'Invalid JSON request payload.',
    };
  }

  if (err.type === 'entity.too.large') {
    return {
      statusCode: 413,
      isOperational: true,
      status: 'fail',
      message: 'Request payload exceeds maximum allowed size.',
    };
  }

  return {
    statusCode: err.statusCode || 500,
    isOperational: Boolean(err.isOperational),
    status: err.status || 'error',
    message: err.message || 'Internal Server Error',
  };
}

export function errorHandler(err, req, res, _next) {
  const normalized = normalizeError(err);
  const { statusCode, isOperational, status, message } = normalized;
  const allowDevDiagnostics = !config.isStrictProd && config.env === 'development';

  if (statusCode >= 500 && !isOperational) {
    logger.error('Unhandled Application Error:', err);
  } else if (statusCode >= 500) {
    logger.warn(`Operational Server Error (${statusCode}):`, message);
  }

  const publicMessage =
    !allowDevDiagnostics && !isOperational && statusCode >= 500
      ? 'Internal Server Error'
      : message;

  res.status(statusCode).json({
    success: false,
    status,
    message: publicMessage,
    ...(allowDevDiagnostics && err?.stack ? { stack: err.stack } : {}),
  });
}
