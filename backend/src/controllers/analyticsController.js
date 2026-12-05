import {
  getVisitorStats,
  recordVisit,
  refreshHeartbeat,
} from '../services/analyticsService.js';
import { validateVisitPayload } from '../validators/analyticsValidator.js';

export async function fetchVisitors(req, res, next) {
  try {
    const stats = await getVisitorStats();
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
}

export async function registerVisit(req, res, next) {
  try {
    const { sessionId, visitorId } = validateVisitPayload(req.body);
    const userAgent = req.get('user-agent') || '';
    const result = await recordVisit({ sessionId, visitorId, userAgent });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function heartbeatSession(req, res, next) {
  try {
    const { sessionId, visitorId } = validateVisitPayload(req.body);
    const userAgent = req.get('user-agent') || '';
    const stats = await refreshHeartbeat({ sessionId, visitorId, userAgent });

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
}
