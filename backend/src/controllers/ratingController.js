import { getRatingAggregate, submitWebsiteRating } from '../services/ratingService.js';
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
    const fallbackSignature = `${req.ip || ''}:${req.get('user-agent') || ''}`;
    const result = await submitWebsiteRating(validated, fallbackSignature);

    res.status(201).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
}
