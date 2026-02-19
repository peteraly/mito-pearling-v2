// Error Codes Taxonomy
// Structured error classification for debugging and recovery

/**
 * Error Categories
 */
export const ErrorCategory = {
  PARSE: 'PARSE',       // JSON/text parsing failures
  SCHEMA: 'SCHEMA',     // Schema validation failures
  VIZ: 'VIZ',           // Visualization rendering failures
  RENDER: 'RENDER',     // React component rendering failures
  VERIFY: 'VERIFY',     // Verification failures
  EXTRACT: 'EXTRACT',   // PDF/text extraction failures
  API: 'API',           // API communication failures
  NETWORK: 'NETWORK'    // Network connectivity failures
};

/**
 * Error Codes with structured metadata
 */
export const ErrorCodes = {
  // Parse errors (PARSE_0xx)
  PARSE_001: {
    code: 'PARSE_001',
    category: ErrorCategory.PARSE,
    message: 'Failed to parse JSON from response',
    recoverable: true,
    recovery: 'repair_json'
  },
  PARSE_002: {
    code: 'PARSE_002',
    category: ErrorCategory.PARSE,
    message: 'JSON contains invalid characters',
    recoverable: true,
    recovery: 'sanitize_json'
  },
  PARSE_003: {
    code: 'PARSE_003',
    category: ErrorCategory.PARSE,
    message: 'Incomplete JSON structure',
    recoverable: true,
    recovery: 'repair_json'
  },
  PARSE_004: {
    code: 'PARSE_004',
    category: ErrorCategory.PARSE,
    message: 'Multiple JSON objects found',
    recoverable: true,
    recovery: 'extract_first'
  },

  // Schema errors (SCHEMA_0xx)
  SCHEMA_001: {
    code: 'SCHEMA_001',
    category: ErrorCategory.SCHEMA,
    message: 'Missing required field: panelId',
    recoverable: true,
    recovery: 'add_defaults'
  },
  SCHEMA_002: {
    code: 'SCHEMA_002',
    category: ErrorCategory.SCHEMA,
    message: 'Missing required field: title',
    recoverable: true,
    recovery: 'add_defaults'
  },
  SCHEMA_003: {
    code: 'SCHEMA_003',
    category: ErrorCategory.SCHEMA,
    message: 'Missing required field: content',
    recoverable: true,
    recovery: 'add_defaults'
  },
  SCHEMA_004: {
    code: 'SCHEMA_004',
    category: ErrorCategory.SCHEMA,
    message: 'Invalid vizType',
    recoverable: true,
    recovery: 'use_default_viz'
  },
  SCHEMA_005: {
    code: 'SCHEMA_005',
    category: ErrorCategory.SCHEMA,
    message: 'Missing data points for visualization',
    recoverable: true,
    recovery: 'use_placeholder'
  },

  // Visualization errors (VIZ_0xx)
  VIZ_001: {
    code: 'VIZ_001',
    category: ErrorCategory.VIZ,
    message: 'Unknown visualization type',
    recoverable: true,
    recovery: 'use_generic_renderer'
  },
  VIZ_002: {
    code: 'VIZ_002',
    category: ErrorCategory.VIZ,
    message: 'Invalid data format for visualization',
    recoverable: true,
    recovery: 'normalize_data'
  },
  VIZ_003: {
    code: 'VIZ_003',
    category: ErrorCategory.VIZ,
    message: 'Missing required visualization elements',
    recoverable: true,
    recovery: 'generate_placeholder'
  },

  // Render errors (RENDER_0xx)
  RENDER_001: {
    code: 'RENDER_001',
    category: ErrorCategory.RENDER,
    message: 'Component crashed during render',
    recoverable: true,
    recovery: 'show_error_card'
  },
  RENDER_002: {
    code: 'RENDER_002',
    category: ErrorCategory.RENDER,
    message: 'SVG rendering failed',
    recoverable: true,
    recovery: 'show_fallback'
  },

  // Verification errors (VERIFY_0xx)
  VERIFY_001: {
    code: 'VERIFY_001',
    category: ErrorCategory.VERIFY,
    message: 'Verification timed out',
    recoverable: true,
    recovery: 'skip_verification'
  },
  VERIFY_002: {
    code: 'VERIFY_002',
    category: ErrorCategory.VERIFY,
    message: 'Source mismatch detected',
    recoverable: false,
    recovery: 'flag_for_review'
  },
  VERIFY_003: {
    code: 'VERIFY_003',
    category: ErrorCategory.VERIFY,
    message: 'Could not verify data accuracy',
    recoverable: true,
    recovery: 'mark_unverified'
  },

  // Extraction errors (EXTRACT_0xx)
  EXTRACT_001: {
    code: 'EXTRACT_001',
    category: ErrorCategory.EXTRACT,
    message: 'PDF extraction failed',
    recoverable: true,
    recovery: 'fallback_text_input'
  },
  EXTRACT_002: {
    code: 'EXTRACT_002',
    category: ErrorCategory.EXTRACT,
    message: 'No text content found',
    recoverable: false,
    recovery: null
  },
  EXTRACT_003: {
    code: 'EXTRACT_003',
    category: ErrorCategory.EXTRACT,
    message: 'Content too short for analysis',
    recoverable: false,
    recovery: null
  },
  EXTRACT_004: {
    code: 'EXTRACT_004',
    category: ErrorCategory.EXTRACT,
    message: 'File too large',
    recoverable: false,
    recovery: 'suggest_excerpt'
  },

  // API errors (API_0xx)
  API_001: {
    code: 'API_001',
    category: ErrorCategory.API,
    message: 'API key not configured',
    recoverable: false,
    recovery: null
  },
  API_002: {
    code: 'API_002',
    category: ErrorCategory.API,
    message: 'Rate limited by API',
    recoverable: true,
    recovery: 'retry_with_backoff'
  },
  API_003: {
    code: 'API_003',
    category: ErrorCategory.API,
    message: 'API returned an error',
    recoverable: true,
    recovery: 'retry'
  },
  API_004: {
    code: 'API_004',
    category: ErrorCategory.API,
    message: 'Request timeout',
    recoverable: true,
    recovery: 'retry_with_backoff'
  },

  // Network errors (NETWORK_0xx)
  NETWORK_001: {
    code: 'NETWORK_001',
    category: ErrorCategory.NETWORK,
    message: 'Network connection failed',
    recoverable: true,
    recovery: 'retry'
  },
  NETWORK_002: {
    code: 'NETWORK_002',
    category: ErrorCategory.NETWORK,
    message: 'Request aborted',
    recoverable: true,
    recovery: 'retry'
  }
};

/**
 * Create a structured error
 */
export function createStructuredError(code, details = {}) {
  const errorDef = ErrorCodes[code];
  if (!errorDef) {
    return {
      code: 'UNKNOWN',
      category: 'UNKNOWN',
      message: 'Unknown error',
      recoverable: false,
      recovery: null,
      details,
      timestamp: new Date().toISOString()
    };
  }

  return {
    ...errorDef,
    details,
    timestamp: new Date().toISOString()
  };
}

/**
 * Get user-friendly message for error code
 */
export function getUserMessage(code) {
  const messages = {
    PARSE_001: 'We had trouble reading the AI response. Trying again...',
    PARSE_002: 'The response contained some unusual characters. Cleaning up...',
    PARSE_003: 'The response was cut off. Requesting a complete response...',
    PARSE_004: 'Found multiple responses. Using the most complete one.',

    SCHEMA_001: 'Missing some required information. Adding defaults...',
    SCHEMA_002: 'Panel is missing a title. Adding a placeholder...',
    SCHEMA_003: 'Panel content is incomplete. Filling in gaps...',
    SCHEMA_004: 'Unknown visualization type. Using a standard view.',
    SCHEMA_005: 'No data available for this section.',

    VIZ_001: 'This visualization type is not supported. Showing a basic view.',
    VIZ_002: 'Data format issue. Adjusting for display...',
    VIZ_003: 'Some visual elements are missing. Using placeholders.',

    RENDER_001: 'This panel had a display error. You can try regenerating it.',
    RENDER_002: 'Could not draw the visualization. Showing text instead.',

    VERIFY_001: 'Verification is taking too long. Skipping for now.',
    VERIFY_002: 'The data may not match the original paper. Please verify manually.',
    VERIFY_003: 'Could not confirm accuracy. Results shown without verification.',

    EXTRACT_001: 'Could not read the PDF. Try pasting the text instead.',
    EXTRACT_002: 'No readable text found in the document.',
    EXTRACT_003: 'The content is too short to analyze meaningfully.',
    EXTRACT_004: 'The document is too large. Try uploading a shorter excerpt.',

    API_001: 'Configuration error. Please contact support.',
    API_002: 'Too many requests. Waiting before trying again...',
    API_003: 'The AI service returned an error. Retrying...',
    API_004: 'The request took too long. Trying with a shorter timeout...',

    NETWORK_001: 'Network connection issue. Check your internet connection.',
    NETWORK_002: 'The request was cancelled. Try again.'
  };

  return messages[code] || 'Something went wrong. Please try again.';
}

/**
 * Check if an error is recoverable
 */
export function isRecoverable(code) {
  const errorDef = ErrorCodes[code];
  return errorDef?.recoverable ?? false;
}

/**
 * Get recovery action for error
 */
export function getRecoveryAction(code) {
  const errorDef = ErrorCodes[code];
  return errorDef?.recovery ?? null;
}

/**
 * Map raw error to structured error code
 */
export function mapErrorToCode(error) {
  const message = error?.message?.toLowerCase() || '';
  const status = error?.status || error?.statusCode;

  // Network errors
  if (message.includes('network') || message.includes('fetch failed')) {
    return 'NETWORK_001';
  }
  if (message.includes('abort') || error?.name === 'AbortError') {
    return 'NETWORK_002';
  }

  // API errors
  if (status === 401 || status === 403 || message.includes('api key')) {
    return 'API_001';
  }
  if (status === 429 || message.includes('rate limit')) {
    return 'API_002';
  }
  if (status >= 500 || message.includes('server error')) {
    return 'API_003';
  }
  if (status === 408 || message.includes('timeout') || message.includes('timed out')) {
    return 'API_004';
  }

  // Parse errors
  if (message.includes('json') && message.includes('parse')) {
    return 'PARSE_001';
  }
  if (message.includes('unexpected token')) {
    return 'PARSE_002';
  }
  if (message.includes('incomplete') || message.includes('truncated')) {
    return 'PARSE_003';
  }

  // Extraction errors
  if (message.includes('pdf')) {
    return 'EXTRACT_001';
  }
  if (message.includes('no content') || message.includes('empty')) {
    return 'EXTRACT_002';
  }
  if (message.includes('too short')) {
    return 'EXTRACT_003';
  }
  if (message.includes('too large') || message.includes('exceeded')) {
    return 'EXTRACT_004';
  }

  // Default to API error
  return 'API_003';
}

export default {
  ErrorCategory,
  ErrorCodes,
  createStructuredError,
  getUserMessage,
  isRecoverable,
  getRecoveryAction,
  mapErrorToCode
};
