import rateLimit from 'express-rate-limit';
import { config } from '../config/env.js';

export const contactRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: 10, // Max 10 contact submissions per 15 minutes per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many contact submissions from this IP. Please try again later.',
  },
});

export const apiRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  // Dedicated limiters govern analytics polling and authenticated admin operations
  skip: (req) => req.path.startsWith('/analytics') || req.path.startsWith('/admin'),
  message: {
    success: false,
    message: 'Too many requests. Please slow down.',
  },
});

export const analyticsReadLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many analytics requests. Please try again shortly.',
  },
});

export const analyticsWriteLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: 90,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many analytics updates. Please slow down.',
  },
});

export const ratingRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many rating submissions from this network. Please try again later.',
  },
});

export const adminLoginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
});

export const adminApiRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: 160,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many admin requests. Please slow down.',
  },
});
