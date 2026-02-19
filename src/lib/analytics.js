// Analytics System
// Tracks user behavior and events for improvement
// Designed to be privacy-friendly and easily swappable for production analytics

const ANALYTICS_KEY = 'papervis_analytics';
const SESSION_KEY = 'papervis_session';
const MAX_EVENTS = 1000;

/**
 * Event types
 */
export const EventTypes = {
  // Session events
  SESSION_START: 'session_start',
  SESSION_END: 'session_end',

  // Upload events
  PAPER_UPLOADED: 'paper_uploaded',
  UPLOAD_FAILED: 'upload_failed',

  // Generation events
  GENERATION_STARTED: 'generation_started',
  GENERATION_COMPLETED: 'generation_completed',
  GENERATION_FAILED: 'generation_failed',
  PANEL_REGENERATED: 'panel_regenerated',

  // Verification events
  VERIFICATION_STARTED: 'verification_started',
  VERIFICATION_COMPLETED: 'verification_completed',

  // Interaction events
  PANEL_VIEWED: 'panel_viewed',
  PANEL_INTERACTED: 'panel_interacted',
  COMPLEXITY_CHANGED: 'complexity_changed',
  SOURCE_TRACED: 'source_traced',
  GUIDED_HINT_USED: 'guided_hint_used',

  // Export events
  EXPORT_STARTED: 'export_started',
  EXPORT_COMPLETED: 'export_completed',
  SHARE_LINK_CREATED: 'share_link_created',

  // Feedback events
  FEEDBACK_POSITIVE: 'feedback_positive',
  FEEDBACK_NEGATIVE: 'feedback_negative',
  ERROR_REPORTED: 'error_reported',

  // UX events
  TOUR_STARTED: 'tour_started',
  TOUR_COMPLETED: 'tour_completed',
  TOUR_SKIPPED: 'tour_skipped',
  LIBRARY_OPENED: 'library_opened',
  VISUALIZATION_SAVED: 'visualization_saved'
};

/**
 * Generate session ID
 */
function generateSessionId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get or create session
 */
function getSession() {
  try {
    let session = JSON.parse(sessionStorage.getItem(SESSION_KEY));
    if (!session) {
      session = {
        id: generateSessionId(),
        startedAt: new Date().toISOString(),
        pageViews: 0,
        events: []
      };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      track(EventTypes.SESSION_START);
    }
    return session;
  } catch {
    return { id: generateSessionId(), startedAt: new Date().toISOString(), pageViews: 0, events: [] };
  }
}

/**
 * Update session
 */
function updateSession(updates) {
  try {
    const session = getSession();
    Object.assign(session, updates);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Get stored events
 */
function getStoredEvents() {
  try {
    return JSON.parse(localStorage.getItem(ANALYTICS_KEY)) || [];
  } catch {
    return [];
  }
}

/**
 * Store event
 */
function storeEvent(event) {
  try {
    const events = getStoredEvents();
    events.push(event);

    // Trim if over limit
    if (events.length > MAX_EVENTS) {
      events.splice(0, events.length - MAX_EVENTS);
    }

    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(events));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Main tracking function
 */
export function track(eventType, properties = {}) {
  const session = getSession();

  const event = {
    type: eventType,
    timestamp: new Date().toISOString(),
    sessionId: session.id,
    properties: {
      ...properties,
      url: window.location.pathname,
      userAgent: navigator.userAgent
    }
  };

  // Store locally
  storeEvent(event);

  // Log in development
  if (process.env.NODE_ENV === 'development') {
    console.log('[Analytics]', eventType, properties);
  }

  // In production, this would send to analytics service
  // sendToAnalyticsService(event);

  return event;
}

/**
 * Track page view
 */
export function trackPageView(pageName) {
  const session = getSession();
  updateSession({ pageViews: session.pageViews + 1 });

  return track('page_view', { pageName });
}

/**
 * Track timing
 */
export function trackTiming(category, variable, timeMs) {
  return track('timing', { category, variable, timeMs });
}

/**
 * Create a timing tracker
 */
export function startTiming() {
  const start = performance.now();
  return {
    end: (category, variable) => {
      const timeMs = Math.round(performance.now() - start);
      return trackTiming(category, variable, timeMs);
    }
  };
}

/**
 * Track error
 */
export function trackError(error, context = {}) {
  return track('error', {
    message: error.message || String(error),
    stack: error.stack?.substring(0, 500),
    ...context
  });
}

// ============================================================================
// CONVENIENCE TRACKERS
// ============================================================================

export const Analytics = {
  // Core
  track,
  trackPageView,
  trackTiming,
  startTiming,
  trackError,

  // Paper events
  paperUploaded: (type, success, details = {}) =>
    track(success ? EventTypes.PAPER_UPLOADED : EventTypes.UPLOAD_FAILED, { type, ...details }),

  // Generation events
  generationStarted: (panelCount) =>
    track(EventTypes.GENERATION_STARTED, { panelCount }),

  generationCompleted: (panelCount, durationMs) =>
    track(EventTypes.GENERATION_COMPLETED, { panelCount, durationMs }),

  generationFailed: (error) =>
    track(EventTypes.GENERATION_FAILED, { error: error.message }),

  panelRegenerated: (panelIndex, success) =>
    track(EventTypes.PANEL_REGENERATED, { panelIndex, success }),

  // Verification events
  verificationStarted: () => track(EventTypes.VERIFICATION_STARTED),

  verificationCompleted: (score, panelCount) =>
    track(EventTypes.VERIFICATION_COMPLETED, { score, panelCount }),

  // Interaction events
  panelViewed: (panelId, panelTitle) =>
    track(EventTypes.PANEL_VIEWED, { panelId, panelTitle }),

  panelInteracted: (panelId, interactionType) =>
    track(EventTypes.PANEL_INTERACTED, { panelId, interactionType }),

  complexityChanged: (from, to) =>
    track(EventTypes.COMPLEXITY_CHANGED, { from, to }),

  sourceTraced: (panelId, dataPoint) =>
    track(EventTypes.SOURCE_TRACED, { panelId, dataPoint }),

  guidedHintUsed: (panelId, hintType) =>
    track(EventTypes.GUIDED_HINT_USED, { panelId, hintType }),

  // Export events
  exportStarted: (format) =>
    track(EventTypes.EXPORT_STARTED, { format }),

  exportCompleted: (format) =>
    track(EventTypes.EXPORT_COMPLETED, { format }),

  shareLinkCreated: () =>
    track(EventTypes.SHARE_LINK_CREATED),

  // Feedback events
  feedbackPositive: (panelId) =>
    track(EventTypes.FEEDBACK_POSITIVE, { panelId }),

  feedbackNegative: (panelId) =>
    track(EventTypes.FEEDBACK_NEGATIVE, { panelId }),

  errorReported: (panelId, errorType) =>
    track(EventTypes.ERROR_REPORTED, { panelId, errorType }),

  // UX events
  tourStarted: () => track(EventTypes.TOUR_STARTED),
  tourCompleted: () => track(EventTypes.TOUR_COMPLETED),
  tourSkipped: () => track(EventTypes.TOUR_SKIPPED),
  libraryOpened: () => track(EventTypes.LIBRARY_OPENED),
  visualizationSaved: (panelCount) =>
    track(EventTypes.VISUALIZATION_SAVED, { panelCount })
};

// ============================================================================
// ANALYTICS REPORTING
// ============================================================================

/**
 * Get analytics summary
 */
export function getAnalyticsSummary() {
  const events = getStoredEvents();
  const session = getSession();

  // Count events by type
  const eventCounts = {};
  events.forEach(e => {
    eventCounts[e.type] = (eventCounts[e.type] || 0) + 1;
  });

  // Calculate session stats
  const sessions = [...new Set(events.map(e => e.sessionId))];

  return {
    totalEvents: events.length,
    eventCounts,
    totalSessions: sessions.length,
    currentSession: {
      id: session.id,
      duration: Date.now() - new Date(session.startedAt).getTime(),
      pageViews: session.pageViews
    },
    oldestEvent: events[0]?.timestamp,
    newestEvent: events[events.length - 1]?.timestamp
  };
}

/**
 * Export analytics data
 */
export function exportAnalytics() {
  const events = getStoredEvents();
  const summary = getAnalyticsSummary();

  return {
    exportedAt: new Date().toISOString(),
    summary,
    events
  };
}

/**
 * Clear analytics data
 */
export function clearAnalytics() {
  try {
    localStorage.removeItem(ANALYTICS_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore errors
  }
}

export default Analytics;
