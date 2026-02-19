// Guided Exploration Component
// Provides contextual hints to help users learn through interaction
// Based on generative learning theory: active hypothesis testing
// Enhanced with Claude-generated explorationPath for content-specific guidance

import { useState, useEffect } from 'react';
import { GuidedTour, TourIndicator } from './GuidedTour';

/**
 * Generate exploration hints based on panel content and viz type
 */
export function generateExplorationHints(panel) {
  const hints = [];
  const vizType = panel?.vizType || panel?.visualizationType;

  // Parameter explorer hints
  if (vizType === 'parameter_explorer' || panel?.variables?.length > 0) {
    const variables = panel.variables || [];
    if (variables.length >= 2) {
      hints.push({
        type: 'experiment',
        text: `Try increasing ${variables[0]?.name || 'the first parameter'} while decreasing ${variables[1]?.name || 'the second'} to see how they interact`,
        action: 'slider'
      });
    }
    if (panel.thresholds?.length > 0) {
      hints.push({
        type: 'discover',
        text: `Adjust the sliders to find the threshold where the behavior changes`,
        action: 'slider'
      });
    }
  }

  // Comparison hints
  if (vizType === 'comparison' || vizType === 'before_after') {
    hints.push({
      type: 'compare',
      text: `Toggle between conditions to spot the key differences`,
      action: 'toggle'
    });
  }

  // Process/animation hints
  if (vizType === 'process_diagram' || vizType === 'mechanism_animation' || vizType === 'timeline_animation') {
    hints.push({
      type: 'observe',
      text: `Watch the animation, then pause at key moments to examine details`,
      action: 'play'
    });
    hints.push({
      type: 'explore',
      text: `Click on each step to learn what happens at that stage`,
      action: 'click'
    });
  }

  // Structure diagram hints
  if (vizType === 'structure_diagram' || vizType === 'cell_diagram') {
    hints.push({
      type: 'explore',
      text: `Hover over different structures to see their function`,
      action: 'hover'
    });
  }

  // Network hints
  if (vizType === 'network' || vizType === 'network_graph') {
    hints.push({
      type: 'explore',
      text: `Click on a node to highlight its connections`,
      action: 'click'
    });
  }

  // Data points hints
  if (panel?.concept?.dataPoints?.length > 0) {
    hints.push({
      type: 'verify',
      text: `Hover over data points to see their source in the paper`,
      action: 'hover'
    });
  }

  // Generic hint if nothing specific
  if (hints.length === 0) {
    hints.push({
      type: 'explore',
      text: `Interact with the visualization to explore the data`,
      action: 'hover'
    });
  }

  return hints;
}

/**
 * Exploration Hint Display Component
 */
export const ExplorationHint = ({
  hint,
  onDismiss,
  compact = false
}) => {
  const icons = {
    experiment: '🔬',
    discover: '💡',
    compare: '⚖️',
    observe: '👁️',
    explore: '🔍',
    verify: '✓'
  };

  const actionIcons = {
    slider: '↔️',
    toggle: '🔀',
    play: '▶️',
    click: '👆',
    hover: '✋'
  };

  if (compact) {
    return (
      <div className="exploration-hint-compact flex items-center gap-2 text-xs text-gray-400 bg-gray-800/50 px-3 py-1.5 rounded-full">
        <span>{icons[hint.type] || '💡'}</span>
        <span>{hint.text}</span>
        {onDismiss && (
          <button onClick={onDismiss} className="text-gray-500 hover:text-gray-300 ml-1">×</button>
        )}
      </div>
    );
  }

  return (
    <div className="exploration-hint bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 mb-4">
      <div className="flex items-start gap-3">
        <span className="text-xl">{icons[hint.type] || '💡'}</span>
        <div className="flex-1">
          <div className="text-sm text-blue-300 font-medium">Try this:</div>
          <div className="text-sm text-gray-300 mt-1">{hint.text}</div>
        </div>
        <span className="text-lg text-gray-500">{actionIcons[hint.action]}</span>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-gray-500 hover:text-gray-300 text-sm"
          >
            Got it
          </button>
        )}
      </div>
    </div>
  );
};

/**
 * Guided Exploration Manager
 * Shows hints one at a time, tracks which have been seen
 * Prioritizes Claude-generated explorationPath when available
 */
export const GuidedExploration = ({
  panel,
  showAll = false,
  onHintAction,
  onNavigateToPanel
}) => {
  const [hints, setHints] = useState([]);
  const [currentHintIndex, setCurrentHintIndex] = useState(0);
  const [dismissedHints, setDismissedHints] = useState(new Set());
  const [isMinimized, setIsMinimized] = useState(false);
  const [showTour, setShowTour] = useState(false);

  // Check if panel has Claude-generated exploration path
  const hasExplorationPath = panel?.explorationPath?.length > 0;

  useEffect(() => {
    const generatedHints = generateExplorationHints(panel);
    setHints(generatedHints);
    setCurrentHintIndex(0);
  }, [panel?.panelId, panel?.vizType]);

  const handleDismiss = (index) => {
    setDismissedHints(prev => new Set([...prev, index]));
    if (index === currentHintIndex && currentHintIndex < hints.length - 1) {
      setCurrentHintIndex(currentHintIndex + 1);
    }
  };

  const visibleHints = hints.filter((_, i) => !dismissedHints.has(i));

  // If panel has explorationPath, show GuidedTour
  if (hasExplorationPath) {
    return (
      <div className="guided-exploration">
        <GuidedTour
          explorationPath={panel.explorationPath}
          currentPanelId={panel.panelId}
          onNavigateToPanel={onNavigateToPanel}
          onStepClick={(step) => {
            if (onHintAction) {
              onHintAction({ type: step.action, target: step.target });
            }
          }}
        />
      </div>
    );
  }

  // Fall back to generated hints
  if (visibleHints.length === 0 || isMinimized) {
    return (
      <button
        onClick={() => {
          setIsMinimized(false);
          setDismissedHints(new Set());
        }}
        className="text-xs text-gray-500 hover:text-gray-400 flex items-center gap-1"
      >
        <span>💡</span>
        <span>Show tips</span>
      </button>
    );
  }

  if (showAll) {
    return (
      <div className="guided-exploration space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500 font-medium">Exploration Tips</span>
          <button
            onClick={() => setIsMinimized(true)}
            className="text-xs text-gray-500 hover:text-gray-400"
          >
            Hide
          </button>
        </div>
        {visibleHints.map((hint, i) => (
          <ExplorationHint
            key={i}
            hint={hint}
            compact
            onDismiss={() => handleDismiss(hints.indexOf(hint))}
          />
        ))}
      </div>
    );
  }

  // Single hint mode
  const currentHint = hints[currentHintIndex];
  if (!currentHint || dismissedHints.has(currentHintIndex)) return null;

  return (
    <div className="guided-exploration">
      <ExplorationHint
        hint={currentHint}
        onDismiss={() => handleDismiss(currentHintIndex)}
      />
      {hints.length > 1 && (
        <div className="flex items-center justify-center gap-1 mt-2">
          {hints.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentHintIndex(i)}
              className={`w-2 h-2 rounded-full transition-colors ${
                i === currentHintIndex
                  ? 'bg-blue-500'
                  : dismissedHints.has(i)
                  ? 'bg-gray-700'
                  : 'bg-gray-600 hover:bg-gray-500'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default GuidedExploration;
