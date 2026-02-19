// Feedback Logger
// Collects and stores user feedback for prompt improvement
// Designed to help improve AI generation quality over time

const FEEDBACK_KEY = 'papervis_feedback_log';
const MAX_FEEDBACK_ENTRIES = 500;

/**
 * Feedback types
 */
export const FeedbackTypes = {
  POSITIVE: 'positive',
  NEGATIVE: 'negative',
  ERROR_REPORT: 'error_report',
  CORRECTION: 'correction',
  SUGGESTION: 'suggestion'
};

/**
 * Error categories for reports
 */
export const ErrorCategories = {
  INCORRECT_DATA: 'incorrect_data',
  WRONG_VIZ_TYPE: 'wrong_viz_type',
  MISSING_INFO: 'missing_info',
  HALLUCINATION: 'hallucination',
  UNCLEAR: 'unclear',
  OTHER: 'other'
};

/**
 * Get stored feedback
 */
function getStoredFeedback() {
  try {
    return JSON.parse(localStorage.getItem(FEEDBACK_KEY)) || [];
  } catch {
    return [];
  }
}

/**
 * Store feedback entry
 */
function storeFeedback(entry) {
  try {
    const feedback = getStoredFeedback();
    feedback.push(entry);

    // Trim if over limit
    if (feedback.length > MAX_FEEDBACK_ENTRIES) {
      feedback.splice(0, feedback.length - MAX_FEEDBACK_ENTRIES);
    }

    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(feedback));
    return entry;
  } catch (error) {
    console.error('Failed to store feedback:', error);
    return entry;
  }
}

/**
 * Log positive feedback
 */
export function logPositive(panelId, context = {}) {
  return storeFeedback({
    id: generateId(),
    type: FeedbackTypes.POSITIVE,
    timestamp: new Date().toISOString(),
    panelId,
    context: {
      panelTitle: context.panelTitle,
      vizType: context.vizType,
      complexity: context.complexity,
      paperDomain: context.paperDomain
    }
  });
}

/**
 * Log negative feedback
 */
export function logNegative(panelId, reason, context = {}) {
  return storeFeedback({
    id: generateId(),
    type: FeedbackTypes.NEGATIVE,
    timestamp: new Date().toISOString(),
    panelId,
    reason,
    context: {
      panelTitle: context.panelTitle,
      vizType: context.vizType,
      complexity: context.complexity,
      paperDomain: context.paperDomain
    }
  });
}

/**
 * Log error report
 */
export function logErrorReport(panelId, report) {
  return storeFeedback({
    id: generateId(),
    type: FeedbackTypes.ERROR_REPORT,
    timestamp: new Date().toISOString(),
    panelId,
    report: {
      category: report.category,
      description: report.description,
      incorrectValue: report.incorrectValue,
      correctValue: report.correctValue,
      sourceLocation: report.sourceLocation
    },
    context: {
      panelTitle: report.panelTitle,
      vizType: report.vizType,
      paperFigure: report.paperFigure
    }
  });
}

/**
 * Log correction
 */
export function logCorrection(panelId, correction) {
  return storeFeedback({
    id: generateId(),
    type: FeedbackTypes.CORRECTION,
    timestamp: new Date().toISOString(),
    panelId,
    correction: {
      field: correction.field,
      originalValue: correction.originalValue,
      correctedValue: correction.correctedValue,
      sourceReference: correction.sourceReference
    }
  });
}

/**
 * Log suggestion
 */
export function logSuggestion(suggestion) {
  return storeFeedback({
    id: generateId(),
    type: FeedbackTypes.SUGGESTION,
    timestamp: new Date().toISOString(),
    suggestion: {
      category: suggestion.category,
      description: suggestion.description,
      context: suggestion.context
    }
  });
}

/**
 * Generate unique ID
 */
function generateId() {
  return `fb-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
}

// ============================================================================
// FEEDBACK ANALYSIS
// ============================================================================

/**
 * Get feedback statistics
 */
export function getFeedbackStats() {
  const feedback = getStoredFeedback();

  const stats = {
    total: feedback.length,
    byType: {},
    byCategory: {},
    recentPositiveRate: 0,
    commonIssues: []
  };

  // Count by type
  feedback.forEach(f => {
    stats.byType[f.type] = (stats.byType[f.type] || 0) + 1;
  });

  // Count error categories
  const errorReports = feedback.filter(f => f.type === FeedbackTypes.ERROR_REPORT);
  errorReports.forEach(f => {
    const cat = f.report?.category || 'unknown';
    stats.byCategory[cat] = (stats.byCategory[cat] || 0) + 1;
  });

  // Calculate recent positive rate (last 50 ratings)
  const recentRatings = feedback
    .filter(f => f.type === FeedbackTypes.POSITIVE || f.type === FeedbackTypes.NEGATIVE)
    .slice(-50);

  if (recentRatings.length > 0) {
    const positiveCount = recentRatings.filter(f => f.type === FeedbackTypes.POSITIVE).length;
    stats.recentPositiveRate = positiveCount / recentRatings.length;
  }

  // Find common issues
  const issueCounts = {};
  errorReports.forEach(f => {
    const key = f.report?.category || 'unknown';
    issueCounts[key] = (issueCounts[key] || 0) + 1;
  });

  stats.commonIssues = Object.entries(issueCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([category, count]) => ({ category, count }));

  return stats;
}

/**
 * Get feedback for prompt improvement
 * Returns structured data that can be used to improve prompts
 */
export function getFeedbackForPromptImprovement() {
  const feedback = getStoredFeedback();

  // Get negative feedback patterns
  const negativePatterns = feedback
    .filter(f => f.type === FeedbackTypes.NEGATIVE || f.type === FeedbackTypes.ERROR_REPORT)
    .map(f => ({
      vizType: f.context?.vizType,
      issue: f.reason || f.report?.category,
      description: f.report?.description
    }))
    .reduce((acc, item) => {
      const key = `${item.vizType}:${item.issue}`;
      if (!acc[key]) {
        acc[key] = { vizType: item.vizType, issue: item.issue, count: 0, descriptions: [] };
      }
      acc[key].count++;
      if (item.description) {
        acc[key].descriptions.push(item.description);
      }
      return acc;
    }, {});

  // Get corrections for specific fields
  const corrections = feedback
    .filter(f => f.type === FeedbackTypes.CORRECTION)
    .map(f => ({
      field: f.correction?.field,
      example: {
        original: f.correction?.originalValue,
        corrected: f.correction?.correctedValue
      }
    }));

  return {
    patterns: Object.values(negativePatterns)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10),
    corrections,
    suggestions: feedback
      .filter(f => f.type === FeedbackTypes.SUGGESTION)
      .map(f => f.suggestion)
  };
}

/**
 * Export feedback data
 */
export function exportFeedback() {
  return {
    exportedAt: new Date().toISOString(),
    stats: getFeedbackStats(),
    promptImprovement: getFeedbackForPromptImprovement(),
    rawFeedback: getStoredFeedback()
  };
}

/**
 * Clear feedback data
 */
export function clearFeedback() {
  try {
    localStorage.removeItem(FEEDBACK_KEY);
  } catch {
    // Ignore errors
  }
}

export default {
  // Logging
  logPositive,
  logNegative,
  logErrorReport,
  logCorrection,
  logSuggestion,

  // Analysis
  getFeedbackStats,
  getFeedbackForPromptImprovement,
  exportFeedback,
  clearFeedback,

  // Constants
  FeedbackTypes,
  ErrorCategories
};
