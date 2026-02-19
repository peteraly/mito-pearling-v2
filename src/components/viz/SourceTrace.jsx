// Shows paper source on hover - THE KEY TRUST FEATURE
// Wraps any element to make it traceable to the original paper
// Phase 7: Enhanced with coordinates, triangulation, and confidence

import { useState } from 'react';
import {
  isRichSource,
  sourceToString,
  hasTriangulation,
  getSourceConfidence,
  getConfidenceColor,
  getConfidenceBgColor
} from '../../lib/vizSchema';

/**
 * Get confidence icon
 */
function getConfidenceIcon(confidence) {
  switch (confidence) {
    case 'high': return '✓';
    case 'medium': return '~';
    case 'inference': return '?';
    default: return '•';
  }
}

/**
 * Main SourceTrace component - wraps content with source tooltip
 */
export const SourceTrace = ({
  source,     // string or SourceRef object
  children,
  position = 'top',
  inline = false,
  showIcon = true,
  showConfidence = true,
  onViewSource = null  // Callback when user clicks to view source in PDF
}) => {
  const [showSource, setShowSource] = useState(false);

  const isRich = isRichSource(source);
  const displayString = sourceToString(source);
  const confidence = getSourceConfidence(source);
  const triangulated = hasTriangulation(source);
  const confidenceColor = getConfidenceColor(confidence);
  const confidenceBg = getConfidenceBgColor(confidence);

  const positionClasses = {
    top: 'bottom-full mb-2 left-1/2 -translate-x-1/2',
    bottom: 'top-full mt-2 left-1/2 -translate-x-1/2',
    left: 'right-full mr-2 top-1/2 -translate-y-1/2',
    right: 'left-full ml-2 top-1/2 -translate-y-1/2'
  };

  const handleViewSource = () => {
    if (onViewSource && isRich && source.page) {
      onViewSource({
        page: source.page,
        coordinates: source.coordinates,
        figure: source.figure
      });
    }
  };

  if (inline) {
    return (
      <span
        className={`source-traceable-inline relative cursor-help border-b border-dashed ${confidenceColor.replace('text-', 'border-')}`}
        onMouseEnter={() => setShowSource(true)}
        onMouseLeave={() => setShowSource(false)}
        title={`Source: ${displayString}`}
      >
        {children}
        {showIcon && (
          <span className={`text-xs ml-1 ${confidenceColor}`}>
            📄{showConfidence && <sup>{getConfidenceIcon(confidence)}</sup>}
          </span>
        )}
      </span>
    );
  }

  return (
    <div
      className="source-traceable relative inline-block"
      onMouseEnter={() => setShowSource(true)}
      onMouseLeave={() => setShowSource(false)}
    >
      {children}

      {/* Source indicator icon with confidence */}
      {showIcon && (
        <div className={`absolute top-1 right-1 text-xs opacity-50 hover:opacity-100 transition-opacity ${confidenceColor}`}>
          📄{showConfidence && <sup className="text-[10px]">{getConfidenceIcon(confidence)}</sup>}
        </div>
      )}

      {/* Rich Tooltip */}
      {showSource && source && (
        <div
          className={`
            source-tooltip absolute z-50 ${positionClasses[position]}
            bg-gray-800 border rounded-lg shadow-xl
            min-w-[250px] max-w-[400px]
            ${confidenceBg}
          `}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-gray-700">
            <div className="flex items-center gap-2">
              <span className="text-gray-400">📄</span>
              <span className="text-gray-300 font-medium text-sm">{displayString}</span>
            </div>
            {triangulated && (
              <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded">
                ✓ Verified
              </span>
            )}
          </div>

          {/* Rich source details */}
          {isRich && (
            <div className="px-3 py-2 space-y-2 text-xs">
              {/* Confidence indicator */}
              <div className="flex items-center gap-2">
                <span className="text-gray-500">Confidence:</span>
                <span className={`${confidenceColor} capitalize`}>
                  {getConfidenceIcon(confidence)} {confidence}
                </span>
              </div>

              {/* Verbatim quote */}
              {source.verbatimQuote && (
                <div className="bg-gray-900/50 rounded p-2 border-l-2 border-gray-600">
                  <div className="text-gray-500 mb-1">Quote:</div>
                  <div className="text-gray-300 italic">"{source.verbatimQuote}"</div>
                </div>
              )}

              {/* Context */}
              {source.context && !source.verbatimQuote && (
                <div className="text-gray-400">
                  <span className="text-gray-500">Context: </span>
                  ...{source.context}...
                </div>
              )}

              {/* Triangulation evidence */}
              {source.triangulation && source.triangulation.length > 0 && (
                <div>
                  <div className="text-gray-500 mb-1">Evidence ({source.triangulation.length} sources):</div>
                  <div className="space-y-1">
                    {source.triangulation.map((t, i) => (
                      <div key={i} className="flex items-center gap-2 text-gray-400">
                        <span className="w-4 h-4 rounded-full bg-gray-700 flex items-center justify-center text-[10px]">
                          {i + 1}
                        </span>
                        <span className="capitalize">{t.type.replace('_', ' ')}</span>
                        {t.ref && <span className="text-gray-500">({t.ref})</span>}
                        {t.page && <span className="text-gray-500">p.{t.page}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Coordinates indicator */}
              {source.coordinates && (
                <div className="flex items-center gap-2 text-gray-500">
                  <span>📍</span>
                  <span>Location mapped in PDF</span>
                </div>
              )}

              {/* View in PDF button */}
              {onViewSource && source.page && (
                <button
                  onClick={handleViewSource}
                  className="w-full mt-2 px-3 py-1.5 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <span>👁</span>
                  <span>View in PDF</span>
                </button>
              )}
            </div>
          )}

          {/* Simple source - just show the string */}
          {!isRich && (
            <div className="px-3 py-2 text-sm text-gray-300">
              Source: {displayString}
            </div>
          )}

          {/* Arrow */}
          <div
            className={`
              absolute w-2 h-2 bg-gray-800 transform rotate-45
              ${position === 'top' ? 'top-full -mt-1 left-1/2 -ml-1 border-r border-b border-gray-600' : ''}
              ${position === 'bottom' ? 'bottom-full -mb-1 left-1/2 -ml-1 border-l border-t border-gray-600' : ''}
              ${position === 'left' ? 'left-full -ml-1 top-1/2 -mt-1 border-t border-r border-gray-600' : ''}
              ${position === 'right' ? 'right-full -mr-1 top-1/2 -mt-1 border-b border-l border-gray-600' : ''}
            `}
          />
        </div>
      )}
    </div>
  );
};

/**
 * Wrapper for SVG elements with source tracing
 */
export const SourceTraceSvg = ({
  source,
  x,
  y,
  width = 250,
  children,
  showConfidence = true
}) => {
  const [showSource, setShowSource] = useState(false);

  const isRich = isRichSource(source);
  const displayString = sourceToString(source);
  const confidence = getSourceConfidence(source);
  const triangulated = hasTriangulation(source);
  const confidenceColor = getConfidenceColor(confidence);

  return (
    <g
      onMouseEnter={() => setShowSource(true)}
      onMouseLeave={() => setShowSource(false)}
      className="source-traceable-svg cursor-help"
    >
      {children}

      {showSource && source && (
        <foreignObject x={x} y={y - 60} width={width} height={60}>
          <div
            xmlns="http://www.w3.org/1999/xhtml"
            className="bg-gray-800 border border-gray-600 rounded px-3 py-2 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span>📄</span>
                <span className="text-gray-300">{displayString}</span>
              </div>
              {showConfidence && (
                <span className={`${confidenceColor}`}>
                  {getConfidenceIcon(confidence)}
                </span>
              )}
            </div>
            {triangulated && (
              <div className="text-green-400 text-[10px] mt-1">✓ Triangulated</div>
            )}
            {isRich && source.verbatimQuote && (
              <div className="text-gray-400 italic mt-1 truncate">
                "{source.verbatimQuote}"
              </div>
            )}
          </div>
        </foreignObject>
      )}
    </g>
  );
};

/**
 * List of sources for a panel with confidence indicators
 */
export const SourceList = ({
  sources,
  showConfidence = true,
  onViewSource = null
}) => {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="source-list bg-gray-800/50 rounded-lg p-3 mt-4">
      <div className="text-xs text-gray-500 mb-2 font-medium flex items-center gap-2">
        <span>📚</span>
        <span>Data Sources ({sources.length})</span>
      </div>
      <div className="space-y-2">
        {sources.map((src, i) => {
          const isRich = isRichSource(src);
          const displayString = sourceToString(src);
          const confidence = getSourceConfidence(src);
          const triangulated = hasTriangulation(src);
          const confidenceColor = getConfidenceColor(confidence);

          return (
            <div
              key={i}
              className="text-xs flex items-start gap-2 p-2 rounded bg-gray-900/50 hover:bg-gray-900/70 transition-colors"
            >
              <span className={`${confidenceColor} mt-0.5`}>
                {getConfidenceIcon(confidence)}
              </span>
              <div className="flex-1">
                <div className="text-gray-300">{displayString}</div>
                {isRich && src.verbatimQuote && (
                  <div className="text-gray-500 italic mt-1 text-[11px]">
                    "{src.verbatimQuote.substring(0, 80)}..."
                  </div>
                )}
              </div>
              {triangulated && (
                <span className="text-green-400 text-[10px]">✓</span>
              )}
              {onViewSource && isRich && src.page && (
                <button
                  onClick={() => onViewSource({ page: src.page, coordinates: src.coordinates })}
                  className="text-blue-400 hover:text-blue-300"
                  title="View in PDF"
                >
                  👁
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Confidence legend component
 */
export const ConfidenceLegend = () => (
  <div className="confidence-legend flex items-center gap-4 text-xs text-gray-400 p-2 bg-gray-800/50 rounded">
    <span className="font-medium">Confidence:</span>
    <div className="flex items-center gap-1">
      <span className="text-green-400">✓</span>
      <span>High</span>
    </div>
    <div className="flex items-center gap-1">
      <span className="text-amber-400">~</span>
      <span>Medium</span>
    </div>
    <div className="flex items-center gap-1">
      <span className="text-blue-400">?</span>
      <span>Inferred</span>
    </div>
  </div>
);

export default SourceTrace;
