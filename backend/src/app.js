import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/env.js';
import apiRouter from './routes/api.js';
import { errorHandler } from './middleware/errorMiddleware.js';
import { requestLogger } from './middleware/requestLogger.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { AppError } from './utils/AppError.js';
import { extractRequestOrigin, isOriginAllowed as checkOriginAllowed } from './utils/corsOrigin.js';

export { extractRequestOrigin };

export function isOriginAllowed(origin, runtimeConfig = config) {
  return checkOriginAllowed(origin, runtimeConfig);
}

const app = express();

// Trust proxy for rate limiting behind reverse proxies (e.g. Render, Vercel -> Render)
app.set('trust proxy', config.trustProxyHops);

// Security Headers
app.use(helmet());

// HTTP Access Logging
app.use(requestLogger);

// Strict CORS Configuration (zero arbitrary origin reflection in production/hosted environments)
const corsOptions = {
  origin: (origin, callback) => {
    if (isOriginAllowed(origin, config)) {
      callback(null, true);
    } else {
      callback(new AppError('CORS policy does not allow access from this origin.', 403));
    }
  },
  credentials: !config.corsOrigin.includes('*'),
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
};

app.use(cors(corsOptions));

// Larger JSON limit strictly scoped to admin CMS endpoints; tight 10kb limit on public routes
app.use('/api/admin', express.json({ limit: '100kb' }));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Global Rate Limiting
app.use('/api', apiRateLimiter);

// Mount API routes
app.use('/api', apiRouter);

// Root Health / Status endpoint (without exposing internal route map)
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
  });
});

// 404 Route Handler
app.all('*', (req, res, next) => {
  next(new AppError('Resource not found', 404));
});

// Centralized Error Handling Middleware
app.use(errorHandler);

export default app;
