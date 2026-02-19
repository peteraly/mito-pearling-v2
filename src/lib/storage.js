// Local Storage Utilities
// Manages saved visualizations, preferences, and share links

const STORAGE_KEYS = {
  SAVED_VISUALIZATIONS: 'papervis_saved',
  USER_PREFERENCES: 'papervis_preferences',
  RECENT_PAPERS: 'papervis_recent',
  SHARE_CACHE: 'papervis_shares'
};

const MAX_SAVED = 50;
const MAX_RECENT = 10;

/**
 * Safe localStorage access
 */
function safeGet(key, defaultValue = null) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Generate unique ID
 */
function generateId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 9)}`;
}

// ============================================================================
// SAVED VISUALIZATIONS
// ============================================================================

/**
 * Get all saved visualizations
 */
export function getSavedVisualizations() {
  return safeGet(STORAGE_KEYS.SAVED_VISUALIZATIONS, []);
}

/**
 * Save a visualization
 */
export function saveVisualization(visualization) {
  const saved = getSavedVisualizations();

  const entry = {
    id: generateId(),
    title: visualization.title || 'Untitled',
    paperTitle: visualization.paperTitle,
    panelCount: visualization.panels?.length || 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    thumbnail: visualization.thumbnail || null,
    data: {
      extractedData: visualization.extractedData,
      panels: visualization.panels,
      complexity: visualization.complexity
    }
  };

  // Add to beginning (most recent first)
  saved.unshift(entry);

  // Limit total saved
  if (saved.length > MAX_SAVED) {
    saved.splice(MAX_SAVED);
  }

  safeSet(STORAGE_KEYS.SAVED_VISUALIZATIONS, saved);
  return entry;
}

/**
 * Update a saved visualization
 */
export function updateVisualization(id, updates) {
  const saved = getSavedVisualizations();
  const index = saved.findIndex(v => v.id === id);

  if (index === -1) return null;

  saved[index] = {
    ...saved[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };

  safeSet(STORAGE_KEYS.SAVED_VISUALIZATIONS, saved);
  return saved[index];
}

/**
 * Delete a saved visualization
 */
export function deleteVisualization(id) {
  const saved = getSavedVisualizations();
  const filtered = saved.filter(v => v.id !== id);
  safeSet(STORAGE_KEYS.SAVED_VISUALIZATIONS, filtered);
  return filtered;
}

/**
 * Get a single saved visualization by ID
 */
export function getVisualizationById(id) {
  const saved = getSavedVisualizations();
  return saved.find(v => v.id === id) || null;
}

// ============================================================================
// RECENT PAPERS
// ============================================================================

/**
 * Get recent papers
 */
export function getRecentPapers() {
  return safeGet(STORAGE_KEYS.RECENT_PAPERS, []);
}

/**
 * Add to recent papers
 */
export function addRecentPaper(paper) {
  const recent = getRecentPapers();

  // Remove if already exists
  const filtered = recent.filter(p => p.title !== paper.title);

  // Add to beginning
  filtered.unshift({
    title: paper.title,
    abstract: paper.abstract?.substring(0, 200),
    accessedAt: new Date().toISOString(),
    type: paper.type // 'pdf', 'text', 'url'
  });

  // Limit
  if (filtered.length > MAX_RECENT) {
    filtered.splice(MAX_RECENT);
  }

  safeSet(STORAGE_KEYS.RECENT_PAPERS, filtered);
  return filtered;
}

/**
 * Clear recent papers
 */
export function clearRecentPapers() {
  safeSet(STORAGE_KEYS.RECENT_PAPERS, []);
  return [];
}

// ============================================================================
// USER PREFERENCES
// ============================================================================

const DEFAULT_PREFERENCES = {
  defaultComplexity: 'standard',
  autoVerify: false,
  showGuidedHints: true,
  darkMode: true,
  panelColumns: 2,
  animationsEnabled: true
};

/**
 * Get user preferences
 */
export function getPreferences() {
  return { ...DEFAULT_PREFERENCES, ...safeGet(STORAGE_KEYS.USER_PREFERENCES, {}) };
}

/**
 * Update preferences
 */
export function updatePreferences(updates) {
  const current = getPreferences();
  const updated = { ...current, ...updates };
  safeSet(STORAGE_KEYS.USER_PREFERENCES, updated);
  return updated;
}

/**
 * Reset preferences to defaults
 */
export function resetPreferences() {
  safeSet(STORAGE_KEYS.USER_PREFERENCES, DEFAULT_PREFERENCES);
  return DEFAULT_PREFERENCES;
}

// ============================================================================
// SHARE LINKS
// ============================================================================

/**
 * Generate a shareable link
 * In production, this would create a server-side share entry
 */
export function createShareLink(visualizationId) {
  const baseUrl = window.location.origin;
  const shareId = generateId();

  // Cache the share locally
  const shares = safeGet(STORAGE_KEYS.SHARE_CACHE, {});
  shares[shareId] = {
    visualizationId,
    createdAt: new Date().toISOString(),
    views: 0
  };
  safeSet(STORAGE_KEYS.SHARE_CACHE, shares);

  return {
    shareId,
    url: `${baseUrl}/v/${shareId}`,
    shortUrl: `${baseUrl}/v/${shareId.substring(0, 8)}`
  };
}

/**
 * Get share info
 */
export function getShareInfo(shareId) {
  const shares = safeGet(STORAGE_KEYS.SHARE_CACHE, {});
  return shares[shareId] || null;
}

// ============================================================================
// STORAGE STATS
// ============================================================================

/**
 * Get storage usage stats
 */
export function getStorageStats() {
  const saved = getSavedVisualizations();
  const recent = getRecentPapers();

  let totalSize = 0;
  for (const key of Object.values(STORAGE_KEYS)) {
    const item = localStorage.getItem(key);
    if (item) totalSize += item.length * 2; // UTF-16 = 2 bytes per char
  }

  return {
    savedCount: saved.length,
    recentCount: recent.length,
    totalSizeBytes: totalSize,
    totalSizeMB: (totalSize / 1024 / 1024).toFixed(2),
    maxSaved: MAX_SAVED,
    maxRecent: MAX_RECENT
  };
}

/**
 * Clear all storage
 */
export function clearAllStorage() {
  for (const key of Object.values(STORAGE_KEYS)) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore errors
    }
  }
}

export default {
  // Saved visualizations
  getSavedVisualizations,
  saveVisualization,
  updateVisualization,
  deleteVisualization,
  getVisualizationById,

  // Recent papers
  getRecentPapers,
  addRecentPaper,
  clearRecentPapers,

  // Preferences
  getPreferences,
  updatePreferences,
  resetPreferences,

  // Share links
  createShareLink,
  getShareInfo,

  // Utils
  getStorageStats,
  clearAllStorage,
  STORAGE_KEYS
};
