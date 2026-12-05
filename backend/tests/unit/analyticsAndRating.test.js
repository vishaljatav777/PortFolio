import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import {
  isAutomatedBotRequest,
  validateVisitPayload,
} from '../../src/validators/analyticsValidator.js';
import { RATING_LIMITS, validateRatingInput } from '../../src/validators/ratingValidator.js';
import {
  getVisitorStats,
  hashAnonymousToken,
  recordVisit,
  refreshHeartbeat,
} from '../../src/services/analyticsService.js';
import { getRatingAggregate, submitWebsiteRating } from '../../src/services/ratingService.js';
import { VisitorSession } from '../../src/models/VisitorSession.js';
import { VisitorIdentity } from '../../src/models/VisitorIdentity.js';
import { VisitorStat } from '../../src/models/VisitorStat.js';
import { WebsiteRating } from '../../src/models/WebsiteRating.js';

describe('Visitor Analytics & Website Rating Unit Suite', () => {
  const originalReadyStateDesc = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');

  afterEach(() => {
    if (originalReadyStateDesc) {
      Object.defineProperty(mongoose.connection, 'readyState', originalReadyStateDesc);
    }
  });

  it('validates anonymous identifiers, rejects invalid tokens, and identifies bot user agents', () => {
    const valid = validateVisitPayload({
      sessionId: 's_abc123456789',
      visitorId: 'v_xyz987654321',
    });
    assert.equal(valid.sessionId, 's_abc123456789');
    assert.equal(valid.visitorId, 'v_xyz987654321');

    assert.throws(() => validateVisitPayload({ sessionId: 'short', visitorId: 'v_12345678' }), {
      statusCode: 400,
    });
    assert.throws(
      () => validateVisitPayload({ sessionId: 's_12345678', visitorId: '<script>' }),
      { statusCode: 400 }
    );

    assert.equal(isAutomatedBotRequest('Googlebot/2.1 (+http://www.google.com/bot.html)'), true);
    assert.equal(isAutomatedBotRequest('curl/8.4.0'), true);
    assert.equal(
      isAutomatedBotRequest(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36'
      ),
      false
    );
  });

  it('hashes visitor tokens irreversibly and configures TTL expiry on VisitorSession', () => {
    const hashed = hashAnonymousToken('visitor', '192.168.1.42');
    assert.equal(hashed.length, 64);
    assert.notEqual(hashed.includes('192.168.1.42'), true);

    const ttlIndex = VisitorSession.schema
      .indexes()
      .find(([, opts]) => opts && typeof opts.expireAfterSeconds === 'number');
    assert.ok(ttlIndex);
    assert.equal(ttlIndex[1].expireAfterSeconds, 180);
  });

  it('validates rating range, strips/escapes XSS payloads, and catches honeypot spam', () => {
    const clean = validateRatingInput({
      rating: 5,
      feedback: '<b>Sleek</b>\u0007 craftsmanship & speed!',
      visitorId: 'v_abcdef1234',
    });
    assert.equal(clean.isSpam, false);
    assert.equal(clean.rating, 5);
    assert.equal(clean.feedback.includes('<script>'), false);
    assert.equal(clean.feedback.includes('&lt;b&gt;Sleek&lt;/b&gt;'), true);

    const spam = validateRatingInput({
      rating: 5,
      feedback: 'Buy stuff',
      website: 'https://spam.invalid',
    });
    assert.equal(spam.isSpam, true);

    assert.throws(() => validateRatingInput({ rating: 0 }), { statusCode: 400 });
    assert.throws(() => validateRatingInput({ rating: 6 }), { statusCode: 400 });
    assert.throws(() => validateRatingInput({ rating: 3.5 }), { statusCode: 400 });
    assert.throws(
      () => validateRatingInput({ rating: 4, feedback: 'x'.repeat(RATING_LIMITS.FEEDBACK_MAX + 1) }),
      { statusCode: 400 }
    );
  });

  it('records unique & repeat visits atomically, deduplicates active sessions, and ignores bots', async (t) => {
    Object.defineProperty(mongoose.connection, 'readyState', { configurable: true, value: 1 });

    let totalVisits = 10;
    let uniqueVisitors = 6;
    const seenSessions = new Set();
    const seenVisitors = new Set();

    t.mock.method(VisitorSession, 'updateOne', async ({ sessionHash }) => {
      const isNew = !seenSessions.has(sessionHash);
      seenSessions.add(sessionHash);
      return { upsertedCount: isNew ? 1 : 0 };
    });
    t.mock.method(VisitorIdentity, 'updateOne', async ({ visitorHash }) => {
      const isNew = !seenVisitors.has(visitorHash);
      seenVisitors.add(visitorHash);
      return { upsertedCount: isNew ? 1 : 0 };
    });
    t.mock.method(VisitorStat, 'findOneAndUpdate', (_q, update) => ({
      lean: async () => {
        totalVisits += update.$inc.totalVisits || 0;
        uniqueVisitors += update.$inc.uniqueVisitors || 0;
        return { totalVisits, uniqueVisitors };
      },
    }));
    t.mock.method(VisitorStat, 'findOne', () => ({
      lean: async () => ({ totalVisits, uniqueVisitors }),
    }));
    t.mock.method(VisitorSession, 'countDocuments', async () => seenSessions.size);

    // 1. Fresh browser session increments both totalVisits and uniqueVisitors
    const first = await recordVisit({
      sessionId: 'sess_first_001',
      visitorId: 'vis_alpha_001',
      userAgent: 'Mozilla/5.0 Chrome/120.0',
    });
    assert.equal(first.counted, true);
    assert.equal(first.totalVisits, 11);
    assert.equal(first.uniqueVisitors, 7);
    assert.equal(first.activeVisitors, 1);

    // 2. Duplicate visit in the same session does NOT increment totals
    const dup = await recordVisit({
      sessionId: 'sess_first_001',
      visitorId: 'vis_alpha_001',
      userAgent: 'Mozilla/5.0 Chrome/120.0',
    });
    assert.equal(dup.counted, false);
    assert.equal(dup.totalVisits, 11);
    assert.equal(dup.uniqueVisitors, 7);

    // 3. New session for SAME visitor increments totalVisits ONLY (not uniqueVisitors)
    const secondSession = await recordVisit({
      sessionId: 'sess_second_002',
      visitorId: 'vis_alpha_001',
      userAgent: 'Mozilla/5.0 Chrome/120.0',
    });
    assert.equal(secondSession.counted, true);
    assert.equal(secondSession.totalVisits, 12);
    assert.equal(secondSession.uniqueVisitors, 7);
    assert.equal(secondSession.activeVisitors, 2);

    // 4. Bot request is excluded cleanly
    const bot = await recordVisit({
      sessionId: 'sess_bot_003',
      visitorId: 'vis_bot_003',
      userAgent: 'Googlebot/2.1',
    });
    assert.equal(bot.counted, false);
    assert.equal(bot.totalVisits, 12);

    // 5. Heartbeat updates session without incrementing totalVisits
    const hb = await refreshHeartbeat({
      sessionId: 'sess_second_002',
      visitorId: 'vis_alpha_001',
      userAgent: 'Mozilla/5.0 Chrome/120.0',
    });
    assert.equal(hb.totalVisits, 12);
    assert.equal(hb.activeVisitors, 2);
  });

  it('aggregates public rating stats without exposing raw feedback and rejects duplicates with 409', async (t) => {
    Object.defineProperty(mongoose.connection, 'readyState', { configurable: true, value: 1 });

    const rows = [
      { _id: 5, count: 4 },
      { _id: 4, count: 1 },
    ];
    const submittedHashes = new Set();

    t.mock.method(WebsiteRating, 'aggregate', async () => rows);
    t.mock.method(WebsiteRating, 'create', async (doc) => {
      assert.equal(doc.moderationStatus, 'pending');
      if (submittedHashes.has(doc.raterHash)) {
        const dupErr = new Error('E11000 duplicate key');
        dupErr.code = 11000;
        throw dupErr;
      }
      submittedHashes.add(doc.raterHash);
      return doc;
    });

    const stats = await getRatingAggregate();
    assert.equal(stats.totalRatings, 5);
    assert.equal(stats.averageRating, 4.8);
    assert.deepEqual(stats.distribution, { 1: 0, 2: 0, 3: 0, 4: 1, 5: 4 });
    assert.equal(stats.feedback, undefined);

    const created = await submitWebsiteRating({
      isSpam: false,
      rating: 5,
      feedback: 'Clean luxury UI.',
      visitorId: 'vis_rater_001',
    });
    assert.equal(created.success, true);

    await assert.rejects(
      () =>
        submitWebsiteRating({
          isSpam: false,
          rating: 4,
          feedback: 'Trying duplicate',
          visitorId: 'vis_rater_001',
        }),
      { statusCode: 409 }
    );
  });

  it('throws 503 cleanly when MongoDB is disconnected', async () => {
    Object.defineProperty(mongoose.connection, 'readyState', { configurable: true, value: 0 });
    await assert.rejects(() => getVisitorStats(), { statusCode: 503 });
    await assert.rejects(() => getRatingAggregate(), { statusCode: 503 });
  });
});
