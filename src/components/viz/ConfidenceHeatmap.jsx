// Confidence Heatmap Component
// Phase 7: Visual overlay showing data confidence levels
// Color-coded overlay for quick assessment of data reliability

import { useState, useMemo } from 'react';
import {
  isRichSource,
  getSourceConfidence,
  getConfidenceColor,
  hasTriangulation
} from '../../lib/vizSchema';

/**
 * Get numeric confidence value (0-1)
 */
function getConfidenceValue(source) {
  if (!source) return 0.3;
  if (typeof source === 'number') return source;

  const confidence = getSourceConfidence(source);
  switch (confidence) {
    case 'high': return 1.0;
    case 'medium': return 0.7;
    case 'inference': return 0.5;
    case 'low': return 0.3;
    default: return 0.5;
  }
}

/**
 * Get heatmap color based on confidence value
 */
function getHeatmapColor(value, opacity = 0.3) {
  if (value >= 0.8) {
    return `rgba(34, 197, 94, ${opacity})`; // green-500
  } else if (value >= 0.6) {
    return `rgba(245, 158, 11, ${opacity})`; // amber-500
  } else if (value >= 0.4) {
    return `rgba(59, 130, 246, ${opacity})`; // blue-500
  } else {
    return `rgba(107, 114, 128, ${opacity})`; // gray-500
  }
}

/**
 * ConfidenceHeatmap - Overlay showing confidence distribution
 */
export const ConfidenceHeatmap = ({
  dataPoints = [],  // Array of { label, value, source, x?, y? }
  width = 400,
  height = 300,
  showLegend = true,
  interactive = true,
  onDataPointClick
}) => {
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [showOverlay, setShowOverlay] = useState(true);

  // Calculate confidence statistics
  const stats = useMemo(() => {
    if (!dataPoints.length) return null;

    const values = dataPoints.map(dp => getConfidenceValue(dp.source || dp.confidence));
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const high = values.filter(v => v >= 0.8).length;
    const medium = values.filter(v => v >= 0.6 && v < 0.8).length;
    const low = values.filter(v => v < 0.6).length;
    const triangulated = dataPoints.filter(dp => hasTriangulation(dp.source)).length;

    return { avg, high, medium, low, triangulated, total: dataPoints.length };
  }, [dataPoints]);

  if (!dataPoints.length) {
    return (
      <div className="confidence-heatmap-empty p-4 text-center text-gray-500">
        No data points to display
      </div>
    );
  }

  return (
    <div className="confidence-heatmap relative">
      {/* Toggle button */}
      <button
        onClick={() => setShowOverlay(!showOverlay)}
        className={`
          absolute top-2 right-2 z-10 px-2 py-1 rounded text-xs
          ${showOverlay ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-700 text-gray-400'}
        `}
      >
        {showOverlay ? '🌡 Hide Heatmap' : '🌡 Show Heatmap'}
      </button>

      {/* SVG Heatmap */}
      <svg
        width={width}
        height={height}
        className="confidence-heatmap-svg"
        viewBox={`0 0 ${width} ${height}`}
      >
        {/* Background */}
        <rect
          x={0}
          y={0}
          width={width}
          height={height}
          fill="#1f2937"
          rx={8}
        />

        {showOverlay && dataPoints.map((dp, i) => {
          const confidenceValue = getConfidenceValue(dp.source || dp.confidence);
          const color = getHeatmapColor(confidenceValue, 0.6);
          const isHovered = hoveredPoint === i;
          const triangulated = hasTriangulation(dp.source);

          // Calculate position (use provided x,y or distribute evenly)
          const x = dp.x ?? (((i % 5) + 0.5) * (width / 5));
          const y = dp.y ?? ((Math.floor(i / 5) + 0.5) * (height / Math.ceil(dataPoints.length / 5)));
          const radius = isHovered ? 30 : 20;

          return (
            <g key={i}>
              {/* Confidence circle */}
              <circle
                cx={x}
                cy={y}
                r={radius}
                fill={color}
                stroke={isHovered ? '#fff' : 'transparent'}
                strokeWidth={2}
                style={{
                  transition: 'all 0.2s ease',
                  cursor: interactive ? 'pointer' : 'default'
                }}
                onMouseEnter={() => interactive && setHoveredPoint(i)}
                onMouseLeave={() => setHoveredPoint(null)}
                onClick={() => interactive && onDataPointClick?.(dp, i)}
              />

              {/* Triangulation indicator */}
              {triangulated && (
                <circle
                  cx={x + 12}
                  cy={y - 12}
                  r={6}
                  fill="#22c55e"
                  stroke="#1f2937"
                  strokeWidth={2}
                />
              )}

              {/* Label on hover */}
              {isHovered && (
                <g>
                  <rect
                    x={x - 60}
                    y={y + radius + 5}
                    width={120}
                    height={40}
                    fill="#374151"
                    rx={4}
                  />
                  <text
                    x={x}
                    y={y + radius + 22}
                    textAnchor="middle"
                    fill="#e5e7eb"
                    fontSize={11}
                    fontWeight="500"
                  >
                    {dp.label || `Point ${i + 1}`}
                  </text>
                  <text
                    x={x}
                    y={y + radius + 36}
                    textAnchor="middle"
                    fill="#9ca3af"
                    fontSize={10}
                  >
                    {Math.round(confidenceValue * 100)}% confidence
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      {showLegend && stats && (
        <div className="confidence-legend mt-4 p-3 bg-gray-800/50 rounded-lg">
          <div className="text-xs text-gray-500 mb-2 font-medium">
            Confidence Distribution
          </div>

          {/* Stats bars */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-xs text-gray-400 flex-1">High ({stats.high})</span>
              <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 transition-all"
                  style={{ width: `${(stats.high / stats.total) * 100}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="text-xs text-gray-400 flex-1">Medium ({stats.medium})</span>
              <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all"
                  style={{ width: `${(stats.medium / stats.total) * 100}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-xs text-gray-400 flex-1">Inferred ({stats.low})</span>
              <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all"
                  style={{ width: `${(stats.low / stats.total) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="mt-3 pt-3 border-t border-gray-700 flex items-center justify-between">
            <span className="text-xs text-gray-500">
              Avg: {Math.round(stats.avg * 100)}%
            </span>
            {stats.triangulated > 0 && (
              <span className="text-xs text-green-400">
                ✓ {stats.triangulated} triangulated
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Inline confidence indicator for single values
 */
export const InlineConfidenceIndicator = ({
  confidence,
  size = 'normal', // 'small' | 'normal' | 'large'
  showLabel = false
}) => {
  const value = typeof confidence === 'number' ? confidence : getConfidenceValue(confidence);
  const color = getHeatmapColor(value, 1);

  const sizeClasses = {
    small: 'w-2 h-2',
    normal: 'w-3 h-3',
    large: 'w-4 h-4'
  };

  const label = value >= 0.8 ? 'High' : value >= 0.6 ? 'Medium' : 'Low';

  return (
    <span className="inline-confidence inline-flex items-center gap-1">
      <span
        className={`${sizeClasses[size]} rounded-full`}
        style={{ backgroundColor: color }}
        title={`${Math.round(value * 100)}% confidence`}
      />
      {showLabel && (
        <span className="text-xs text-gray-400">{label}</span>
      )}
    </span>
  );
};

/**
 * Panel-level confidence summary
 */
export const PanelConfidenceSummary = ({
  panel,
  compact = false
}) => {
  const dataPoints = panel?.concept?.dataPoints || [];
  const elements = panel?.elements || [];

  const allSources = [
    ...dataPoints.map(dp => dp.source),
    ...elements.map(el => el.source)
  ].filter(Boolean);

  if (!allSources.length) {
    return null;
  }

  const values = allSources.map(getConfidenceValue);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const triangulated = allSources.filter(hasTriangulation).length;

  if (compact) {
    return (
      <div className="panel-confidence-compact flex items-center gap-2 text-xs">
        <InlineConfidenceIndicator confidence={avg} size="small" />
        <span className="text-gray-400">
          {Math.round(avg * 100)}%
        </span>
        {triangulated > 0 && (
          <span className="text-green-400">✓{triangulated}</span>
        )}
      </div>
    );
  }

  return (
    <div className="panel-confidence-summary p-3 bg-gray-800/50 rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-500 font-medium">Data Confidence</span>
        <span className={`
          text-xs px-2 py-0.5 rounded
          ${avg >= 0.8 ? 'bg-green-500/20 text-green-400' : ''}
          ${avg >= 0.6 && avg < 0.8 ? 'bg-amber-500/20 text-amber-400' : ''}
          ${avg < 0.6 ? 'bg-blue-500/20 text-blue-400' : ''}
        `}>
          {Math.round(avg * 100)}%
        </span>
      </div>

      {/* Visual bar */}
      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`
            h-full transition-all
            ${avg >= 0.8 ? 'bg-green-500' : ''}
            ${avg >= 0.6 && avg < 0.8 ? 'bg-amber-500' : ''}
            ${avg < 0.6 ? 'bg-blue-500' : ''}
          `}
          style={{ width: `${avg * 100}%` }}
        />
      </div>

      {/* Details */}
      <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
        <span>{allSources.length} data points</span>
        {triangulated > 0 && (
          <span className="text-green-400">
            ✓ {triangulated} verified
          </span>
        )}
      </div>
    </div>
  );
};

/**
 * Full-panel confidence overlay
 */
export const ConfidenceOverlay = ({
  children,
  dataPoints = [],
  enabled = true,
  opacity = 0.15
}) => {
  const [isVisible, setIsVisible] = useState(enabled);

  if (!dataPoints.length || !isVisible) {
    return children;
  }

  // Calculate overall confidence
  const values = dataPoints.map(dp => getConfidenceValue(dp.source || dp.confidence));
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const overlayColor = getHeatmapColor(avg, opacity);

  return (
    <div className="confidence-overlay-wrapper relative">
      {children}

      {/* Gradient overlay */}
      <div
        className="absolute inset-0 pointer-events-none rounded-lg"
        style={{
          background: `linear-gradient(135deg, ${overlayColor} 0%, transparent 50%, ${overlayColor} 100%)`,
          mixBlendMode: 'multiply'
        }}
      />

      {/* Corner indicator */}
      <div
        className={`
          absolute top-2 left-2 px-2 py-1 rounded text-xs font-medium
          ${avg >= 0.8 ? 'bg-green-500/20 text-green-400' : ''}
          ${avg >= 0.6 && avg < 0.8 ? 'bg-amber-500/20 text-amber-400' : ''}
          ${avg < 0.6 ? 'bg-blue-500/20 text-blue-400' : ''}
        `}
      >
        {Math.round(avg * 100)}% confident
      </div>

      {/* Toggle button */}
      <button
        onClick={() => setIsVisible(false)}
        className="absolute top-2 right-2 p-1 bg-gray-800/50 hover:bg-gray-800 rounded text-gray-400 text-xs"
        title="Hide confidence overlay"
      >
        ✕
      </button>
    </div>
  );
};

export default ConfidenceHeatmap;
