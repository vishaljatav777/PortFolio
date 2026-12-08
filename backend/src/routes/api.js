import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import projectRoutes from './projectRoutes.js';
import contactRoutes from './contactRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import ratingRoutes from './ratingRoutes.js';
import portfolioRoutes from './portfolioRoutes.js';
import adminRoutes from './adminRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/projects', projectRoutes);
router.use('/contact', contactRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/ratings', ratingRoutes);
router.use('/portfolio', portfolioRoutes);
router.use('/admin', adminRoutes);

export default router;
