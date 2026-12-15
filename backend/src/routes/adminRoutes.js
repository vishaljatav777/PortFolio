import { Router } from 'express';
import adminAuthRoutes from './adminAuthRoutes.js';
import { adminApiRateLimiter } from '../middleware/rateLimiter.js';
import { requireAdminAuth, requireAdminCsrf, requireAdminOrigin } from '../middleware/adminAuthMiddleware.js';
import { getOverview } from '../controllers/adminOverviewController.js';
import {
  achievementsController,
  createAdminProject,
  deleteAdminContact,
  deleteAdminProject,
  deleteAdminRating,
  educationController,
  experienceController,
  faqsController,
  getAdminContacts,
  getAdminProfile,
  getAdminProjects,
  getAdminRatings,
  getAdminResume,
  saveAdminProfile,
  saveAdminResume,
  skillsController,
  updateAdminContactStatus,
  updateAdminProject,
  updateAdminRatingModeration,
} from '../controllers/adminCmsController.js';
import { AppError } from '../utils/AppError.js';

const router = Router();

function mountEntityCrud(targetRouter, basePath, ctrl) {
  targetRouter.get(basePath, ctrl.list);
  targetRouter.post(basePath, ctrl.create);
  targetRouter.put(`${basePath}/:id`, ctrl.update);
  targetRouter.patch(`${basePath}/:id`, ctrl.update);
  targetRouter.delete(`${basePath}/:id`, ctrl.remove);
}

router.use(adminApiRateLimiter);
router.use('/auth', adminAuthRoutes);

// All non-auth /api/admin/* endpoints fail closed unless authenticated + origin + CSRF verified
router.use(requireAdminAuth, requireAdminOrigin, requireAdminCsrf);

router.get('/overview', getOverview);

// Profile & Resume singletons
router.get('/profile', getAdminProfile);
router.put('/profile', saveAdminProfile);

router.get('/resume', getAdminResume);
router.put('/resume', saveAdminResume);

// Projects CRUD (supports _id or slug)
router.get('/projects', getAdminProjects);
router.post('/projects', createAdminProject);
router.put('/projects/:id', updateAdminProject);
router.patch('/projects/:id', updateAdminProject);
router.delete('/projects/:id', deleteAdminProject);

// Structured collections CRUD
mountEntityCrud(router, '/skills', skillsController);
mountEntityCrud(router, '/education', educationController);
mountEntityCrud(router, '/experience', experienceController);
mountEntityCrud(router, '/achievements', achievementsController);
mountEntityCrud(router, '/faqs', faqsController);

// Inbox & Ratings moderation
router.get('/contacts', getAdminContacts);
router.patch('/contacts/:id', updateAdminContactStatus);
router.delete('/contacts/:id', deleteAdminContact);

router.get('/ratings', getAdminRatings);
router.patch('/ratings/:id', updateAdminRatingModeration);
router.delete('/ratings/:id', deleteAdminRating);

router.all('*', (_req, _res, next) => {
  next(new AppError('Admin endpoint not found.', 404));
});

export default router;
