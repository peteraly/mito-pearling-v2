// Interactive slider that controls a variable in real-time
// Used for "Equation Sandbox" type visualizations

import { useState } from 'react';

export const VariableSlider = ({
  variable,      // { symbol: 'σ', name: 'membrane tension', unit: 'mN/m' }
  range,         // [0, 100]
  value,
  onChange,
  equation,      // Optional: shows how this variable affects outcome
  source,        // Paper reference for traceability
  step = 0.1,
  showValue = true
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleChange = (e) => {
    const newValue = parseFloat(e.target.value);
    onChange(newValue);
  };

  // Calculate percentage for gradient
  const percentage = ((value - range[0]) / (range[1] - range[0])) * 100;

  return (
    <div className={`variable-slider ${isDragging ? 'dragging' : ''}`}>
      <div className="slider-header">
        <div className="slider-label">
          <span className="symbol text-blue-400 font-mono text-lg">{variable.symbol}</span>
          <span className="name text-gray-300 text-sm ml-2">{variable.name}</span>
        </div>
        {showValue && (
          <span className="value text-white font-mono">
            {typeof value === 'number' ? value.toFixed(2) : value}
            {variable.unit && <span className="unit text-gray-400 ml-1">{variable.unit}</span>}
          </span>
        )}
      </div>

      <div className="slider-track-container">
        <input
          type="range"
          min={range[0]}
          max={range[1]}
          step={step}
          value={value}
          onChange={handleChange}
          onMouseDown={() => setIsDragging(true)}
          onMouseUp={() => setIsDragging(false)}
          onTouchStart={() => setIsDragging(true)}
          onTouchEnd={() => setIsDragging(false)}
          className="slider-input"
          style={{
            background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${percentage}%, #374151 ${percentage}%, #374151 100%)`
          }}
        />
        <div className="range-labels text-xs text-gray-500 flex justify-between mt-1">
          <span>{range[0]}{variable.unit}</span>
          <span>{range[1]}{variable.unit}</span>
        </div>
      </div>

      {equation && (
        <div className="equation-preview text-sm text-gray-400 mt-2 font-mono bg-gray-800 p-2 rounded">
          {equation.replace(new RegExp(variable.symbol, 'g'), value.toFixed(2))}
        </div>
      )}

      {source && (
        <div
          className="source-trace text-xs text-gray-500 mt-1 cursor-help flex items-center gap-1"
          title={`Source: ${source}`}
        >
          <span>📄</span>
          <span className="hover:text-gray-300 transition-colors">{source}</span>
        </div>
      )}
    </div>
  );
};

export default VariableSlider;
