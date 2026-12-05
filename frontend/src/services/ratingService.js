import { apiClient } from './api';
import { getAnonymousVisitorId } from './analyticsService';

const RATED_STORAGE_KEY = 'portfolio_submitted_rating';

export const RATING_DESCRIPTIONS = {
  1: 'Needs improvement.',
  2: 'Below expectations.',
  3: 'Good.',
  4: 'Very good.',
  5: 'Excellent.',
};

export const FEEDBACK_MAX_LENGTH = 500;

export function getSavedRatingSelection() {
  if (typeof window === 'undefined') return null;
  try {
    const val = Number(window.localStorage.getItem(RATED_STORAGE_KEY));
    return Number.isInteger(val) && val >= 1 && val <= 5 ? val : null;
  } catch {
    return null;
  }
}

function saveLocalRatingSelection(rating) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RATED_STORAGE_KEY, String(rating));
  } catch {
    // Ignore storage errors in restricted private contexts
  }
}

export async function fetchPortfolioRatings() {
  const response = await apiClient('/ratings', { method: 'GET' });
  return (
    response?.data || {
      averageRating: 0,
      totalRatings: 0,
      distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    }
  );
}

export async function submitPortfolioRating({ rating, feedback = '', website = '' }) {
  const visitorId = getAnonymousVisitorId();
  const response = await apiClient('/ratings', {
    method: 'POST',
    body: JSON.stringify({
      rating,
      feedback: String(feedback || '').trim(),
      visitorId,
      website,
    }),
  });

  saveLocalRatingSelection(rating);
  return response;
}
