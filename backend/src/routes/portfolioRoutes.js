import { Router } from 'express';
import { getPublicPortfolio } from '../controllers/portfolioController.js';

const router = Router();

router.get('/', getPublicPortfolio);

export default router;
