import { Router } from 'express';
import {
  fetchVisitors,
  heartbeatSession,
  registerVisit,
} from '../controllers/analyticsController.js';
import { analyticsReadLimiter, analyticsWriteLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/visitors', analyticsReadLimiter, fetchVisitors);
router.post('/visit', analyticsWriteLimiter, registerVisit);
router.post('/heartbeat', analyticsWriteLimiter, heartbeatSession);

export default router;
