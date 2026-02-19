// Guided Tour Component
// "World model" navigation - helps users explore panels systematically
// Implements the planning/action aspect of intelligent systems

import { useState } from 'react';

/**
 * Action icons for different exploration actions
 */
const ACTION_ICONS = {
  hover: '👆',
  click: '🖱️',
  read: '📖',
  adjust: '🎚️',
  slider: '🎚️',
  explore: '🔍',
  compare: '⚖️',
  observe: '👁️',
  default: '➡️'
};

/**
 * Get icon for action type
 */
function getActionIcon(action) {
  const lowerAction = (action || '').toLowerCase();
  for (const [key, icon] of Object.entries(ACTION_ICONS)) {
    if (lowerAction.includes(key)) return icon;
  }
  return ACTION_ICONS.default;
}

/**
 * Guided Tour - displays exploration path for a panel
 */
export function GuidedTour({
  explorationPath = [],
  onStepClick,
  onNavigateToPanel,
  currentPanelId,
  className = ''
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  if (!explorationPath || explorationPath.length === 0) {
    return null;
  }

  const handleStepClick = (step, index) => {
    setCurrentStep(index);
    if (onStepClick) {
      onStepClick(step);
    }
  };

  const handleNext = () => {
    const nextIndex = currentStep + 1;
    if (nextIndex < explorationPath.length) {
      setCurrentStep(nextIndex);
      if (onStepClick) {
        onStepClick(explorationPath[nextIndex]);
      }
    } else {
      // Last step - check for next panel navigation
      const lastStep = explorationPath[explorationPath.length - 1];
      if (lastStep?.nextPanel && onNavigateToPanel) {
        onNavigateToPanel(lastStep.nextPanel);
      }
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      const prevIndex = currentStep - 1;
      setCurrentStep(prevIndex);
      if (onStepClick) {
        onStepClick(explorationPath[prevIndex]);
      }
    }
  };

  const activeStep = explorationPath[currentStep];
  const isLastStep = currentStep === explorationPath.length - 1;
  const hasNextPanel = activeStep?.nextPanel;

  return (
    <div className={`guided-tour ${className}`}>
      {/* Collapsed view - just a button */}
      {!isExpanded ? (
        <button
          onClick={() => setIsExpanded(true)}
          className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-purple-500/20 to-blue-500/20
                     border border-purple-500/30 rounded-lg text-sm text-purple-300
                     hover:from-purple-500/30 hover:to-blue-500/30 transition-all"
        >
          <span>🧭</span>
          <span>Guided Tour</span>
          <span className="text-xs text-gray-400">({explorationPath.length} steps)</span>
        </button>
      ) : (
        /* Expanded view - full tour UI */
        <div className="bg-gray-800/90 backdrop-blur-sm rounded-xl border border-purple-500/30 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-2 bg-gradient-to-r from-purple-500/20 to-blue-500/20 border-b border-purple-500/20">
            <div className="flex items-center gap-2">
              <span>🧭</span>
              <span className="text-sm font-medium text-white">Guided Exploration</span>
            </div>
            <button
              onClick={() => setIsExpanded(false)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Progress bar */}
          <div className="px-4 py-2 border-b border-gray-700">
            <div className="flex gap-1">
              {explorationPath.map((_, index) => (
                <button
                  key={index}
                  onClick={() => handleStepClick(explorationPath[index], index)}
                  className={`flex-1 h-1.5 rounded-full transition-all ${
                    index === currentStep
                      ? 'bg-purple-500'
                      : index < currentStep
                      ? 'bg-purple-500/50'
                      : 'bg-gray-600'
                  }`}
                />
              ))}
            </div>
            <div className="text-xs text-gray-400 mt-1">
              Step {currentStep + 1} of {explorationPath.length}
            </div>
          </div>

          {/* Current step content */}
          <div className="p-4">
            <div className="flex items-start gap-3">
              <div className="text-2xl">{getActionIcon(activeStep?.action)}</div>
              <div className="flex-1">
                <div className="text-white font-medium capitalize">
                  {activeStep?.action || 'Explore'}
                  {activeStep?.target && activeStep.target !== 'panel' && (
                    <span className="ml-2 text-purple-400 font-normal">
                      "{activeStep.target}"
                    </span>
                  )}
                </div>
                <p className="text-gray-300 text-sm mt-1">
                  {activeStep?.why || 'Discover insights about this visualization'}
                </p>
              </div>
            </div>

            {/* Next panel hint */}
            {isLastStep && hasNextPanel && (
              <div className="mt-3 p-2 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <div className="text-xs text-blue-400 flex items-center gap-2">
                  <span>💡</span>
                  <span>Continue to Panel {hasNextPanel} for deeper understanding</span>
                </div>
              </div>
            )}
          </div>

          {/* Navigation buttons */}
          <div className="flex gap-2 px-4 pb-4">
            <button
              onClick={handlePrev}
              disabled={currentStep === 0}
              className={`flex-1 px-3 py-2 rounded-lg text-sm transition-colors ${
                currentStep === 0
                  ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                  : 'bg-gray-700 text-white hover:bg-gray-600'
              }`}
            >
              ← Previous
            </button>
            <button
              onClick={handleNext}
              className="flex-1 px-3 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm transition-colors"
            >
              {isLastStep && hasNextPanel ? (
                <>Next Panel →</>
              ) : isLastStep ? (
                <>Complete ✓</>
              ) : (
                <>Next →</>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Mini tour indicator - shows in panel header
 */
export function TourIndicator({ stepCount, onClick }) {
  if (!stepCount || stepCount === 0) return null;

  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1 px-2 py-1 bg-purple-500/20 text-purple-400
                 text-xs rounded hover:bg-purple-500/30 transition-colors"
      title="Start guided tour"
    >
      <span>🧭</span>
      <span>{stepCount} steps</span>
    </button>
  );
}

export default GuidedTour;
