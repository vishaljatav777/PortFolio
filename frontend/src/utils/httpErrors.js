/**
 * Centralized HTTP status-code metadata and safe client error sanitization.
 */

export const HTTP_ERROR_MAP = {
  400: {
    statusCode: 400,
    title: 'Bad Request',
    description: 'The request could not be processed due to invalid input. Please review your details and try again.',
    retryable: false,
  },
  401: {
    statusCode: 401,
    title: 'Unauthorized',
    description: 'Authentication is required to access this resource.',
    retryable: false,
  },
  403: {
    statusCode: 403,
    title: 'Forbidden',
    description: 'You do not have permission to access this resource.',
    retryable: false,
  },
  404: {
    statusCode: 404,
    title: 'Page Not Found',
    description: 'The page or resource you are looking for does not exist or may have been moved.',
    retryable: false,
  },
  408: {
    statusCode: 408,
    title: 'Request Timeout',
    description: 'The request took too long to complete. Please check your connection and try again.',
    retryable: true,
  },
  429: {
    statusCode: 429,
    title: 'Too Many Requests',
    description: 'Too many requests were sent in a short time. Please wait a moment and try again.',
    retryable: true,
  },
  500: {
    statusCode: 500,
    title: 'Internal Server Error',
    description: 'Something went wrong on the server. Please try again in a moment.',
    retryable: true,
  },
  502: {
    statusCode: 502,
    title: 'Bad Gateway',
    description: 'Received an invalid response from an upstream server. Please try again shortly.',
    retryable: true,
  },
  503: {
    statusCode: 503,
    title: 'Service Unavailable',
    description: 'The service is temporarily unavailable. Please try again shortly.',
    retryable: true,
  },
  504: {
    statusCode: 504,
    title: 'Gateway Timeout',
    description: 'The server took too long to respond. Please try again shortly.',
    retryable: true,
  },
};

export function getHttpErrorInfo(statusCode) {
  const code = Number(statusCode);
  if (Object.prototype.hasOwnProperty.call(HTTP_ERROR_MAP, code)) {
    return HTTP_ERROR_MAP[code];
  }
  return {
    statusCode: Number.isFinite(code) && code >= 400 ? code : 500,
    title: 'Unexpected Error',
    description: 'An unexpected error occurred while processing your request. Please try again.',
    retryable: true,
  };
}

const SENSITIVE_PATTERN = /stack|mongo|mongoose|mongodb|smtp|password|secret|token|env|econn|file:\/\/|\/src\/|at\s+\w+/i;

/**
 * Returns a safe, user-facing error message for an actual HTTP response status.
 * Never exposes stack traces, database errors, environment variables, or internal server details.
 */
export function getSafeHttpErrorMessage(status, serverMessage) {
  const info = getHttpErrorInfo(status);
  const trimmed = typeof serverMessage === 'string' ? serverMessage.trim() : '';

  // Allow clean client-validation feedback for 400/429 only when free of internal/sensitive markers
  if (
    (status === 400 || status === 429) &&
    trimmed.length > 0 &&
    trimmed.length <= 160 &&
    !SENSITIVE_PATTERN.test(trimmed)
  ) {
    return trimmed;
  }

  return info.description;
}

export class ApiError extends Error {
  constructor(message, { status = undefined, errorInfo = null } = {}) {
    super(message);
    this.name = 'ApiError';
    if (typeof status === 'number') {
      this.status = status;
    }
    if (errorInfo) {
      this.errorInfo = errorInfo;
    }
  }
}
