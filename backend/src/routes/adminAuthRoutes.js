import { Router } from 'express';
import {
  changeAdminPasswordController,
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
  revokeAllAdminSessionsController,
} from '../controllers/adminAuthController.js';
import {
  requireAdminAuth,
  requireAdminCsrf,
  requireAdminOrigin,
} from '../middleware/adminAuthMiddleware.js';
import { adminLoginRateLimiter } from '../middleware/rateLimiter.js';
import { AppError } from '../utils/AppError.js';

const router = Router();

router.post('/login', adminLoginRateLimiter, requireAdminOrigin, loginAdmin);
router.get('/me', requireAdminAuth, getCurrentAdmin);
router.post('/logout', requireAdminAuth, requireAdminOrigin, requireAdminCsrf, logoutAdmin);
router.post(
  '/change-password',
  requireAdminAuth,
  requireAdminOrigin,
  requireAdminCsrf,
  changeAdminPasswordController
);
router.post(
  '/revoke-all',
  requireAdminAuth,
  requireAdminOrigin,
  requireAdminCsrf,
  revokeAllAdminSessionsController
);

router.all('*', (_req, _res, next) => {
  next(new AppError('Resource not found', 404));
});

export default router;
