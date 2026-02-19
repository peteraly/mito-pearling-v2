// Error Boundary Component
// Catches React render errors and shows fallback UI
// Prevents entire app from crashing due to one component failure

import { Component } from 'react';

/**
 * Error Boundary - catches render errors in child components
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });

    // Log error
    console.error('[ErrorBoundary] Caught error:', {
      error: error?.message,
      componentStack: errorInfo?.componentStack,
      panelId: this.props.panelId,
      context: this.props.context
    });

    // Call onError callback if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });

    if (this.props.onRetry) {
      this.props.onRetry();
    }
  };

  handleReport = () => {
    if (this.props.onReport) {
      this.props.onReport({
        error: this.state.error,
        errorInfo: this.state.errorInfo,
        panelId: this.props.panelId,
        context: this.props.context
      });
    }
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default fallback UI
      return (
        <div className="error-boundary bg-gray-800 rounded-2xl p-6 border border-red-500/30">
          <div className="flex items-start gap-4">
            <div className="text-3xl">⚠️</div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-red-400 mb-2">
                {this.props.title || 'Display Error'}
              </h3>
              <p className="text-gray-400 text-sm mb-4">
                {this.props.fallbackMessage || 'This component encountered a rendering error.'}
              </p>

              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={this.handleRetry}
                  className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded transition-colors flex items-center gap-1"
                >
                  <span>🔄</span>
                  <span>Try Again</span>
                </button>

                {this.props.onReport && (
                  <button
                    onClick={this.handleReport}
                    className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded transition-colors flex items-center gap-1"
                  >
                    <span>📝</span>
                    <span>Report Error</span>
                  </button>
                )}

                {this.props.onRegenerate && (
                  <button
                    onClick={() => {
                      this.setState({ hasError: false, error: null, errorInfo: null });
                      this.props.onRegenerate();
                    }}
                    className="px-3 py-1.5 bg-purple-500 hover:bg-purple-600 text-white text-sm rounded transition-colors flex items-center gap-1"
                  >
                    <span>✨</span>
                    <span>Regenerate</span>
                  </button>
                )}
              </div>

              {/* Technical details (collapsible) */}
              {this.props.showDetails && this.state.error && (
                <details className="mt-4">
                  <summary className="text-gray-500 text-xs cursor-pointer hover:text-gray-400">
                    Technical Details
                  </summary>
                  <div className="mt-2 p-3 bg-gray-900 rounded text-xs overflow-auto max-h-48">
                    <p className="text-red-400 mb-2">
                      {this.state.error.toString()}
                    </p>
                    {this.state.errorInfo?.componentStack && (
                      <pre className="text-gray-500 whitespace-pre-wrap">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    )}
                  </div>
                </details>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Functional wrapper for ErrorBoundary with hooks support
 */
export function withErrorBoundary(WrappedComponent, boundaryProps = {}) {
  return function WithErrorBoundary(props) {
    return (
      <ErrorBoundary {...boundaryProps}>
        <WrappedComponent {...props} />
      </ErrorBoundary>
    );
  };
}

/**
 * Higher-order component that adds error boundary
 */
export function createSafeComponent(Component, options = {}) {
  const SafeComponent = (props) => (
    <ErrorBoundary
      fallbackMessage={options.fallbackMessage}
      showDetails={options.showDetails}
      onError={options.onError}
      {...props.errorBoundaryProps}
    >
      <Component {...props} />
    </ErrorBoundary>
  );

  SafeComponent.displayName = `Safe(${Component.displayName || Component.name || 'Component'})`;

  return SafeComponent;
}

export default ErrorBoundary;
