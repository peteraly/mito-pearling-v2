// User Feedback Component
// Collects user feedback for continuous improvement
// Supports: thumbs up/down, error reporting, corrections

import { useState } from 'react';

/**
 * Quick feedback buttons (thumbs up/down)
 */
export const QuickFeedback = ({
  panelId,
  onFeedback,
  size = 'normal'
}) => {
  const [feedback, setFeedback] = useState(null);
  const [showThanks, setShowThanks] = useState(false);

  const handleFeedback = (type) => {
    setFeedback(type);
    setShowThanks(true);
    onFeedback?.({ panelId, type, timestamp: Date.now() });

    setTimeout(() => setShowThanks(false), 2000);
  };

  const isSmall = size === 'small';

  if (showThanks) {
    return (
      <div className={`text-green-400 ${isSmall ? 'text-xs' : 'text-sm'}`}>
        Thanks for your feedback!
      </div>
    );
  }

  return (
    <div className={`quick-feedback flex items-center gap-2 ${isSmall ? 'text-sm' : ''}`}>
      <span className="text-gray-500 text-xs">Helpful?</span>
      <button
        onClick={() => handleFeedback('up')}
        className={`
          p-1.5 rounded transition-all
          ${feedback === 'up'
            ? 'bg-green-500/20 text-green-400'
            : 'text-gray-500 hover:text-green-400 hover:bg-green-500/10'}
        `}
        title="Yes, this was helpful"
      >
        👍
      </button>
      <button
        onClick={() => handleFeedback('down')}
        className={`
          p-1.5 rounded transition-all
          ${feedback === 'down'
            ? 'bg-red-500/20 text-red-400'
            : 'text-gray-500 hover:text-red-400 hover:bg-red-500/10'}
        `}
        title="No, this needs improvement"
      >
        👎
      </button>
    </div>
  );
};

/**
 * Error types for reporting
 */
const ERROR_TYPES = [
  { id: 'data_wrong', label: 'Data is incorrect', icon: '📊' },
  { id: 'wrong_viz', label: 'Wrong visualization type', icon: '📈' },
  { id: 'missing_info', label: 'Missing information', icon: '❓' },
  { id: 'unclear', label: 'Confusing or unclear', icon: '😕' },
  { id: 'other', label: 'Other issue', icon: '📝' }
];

/**
 * Error Report Modal
 */
export const ErrorReportModal = ({
  panelId,
  panelTitle,
  paperFigure,
  onSubmit,
  onClose
}) => {
  const [selectedType, setSelectedType] = useState(null);
  const [description, setDescription] = useState('');
  const [correction, setCorrection] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!selectedType) return;

    setIsSubmitting(true);

    const report = {
      panelId,
      panelTitle,
      paperFigure,
      errorType: selectedType,
      description,
      correction: correction || null,
      timestamp: Date.now(),
      userAgent: navigator.userAgent
    };

    try {
      await onSubmit?.(report);
      setSubmitted(true);
      setTimeout(onClose, 2000);
    } catch (error) {
      console.error('Failed to submit error report:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="error-report-modal fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-gray-800 rounded-xl p-6 max-w-md mx-4 text-center">
          <div className="text-4xl mb-4">✅</div>
          <h3 className="text-lg font-semibold text-white mb-2">Report Submitted</h3>
          <p className="text-gray-400 text-sm">
            Thank you for helping us improve! Your feedback will be used to make this visualization more accurate.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="error-report-modal fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-xl p-6 max-w-lg mx-4 w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Report an Issue</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-300 text-xl"
          >
            ×
          </button>
        </div>

        {/* Panel context */}
        <div className="bg-gray-700/50 rounded-lg p-3 mb-4 text-sm">
          <div className="text-gray-400">Panel: <span className="text-white">{panelTitle}</span></div>
          {paperFigure && (
            <div className="text-gray-500">Source: {paperFigure}</div>
          )}
        </div>

        {/* Error type selection */}
        <div className="mb-4">
          <label className="text-sm text-gray-400 mb-2 block">What's wrong?</label>
          <div className="grid grid-cols-2 gap-2">
            {ERROR_TYPES.map(type => (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id)}
                className={`
                  p-3 rounded-lg text-left text-sm transition-all
                  ${selectedType === type.id
                    ? 'bg-blue-500/20 border-blue-500 text-white'
                    : 'bg-gray-700/50 border-gray-600 text-gray-300 hover:bg-gray-700'}
                  border
                `}
              >
                <span className="mr-2">{type.icon}</span>
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="mb-4">
          <label className="text-sm text-gray-400 mb-2 block">
            Describe the issue (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What specifically is incorrect or unclear?"
            className="w-full bg-gray-700 text-white rounded-lg p-3 text-sm placeholder-gray-500 resize-none"
            rows={3}
          />
        </div>

        {/* Correction field (shown for data errors) */}
        {selectedType === 'data_wrong' && (
          <div className="mb-4">
            <label className="text-sm text-gray-400 mb-2 block">
              What should it say? (optional)
            </label>
            <textarea
              value={correction}
              onChange={(e) => setCorrection(e.target.value)}
              placeholder="Paste the correct information from the paper..."
              className="w-full bg-gray-700 text-white rounded-lg p-3 text-sm placeholder-gray-500 resize-none"
              rows={3}
            />
            <p className="text-xs text-gray-500 mt-1">
              Include the page number or figure reference if possible
            </p>
          </div>
        )}

        {/* Submit */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!selectedType || isSubmitting}
            className={`
              flex-1 px-4 py-2 rounded-lg font-medium transition-colors
              ${selectedType && !isSubmitting
                ? 'bg-blue-500 text-white hover:bg-blue-600'
                : 'bg-gray-700 text-gray-500 cursor-not-allowed'}
            `}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Combined Feedback Bar for panels
 */
export const PanelFeedbackBar = ({
  panelId,
  panelTitle,
  paperFigure,
  onFeedback,
  onErrorReport
}) => {
  const [showErrorModal, setShowErrorModal] = useState(false);

  const handleErrorSubmit = async (report) => {
    // Log to console for now - would send to analytics/API
    console.log('[Feedback] Error report:', report);
    onErrorReport?.(report);
  };

  return (
    <>
      <div className="panel-feedback-bar flex items-center justify-between px-4 py-2 border-t border-gray-700 bg-gray-800/50">
        <QuickFeedback
          panelId={panelId}
          onFeedback={onFeedback}
          size="small"
        />

        <button
          onClick={() => setShowErrorModal(true)}
          className="text-xs text-gray-500 hover:text-red-400 flex items-center gap-1 transition-colors"
        >
          <span>🚩</span>
          <span>Report issue</span>
        </button>
      </div>

      {showErrorModal && (
        <ErrorReportModal
          panelId={panelId}
          panelTitle={panelTitle}
          paperFigure={paperFigure}
          onSubmit={handleErrorSubmit}
          onClose={() => setShowErrorModal(false)}
        />
      )}
    </>
  );
};

/**
 * Feedback storage helper (localStorage for now)
 */
export const feedbackStore = {
  save(feedback) {
    const existing = this.getAll();
    existing.push(feedback);
    localStorage.setItem('viz_feedback', JSON.stringify(existing));
  },

  getAll() {
    try {
      return JSON.parse(localStorage.getItem('viz_feedback') || '[]');
    } catch {
      return [];
    }
  },

  getStats() {
    const all = this.getAll();
    return {
      total: all.length,
      thumbsUp: all.filter(f => f.type === 'up').length,
      thumbsDown: all.filter(f => f.type === 'down').length,
      errorReports: all.filter(f => f.errorType).length
    };
  }
};

export default PanelFeedbackBar;
