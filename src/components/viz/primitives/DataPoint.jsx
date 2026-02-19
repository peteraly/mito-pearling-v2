// A single data point with hover traceability
// THE KEY DIFFERENTIATOR - shows paper source on hover

import { useState } from 'react';

export const DataPoint = ({
  x,
  y,
  label,
  value,
  unit,
  source,  // "Page 4, Table 2.1" - THE KEY DIFFERENTIATOR
  color = '#3b82f6',
  size = 6,
  showLabel = false,
  onClick
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <g
      className="data-point-group"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      {/* Outer glow on hover */}
      {hovered && (
        <circle
          cx={x}
          cy={y}
          r={size + 4}
          fill={color}
          opacity={0.3}
          className="data-point-glow"
        />
      )}

      {/* Main data point */}
      <circle
        cx={x}
        cy={y}
        r={hovered ? size + 2 : size}
        fill={color}
        className="data-point-circle transition-all duration-200"
      />

      {/* Always-visible label */}
      {showLabel && (
        <text
          x={x}
          y={y - size - 8}
          textAnchor="middle"
          fill="#9ca3af"
          fontSize="10"
          className="data-point-label"
        >
          {label}
        </text>
      )}

      {/* Hover tooltip with traceability */}
      {hovered && (
        <foreignObject
          x={x + 12}
          y={y - 50}
          width={220}
          height={100}
          className="data-tooltip-container"
        >
          <div
            xmlns="http://www.w3.org/1999/xhtml"
            className="data-tooltip bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-xl"
          >
            <div className="label text-white font-medium text-sm">{label}</div>
            <div className="value text-blue-400 font-mono text-lg mt-1">
              {value} {unit && <span className="text-gray-400 text-sm">{unit}</span>}
            </div>
            {source && (
              <div className="source text-gray-400 text-xs mt-2 flex items-center gap-1">
                <span>📄</span>
                <span>{source}</span>
              </div>
            )}
          </div>
        </foreignObject>
      )}
    </g>
  );
};

// Bar chart variant
export const DataBar = ({
  x,
  y,
  width,
  height,
  label,
  value,
  unit,
  source,
  color = '#3b82f6',
  maxHeight = 100,
  onClick
}) => {
  const [hovered, setHovered] = useState(false);
  const barHeight = (value / maxHeight) * height;

  return (
    <g
      className="data-bar-group"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
    >
      {/* Bar background */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill="#1f2937"
        rx={4}
      />

      {/* Filled bar */}
      <rect
        x={x}
        y={y + height - barHeight}
        width={width}
        height={barHeight}
        fill={color}
        rx={4}
        opacity={hovered ? 1 : 0.8}
        className="transition-all duration-200"
      />

      {/* Value label */}
      <text
        x={x + width / 2}
        y={y + height - barHeight - 8}
        textAnchor="middle"
        fill="#fff"
        fontSize="12"
        fontWeight="bold"
      >
        {value}{unit}
      </text>

      {/* Bottom label */}
      <text
        x={x + width / 2}
        y={y + height + 16}
        textAnchor="middle"
        fill="#9ca3af"
        fontSize="10"
      >
        {label}
      </text>

      {/* Source tooltip on hover */}
      {hovered && source && (
        <foreignObject x={x + width + 5} y={y} width={180} height={60}>
          <div
            xmlns="http://www.w3.org/1999/xhtml"
            className="bg-gray-800 border border-gray-600 rounded p-2 text-xs"
          >
            <div className="text-gray-400 flex items-center gap-1">
              <span>📄</span>
              <span>{source}</span>
            </div>
          </div>
        </foreignObject>
      )}
    </g>
  );
};

export default DataPoint;
