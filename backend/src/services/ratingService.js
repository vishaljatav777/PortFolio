import crypto from 'node:crypto';
import { config } from '../config/env.js';
import { isDbConnected } from '../config/db.js';
import { WebsiteRating } from '../models/WebsiteRating.js';
import { AppError } from '../utils/AppError.js';
import { hashAnonymousToken } from './analyticsService.js';

export const RATING_COOKIE_NAME = 'portfolio_rater_id';
export const MAX_RATINGS_PER_IP_24H = 3;
const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;
const DAY_WINDOW_MS = 24 * 60 * 60 * 1000;
const TOKEN_ID_REGEX = /^[a-f0-9]{32}$/;

function createEmptyDistribution() {
  return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
}

function assertRatingsDb() {
  if (!isDbConnected()) {
    throw new AppError('Ratings service is temporarily unavailable.', 503);
  }
}

function assertRatingsWriteReady() {
  assertRatingsDb();
  if (!config.hasValidAnalyticsSalt || !config.analyticsSalt) {
    throw new AppError('Ratings service is temporarily unavailable.', 503);
  }
}

export function createSignedRaterCookieValue(raterTokenId) {
  const sig = hashAnonymousToken('rating-cookie-sig', raterTokenId);
  return `${raterTokenId}.${sig}`;
}

export function verifySignedRaterCookieValue(rawCookie) {
  if (typeof rawCookie !== 'string' || !rawCookie.includes('.')) return '';
  if (!config.hasValidAnalyticsSalt || !config.analyticsSalt) return '';

  const [tokenId, providedSig] = rawCookie.split('.');
  if (!tokenId || !providedSig || !TOKEN_ID_REGEX.test(tokenId) || !/^[a-f0-9]{64}$/.test(providedSig)) {
    return '';
  }

  const expectedSig = hashAnonymousToken('rating-cookie-sig', tokenId);
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return '';
  }

  return tokenId;
}

export function buildRaterCookieHeader(signedValue) {
  const sameSite = config.adminAuth?.cookieSameSite || 'lax';
  const sameSiteValue = sameSite.charAt(0).toUpperCase() + sameSite.slice(1);
  const parts = [
    `${RATING_COOKIE_NAME}=${encodeURIComponent(signedValue)}`,
    'HttpOnly',
    'Path=/api/ratings',
    `Max-Age=${ONE_YEAR_SECONDS}`,
    `SameSite=${sameSiteValue}`,
  ];

  if (config.isStrictProd || sameSite === 'none') {
    parts.push('Secure');
  }

  return parts.join('; ');
}

export async function getRatingAggregate() {
  assertRatingsDb();

  const grouped = await WebsiteRating.aggregate([
    {
      $match: {
        moderationStatus: { $ne: 'rejected' },
      },
    },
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

export async function submitWebsiteRating(validatedData, context = {}) {
  if (validatedData?.isSpam) {
    return {
      success: true,
      message: 'Thank you for rating my portfolio!',
      data: isDbConnected()
        ? await getRatingAggregate()
        : { averageRating: 0, totalRatings: 0, distribution: createEmptyDistribution() },
    };
  }

  assertRatingsWriteReady();

  const normalizedContext =
    typeof context === 'string' ? { clientIp: context } : context || {};
  const cleanIp = String(normalizedContext.clientIp || '').trim();
  const raterCookieValue = String(normalizedContext.raterCookieValue || '');

  const { rating, feedback } = validatedData;
  const verifiedCookieTokenId = verifySignedRaterCookieValue(raterCookieValue);
  const ipHash = cleanIp ? hashAnonymousToken('rating-ip', cleanIp) : '';

  let raterTokenId = verifiedCookieTokenId;
  let setCookieHeader = '';

  if (!raterTokenId) {
    if (ipHash) {
      const windowStart = new Date(Date.now() - DAY_WINDOW_MS);
      const recentCount = await WebsiteRating.countDocuments({
        ipHash,
        createdAt: { $gte: windowStart },
      });
      if (recentCount >= MAX_RATINGS_PER_IP_24H) {
        throw new AppError(
          'Too many rating submissions from this network recently. Please try again later.',
          429
        );
      }
    }

    raterTokenId = crypto.randomBytes(16).toString('hex');
    const signedValue = createSignedRaterCookieValue(raterTokenId);
    setCookieHeader = buildRaterCookieHeader(signedValue);
  }

  const raterHash = hashAnonymousToken('rating-cookie', raterTokenId);

  try {
    await WebsiteRating.create({
      rating,
      feedback,
      moderationStatus: 'pending',
      raterHash,
      ipHash,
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
    setCookieHeader,
  };
}
