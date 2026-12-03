import { isDbConnected } from '../config/db.js';

export function getHealth(req, res) {
  res.status(200).json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    database: isDbConnected() ? 'connected' : 'disconnected',
  });
}

