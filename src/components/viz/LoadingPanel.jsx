// Loading Panel Component
// Skeleton loader for panels being generated
// Shows progress and status during generation

/**
 * Loading Panel - displays while panel is being generated
 */
export function LoadingPanel({
  panelId,
  panelIndex,
  message = 'Generating visualization...',
  progress = null,
  stage = null,
  className = ''
}) {
  return (
    <div className={`loading-panel bg-gray-800 rounded-2xl overflow-hidden ${className}`}>
      {/* Header skeleton */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-700 rounded-full animate-pulse" />
          <div className="flex-1">
            <div className="h-5 bg-gray-700 rounded w-3/4 mb-2 animate-pulse" />
            <div className="h-3 bg-gray-700/50 rounded w-1/2 animate-pulse" />
          </div>
          {panelIndex !== undefined && (
            <span className="px-2 py-1 bg-gray-700 text-gray-400 text-xs rounded">
              Panel {panelIndex + 1}
            </span>
          )}
        </div>
      </div>

      {/* Visualization skeleton */}
      <div className="p-4">
        <div className="h-48 bg-gray-700/30 rounded-lg flex items-center justify-center">
          <div className="text-center">
            {/* Spinner */}
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />

            {/* Message */}
            <p className="text-gray-400 text-sm mb-1">{message}</p>

            {/* Stage indicator */}
            {stage && (
              <p className="text-gray-500 text-xs mb-3">
                Stage: {stage}
              </p>
            )}

            {/* Progress bar */}
            {progress !== null && (
              <div className="w-48 mx-auto">
                <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 transition-all duration-300 ease-out"
                    style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">{Math.round(progress)}% complete</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content skeleton */}
      <div className="p-4 border-t border-gray-700 space-y-3">
        <div className="h-4 bg-gray-700 rounded w-full animate-pulse" />
        <div className="h-4 bg-gray-700 rounded w-5/6 animate-pulse" />
        <div className="h-4 bg-gray-700 rounded w-4/6 animate-pulse" />
      </div>
    </div>
  );
}

/**
 * Mini Loading Indicator - for inline use
 */
export function LoadingIndicator({ size = 'md', message = '' }) {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4'
  };

  return (
    <div className="flex items-center gap-2">
      <div
        className={`${sizeClasses[size]} border-blue-500 border-t-transparent rounded-full animate-spin`}
      />
      {message && (
        <span className="text-gray-400 text-sm">{message}</span>
      )}
    </div>
  );
}

/**
 * Loading Dots - subtle loading indicator
 */
export function LoadingDots({ className = '' }) {
  return (
    <span className={`inline-flex gap-1 ${className}`}>
      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
    </span>
  );
}

/**
 * Generation Progress Card - shows multi-panel generation progress
 */
export function GenerationProgress({
  totalPanels,
  completedPanels,
  currentPanel,
  stage,
  errors = [],
  className = ''
}) {
  const progress = totalPanels > 0 ? (completedPanels / totalPanels) * 100 : 0;

  return (
    <div className={`generation-progress bg-gray-800 rounded-xl p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-white font-medium">Generating Panels</h4>
        <span className="text-gray-400 text-sm">
          {completedPanels}/{totalPanels}
        </span>
      </div>

      {/* Overall progress bar */}
      <div className="h-2 bg-gray-700 rounded-full overflow-hidden mb-3">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Current status */}
      <div className="flex items-center gap-2 text-sm">
        <LoadingIndicator size="sm" />
        <span className="text-gray-400">
          {currentPanel !== null
            ? `Panel ${currentPanel + 1}: ${stage || 'Processing...'}`
            : stage || 'Initializing...'}
        </span>
      </div>

      {/* Error count */}
      {errors.length > 0 && (
        <div className="mt-2 text-xs text-red-400">
          ⚠️ {errors.length} panel{errors.length > 1 ? 's' : ''} failed
        </div>
      )}
    </div>
  );
}

export default LoadingPanel;
