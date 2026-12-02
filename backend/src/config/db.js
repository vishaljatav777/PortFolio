import mongoose from 'mongoose';
import { config } from './env.js';
import { logger } from '../utils/logger.js';

let listenersRegistered = false;

function registerConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    logger.info(`MongoDB connected: ${mongoose.connection.host}`);
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected.');
  });

  mongoose.connection.on('reconnected', () => {
    logger.info('MongoDB reconnected.');
  });

  mongoose.connection.on('error', (err) => {
    logger.error('MongoDB connection error:', err.message);
  });
}

export async function connectDB() {
  if (!config.mongodbUri) {
    logger.info('MONGODB_URI not configured. Backend running in fallback mode.');
    return false;
  }

  registerConnectionListeners();

  try {
    await mongoose.connect(config.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
      maxPoolSize: 10,
    });
    return true;
  } catch (error) {
    logger.warn('Failed to connect to MongoDB. Running in fallback mode:', error.message);
    return false;
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    logger.info('MongoDB connection closed.');
  }
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

