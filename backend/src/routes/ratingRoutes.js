import { Router } from 'express';
import { fetchRatings, postRating } from '../controllers/ratingController.js';
import { analyticsReadLimiter, ratingRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/', analyticsReadLimiter, fetchRatings);
router.post('/', ratingRateLimiter, postRating);

export default router;
