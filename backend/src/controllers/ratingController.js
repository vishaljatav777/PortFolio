import { parseCookieHeader } from '../middleware/adminAuthMiddleware.js';
import {
  getRatingAggregate,
  RATING_COOKIE_NAME,
  submitWebsiteRating,
} from '../services/ratingService.js';
import { validateRatingInput } from '../validators/ratingValidator.js';

export async function fetchRatings(req, res, next) {
  try {
    const stats = await getRatingAggregate();
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
}

export async function postRating(req, res, next) {
  try {
    const validated = validateRatingInput(req.body);
    const cookies = parseCookieHeader(req.headers.cookie);
    const clientIp = req.ip || req.socket?.remoteAddress || '';
    const result = await submitWebsiteRating(validated, {
      clientIp,
      raterCookieValue: cookies[RATING_COOKIE_NAME] || '',
    });

    if (result.setCookieHeader) {
      res.setHeader('Set-Cookie', result.setCookieHeader);
    }

    res.status(201).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
}
