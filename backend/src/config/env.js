import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load single root .env file
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const env = process.env.NODE_ENV || 'development';
const parsedCorsOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const config = {
  env,
  isProduction: env === 'production',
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
  analyticsSalt: process.env.ANALYTICS_SALT || 'portfolio-privacy-salt-v1',
};

