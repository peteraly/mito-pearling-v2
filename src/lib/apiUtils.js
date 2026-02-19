// API Utilities
// Provides retry logic, error handling, and request management

/**
 * Retry configuration
 */
export const RetryConfig = {
  maxRetries: 3,
  baseDelay: 1000, // ms
  maxDelay: 10000, // ms
  backoffMultiplier: 2,
  retryableStatuses: [408, 429, 500, 502, 503, 504],
  retryableErrors: ['ECONNRESET', 'ETIMEDOUT', 'ENOTFOUND', 'NETWORK_ERROR']
};

/**
 * User-friendly error messages
 */
export const ErrorMessages = {
  // Network errors
  NETWORK_ERROR: 'Unable to connect. Please check your internet connection and try again.',
  TIMEOUT: 'The request took too long. Please try again with a smaller document.',

  // API errors
  API_KEY_MISSING: 'API configuration error. Please contact support.',
  RATE_LIMITED: 'Too many requests. Please wait a moment and try again.',
  SERVER_ERROR: 'Our servers are experiencing issues. Please try again shortly.',

  // Content errors
  PDF_PARSE_FAILED: 'Could not read this PDF. Try pasting the text directly instead.',
  CONTENT_TOO_LARGE: 'This document is too large. Try using a shorter excerpt.',
  INVALID_FORMAT: 'Unrecognized file format. Please upload a PDF or paste text.',

  // Generation errors
  GENERATION_FAILED: 'Failed to generate visualization. Please try again.',
  PANEL_FAILED: 'One or more panels failed to generate. You can regenerate them individually.',
  VERIFICATION_FAILED: 'Could not verify the visualization. Results may need manual review.',

  // Generic
  UNKNOWN: 'Something went wrong. Please try again.'
};

/**
 * Parse error and return user-friendly message
 */
export function getUserFriendlyError(error) {
  const message = error?.message?.toLowerCase() || '';
  const status = error?.status || error?.statusCode;

  // Check for specific status codes
  if (status === 429) return ErrorMessages.RATE_LIMITED;
  if (status === 401 || status === 403) return ErrorMessages.API_KEY_MISSING;
  if (status >= 500) return ErrorMessages.SERVER_ERROR;
  if (status === 408) return ErrorMessages.TIMEOUT;

  // Check for specific error messages
  if (message.includes('network') || message.includes('fetch')) {
    return ErrorMessages.NETWORK_ERROR;
  }
  if (message.includes('timeout') || message.includes('timed out')) {
    return ErrorMessages.TIMEOUT;
  }
  if (message.includes('pdf') || message.includes('parse')) {
    return ErrorMessages.PDF_PARSE_FAILED;
  }
  if (message.includes('too large') || message.includes('exceeded')) {
    return ErrorMessages.CONTENT_TOO_LARGE;
  }
  if (message.includes('api key') || message.includes('unauthorized')) {
    return ErrorMessages.API_KEY_MISSING;
  }

  // Return the original message if it's already user-friendly, otherwise generic
  if (error?.message && error.message.length < 100 && !message.includes('error')) {
    return error.message;
  }

  return ErrorMessages.UNKNOWN;
}

/**
 * Calculate delay with exponential backoff and jitter
 */
function calculateDelay(attempt, config = RetryConfig) {
  const exponentialDelay = config.baseDelay * Math.pow(config.backoffMultiplier, attempt);
  const jitter = Math.random() * 0.3 * exponentialDelay; // 30% jitter
  return Math.min(exponentialDelay + jitter, config.maxDelay);
}

/**
 * Check if error is retryable
 */
function isRetryable(error, config = RetryConfig) {
  // Check status code
  if (error?.status && config.retryableStatuses.includes(error.status)) {
    return true;
  }

  // Check error code
  if (error?.code && config.retryableErrors.includes(error.code)) {
    return true;
  }

  // Check error message for network issues
  const message = error?.message?.toLowerCase() || '';
  if (message.includes('network') || message.includes('timeout') || message.includes('econnreset')) {
    return true;
  }

  return false;
}

/**
 * Sleep utility
 */
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Retry wrapper for async functions
 */
export async function withRetry(fn, options = {}) {
  const config = { ...RetryConfig, ...options };
  let lastError;

  for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
    try {
      return await fn(attempt);
    } catch (error) {
      lastError = error;

      // Don't retry if it's not a retryable error
      if (!isRetryable(error, config)) {
        throw error;
      }

      // Don't retry if we've exhausted retries
      if (attempt >= config.maxRetries) {
        throw error;
      }

      // Calculate delay and wait
      const delay = calculateDelay(attempt, config);
      console.log(`[Retry] Attempt ${attempt + 1} failed, retrying in ${Math.round(delay)}ms...`);

      // Call onRetry callback if provided
      if (options.onRetry) {
        options.onRetry(attempt + 1, delay, error);
      }

      await sleep(delay);
    }
  }

  throw lastError;
}

/**
 * Fetch with retry and timeout
 */
export async function fetchWithRetry(url, options = {}, retryOptions = {}) {
  const { timeout = 60000, ...fetchOptions } = options;

  return withRetry(async (attempt) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        signal: controller.signal
      });

      if (!response.ok) {
        const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }

      return response;
    } catch (error) {
      if (error.name === 'AbortError') {
        const timeoutError = new Error('Request timed out');
        timeoutError.code = 'ETIMEDOUT';
        throw timeoutError;
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }, retryOptions);
}

/**
 * Error boundary helper for async operations
 */
export async function safeAsync(fn, fallback = null) {
  try {
    return await fn();
  } catch (error) {
    console.error('[safeAsync] Error:', error);
    return fallback;
  }
}

/**
 * Create an error with additional context
 */
export function createError(message, context = {}) {
  const error = new Error(message);
  Object.assign(error, context);
  return error;
}

export default {
  withRetry,
  fetchWithRetry,
  getUserFriendlyError,
  safeAsync,
  createError,
  ErrorMessages,
  RetryConfig
};
