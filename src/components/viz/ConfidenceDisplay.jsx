// Confidence Display Components
// Shows extraction and data confidence scores in the UI
// Based on expert recommendation: "Include confidence intervals, sample sizes, methodological notes"

import { useState } from 'react';

/**
 * Confidence badge - shows a single confidence score
 */
export const ConfidenceBadge = ({ confidence, label, size = 'normal' }) => {
  if (confidence === undefined || confidence === null) return null;

  const percentage = Math.round(confidence * 100);
  const isHigh = percentage >= 80;
  const isMedium = percentage >= 60 && percentage < 80;

  const colorClass = isHigh
    ? 'bg-green-500/20 text-green-400 border-green-500/30'
    : isMedium
      ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
      : 'bg-red-500/20 text-red-400 border-red-500/30';

  const isSmall = size === 'small';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border ${colorClass} ${
        isSmall ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-xs'
      }`}
      title={label ? `${label}: ${percentage}% confidence` : `${percentage}% confidence`}
    >
      {label && <span className="opacity-70">{label}:</span>}
      <span className="font-medium">{percentage}%</span>
    </span>
  );
};

/**
 * Confidence bar - visual representation of confidence
 */
export const ConfidenceBar = ({ confidence, label, showLabel = true }) => {
  const percentage = Math.round(confidence * 100);
  const isHigh = percentage >= 80;
  const isMedium = percentage >= 60 && percentage < 80;

  const barColor = isHigh ? 'bg-green-500' : isMedium ? 'bg-amber-500' : 'bg-red-500';

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gray-400">{label}</span>
          <span className={isHigh ? 'text-green-400' : isMedium ? 'text-amber-400' : 'text-red-400'}>
            {percentage}%
          </span>
        </div>
      )}
      <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${barColor} rounded-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

/**
 * Extraction quality summary - shows overall extraction confidence
 */
export const ExtractionQualitySummary = ({ confidence }) => {
  if (!confidence) return null;

  const { overall, fields, extractionQuality } = confidence;
  const [expanded, setExpanded] = useState(false);

  const qualityColors = {
    high: 'text-green-400 bg-green-500/10 border-green-500/30',
    medium: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    low: 'text-red-400 bg-red-500/10 border-red-500/30',
    very_low: 'text-red-500 bg-red-500/10 border-red-500/30'
  };

  const qualityLabels = {
    high: 'High Quality',
    medium: 'Medium Quality',
    low: 'Low Quality',
    very_low: 'Very Low Quality'
  };

  return (
    <div className={`rounded-lg border ${qualityColors[extractionQuality] || qualityColors.medium} p-3`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">
            {extractionQuality === 'high' ? '✓' : extractionQuality === 'medium' ? '◐' : '⚠'}
          </span>
          <div className="text-left">
            <div className="text-sm font-medium">
              Extraction {qualityLabels[extractionQuality]}
            </div>
            <div className="text-xs opacity-70">
              {Math.round(overall * 100)}% overall confidence
            </div>
          </div>
        </div>
        <span className="text-xs opacity-50">{expanded ? '▲' : '▼'}</span>
      </button>

      {expanded && fields && (
        <div className="mt-3 pt-3 border-t border-current/20 space-y-2">
          {fields.title !== undefined && (
            <ConfidenceBar confidence={fields.title} label="Title" />
          )}
          {fields.abstract !== undefined && (
            <ConfidenceBar confidence={fields.abstract} label="Abstract" />
          )}
          {fields.sections !== undefined && (
            <ConfidenceBar confidence={fields.sections} label="Sections" />
          )}
          {fields.figures !== undefined && (
            <ConfidenceBar confidence={fields.figures} label="Figures" />
          )}
          {fields.statistics !== undefined && (
            <ConfidenceBar confidence={fields.statistics} label="Statistics" />
          )}
        </div>
      )}
    </div>
  );
};

/**
 * Data point confidence indicator - inline confidence for individual data
 */
export const DataConfidence = ({ confidence, showIfHigh = false }) => {
  if (confidence === undefined || confidence === null) return null;

  const percentage = Math.round(confidence * 100);

  // Don't show if high and showIfHigh is false
  if (!showIfHigh && percentage >= 90) return null;

  const isHigh = percentage >= 80;
  const isMedium = percentage >= 60 && percentage < 80;

  return (
    <span
      className={`inline-flex items-center text-[10px] ${
        isHigh ? 'text-green-500' : isMedium ? 'text-amber-500' : 'text-red-500'
      }`}
      title={`${percentage}% confidence`}
    >
      ({percentage}%)
    </span>
  );
};

/**
 * Confidence tooltip wrapper - adds confidence info on hover
 */
export const WithConfidence = ({ children, confidence, label }) => {
  if (confidence === undefined || confidence === null) {
    return children;
  }

  const percentage = Math.round(confidence * 100);

  return (
    <span
      className="relative group cursor-help"
      title={`${label || 'Confidence'}: ${percentage}%`}
    >
      {children}
      <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 text-[10px] bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
        {label && <span className="text-gray-500">{label}: </span>}
        <span className={percentage >= 80 ? 'text-green-400' : percentage >= 60 ? 'text-amber-400' : 'text-red-400'}>
          {percentage}%
        </span>
      </span>
    </span>
  );
};

export default ExtractionQualitySummary;
