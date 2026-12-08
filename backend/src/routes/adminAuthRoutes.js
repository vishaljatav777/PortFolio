import { Router } from 'express';
import {
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
} from '../controllers/adminAuthController.js';
import { requireAdminAuth, requireAdminCsrf } from '../middleware/adminAuthMiddleware.js';
import { adminLoginRateLimiter } from '../middleware/rateLimiter.js';
import { AppError } from '../utils/AppError.js';

const router = Router();

router.post('/login', adminLoginRateLimiter, loginAdmin);
router.get('/me', requireAdminAuth, getCurrentAdmin);
router.post('/logout', requireAdminAuth, requireAdminCsrf, logoutAdmin);

router.all('*', (_req, _res, next) => {
  next(new AppError('Resource not found', 404));
});

export default router;
