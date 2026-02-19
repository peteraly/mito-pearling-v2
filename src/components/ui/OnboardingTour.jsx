// Onboarding Tour Component
// Guides first-time users through the platform features

import { useState, useEffect, useCallback } from 'react';

/**
 * Tour steps configuration
 */
const DEFAULT_TOUR_STEPS = [
  {
    id: 'welcome',
    title: 'Welcome to Paper Visualizer',
    content: 'Transform scientific papers into interactive visualizations in seconds. Let me show you around!',
    target: null, // No target = centered modal
    position: 'center',
    icon: '👋'
  },
  {
    id: 'upload',
    title: 'Upload Your Paper',
    content: 'Drop a PDF or paste text from any scientific paper. We support all major research formats.',
    target: '[data-tour="upload"]',
    position: 'bottom',
    icon: '📄'
  },
  {
    id: 'complexity',
    title: 'Choose Your Level',
    content: 'Select Simple for quick overviews, Standard for detailed understanding, or Expert for full technical depth.',
    target: '[data-tour="complexity"]',
    position: 'bottom',
    icon: '🎚️'
  },
  {
    id: 'panels',
    title: 'Interactive Panels',
    content: 'Each panel visualizes a key concept. Click, drag, and explore - the data responds to you!',
    target: '[data-tour="panels"]',
    position: 'top',
    icon: '📊'
  },
  {
    id: 'source',
    title: 'Trace to Source',
    content: 'Hover over any data point to see exactly where it came from in the original paper.',
    target: '[data-tour="source"]',
    position: 'left',
    icon: '🔍'
  },
  {
    id: 'verify',
    title: 'Verify Accuracy',
    content: 'Click the verification badge to check how accurately the visualization represents the paper.',
    target: '[data-tour="verify"]',
    position: 'left',
    icon: '✓'
  },
  {
    id: 'feedback',
    title: 'Help Us Improve',
    content: 'Use the feedback buttons to let us know if something looks wrong. Your input makes us better!',
    target: '[data-tour="feedback"]',
    position: 'top',
    icon: '💬'
  },
  {
    id: 'done',
    title: "You're Ready!",
    content: 'Start by uploading a paper or try one of our demo papers to see the platform in action.',
    target: null,
    position: 'center',
    icon: '🚀'
  }
];

/**
 * Local storage key for tour completion
 */
const TOUR_COMPLETED_KEY = 'papervis_tour_completed';

/**
 * Check if tour has been completed
 */
export function isTourCompleted() {
  try {
    return localStorage.getItem(TOUR_COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

/**
 * Mark tour as completed
 */
export function markTourCompleted() {
  try {
    localStorage.setItem(TOUR_COMPLETED_KEY, 'true');
  } catch {
    // Ignore localStorage errors
  }
}

/**
 * Reset tour (for testing or user preference)
 */
export function resetTour() {
  try {
    localStorage.removeItem(TOUR_COMPLETED_KEY);
  } catch {
    // Ignore localStorage errors
  }
}

/**
 * Spotlight overlay component
 */
const Spotlight = ({ target, padding = 8 }) => {
  const [rect, setRect] = useState(null);

  useEffect(() => {
    if (!target) {
      setRect(null);
      return;
    }

    const element = document.querySelector(target);
    if (element) {
      const updateRect = () => {
        const r = element.getBoundingClientRect();
        setRect({
          top: r.top - padding,
          left: r.left - padding,
          width: r.width + padding * 2,
          height: r.height + padding * 2
        });
      };

      updateRect();
      window.addEventListener('resize', updateRect);
      window.addEventListener('scroll', updateRect);

      return () => {
        window.removeEventListener('resize', updateRect);
        window.removeEventListener('scroll', updateRect);
      };
    }
  }, [target, padding]);

  if (!rect) return null;

  return (
    <div
      className="fixed pointer-events-none z-40 border-2 border-blue-500 rounded-lg shadow-[0_0_0_9999px_rgba(0,0,0,0.75)]"
      style={{
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        transition: 'all 0.3s ease-out'
      }}
    />
  );
};

/**
 * Tour tooltip component
 */
const TourTooltip = ({ step, stepIndex, totalSteps, onNext, onPrev, onSkip, position }) => {
  const [tooltipStyle, setTooltipStyle] = useState({});

  useEffect(() => {
    if (step.target && position !== 'center') {
      const element = document.querySelector(step.target);
      if (element) {
        const rect = element.getBoundingClientRect();
        const style = {};

        switch (position) {
          case 'bottom':
            style.top = rect.bottom + 16;
            style.left = rect.left + rect.width / 2;
            style.transform = 'translateX(-50%)';
            break;
          case 'top':
            style.bottom = window.innerHeight - rect.top + 16;
            style.left = rect.left + rect.width / 2;
            style.transform = 'translateX(-50%)';
            break;
          case 'left':
            style.top = rect.top + rect.height / 2;
            style.right = window.innerWidth - rect.left + 16;
            style.transform = 'translateY(-50%)';
            break;
          case 'right':
            style.top = rect.top + rect.height / 2;
            style.left = rect.right + 16;
            style.transform = 'translateY(-50%)';
            break;
          default:
            break;
        }

        setTooltipStyle(style);
      }
    }
  }, [step, position]);

  const isCentered = position === 'center' || !step.target;

  return (
    <div
      className={`
        fixed z-50 bg-gray-800 rounded-xl shadow-2xl border border-gray-700
        ${isCentered ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2' : ''}
        max-w-sm w-full p-5
      `}
      style={isCentered ? {} : tooltipStyle}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <span className="text-2xl">{step.icon}</span>
        <h3 className="text-lg font-semibold text-white">{step.title}</h3>
      </div>

      {/* Content */}
      <p className="text-gray-300 text-sm mb-4 leading-relaxed">{step.content}</p>

      {/* Progress */}
      <div className="flex items-center gap-1 mb-4">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              i <= stepIndex ? 'bg-blue-500' : 'bg-gray-700'
            }`}
          />
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={onSkip}
          className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
        >
          Skip tour
        </button>

        <div className="flex items-center gap-2">
          {stepIndex > 0 && (
            <button
              onClick={onPrev}
              className="px-3 py-1.5 text-sm text-gray-400 hover:text-white transition-colors"
            >
              Back
            </button>
          )}
          <button
            onClick={onNext}
            className="px-4 py-1.5 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
          >
            {stepIndex === totalSteps - 1 ? "Let's go!" : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Main OnboardingTour component
 */
export const OnboardingTour = ({
  steps = DEFAULT_TOUR_STEPS,
  onComplete,
  autoStart = true,
  forceShow = false
}) => {
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (autoStart && !isTourCompleted()) {
      // Delay start slightly for smoother UX
      const timer = setTimeout(() => setIsActive(true), 500);
      return () => clearTimeout(timer);
    }
    if (forceShow) {
      setIsActive(true);
    }
  }, [autoStart, forceShow]);

  const handleNext = useCallback(() => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleComplete();
    }
  }, [currentStep, steps.length]);

  const handlePrev = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep]);

  const handleComplete = useCallback(() => {
    setIsActive(false);
    markTourCompleted();
    onComplete?.();
  }, [onComplete]);

  const handleSkip = useCallback(() => {
    handleComplete();
  }, [handleComplete]);

  // Keyboard navigation
  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') handleSkip();
      if (e.key === 'ArrowRight' || e.key === 'Enter') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, handleNext, handlePrev, handleSkip]);

  if (!isActive) return null;

  const step = steps[currentStep];

  return (
    <div className="tour-overlay">
      {/* Backdrop */}
      {step.target ? (
        <Spotlight target={step.target} />
      ) : (
        <div className="fixed inset-0 bg-black/75 z-40" onClick={handleSkip} />
      )}

      {/* Tooltip */}
      <TourTooltip
        step={step}
        stepIndex={currentStep}
        totalSteps={steps.length}
        onNext={handleNext}
        onPrev={handlePrev}
        onSkip={handleSkip}
        position={step.position}
      />
    </div>
  );
};

/**
 * Tour trigger button (for restarting tour)
 */
export const TourTrigger = ({ onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
  >
    <span>❓</span>
    <span>Take a tour</span>
  </button>
);

export default OnboardingTour;
