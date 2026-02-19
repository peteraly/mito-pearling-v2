// Loading Skeletons
// Provides skeleton loaders for better perceived performance

/**
 * Base skeleton animation styles
 */
const shimmerClass = 'animate-pulse bg-gradient-to-r from-gray-700 via-gray-600 to-gray-700 bg-[length:200%_100%]';

/**
 * Panel skeleton - shows while panel is loading
 */
export const PanelSkeleton = ({ showHeader = true }) => (
  <div className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden">
    {/* Header skeleton */}
    {showHeader && (
      <div className="px-5 py-4 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full ${shimmerClass}`} />
          <div className="flex-1">
            <div className={`h-4 w-48 rounded ${shimmerClass} mb-2`} />
            <div className={`h-3 w-24 rounded ${shimmerClass}`} />
          </div>
        </div>
      </div>
    )}

    {/* Visualization area skeleton */}
    <div className="p-6 min-h-[200px]">
      <div className={`h-40 rounded-lg ${shimmerClass}`} />
    </div>

    {/* Content skeleton */}
    <div className="p-4 border-t border-gray-700">
      <div className={`h-4 w-full rounded ${shimmerClass} mb-2`} />
      <div className={`h-4 w-3/4 rounded ${shimmerClass} mb-2`} />
      <div className={`h-4 w-1/2 rounded ${shimmerClass}`} />
    </div>
  </div>
);

/**
 * Grid of panel skeletons
 */
export const PanelGridSkeleton = ({ count = 8, columns = 2 }) => (
  <div className={`grid grid-cols-1 md:grid-cols-${columns} gap-6`}>
    {Array.from({ length: count }).map((_, i) => (
      <PanelSkeleton key={i} />
    ))}
  </div>
);

/**
 * Text skeleton - for text content
 */
export const TextSkeleton = ({ lines = 3, className = '' }) => (
  <div className={`space-y-2 ${className}`}>
    {Array.from({ length: lines }).map((_, i) => (
      <div
        key={i}
        className={`h-4 rounded ${shimmerClass}`}
        style={{ width: `${Math.max(40, 100 - i * 15)}%` }}
      />
    ))}
  </div>
);

/**
 * Card skeleton
 */
export const CardSkeleton = ({ className = '' }) => (
  <div className={`bg-gray-800 rounded-xl p-4 ${className}`}>
    <div className={`h-4 w-32 rounded ${shimmerClass} mb-3`} />
    <div className={`h-20 rounded ${shimmerClass}`} />
  </div>
);

/**
 * Progress indicator with message
 */
export const ProgressSkeleton = ({ progress = 0, message = 'Loading...' }) => (
  <div className="text-center py-12">
    <div className="w-16 h-16 mx-auto mb-4 relative">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
        <circle
          cx="18" cy="18" r="16"
          fill="none"
          stroke="#374151"
          strokeWidth="3"
        />
        <circle
          cx="18" cy="18" r="16"
          fill="none"
          stroke="#3b82f6"
          strokeWidth="3"
          strokeDasharray={`${progress} 100`}
          strokeLinecap="round"
          className="transition-all duration-300"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-sm font-medium text-white">
        {Math.round(progress)}%
      </div>
    </div>
    <div className="text-gray-400 text-sm">{message}</div>
  </div>
);

/**
 * Step progress indicator
 */
export const StepProgress = ({ steps, currentStep }) => (
  <div className="flex items-center justify-center gap-2 mb-6">
    {steps.map((step, i) => {
      const isComplete = i < currentStep;
      const isCurrent = i === currentStep;

      return (
        <div key={i} className="flex items-center">
          <div
            className={`
              w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
              transition-all duration-300
              ${isComplete ? 'bg-green-500 text-white' : ''}
              ${isCurrent ? 'bg-blue-500 text-white ring-2 ring-blue-500/50' : ''}
              ${!isComplete && !isCurrent ? 'bg-gray-700 text-gray-400' : ''}
            `}
          >
            {isComplete ? '✓' : i + 1}
          </div>
          {i < steps.length - 1 && (
            <div
              className={`w-12 h-0.5 mx-1 transition-all duration-300 ${
                isComplete ? 'bg-green-500' : 'bg-gray-700'
              }`}
            />
          )}
        </div>
      );
    })}
  </div>
);

/**
 * Inline loading spinner
 */
export const Spinner = ({ size = 'normal', className = '' }) => {
  const sizeClasses = {
    small: 'w-4 h-4',
    normal: 'w-6 h-6',
    large: 'w-8 h-8'
  };

  return (
    <svg
      className={`animate-spin ${sizeClasses[size]} ${className}`}
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12" cy="12" r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
};

/**
 * Full page loading state
 */
export const PageLoader = ({ message = 'Loading...', progress }) => (
  <div className="min-h-screen bg-gray-900 flex items-center justify-center">
    <div className="text-center">
      {progress !== undefined ? (
        <ProgressSkeleton progress={progress} message={message} />
      ) : (
        <>
          <Spinner size="large" className="text-blue-500 mx-auto mb-4" />
          <div className="text-gray-400">{message}</div>
        </>
      )}
    </div>
  </div>
);

/**
 * Error state with retry
 */
export const ErrorState = ({ message, onRetry, retryLabel = 'Try Again' }) => (
  <div className="text-center py-12 px-4">
    <div className="text-4xl mb-4">⚠️</div>
    <h3 className="text-lg font-medium text-white mb-2">Something went wrong</h3>
    <p className="text-gray-400 text-sm mb-6 max-w-md mx-auto">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
      >
        {retryLabel}
      </button>
    )}
  </div>
);

/**
 * Empty state
 */
export const EmptyState = ({ icon = '📄', title, message, action }) => (
  <div className="text-center py-12 px-4">
    <div className="text-4xl mb-4">{icon}</div>
    <h3 className="text-lg font-medium text-white mb-2">{title}</h3>
    {message && <p className="text-gray-400 text-sm mb-6 max-w-md mx-auto">{message}</p>}
    {action}
  </div>
);

export default {
  PanelSkeleton,
  PanelGridSkeleton,
  TextSkeleton,
  CardSkeleton,
  ProgressSkeleton,
  StepProgress,
  Spinner,
  PageLoader,
  ErrorState,
  EmptyState
};
