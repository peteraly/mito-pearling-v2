// Structured Logging Utility
// Pipeline-aware logging with context propagation

import { ErrorCategory } from './errorCodes.js';

/**
 * Pipeline stages for context tracking
 */
export const PipelineStage = {
  UPLOAD: 'upload',
  EXTRACT: 'extract',
  GENERATE: 'generate',
  VALIDATE: 'validate',
  RENDER: 'render',
  VERIFY: 'verify',
  FEEDBACK: 'feedback'
};

/**
 * Log levels
 */
export const LogLevel = {
  DEBUG: 'debug',
  INFO: 'info',
  WARN: 'warn',
  ERROR: 'error',
  FATAL: 'fatal'
};

/**
 * Global context for current run
 */
let globalContext = {
  runId: null,
  paperId: null,
  stage: null,
  startTime: null
};

/**
 * Log storage for retrieval
 */
const logBuffer = [];
const MAX_BUFFER_SIZE = 1000;

/**
 * Generate unique run ID
 */
function generateRunId() {
  return `run_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Format log entry
 */
function formatLogEntry(level, message, data = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    runId: globalContext.runId,
    paperId: globalContext.paperId,
    stage: globalContext.stage,
    ...data
  };

  // Calculate elapsed time if we have a start time
  if (globalContext.startTime) {
    entry.elapsedMs = Date.now() - globalContext.startTime;
  }

  return entry;
}

/**
 * Store log entry
 */
function storeLog(entry) {
  logBuffer.push(entry);

  // Trim buffer if too large
  if (logBuffer.length > MAX_BUFFER_SIZE) {
    logBuffer.shift();
  }
}

/**
 * Output log to console with appropriate styling
 */
function outputLog(entry) {
  const prefix = `[${entry.stage || 'app'}]`;
  const timestamp = entry.timestamp.split('T')[1].split('.')[0];

  const styles = {
    debug: 'color: #64748b',
    info: 'color: #3b82f6',
    warn: 'color: #f59e0b',
    error: 'color: #ef4444',
    fatal: 'color: #dc2626; font-weight: bold'
  };

  const style = styles[entry.level] || styles.info;

  // Console output
  const consoleMethod = entry.level === 'error' || entry.level === 'fatal' ? 'error' :
                       entry.level === 'warn' ? 'warn' :
                       entry.level === 'debug' ? 'debug' : 'log';

  if (typeof window !== 'undefined') {
    console[consoleMethod](
      `%c${timestamp} ${prefix} ${entry.message}`,
      style,
      entry.data || ''
    );
  } else {
    // Node.js environment
    const levelColors = {
      debug: '\x1b[90m',
      info: '\x1b[34m',
      warn: '\x1b[33m',
      error: '\x1b[31m',
      fatal: '\x1b[31m\x1b[1m'
    };
    const reset = '\x1b[0m';
    console[consoleMethod](
      `${levelColors[entry.level]}${timestamp} ${prefix}${reset} ${entry.message}`,
      entry.data ? JSON.stringify(entry.data) : ''
    );
  }
}

/**
 * Main logger object
 */
export const logger = {
  /**
   * Start a new run with context
   */
  startRun(paperId = null) {
    globalContext = {
      runId: generateRunId(),
      paperId,
      stage: null,
      startTime: Date.now()
    };

    this.info('Run started', { paperId });
    return globalContext.runId;
  },

  /**
   * Set current pipeline stage
   */
  setStage(stage) {
    globalContext.stage = stage;
    this.debug(`Entering stage: ${stage}`);
  },

  /**
   * Set paper ID for context
   */
  setPaperId(paperId) {
    globalContext.paperId = paperId;
  },

  /**
   * Get current context
   */
  getContext() {
    return { ...globalContext };
  },

  /**
   * Debug level logging
   */
  debug(message, data = {}) {
    const entry = formatLogEntry(LogLevel.DEBUG, message, { data });
    storeLog(entry);
    if (process.env.NODE_ENV !== 'production') {
      outputLog(entry);
    }
  },

  /**
   * Info level logging
   */
  info(message, data = {}) {
    const entry = formatLogEntry(LogLevel.INFO, message, { data });
    storeLog(entry);
    outputLog(entry);
  },

  /**
   * Warning level logging
   */
  warn(message, data = {}) {
    const entry = formatLogEntry(LogLevel.WARN, message, { data });
    storeLog(entry);
    outputLog(entry);
  },

  /**
   * Error level logging
   */
  error(message, error = null, data = {}) {
    const errorData = error ? {
      errorMessage: error.message,
      errorCode: error.code,
      errorStack: error.stack?.split('\n').slice(0, 5).join('\n')
    } : {};

    const entry = formatLogEntry(LogLevel.ERROR, message, {
      ...errorData,
      data
    });
    storeLog(entry);
    outputLog(entry);
  },

  /**
   * Fatal error logging
   */
  fatal(message, error = null, data = {}) {
    const errorData = error ? {
      errorMessage: error.message,
      errorCode: error.code,
      errorStack: error.stack
    } : {};

    const entry = formatLogEntry(LogLevel.FATAL, message, {
      ...errorData,
      data
    });
    storeLog(entry);
    outputLog(entry);
  },

  /**
   * Stage-specific convenience methods
   */
  upload: {
    start: (filename, size) => logger.info('Upload started', { filename, size }),
    progress: (percent) => logger.debug('Upload progress', { percent }),
    complete: (filename) => logger.info('Upload complete', { filename }),
    error: (err) => logger.error('Upload failed', err)
  },

  extract: {
    start: (contentLength) => logger.info('Extraction started', { contentLength }),
    sections: (count) => logger.debug('Sections found', { count }),
    figures: (count) => logger.debug('Figures found', { count }),
    complete: (stats) => logger.info('Extraction complete', stats),
    error: (err) => logger.error('Extraction failed', err)
  },

  generate: {
    start: (panelCount) => logger.info('Generation started', { panelCount }),
    panel: (index, status) => logger.debug(`Panel ${index}`, { status }),
    retry: (index, attempt) => logger.warn(`Panel ${index} retry`, { attempt }),
    complete: (stats) => logger.info('Generation complete', stats),
    error: (err, panelIndex = null) => logger.error('Generation failed', err, { panelIndex })
  },

  validate: {
    start: (panelCount) => logger.debug('Validation started', { panelCount }),
    result: (panelId, valid, errors) => logger.debug(`Panel ${panelId} validation`, { valid, errors }),
    complete: (validCount, totalCount) => logger.info('Validation complete', { validCount, totalCount }),
    warning: (panelId, warnings) => logger.warn(`Panel ${panelId} warnings`, { warnings })
  },

  render: {
    start: (panelId) => logger.debug('Render started', { panelId }),
    complete: (panelId) => logger.debug('Render complete', { panelId }),
    error: (err, panelId) => logger.error('Render failed', err, { panelId })
  },

  verify: {
    start: (panelId) => logger.debug('Verification started', { panelId }),
    result: (panelId, result) => logger.info('Verification result', { panelId, ...result }),
    skip: (panelId, reason) => logger.warn('Verification skipped', { panelId, reason }),
    error: (err, panelId) => logger.error('Verification failed', err, { panelId })
  },

  /**
   * Get logs for current run
   */
  getRunLogs() {
    if (!globalContext.runId) return [];
    return logBuffer.filter(log => log.runId === globalContext.runId);
  },

  /**
   * Get all logs
   */
  getAllLogs() {
    return [...logBuffer];
  },

  /**
   * Get logs by level
   */
  getLogsByLevel(level) {
    return logBuffer.filter(log => log.level === level);
  },

  /**
   * Get error summary for current run
   */
  getErrorSummary() {
    const runLogs = this.getRunLogs();
    const errors = runLogs.filter(log => log.level === 'error' || log.level === 'fatal');
    const warnings = runLogs.filter(log => log.level === 'warn');

    return {
      runId: globalContext.runId,
      paperId: globalContext.paperId,
      totalLogs: runLogs.length,
      errorCount: errors.length,
      warningCount: warnings.length,
      errors: errors.map(e => ({
        timestamp: e.timestamp,
        stage: e.stage,
        message: e.message,
        errorCode: e.data?.errorCode
      })),
      warnings: warnings.map(w => ({
        timestamp: w.timestamp,
        stage: w.stage,
        message: w.message
      }))
    };
  },

  /**
   * Export logs as JSON
   */
  exportLogs(runId = null) {
    const logs = runId
      ? logBuffer.filter(log => log.runId === runId)
      : logBuffer;

    return JSON.stringify(logs, null, 2);
  },

  /**
   * Clear log buffer
   */
  clearLogs() {
    logBuffer.length = 0;
  },

  /**
   * End current run
   */
  endRun(status = 'complete') {
    const summary = this.getErrorSummary();
    this.info('Run ended', {
      status,
      totalElapsedMs: Date.now() - globalContext.startTime,
      ...summary
    });

    const result = { ...globalContext, summary };

    // Reset context
    globalContext = {
      runId: null,
      paperId: null,
      stage: null,
      startTime: null
    };

    return result;
  }
};

/**
 * Create a scoped logger for a specific module
 */
export function createScopedLogger(scope) {
  return {
    debug: (msg, data) => logger.debug(`[${scope}] ${msg}`, data),
    info: (msg, data) => logger.info(`[${scope}] ${msg}`, data),
    warn: (msg, data) => logger.warn(`[${scope}] ${msg}`, data),
    error: (msg, err, data) => logger.error(`[${scope}] ${msg}`, err, data)
  };
}

export default logger;
