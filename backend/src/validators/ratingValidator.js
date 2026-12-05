import { AppError } from '../utils/AppError.js';
import { escapeHtml, stripControlChars } from '../utils/sanitize.js';

export const RATING_LIMITS = {
  MIN: 1,
  MAX: 5,
  FEEDBACK_MAX: 500,
};

const ANON_TOKEN_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;

export function validateRatingInput(payload = {}) {
  const { rating, feedback, visitorId, website } = payload || {};

  // Honeypot trap: automated bots receive a clean response without saving
  if (typeof website === 'string' && website.trim().length > 0) {
    return { isSpam: true };
  }

  const parsedRating = Number(rating);
  if (
    !Number.isInteger(parsedRating) ||
    parsedRating < RATING_LIMITS.MIN ||
    parsedRating > RATING_LIMITS.MAX
  ) {
    throw new AppError('Please select a star rating between 1 and 5.', 400);
  }

  let sanitizedFeedback = '';
  if (typeof feedback === 'string') {
    const cleaned = stripControlChars(feedback, { preserveNewlines: true }).trim();
    if (cleaned.length > RATING_LIMITS.FEEDBACK_MAX) {
      throw new AppError(
        `Feedback comment cannot exceed ${RATING_LIMITS.FEEDBACK_MAX} characters.`,
        400
      );
    }
    sanitizedFeedback = cleaned ? escapeHtml(cleaned) : '';
  }

  const normalizedVisitor =
    typeof visitorId === 'string' && ANON_TOKEN_REGEX.test(visitorId.trim())
      ? visitorId.trim()
      : '';

  return {
    isSpam: false,
    rating: parsedRating,
    feedback: sanitizedFeedback,
    visitorId: normalizedVisitor,
  };
}
