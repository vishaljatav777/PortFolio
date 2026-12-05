import { isDbConnected } from '../config/db.js';
import { WebsiteRating } from '../models/WebsiteRating.js';
import { AppError } from '../utils/AppError.js';
import { hashAnonymousToken } from './analyticsService.js';

function createEmptyDistribution() {
  return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
}

function assertRatingsDb() {
  if (!isDbConnected()) {
    throw new AppError('Ratings service is temporarily unavailable.', 503);
  }
}

export async function getRatingAggregate() {
  assertRatingsDb();

  const grouped = await WebsiteRating.aggregate([
    {
      $group: {
        _id: '$rating',
        count: { $sum: 1 },
      },
    },
  ]);

  const distribution = createEmptyDistribution();
  let totalRatings = 0;
  let weightedSum = 0;

  for (const row of grouped) {
    const star = Number(row._id);
    const count = Number(row.count) || 0;
    if (star >= 1 && star <= 5) {
      distribution[star] = count;
      totalRatings += count;
      weightedSum += star * count;
    }
  }

  const averageRating = totalRatings > 0 ? Math.round((weightedSum / totalRatings) * 10) / 10 : 0;

  return {
    averageRating,
    totalRatings,
    distribution,
  };
}

export async function submitWebsiteRating(validatedData, fallbackClientSignature = '') {
  if (validatedData?.isSpam) {
    return {
      success: true,
      message: 'Thank you for rating my portfolio!',
      data: isDbConnected()
        ? await getRatingAggregate()
        : { averageRating: 0, totalRatings: 0, distribution: createEmptyDistribution() },
    };
  }

  assertRatingsDb();

  const { rating, feedback, visitorId } = validatedData;
  const raterSource = visitorId || fallbackClientSignature || 'anonymous-client';
  const raterHash = hashAnonymousToken('rating', raterSource);

  try {
    await WebsiteRating.create({
      rating,
      feedback,
      moderationStatus: 'pending',
      raterHash,
    });
  } catch (err) {
    if (err?.code === 11000) {
      throw new AppError(
        'You have already submitted a rating for this portfolio. Thank you!',
        409
      );
    }
    throw err;
  }

  const stats = await getRatingAggregate();

  return {
    success: true,
    message: 'Thank you! Your rating has been recorded.',
    data: stats,
  };
}
