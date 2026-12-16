import crypto from 'node:crypto';
import { config } from '../config/env.js';
import { isDbConnected } from '../config/db.js';
import { VisitorIdentity } from '../models/VisitorIdentity.js';
import { VisitorSession } from '../models/VisitorSession.js';
import { VisitorStat } from '../models/VisitorStat.js';
import { AppError } from '../utils/AppError.js';
import { isAutomatedBotRequest } from '../validators/analyticsValidator.js';

const ACTIVE_WINDOW_MS = 180 * 1000;

export function hashAnonymousToken(namespace, rawToken) {
  if (!config.hasValidAnalyticsSalt || !config.analyticsSalt) {
    throw new AppError('Analytics service is temporarily unavailable.', 503);
  }
  return crypto
    .createHmac('sha256', config.analyticsSalt)
    .update(`${namespace}:${String(rawToken || '')}`)
    .digest('hex');
}

function assertAnalyticsDb() {
  if (!isDbConnected()) {
    throw new AppError('Analytics service is temporarily unavailable.', 503);
  }
}

function assertAnalyticsWriteReady() {
  assertAnalyticsDb();
  if (!config.hasValidAnalyticsSalt || !config.analyticsSalt) {
    throw new AppError('Analytics service is temporarily unavailable.', 503);
  }
}

export async function getVisitorStats() {
  assertAnalyticsDb();

  const cutoff = new Date(Date.now() - ACTIVE_WINDOW_MS);
  const [statDoc, activeVisitors] = await Promise.all([
    VisitorStat.findOne({ key: 'portfolio' }).lean(),
    VisitorSession.countDocuments({ lastActiveAt: { $gte: cutoff } }),
  ]);

  return {
    totalVisits: statDoc?.totalVisits || 0,
    uniqueVisitors: statDoc?.uniqueVisitors || 0,
    activeVisitors: activeVisitors || 0,
    approximate: true,
  };
}

export async function recordVisit({ sessionId, visitorId, userAgent = '' }) {
  assertAnalyticsWriteReady();

  if (isAutomatedBotRequest(userAgent)) {
    const current = await getVisitorStats();
    return { counted: false, ...current };
  }

  const now = new Date();
  const sessionHash = hashAnonymousToken('session', sessionId);
  const visitorHash = hashAnonymousToken('visitor', visitorId);

  // Upsert session: increment totalVisits ONLY when this sessionHash is genuinely new
  const sessionResult = await VisitorSession.updateOne(
    { sessionHash },
    {
      $setOnInsert: { sessionHash, visitorHash },
      $set: { lastActiveAt: now },
    },
    { upsert: true }
  );

  const isNewSession = Number(sessionResult?.upsertedCount || 0) > 0;
  let statDoc;

  if (isNewSession) {
    const identityResult = await VisitorIdentity.updateOne(
      { visitorHash },
      {
        $setOnInsert: { visitorHash, firstVisitAt: now },
        $set: { lastVisitAt: now },
      },
      { upsert: true }
    );
    const isNewUnique = Number(identityResult?.upsertedCount || 0) > 0;

    statDoc = await VisitorStat.findOneAndUpdate(
      { key: 'portfolio' },
      {
        $inc: {
          totalVisits: 1,
          uniqueVisitors: isNewUnique ? 1 : 0,
        },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    ).lean();
  } else {
    statDoc = await VisitorStat.findOne({ key: 'portfolio' }).lean();
  }

  const cutoff = new Date(Date.now() - ACTIVE_WINDOW_MS);
  const activeVisitors = await VisitorSession.countDocuments({ lastActiveAt: { $gte: cutoff } });

  return {
    counted: isNewSession,
    totalVisits: statDoc?.totalVisits || 0,
    uniqueVisitors: statDoc?.uniqueVisitors || 0,
    activeVisitors: activeVisitors || 0,
    approximate: true,
  };
}

export async function refreshHeartbeat({ sessionId, visitorId, userAgent = '' }) {
  assertAnalyticsWriteReady();

  if (!isAutomatedBotRequest(userAgent)) {
    const now = new Date();
    const sessionHash = hashAnonymousToken('session', sessionId);
    const visitorHash = hashAnonymousToken('visitor', visitorId);

    await VisitorSession.updateOne(
      { sessionHash },
      { $set: { visitorHash, lastActiveAt: now } },
      { upsert: true }
    );
  }

  return getVisitorStats();
}
