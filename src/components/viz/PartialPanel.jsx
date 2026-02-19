// Partial Panel Component
// Shows whatever content we have, even if incomplete
// "Partial success > complete failure"

/**
 * Partial Panel - displays when panel has some content but is incomplete
 */
export function PartialPanel({
  panel,
  missingParts = [],
  complexity = 'standard',
  onRetry,
  onReport,
  className = ''
}) {
  const content = panel?.content?.[complexity] || panel?.content?.standard || panel?.content?.simple || {};

  // Determine what content we can show
  const hasHeadline = !!content.headline;
  const hasMechanism = !!content.mechanism;
  const hasTechnicalDetail = !!content.technicalDetail;
  const hasFindings = content.findings?.length > 0;
  const hasAnalogy = !!content.analogy;
  const hasKeyNumber = content.keyNumber?.value;
  const hasConcept = panel?.concept?.summary;
  const hasDataPoints = panel?.concept?.dataPoints?.length > 0;

  // Check if we have ANY displayable content
  const hasAnyContent = hasHeadline || hasMechanism || hasTechnicalDetail ||
    hasFindings || hasAnalogy || hasKeyNumber || hasConcept;

  return (
    <div className={`partial-panel bg-gray-800 rounded-2xl overflow-hidden border border-amber-500/30 ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{panel?.icon || '📊'}</span>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-white">
              {panel?.title || 'Panel'}
            </h3>
            {panel?.paperFigure && (
              <span className="text-xs text-gray-500">{panel.paperFigure}</span>
            )}
          </div>
          <span className="px-2 py-1 bg-amber-500/20 text-amber-400 text-xs rounded font-medium">
            Partial
          </span>
        </div>
      </div>

      {/* Missing parts notice */}
      {missingParts.length > 0 && (
        <div className="px-4 py-2 bg-amber-500/10 text-xs text-amber-400/80 border-b border-amber-500/20">
          <span className="font-medium">⚠️ Missing:</span> {missingParts.join(', ')}
        </div>
      )}

      {/* Content area */}
      <div className="p-4 space-y-4">
        {/* Show whatever content we have */}

        {/* Headline (simple mode primary content) */}
        {hasHeadline && (
          <div className="text-lg text-white font-medium">
            {content.headline}
          </div>
        )}

        {/* Concept summary */}
        {!hasHeadline && hasConcept && (
          <p className="text-gray-300">{panel.concept.summary}</p>
        )}

        {/* Key number (simple mode) */}
        {hasKeyNumber && complexity === 'simple' && (
          <div className="inline-flex items-center gap-2 px-3 py-2 bg-blue-500/20 rounded-lg">
            <span className="text-xl font-bold text-blue-400">
              {content.keyNumber.value}
            </span>
            <span className="text-xs text-gray-400">
              {content.keyNumber.label}
            </span>
          </div>
        )}

        {/* Mechanism (standard mode primary content) */}
        {hasMechanism && complexity !== 'simple' && (
          <p className="text-gray-300">{content.mechanism}</p>
        )}

        {/* Technical detail (expert mode primary content) */}
        {hasTechnicalDetail && complexity === 'expert' && (
          <p className="text-gray-300">{content.technicalDetail}</p>
        )}

        {/* Findings list */}
        {hasFindings && complexity !== 'simple' && (
          <ul className="space-y-2">
            {content.findings.map((finding, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
                <span className="text-green-400 mt-0.5">•</span>
                <span>{finding}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Data points */}
        {hasDataPoints && (
          <div className="grid grid-cols-2 gap-2">
            {panel.concept.dataPoints.slice(0, 4).map((dp, i) => (
              <div key={i} className="px-3 py-2 bg-gray-700/50 rounded-lg">
                <div className="text-sm font-medium text-white">
                  {dp.value} {dp.unit}
                </div>
                <div className="text-xs text-gray-400">{dp.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Analogy (simple mode) */}
        {hasAnalogy && complexity === 'simple' && (
          <p className="text-gray-400 text-sm italic">
            💡 {content.analogy}
          </p>
        )}

        {/* Statistics (expert mode) */}
        {content.statistics && complexity === 'expert' && (
          <div className="text-sm text-blue-300 font-mono bg-blue-500/10 px-3 py-2 rounded">
            {content.statistics}
          </div>
        )}

        {/* Caveats (expert mode) */}
        {content.caveats && complexity === 'expert' && (
          <div className="text-sm text-amber-400 bg-amber-500/10 px-3 py-2 rounded">
            ⚠️ {content.caveats}
          </div>
        )}

        {/* If we have nothing at all, show placeholder */}
        {!hasAnyContent && (
          <div className="text-center py-8 text-gray-500">
            <div className="text-3xl mb-2">📄</div>
            <p>Content is being processed...</p>
            <p className="text-xs mt-1">Check back shortly</p>
          </div>
        )}
      </div>

      {/* Actions */}
      {(onRetry || onReport) && (
        <div className="px-4 py-3 bg-gray-900/50 border-t border-gray-700 flex gap-2">
          {onRetry && (
            <button
              onClick={onRetry}
              className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded transition-colors"
            >
              🔄 Regenerate
            </button>
          )}
          {onReport && (
            <button
              onClick={() => onReport({ panelId: panel?.panelId, missingParts })}
              className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-xs rounded transition-colors"
            >
              📝 Report
            </button>
          )}
        </div>
      )}

      {/* Source if available */}
      {(panel?.source || panel?.paperFigure) && (
        <div className="px-4 py-2 bg-gray-900/30 text-xs text-gray-500 border-t border-gray-700">
          📄 Source: {panel?.paperFigure || panel?.source?.locator || 'Paper'}
        </div>
      )}
    </div>
  );
}

/**
 * Determine what parts are missing from a panel
 */
export function detectMissingParts(panel, complexity = 'standard') {
  const missing = [];

  if (!panel) return ['entire panel'];

  // Check visualization data
  if (!panel.data || Object.keys(panel.data).length === 0) {
    missing.push('visualization data');
  }

  // Check content for complexity mode
  const content = panel.content?.[complexity];
  if (!content) {
    missing.push(`${complexity} content`);
  } else {
    if (complexity === 'simple') {
      if (!content.headline) missing.push('headline');
    } else if (complexity === 'standard') {
      if (!content.mechanism) missing.push('mechanism');
    } else if (complexity === 'expert') {
      if (!content.technicalDetail) missing.push('technical detail');
    }
  }

  // Check source traceability
  if (!panel.source && !panel.paperFigure) {
    missing.push('source reference');
  }

  // Check viz type
  if (!panel.vizType) {
    missing.push('visualization type');
  }

  return missing;
}

export default PartialPanel;
