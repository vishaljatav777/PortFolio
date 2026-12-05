import { apiClient } from './api';

const VISITOR_STORAGE_KEY = 'portfolio_anon_visitor_id';
const SESSION_STORAGE_KEY = 'portfolio_anon_session_id';

let memoryVisitorId = null;
let memorySessionId = null;
let hasRegisteredCurrentSession = false;

function generateAnonToken(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, '')}`;
  }
  const randA = Math.random().toString(36).slice(2, 12);
  const randB = Date.now().toString(36);
  return `${prefix}_${randB}${randA}`;
}

export function getAnonymousVisitorId() {
  if (typeof window === 'undefined') return 'v_server_render';
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const created = generateAnonToken('v');
    window.localStorage.setItem(VISITOR_STORAGE_KEY, created);
    return created;
  } catch {
    if (!memoryVisitorId) memoryVisitorId = generateAnonToken('v');
    return memoryVisitorId;
  }
}

export function getSessionId() {
  if (typeof window === 'undefined') return 's_server_render';
  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const created = generateAnonToken('s');
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    if (!memorySessionId) memorySessionId = generateAnonToken('s');
    return memorySessionId;
  }
}

export async function fetchVisitorStats() {
  const response = await apiClient('/analytics/visitors', { method: 'GET' });
  return response?.data || { totalVisits: 0, uniqueVisitors: 0, activeVisitors: 0, approximate: true };
}

export async function registerPortfolioVisit() {
  const sessionId = getSessionId();
  const visitorId = getAnonymousVisitorId();

  if (hasRegisteredCurrentSession) {
    return fetchVisitorStats();
  }

  const response = await apiClient('/analytics/visit', {
    method: 'POST',
    body: JSON.stringify({ sessionId, visitorId }),
  });
  hasRegisteredCurrentSession = true;
  return response?.data || { totalVisits: 0, uniqueVisitors: 0, activeVisitors: 0, approximate: true };
}

export async function sendAnalyticsHeartbeat() {
  const sessionId = getSessionId();
  const visitorId = getAnonymousVisitorId();

  const response = await apiClient('/analytics/heartbeat', {
    method: 'POST',
    body: JSON.stringify({ sessionId, visitorId }),
  });
  return response?.data || { totalVisits: 0, uniqueVisitors: 0, activeVisitors: 0, approximate: true };
}

export function resetSessionVisitFlagForTests() {
  hasRegisteredCurrentSession = false;
  memoryVisitorId = null;
  memorySessionId = null;
}
