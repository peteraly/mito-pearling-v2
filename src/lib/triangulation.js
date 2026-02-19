// Triangulation Verification Module
// Phase 7: Requires 2+ evidence sources per data point for high confidence
// Implements the "trust but verify" approach to extracted data

import { createSourceRef, isRichSource, hasTriangulation } from './vizSchema';

/**
 * Evidence source types
 */
export const EvidenceTypes = {
  FIGURE_CAPTION: 'figure_caption',
  RESULTS_TEXT: 'results_text',
  TABLE_DATA: 'table_data',
  METHODS_TEXT: 'methods_text',
  ABSTRACT: 'abstract',
  DISCUSSION: 'discussion',
  SUPPLEMENTARY: 'supplementary'
};

/**
 * Triangulation status levels
 */
export const TriangulationStatus = {
  VERIFIED: 'verified',       // 2+ matching sources
  SINGLE_SOURCE: 'single',    // Only 1 source found
  CONFLICTING: 'conflicting', // Sources disagree
  INFERRED: 'inferred',       // No direct source, AI inference
  UNKNOWN: 'unknown'          // No information available
};

/**
 * Check if a value is triangulated (verified by 2+ sources)
 */
export function isTriangulated(source) {
  return hasTriangulation(source);
}

/**
 * Get triangulation status for a data point
 */
export function getTriangulationStatus(source) {
  if (!source) return TriangulationStatus.UNKNOWN;

  if (!isRichSource(source)) {
    // Simple string source - assume single source
    return TriangulationStatus.SINGLE_SOURCE;
  }

  const triangulation = source.triangulation || [];

  if (triangulation.length >= 2) {
    // Check for conflicts
    const hasConflict = triangulation.some(t => t.conflicts);
    if (hasConflict) {
      return TriangulationStatus.CONFLICTING;
    }
    return TriangulationStatus.VERIFIED;
  }

  if (triangulation.length === 1) {
    return TriangulationStatus.SINGLE_SOURCE;
  }

  if (source.confidence === 'inference') {
    return TriangulationStatus.INFERRED;
  }

  return TriangulationStatus.UNKNOWN;
}

/**
 * Create a triangulated source reference
 */
export function createTriangulatedSource({
  primarySource,
  secondarySources = [],
  value,
  extractedText
}) {
  const triangulation = [
    primarySource,
    ...secondarySources
  ].filter(Boolean).map(src => ({
    type: src.type || EvidenceTypes.RESULTS_TEXT,
    ref: src.ref || src.figure || src.section,
    page: src.page,
    quote: src.quote
  }));

  // Determine confidence based on triangulation
  let confidence = 'inference';
  if (triangulation.length >= 2) {
    confidence = 'high';
  } else if (triangulation.length === 1) {
    confidence = 'medium';
  }

  return createSourceRef({
    page: primarySource?.page,
    coordinates: primarySource?.coordinates,
    section: primarySource?.section,
    figure: primarySource?.figure,
    verbatimQuote: extractedText,
    context: primarySource?.context,
    confidence,
    triangulation
  });
}

/**
 * Find corroborating evidence for a value in extracted content
 */
export function findCorroboratingEvidence(value, extractedContent) {
  const evidence = [];
  const valueStr = String(value).toLowerCase();
  const numericValue = parseFloat(value);

  // Search in different sections
  const sections = extractedContent.sections || [];
  const figures = extractedContent.figures || [];
  const statistics = extractedContent.statistics || [];

  // Check sections for mentions
  sections.forEach((section, idx) => {
    const content = (section.content || '').toLowerCase();
    if (content.includes(valueStr) || (numericValue && content.includes(numericValue.toString()))) {
      evidence.push({
        type: getSectionType(section.heading),
        ref: section.heading,
        page: section.page || idx + 1,
        quote: extractContext(section.content, valueStr)
      });
    }
  });

  // Check figure captions
  figures.forEach(fig => {
    const context = (fig.context || fig.caption || '').toLowerCase();
    if (context.includes(valueStr)) {
      evidence.push({
        type: EvidenceTypes.FIGURE_CAPTION,
        ref: fig.id || fig.caption,
        page: fig.page,
        quote: fig.context
      });
    }
  });

  // Check statistics
  statistics.forEach(stat => {
    if (stat.numericValue === numericValue || stat.value?.includes(valueStr)) {
      evidence.push({
        type: EvidenceTypes.RESULTS_TEXT,
        ref: `Statistical value: ${stat.value}`,
        page: stat.page,
        quote: stat.context
      });
    }
  });

  return evidence;
}

/**
 * Determine section type from heading
 */
function getSectionType(heading) {
  const h = (heading || '').toLowerCase();
  if (h.includes('method')) return EvidenceTypes.METHODS_TEXT;
  if (h.includes('result')) return EvidenceTypes.RESULTS_TEXT;
  if (h.includes('discussion')) return EvidenceTypes.DISCUSSION;
  if (h.includes('abstract')) return EvidenceTypes.ABSTRACT;
  if (h.includes('supplement')) return EvidenceTypes.SUPPLEMENTARY;
  return EvidenceTypes.RESULTS_TEXT;
}

/**
 * Extract context around a value mention
 */
function extractContext(text, value, windowSize = 100) {
  const idx = text.toLowerCase().indexOf(value.toLowerCase());
  if (idx === -1) return null;

  const start = Math.max(0, idx - windowSize);
  const end = Math.min(text.length, idx + value.length + windowSize);

  return text.substring(start, end);
}

/**
 * Validate a data point's triangulation
 */
export function validateTriangulation(dataPoint, extractedContent) {
  const { value, source } = dataPoint;

  // If already has triangulation, validate it
  if (isRichSource(source) && source.triangulation?.length >= 2) {
    return {
      valid: true,
      status: TriangulationStatus.VERIFIED,
      evidenceCount: source.triangulation.length
    };
  }

  // Try to find corroborating evidence
  const evidence = findCorroboratingEvidence(value, extractedContent);

  if (evidence.length >= 2) {
    return {
      valid: true,
      status: TriangulationStatus.VERIFIED,
      evidenceCount: evidence.length,
      evidence
    };
  }

  if (evidence.length === 1) {
    return {
      valid: false,
      status: TriangulationStatus.SINGLE_SOURCE,
      evidenceCount: 1,
      evidence,
      suggestion: 'Only one source found. Consider adding more evidence.'
    };
  }

  return {
    valid: false,
    status: TriangulationStatus.UNKNOWN,
    evidenceCount: 0,
    evidence: [],
    suggestion: 'No corroborating evidence found. Value may be inferred.'
  };
}

/**
 * Enhance data points with triangulation
 */
export function enhanceWithTriangulation(dataPoints, extractedContent) {
  return dataPoints.map(dp => {
    const validation = validateTriangulation(dp, extractedContent);

    if (validation.status === TriangulationStatus.VERIFIED && validation.evidence) {
      // Create enhanced source with triangulation
      return {
        ...dp,
        source: createTriangulatedSource({
          primarySource: validation.evidence[0],
          secondarySources: validation.evidence.slice(1),
          value: dp.value,
          extractedText: validation.evidence[0]?.quote
        })
      };
    }

    // Keep original but add validation info
    return {
      ...dp,
      triangulationStatus: validation.status,
      triangulationSuggestion: validation.suggestion
    };
  });
}

/**
 * Calculate triangulation score for a panel
 */
export function calculateTriangulationScore(panel) {
  const dataPoints = panel?.concept?.dataPoints || [];
  const elements = panel?.elements || [];

  const allSources = [
    ...dataPoints.map(dp => dp.source),
    ...elements.map(el => el.source)
  ].filter(Boolean);

  if (allSources.length === 0) {
    return { score: 0, verified: 0, total: 0 };
  }

  const verified = allSources.filter(isTriangulated).length;
  const score = verified / allSources.length;

  return {
    score,
    verified,
    total: allSources.length,
    percentage: Math.round(score * 100)
  };
}

/**
 * Get triangulation badge props
 */
export function getTriangulationBadge(status) {
  switch (status) {
    case TriangulationStatus.VERIFIED:
      return {
        icon: '✓',
        label: 'Verified',
        color: 'text-green-400',
        bgColor: 'bg-green-500/20'
      };
    case TriangulationStatus.SINGLE_SOURCE:
      return {
        icon: '~',
        label: 'Single Source',
        color: 'text-amber-400',
        bgColor: 'bg-amber-500/20'
      };
    case TriangulationStatus.CONFLICTING:
      return {
        icon: '!',
        label: 'Conflicting',
        color: 'text-red-400',
        bgColor: 'bg-red-500/20'
      };
    case TriangulationStatus.INFERRED:
      return {
        icon: '?',
        label: 'Inferred',
        color: 'text-blue-400',
        bgColor: 'bg-blue-500/20'
      };
    default:
      return {
        icon: '•',
        label: 'Unknown',
        color: 'text-gray-400',
        bgColor: 'bg-gray-500/20'
      };
  }
}

export default {
  EvidenceTypes,
  TriangulationStatus,
  isTriangulated,
  getTriangulationStatus,
  createTriangulatedSource,
  findCorroboratingEvidence,
  validateTriangulation,
  enhanceWithTriangulation,
  calculateTriangulationScore,
  getTriangulationBadge
};
