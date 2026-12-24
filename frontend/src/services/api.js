import { API_BASE_URL } from '../constants';
import { ApiError, getHttpErrorInfo, getSafeHttpErrorMessage } from '../utils/httpErrors';

export function buildApiUrl(baseUrl, endpoint) {
  const cleanEndpoint = String(endpoint || '').startsWith('/')
    ? String(endpoint || '')
    : `/${String(endpoint || '')}`;
  if (
    baseUrl.endsWith('/api') &&
    (cleanEndpoint === '/api' || cleanEndpoint.startsWith('/api/'))
  ) {
    const stripped = cleanEndpoint.slice(4);
    return `${baseUrl}${stripped}`;
  }
  return `${baseUrl}${cleanEndpoint}`;
}

/**
 * Generic API request wrapper with timeout and safe HTTP status mapping.
 * Never fabricates HTTP status codes when no HTTP response is received.
 */
export async function apiClient(endpoint, options = {}) {
  if (!API_BASE_URL) {
    throw new ApiError('Service is currently unavailable.');
  }

  const url = buildApiUrl(API_BASE_URL, endpoint);

  const defaultHeaders = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  let timeoutId;
  try {
    const controller = new AbortController();
    timeoutId = setTimeout(() => controller.abort(), options.timeout || 8000);
    config.signal = controller.signal;

    const response = await fetch(url, config);
    const data = await response.json().catch((error) => {
      if (error.name === 'AbortError') throw error;
      return null;
    });

    if (!response.ok) {
      const errorInfo = getHttpErrorInfo(response.status);
      const safeMessage = getSafeHttpErrorMessage(response.status, data?.message || data?.error);
      throw new ApiError(safeMessage, { status: response.status, errorInfo });
    }

    // A proxy can return the HTML app shell with HTTP 200 instead of an API response.
    if (data?.success !== true) {
      throw new ApiError('The server returned an unexpected response. Please try again.');
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error.name === 'AbortError') {
      throw new ApiError('Request timed out. Please check your network connection and try again.');
    }
    throw new ApiError('Unable to reach the server. Please check your connection and try again.');
  } finally {
    clearTimeout(timeoutId);
  }
}

