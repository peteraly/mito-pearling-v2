// Interaction Controls Component
// Provides reset, undo/redo, and state management for interactive visualizations
// Based on HCI expert recommendation: "Users need a safe way to return to default state"

import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * useInteractionHistory Hook
 * Manages undo/redo history for interactive state
 */
export function useInteractionHistory(initialState, maxHistory = 50) {
  const [state, setState] = useState(initialState);
  const [history, setHistory] = useState([initialState]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const updateState = useCallback((newState) => {
    const nextState = typeof newState === 'function' ? newState(state) : newState;

    // Trim future history when making new changes
    const newHistory = [...history.slice(0, historyIndex + 1), nextState];

    // Limit history size
    if (newHistory.length > maxHistory) {
      newHistory.shift();
    }

    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setState(nextState);
  }, [state, history, historyIndex, maxHistory]);

  const undo = useCallback(() => {
    if (canUndo) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setState(history[prevIndex]);
    }
  }, [canUndo, historyIndex, history]);

  const redo = useCallback(() => {
    if (canRedo) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setState(history[nextIndex]);
    }
  }, [canRedo, historyIndex, history]);

  const reset = useCallback(() => {
    setHistory([initialState]);
    setHistoryIndex(0);
    setState(initialState);
  }, [initialState]);

  return {
    state,
    setState: updateState,
    undo,
    redo,
    reset,
    canUndo,
    canRedo,
    historyLength: history.length
  };
}

/**
 * Reset Button Component
 */
export const ResetButton = ({
  onReset,
  disabled = false,
  size = 'normal',
  label = 'Reset'
}) => {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleReset = () => {
    if (showConfirm) {
      onReset?.();
      setShowConfirm(false);
    } else {
      setShowConfirm(true);
      setTimeout(() => setShowConfirm(false), 3000);
    }
  };

  const isSmall = size === 'small';

  return (
    <button
      onClick={handleReset}
      disabled={disabled}
      className={`
        flex items-center gap-1 rounded transition-all
        ${disabled
          ? 'text-gray-600 cursor-not-allowed'
          : showConfirm
            ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30'
            : 'text-gray-400 hover:text-white hover:bg-gray-700'}
        ${isSmall ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm'}
      `}
      title={showConfirm ? 'Click again to confirm' : 'Reset to default values'}
    >
      <span>↺</span>
      <span>{showConfirm ? 'Confirm?' : label}</span>
    </button>
  );
};

/**
 * Undo/Redo Buttons
 */
export const UndoRedoButtons = ({
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  size = 'normal'
}) => {
  const isSmall = size === 'small';
  const btnClass = `
    p-1.5 rounded transition-colors
    ${isSmall ? 'text-xs' : 'text-sm'}
  `;

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={onUndo}
        disabled={!canUndo}
        className={`${btnClass} ${canUndo ? 'text-gray-400 hover:text-white hover:bg-gray-700' : 'text-gray-600 cursor-not-allowed'}`}
        title="Undo (Ctrl+Z)"
      >
        ↶
      </button>
      <button
        onClick={onRedo}
        disabled={!canRedo}
        className={`${btnClass} ${canRedo ? 'text-gray-400 hover:text-white hover:bg-gray-700' : 'text-gray-600 cursor-not-allowed'}`}
        title="Redo (Ctrl+Y)"
      >
        ↷
      </button>
    </div>
  );
};

/**
 * Full Interaction Control Bar
 */
export const InteractionControlBar = ({
  onReset,
  onUndo,
  onRedo,
  canUndo = false,
  canRedo = false,
  resetDisabled = false,
  showHistory = true,
  children
}) => {
  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z' && !e.shiftKey && canUndo) {
          e.preventDefault();
          onUndo?.();
        } else if ((e.key === 'y' || (e.key === 'z' && e.shiftKey)) && canRedo) {
          e.preventDefault();
          onRedo?.();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onUndo, onRedo, canUndo, canRedo]);

  return (
    <div className="interaction-control-bar flex items-center justify-between px-3 py-2 bg-gray-800/50 rounded-lg mb-4">
      <div className="flex items-center gap-2">
        <ResetButton onReset={onReset} disabled={resetDisabled} size="small" />

        {showHistory && (
          <>
            <div className="w-px h-4 bg-gray-700" />
            <UndoRedoButtons
              onUndo={onUndo}
              onRedo={onRedo}
              canUndo={canUndo}
              canRedo={canRedo}
              size="small"
            />
          </>
        )}
      </div>

      {children && (
        <div className="flex items-center gap-2">
          {children}
        </div>
      )}
    </div>
  );
};

/**
 * Keyboard Shortcut Hint
 */
export const KeyboardHints = ({ shortcuts }) => {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className="keyboard-hints flex items-center gap-4 text-xs text-gray-500 mt-2">
      {shortcuts.map((shortcut, i) => (
        <div key={i} className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 bg-gray-700 rounded text-gray-400 font-mono">
            {shortcut.keys}
          </kbd>
          <span>{shortcut.action}</span>
        </div>
      ))}
      <button
        onClick={() => setVisible(false)}
        className="text-gray-600 hover:text-gray-400"
      >
        ×
      </button>
    </div>
  );
};

/**
 * Preset Values Selector
 * Quick access to predefined parameter combinations
 */
export const PresetSelector = ({
  presets,  // [{ name, values, description }]
  onSelect,
  currentPreset
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="preset-selector relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-sm text-gray-300 transition-colors"
      >
        <span>📋</span>
        <span>{currentPreset?.name || 'Presets'}</span>
        <span className="text-gray-500">▾</span>
      </button>

      {isOpen && (
        <div className="absolute top-full mt-1 left-0 w-64 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-20">
          {presets.map((preset, i) => (
            <button
              key={i}
              onClick={() => {
                onSelect(preset);
                setIsOpen(false);
              }}
              className={`
                w-full px-4 py-2 text-left hover:bg-gray-700 transition-colors
                ${currentPreset?.name === preset.name ? 'bg-blue-500/20' : ''}
                ${i === 0 ? 'rounded-t-lg' : ''}
                ${i === presets.length - 1 ? 'rounded-b-lg' : ''}
              `}
            >
              <div className="text-sm text-white font-medium">{preset.name}</div>
              {preset.description && (
                <div className="text-xs text-gray-400">{preset.description}</div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default InteractionControlBar;
