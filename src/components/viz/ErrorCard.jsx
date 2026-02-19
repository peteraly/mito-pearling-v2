// Error Card Component
// User-friendly error display for failed panels
// UI CONTRACT: Never show blank - always show actionable information

import { useState } from 'react';
import { getUserMessage, isRecoverable, getRecoveryAction } from '../../lib/errorCodes.js';

/**
 * Error Card - displays when panel generation/rendering fails
 */
export function ErrorCard({
  errorCode,
  errorMessage,
  panelTitle,
  panelId,
  rawData,
  onRetry,
  onRepair,
  onReport,
  className = ''
}) {
  const [showRaw, setShowRaw] = useState(false);

  const userMessage = getUserMessage(errorCode) || errorMessage || 'Something went wrong generating this visualization.';
  const recoverable = isRecoverable(errorCode);
  const recoveryAction = getRecoveryAction(errorCode);

  return (
    <div className={`error-card bg-gray-800 rounded-2xl overflow-hidden border border-red-500/30 ${className}`}>
      {/* Header */}
      <div className="p-4 bg-red-500/10 border-b border-red-500/20">
        <div className="flex items-center gap-3">
          <span className="text-2xl">⚠️</span>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-white">
              {panelTitle || `Panel ${panelId ?? ''}`}
            </h3>
            <span className="text-xs text-red-400/80 font-mono">
              {errorCode || 'ERROR'}
            </span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-4">
        {/* User-friendly message */}
        <p className="text-gray-300">
          {userMessage}
        </p>

        {/* Recovery options based on error type */}
        <div className="flex flex-wrap gap-2">
          {recoverable && onRetry && (
            <button
              onClick={onRetry}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-lg transition-colors flex items-center gap-2"
            >
              <span>🔄</span>
              <span>Retry</span>
            </button>
          )}

          {recoverable && onRepair && (recoveryAction === 'repair_json' || recoveryAction === 'repair') && (
            <button
              onClick={onRepair}
              className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white text-sm rounded-lg transition-colors flex items-center gap-2"
            >
              <span>🔧</span>
              <span>Auto-Repair</span>
            </button>
          )}

          {onReport && (
            <button
              onClick={() => onReport({ errorCode, errorMessage, panelId, rawData })}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded-lg transition-colors flex items-center gap-2"
            >
              <span>📝</span>
              <span>Report Issue</span>
            </button>
          )}
        </div>

        {/* Expand to see raw data (for debugging) */}
        {rawData && (
          <div className="pt-2 border-t border-gray-700">
            <button
              onClick={() => setShowRaw(!showRaw)}
              className="text-xs text-gray-500 hover:text-gray-400 flex items-center gap-1"
            >
              <span>{showRaw ? '▼' : '▶'}</span>
              <span>Show raw extraction</span>
            </button>

            {showRaw && (
              <pre className="mt-2 p-3 bg-gray-900 rounded text-xs text-gray-400 overflow-auto max-h-48">
                {typeof rawData === 'string' ? rawData : JSON.stringify(rawData, null, 2)}
              </pre>
            )}
          </div>
        )}
      </div>

      {/* Footer - helpful tip */}
      <div className="px-4 py-3 bg-gray-900/50 text-xs text-gray-500 border-t border-gray-700">
        💡 Tip: Try pasting the paper text directly for better results
      </div>
    </div>
  );
}

/**
 * Mini Error Badge - for inline error indicators
 */
export function ErrorBadge({ errorCode, message, onClick }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1 px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded hover:bg-red-500/30 transition-colors"
      title={message || getUserMessage(errorCode)}
    >
      <span>⚠️</span>
      <span>{errorCode || 'Error'}</span>
    </button>
  );
}

/**
 * Warning Banner - for non-critical issues
 */
export function WarningBanner({ warnings = [], onDismiss }) {
  if (warnings.length === 0) return null;

  return (
    <div className="px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-lg">
      <div className="flex items-start gap-2">
        <span className="text-amber-400">⚠️</span>
        <div className="flex-1">
          <p className="text-sm text-amber-300">
            {warnings.length === 1
              ? warnings[0]
              : `${warnings.length} warnings detected`}
          </p>
          {warnings.length > 1 && (
            <ul className="mt-1 text-xs text-amber-400/70 list-disc list-inside">
              {warnings.slice(0, 3).map((w, i) => (
                <li key={i}>{w}</li>
              ))}
              {warnings.length > 3 && (
                <li>...and {warnings.length - 3} more</li>
              )}
            </ul>
          )}
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-amber-400/50 hover:text-amber-400"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

export default ErrorCard;
