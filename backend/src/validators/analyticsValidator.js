import { AppError } from '../utils/AppError.js';
import { stripControlChars } from '../utils/sanitize.js';

const ANON_TOKEN_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|headless|phantom|lighthouse|pagespeed|pingdom|uptimerobot|curl|wget|python-requests|axios|node-fetch|postman/i;

export function isAutomatedBotRequest(userAgent = '') {
  const normalized = String(userAgent || '').trim();
  if (!normalized) return false;
  return BOT_UA_PATTERN.test(normalized);
}

export function validateVisitPayload(payload = {}) {
  const rawSession = stripControlChars(payload?.sessionId ?? '').trim();
  const rawVisitor = stripControlChars(payload?.visitorId ?? '').trim();

  if (!ANON_TOKEN_REGEX.test(rawSession)) {
    throw new AppError('Valid session identifier is required.', 400);
  }
  if (!ANON_TOKEN_REGEX.test(rawVisitor)) {
    throw new AppError('Valid visitor identifier is required.', 400);
  }

  return {
    sessionId: rawSession,
    visitorId: rawVisitor,
  };
}
