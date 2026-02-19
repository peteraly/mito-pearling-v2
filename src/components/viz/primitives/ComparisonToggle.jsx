// Side-by-side or toggle comparison between conditions
// Great for before/after, control/treatment, etc.

import { useState } from 'react';

export const ComparisonToggle = ({
  conditionA,  // { label, description, data, source, color, icon }
  conditionB,
  mode = 'toggle',  // 'toggle' | 'side-by-side' | 'overlay' | 'slider'
  renderContent,    // Function to render visualization for a condition
  initialState = 'A'
}) => {
  const [activeCondition, setActiveCondition] = useState(initialState);
  const [sliderPosition, setSliderPosition] = useState(50);

  const colorA = conditionA.color || '#22c55e';
  const colorB = conditionB.color || '#ef4444';

  if (mode === 'side-by-side') {
    return (
      <div className="comparison-side-by-side">
        <div className="grid grid-cols-2 gap-4">
          {/* Condition A */}
          <div className="condition-panel">
            <div
              className="condition-header p-3 rounded-t-lg"
              style={{ backgroundColor: `${colorA}20`, borderBottom: `2px solid ${colorA}` }}
            >
              <div className="flex items-center gap-2">
                {conditionA.icon && <span className="text-xl">{conditionA.icon}</span>}
                <span className="font-medium text-white">{conditionA.label}</span>
              </div>
            </div>
            <div className="condition-content bg-gray-800 p-4 rounded-b-lg">
              {renderContent ? renderContent(conditionA) : (
                <div className="text-gray-300">{conditionA.description}</div>
              )}
              {conditionA.source && (
                <div className="source-trace text-xs text-gray-500 mt-3 flex items-center gap-1">
                  <span>📄</span>
                  <span>{conditionA.source}</span>
                </div>
              )}
            </div>
          </div>

          {/* Condition B */}
          <div className="condition-panel">
            <div
              className="condition-header p-3 rounded-t-lg"
              style={{ backgroundColor: `${colorB}20`, borderBottom: `2px solid ${colorB}` }}
            >
              <div className="flex items-center gap-2">
                {conditionB.icon && <span className="text-xl">{conditionB.icon}</span>}
                <span className="font-medium text-white">{conditionB.label}</span>
              </div>
            </div>
            <div className="condition-content bg-gray-800 p-4 rounded-b-lg">
              {renderContent ? renderContent(conditionB) : (
                <div className="text-gray-300">{conditionB.description}</div>
              )}
              {conditionB.source && (
                <div className="source-trace text-xs text-gray-500 mt-3 flex items-center gap-1">
                  <span>📄</span>
                  <span>{conditionB.source}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'slider') {
    return (
      <div className="comparison-slider relative">
        {/* Slider control */}
        <div className="slider-container relative h-64 overflow-hidden rounded-lg">
          {/* Condition A (left side) */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
          >
            <div className="h-full p-4" style={{ backgroundColor: `${colorA}10` }}>
              {renderContent ? renderContent(conditionA) : (
                <div className="text-gray-300">{conditionA.description}</div>
              )}
            </div>
          </div>

          {/* Condition B (right side) */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 0 0 ${sliderPosition}%)` }}
          >
            <div className="h-full p-4" style={{ backgroundColor: `${colorB}10` }}>
              {renderContent ? renderContent(conditionB) : (
                <div className="text-gray-300">{conditionB.description}</div>
              )}
            </div>
          </div>

          {/* Draggable divider */}
          <div
            className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize z-10"
            style={{ left: `${sliderPosition}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg">
              <span className="text-gray-800">⟷</span>
            </div>
          </div>

          <input
            type="range"
            min="0"
            max="100"
            value={sliderPosition}
            onChange={(e) => setSliderPosition(parseInt(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
          />
        </div>

        {/* Labels */}
        <div className="flex justify-between mt-2 text-sm">
          <span style={{ color: colorA }}>{conditionA.label}</span>
          <span style={{ color: colorB }}>{conditionB.label}</span>
        </div>
      </div>
    );
  }

  // Default toggle mode
  return (
    <div className="comparison-toggle">
      {/* Toggle controls */}
      <div className="toggle-controls flex gap-2 mb-4">
        <button
          className={`
            flex-1 px-4 py-2 rounded-lg font-medium transition-all duration-200
            flex items-center justify-center gap-2
            ${activeCondition === 'A'
              ? 'text-white shadow-lg'
              : 'bg-gray-700 text-gray-400 hover:bg-gray-600'}
          `}
          style={activeCondition === 'A' ? { backgroundColor: colorA } : {}}
          onClick={() => setActiveCondition('A')}
        >
          {conditionA.icon && <span>{conditionA.icon}</span>}
          {conditionA.label}
        </button>
        <button
          className={`
            flex-1 px-4 py-2 rounded-lg font-medium transition-all duration-200
            flex items-center justify-center gap-2
            ${activeCondition === 'B'
              ? 'text-white shadow-lg'
              : 'bg-gray-700 text-gray-400 hover:bg-gray-600'}
          `}
          style={activeCondition === 'B' ? { backgroundColor: colorB } : {}}
          onClick={() => setActiveCondition('B')}
        >
          {conditionB.icon && <span>{conditionB.icon}</span>}
          {conditionB.label}
        </button>
      </div>

      {/* Content area */}
      <div className="comparison-content bg-gray-800 rounded-lg p-4 min-h-[200px]">
        {activeCondition === 'A' ? (
          <div data-source={conditionA.source}>
            {renderContent ? renderContent(conditionA) : (
              <div className="text-gray-300">{conditionA.description}</div>
            )}
          </div>
        ) : (
          <div data-source={conditionB.source}>
            {renderContent ? renderContent(conditionB) : (
              <div className="text-gray-300">{conditionB.description}</div>
            )}
          </div>
        )}
      </div>

      {/* Source indicator */}
      <div className="source-indicator text-xs text-gray-500 mt-2 flex items-center gap-1">
        <span>📄</span>
        <span>{activeCondition === 'A' ? conditionA.source : conditionB.source}</span>
      </div>
    </div>
  );
};

export default ComparisonToggle;
