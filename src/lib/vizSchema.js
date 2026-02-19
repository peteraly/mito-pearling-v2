// Scientific Visualization Schema
// The "Contract" between AI generation and renderer
// If invalid, component won't render (guardrail)

export const VizTypes = {
  PROCESS_DIAGRAM: 'process_diagram',      // A→B→C flow
  STRUCTURE_DIAGRAM: 'structure_diagram',  // Cell/protein/organ structure
  MECHANISM_ANIMATION: 'mechanism_animation', // Animated process
  PARAMETER_EXPLORER: 'parameter_explorer', // Sliders to explore equations
  COMPARISON: 'comparison',                // Before/after, A vs B
  TIMELINE: 'timeline',                    // Events over time
  NETWORK: 'network',                      // Connected nodes
  LOCALIZATION: 'localization',            // Where things are located
  DATA_CHART: 'data_chart'                 // Traditional chart (use sparingly)
};

export const ElementTypes = {
  SHAPE: 'shape',
  TEXT: 'text',
  ICON: 'icon',
  ANIMATION: 'animation',
  STEP: 'step',
  NODE: 'node',
  CONNECTION: 'connection'
};

export const InteractionTriggers = {
  HOVER: 'hover',
  CLICK: 'click',
  DRAG: 'drag',
  SLIDER: 'slider'
};

// Schema definition for documentation
export const VizSchema = {
  // Panel metadata
  panelId: 'number',
  title: 'string',
  paperFigure: 'string', // "Figure 3A" - for traceability

  // Visualization type
  vizType: {
    type: 'enum',
    values: Object.values(VizTypes)
  },

  // Scientific content
  concept: {
    summary: 'string',        // What this panel explains
    keyConcepts: ['string'],  // Main ideas
    dataPoints: [{            // Extracted from paper
      label: 'string',
      value: 'number|string',
      unit: 'string',
      source: 'string|SourceRef',  // Simple string or rich SourceRef object
      confidence: 'number'         // 0-1 confidence score
    }]
  },

  // Rich source reference structure (Phase 7: Advanced Traceability)
  // SourceRef: {
  //   page: number,              // PDF page number (1-indexed)
  //   coordinates: {             // Bounding box in PDF coordinates
  //     x: number,               // Left position
  //     y: number,               // Top position
  //     width: number,           // Width of region
  //     height: number           // Height of region
  //   },
  //   section: string,           // "Results", "Methods", etc.
  //   figure: string,            // "Figure 4G"
  //   verbatimQuote: string,     // Exact text from paper
  //   context: string,           // Surrounding text (100 chars each side)
  //   confidence: string,        // "high" | "medium" | "inference"
  //   triangulation: [{          // Multiple evidence sources (2+ for verified)
  //     type: string,            // "figure_caption" | "results_text" | "table" | "methods"
  //     ref: string,             // Reference identifier
  //     page: number             // Page where found
  //   }]
  // }

  // Visual elements
  elements: [{
    id: 'string',
    type: 'shape|text|icon|animation|step|node|connection',
    properties: 'object',
    interactive: 'boolean',
    tooltip: 'string',        // Shows on hover
    source: 'string'          // Paper reference for traceability
  }],

  // Interactivity
  interactions: [{
    trigger: 'hover|click|drag|slider',
    target: 'string',         // Element ID
    action: 'string',         // What happens
    equation: 'string'        // If mathematical relationship
  }],

  // For parameter_explorer type
  equation: 'string',         // Mathematical equation
  variables: [{               // Controllable variables
    symbol: 'string',
    name: 'string',
    range: ['number', 'number'],
    default: 'number',
    unit: 'string'
  }],

  // For comparison type
  conditions: [{
    label: 'string',
    data: 'object',
    source: 'string'
  }],

  // For mechanism_animation type
  animation: {
    frames: ['object'],
    duration: 'number',
    loop: 'boolean'
  },

  // Complexity modes
  content: {
    simple: {
      headline: 'string',
      analogy: 'string',
      showElements: ['string'], // Which element IDs to show
      hideStats: true
    },
    standard: {
      mechanism: 'string',
      findings: ['string'],
      showElements: ['string'],
      showStats: 'basic'
    },
    expert: {
      technicalDetail: 'string',
      statistics: 'string',
      caveats: 'string',
      showElements: ['string'], // Show all
      showStats: 'full'
    }
  }
};

// Validator - guardrail against bad AI output
export function validateVizSpec(spec) {
  const errors = [];
  const warnings = [];

  // Required fields
  if (spec.panelId === undefined && spec.panelId !== 0) {
    errors.push('Missing panelId');
  }

  if (!spec.title || typeof spec.title !== 'string') {
    errors.push('Missing or invalid title');
  }

  if (!spec.vizType) {
    errors.push('Missing vizType');
  } else if (!Object.values(VizTypes).includes(spec.vizType)) {
    warnings.push(`Unknown vizType: ${spec.vizType}. Using generic renderer.`);
  }

  // Concept validation
  if (!spec.concept) {
    errors.push('Missing concept object');
  } else {
    if (!spec.concept.summary) {
      errors.push('Missing concept summary');
    }

    // Check data points have sources (traceability)
    if (spec.concept.dataPoints && Array.isArray(spec.concept.dataPoints)) {
      spec.concept.dataPoints.forEach((dp, i) => {
        if (!dp.source) {
          warnings.push(`Data point "${dp.label || i}" missing source reference`);
        }
        if (dp.value === undefined) {
          warnings.push(`Data point "${dp.label || i}" missing value`);
        }
      });
    }
  }

  // Content validation
  if (!spec.content) {
    errors.push('Missing content object');
  } else {
    if (!spec.content.simple) {
      errors.push('Missing simple mode content');
    }
    if (!spec.content.standard) {
      warnings.push('Missing standard mode content');
    }
    if (!spec.content.expert) {
      warnings.push('Missing expert mode content');
    }
  }

  // Elements validation
  if (spec.elements && Array.isArray(spec.elements)) {
    spec.elements.forEach((el, i) => {
      if (!el.id) {
        warnings.push(`Element ${i} missing id`);
      }
      if (!el.type) {
        warnings.push(`Element "${el.id || i}" missing type`);
      }
    });
  }

  // Type-specific validation
  if (spec.vizType === VizTypes.PARAMETER_EXPLORER) {
    if (!spec.equation) {
      warnings.push('Parameter explorer missing equation');
    }
    if (!spec.variables || !Array.isArray(spec.variables) || spec.variables.length === 0) {
      warnings.push('Parameter explorer missing variables');
    }
  }

  if (spec.vizType === VizTypes.COMPARISON) {
    if (!spec.conditions || !Array.isArray(spec.conditions) || spec.conditions.length < 2) {
      warnings.push('Comparison missing conditions (need at least 2)');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    score: calculateValidationScore(errors, warnings)
  };
}

function calculateValidationScore(errors, warnings) {
  // Start at 100, deduct for issues
  let score = 100;
  score -= errors.length * 20;      // Major deduction for errors
  score -= warnings.length * 5;     // Minor deduction for warnings
  return Math.max(0, score);
}

// Helper to create a valid spec with defaults
export function createDefaultSpec(overrides = {}) {
  return {
    panelId: 0,
    title: 'Untitled Panel',
    paperFigure: 'Unknown',
    vizType: VizTypes.STRUCTURE_DIAGRAM,
    concept: {
      summary: '',
      keyConcepts: [],
      dataPoints: []
    },
    elements: [],
    interactions: [],
    content: {
      simple: {
        headline: '',
        analogy: '',
        showElements: [],
        hideStats: true
      },
      standard: {
        mechanism: '',
        findings: [],
        showElements: [],
        showStats: 'basic'
      },
      expert: {
        technicalDetail: '',
        statistics: '',
        caveats: '',
        showElements: [],
        showStats: 'full'
      }
    },
    ...overrides
  };
}

// ============================================================================
// ADVANCED SOURCE TRACING (Phase 7)
// ============================================================================

/**
 * Create a rich source reference with coordinates and triangulation
 */
export function createSourceRef({
  page,
  coordinates = null,
  section = null,
  figure = null,
  verbatimQuote = null,
  context = null,
  confidence = 'medium',
  triangulation = []
} = {}) {
  return {
    page,
    coordinates,  // { x, y, width, height }
    section,
    figure,
    verbatimQuote,
    context,
    confidence,   // 'high' | 'medium' | 'inference'
    triangulation,
    // Helper to convert to display string
    toString() {
      const parts = [];
      if (this.figure) parts.push(this.figure);
      if (this.page) parts.push(`Page ${this.page}`);
      if (this.section) parts.push(this.section);
      return parts.join(', ') || 'Unknown source';
    }
  };
}

/**
 * Check if a source reference is a rich SourceRef object
 */
export function isRichSource(source) {
  return source && typeof source === 'object' && (source.page !== undefined || source.figure !== undefined);
}

/**
 * Normalize source to string for display
 */
export function sourceToString(source) {
  if (!source) return 'Unknown source';
  if (typeof source === 'string') return source;
  if (isRichSource(source)) {
    const parts = [];
    if (source.figure) parts.push(source.figure);
    if (source.page) parts.push(`Page ${source.page}`);
    if (source.section) parts.push(source.section);
    return parts.join(', ') || 'Unknown source';
  }
  return String(source);
}

/**
 * Check if source has triangulation (2+ evidence points)
 */
export function hasTriangulation(source) {
  if (!isRichSource(source)) return false;
  return source.triangulation && Array.isArray(source.triangulation) && source.triangulation.length >= 2;
}

/**
 * Get confidence level from source
 */
export function getSourceConfidence(source) {
  if (!source) return 'unknown';
  if (typeof source === 'string') return 'medium';
  if (isRichSource(source)) return source.confidence || 'medium';
  return 'unknown';
}

/**
 * Get confidence color class
 */
export function getConfidenceColor(confidence) {
  switch (confidence) {
    case 'high': return 'text-green-400';
    case 'medium': return 'text-amber-400';
    case 'inference': return 'text-blue-400';
    case 'low':
    case 'unknown':
    default: return 'text-gray-400';
  }
}

/**
 * Get confidence background color class
 */
export function getConfidenceBgColor(confidence) {
  switch (confidence) {
    case 'high': return 'bg-green-500/20 border-green-500/30';
    case 'medium': return 'bg-amber-500/20 border-amber-500/30';
    case 'inference': return 'bg-blue-500/20 border-blue-500/30';
    case 'low':
    case 'unknown':
    default: return 'bg-gray-500/20 border-gray-500/30';
  }
}

// Sanitize AI output to fix common issues
export function sanitizeVizSpec(spec) {
  const sanitized = { ...spec };

  // Ensure arrays exist
  if (!sanitized.concept) sanitized.concept = {};
  if (!sanitized.concept.keyConcepts) sanitized.concept.keyConcepts = [];
  if (!sanitized.concept.dataPoints) sanitized.concept.dataPoints = [];
  if (!sanitized.elements) sanitized.elements = [];
  if (!sanitized.interactions) sanitized.interactions = [];

  // Ensure content modes exist
  if (!sanitized.content) sanitized.content = {};
  if (!sanitized.content.simple) {
    sanitized.content.simple = { headline: sanitized.title || '', analogy: '' };
  }
  if (!sanitized.content.standard) {
    sanitized.content.standard = { mechanism: sanitized.concept?.summary || '', findings: [] };
  }
  if (!sanitized.content.expert) {
    sanitized.content.expert = { technicalDetail: '', statistics: '', caveats: '' };
  }

  // Generate element IDs if missing
  sanitized.elements = sanitized.elements.map((el, i) => ({
    ...el,
    id: el.id || `element-${i}`
  }));

  return sanitized;
}
