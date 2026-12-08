import { getAdminOverviewStats } from '../services/portfolioContentService.js';

export async function getOverview(req, res, next) {
  try {
    const overview = await getAdminOverviewStats();
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      success: true,
      data: overview,
    });
  } catch (error) {
    next(error);
  }
}
