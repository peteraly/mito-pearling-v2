// Saved Library Component
// Displays and manages user's saved visualizations

import { useState, useEffect, useCallback } from 'react';
import {
  getSavedVisualizations,
  deleteVisualization,
  getRecentPapers,
  clearRecentPapers,
  getStorageStats
} from '../../lib/storage';

/**
 * Saved visualization card
 */
const SavedCard = ({ visualization, onLoad, onDelete }) => {
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const handleDelete = () => {
    if (showConfirmDelete) {
      onDelete(visualization.id);
      setShowConfirmDelete(false);
    } else {
      setShowConfirmDelete(true);
      setTimeout(() => setShowConfirmDelete(false), 3000);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });
  };

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden hover:border-gray-600 transition-colors">
      {/* Thumbnail */}
      <div className="h-32 bg-gray-900 flex items-center justify-center">
        {visualization.thumbnail ? (
          <img
            src={visualization.thumbnail}
            alt={visualization.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-4xl opacity-30">📊</span>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="text-sm font-medium text-white mb-1 truncate" title={visualization.title}>
          {visualization.title}
        </h3>
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
          <span>{visualization.panelCount} panels</span>
          <span>•</span>
          <span>{formatDate(visualization.createdAt)}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => onLoad(visualization)}
            className="flex-1 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded transition-colors"
          >
            Open
          </button>
          <button
            onClick={handleDelete}
            className={`px-3 py-1.5 text-xs rounded transition-colors ${
              showConfirmDelete
                ? 'bg-red-500/20 text-red-400'
                : 'bg-gray-700 hover:bg-gray-600 text-gray-400'
            }`}
          >
            {showConfirmDelete ? 'Confirm?' : '🗑️'}
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Recent paper item
 */
const RecentItem = ({ paper, onSelect }) => (
  <button
    onClick={() => onSelect(paper)}
    className="w-full p-3 text-left bg-gray-800 hover:bg-gray-750 rounded-lg border border-gray-700 hover:border-gray-600 transition-colors"
  >
    <div className="text-sm text-white font-medium mb-1 truncate">{paper.title}</div>
    {paper.abstract && (
      <div className="text-xs text-gray-500 line-clamp-2">{paper.abstract}...</div>
    )}
    <div className="text-xs text-gray-600 mt-2">
      {new Date(paper.accessedAt).toLocaleDateString()}
    </div>
  </button>
);

/**
 * Main Saved Library component
 */
export const SavedLibrary = ({
  isOpen,
  onClose,
  onLoadVisualization,
  onLoadPaper
}) => {
  const [tab, setTab] = useState('saved');
  const [saved, setSaved] = useState([]);
  const [recent, setRecent] = useState([]);
  const [stats, setStats] = useState(null);

  // Load data
  useEffect(() => {
    if (isOpen) {
      setSaved(getSavedVisualizations());
      setRecent(getRecentPapers());
      setStats(getStorageStats());
    }
  }, [isOpen]);

  const handleDelete = useCallback((id) => {
    deleteVisualization(id);
    setSaved(getSavedVisualizations());
    setStats(getStorageStats());
  }, []);

  const handleClearRecent = useCallback(() => {
    clearRecentPapers();
    setRecent([]);
    setStats(getStorageStats());
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-xl border border-gray-700 max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between shrink-0">
          <h2 className="text-lg font-semibold text-white">Your Library</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 py-2 border-b border-gray-800 flex gap-4 shrink-0">
          <button
            onClick={() => setTab('saved')}
            className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              tab === 'saved'
                ? 'bg-blue-500/20 text-blue-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Saved ({saved.length})
          </button>
          <button
            onClick={() => setTab('recent')}
            className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              tab === 'recent'
                ? 'bg-blue-500/20 text-blue-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Recent ({recent.length})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'saved' && (
            <>
              {saved.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4">📁</div>
                  <h3 className="text-white font-medium mb-2">No saved visualizations</h3>
                  <p className="text-gray-500 text-sm">
                    When you create visualizations, you can save them here for quick access.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {saved.map((viz) => (
                    <SavedCard
                      key={viz.id}
                      visualization={viz}
                      onLoad={() => {
                        onLoadVisualization(viz);
                        onClose();
                      }}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'recent' && (
            <>
              {recent.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4">📄</div>
                  <h3 className="text-white font-medium mb-2">No recent papers</h3>
                  <p className="text-gray-500 text-sm">
                    Papers you've visualized will appear here.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex justify-end mb-4">
                    <button
                      onClick={handleClearRecent}
                      className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      Clear history
                    </button>
                  </div>
                  <div className="space-y-2">
                    {recent.map((paper, i) => (
                      <RecentItem
                        key={i}
                        paper={paper}
                        onSelect={() => {
                          onLoadPaper?.(paper);
                          onClose();
                        }}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {/* Footer with stats */}
        {stats && (
          <div className="px-6 py-3 border-t border-gray-800 flex items-center justify-between text-xs text-gray-600 shrink-0">
            <span>{stats.savedCount}/{stats.maxSaved} saved</span>
            <span>{stats.totalSizeMB} MB used</span>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Save button for quick save
 */
export const SaveButton = ({ onClick, isSaved = false, size = 'normal' }) => {
  const isSmall = size === 'small';

  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-1.5 rounded-lg transition-colors
        ${isSaved
          ? 'bg-green-500/20 text-green-400'
          : 'bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white'
        }
        ${isSmall ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm'}
      `}
      title={isSaved ? 'Saved to library' : 'Save to library'}
    >
      <span>{isSaved ? '✓' : '💾'}</span>
      <span>{isSaved ? 'Saved' : 'Save'}</span>
    </button>
  );
};

/**
 * Library button (trigger for modal)
 */
export const LibraryButton = ({ onClick, count = 0 }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-2 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg text-sm transition-colors"
  >
    <span>📚</span>
    <span>Library</span>
    {count > 0 && (
      <span className="px-1.5 py-0.5 bg-blue-500/30 text-blue-400 text-xs rounded-full">
        {count}
      </span>
    )}
  </button>
);

export default SavedLibrary;
