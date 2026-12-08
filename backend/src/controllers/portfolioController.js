import { getPublicPortfolioContent } from '../services/portfolioContentService.js';

export async function getPublicPortfolio(req, res, next) {
  try {
    const data = await getPublicPortfolioContent();
    res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
}
