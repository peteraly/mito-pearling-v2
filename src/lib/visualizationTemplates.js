/**
 * Scientific Visualization Templates
 *
 * This file defines reusable templates and data schemas for each visualization type.
 * Use these to understand the expected data format for each visualization.
 */

/**
 * Visualization Type Taxonomy with full specifications
 */
export const VISUALIZATION_TYPES = {
  // ============================================================================
  // BIOLOGICAL VISUALIZATIONS
  // ============================================================================

  cell_diagram: {
    name: 'Cell Diagram',
    category: 'biological',
    description: 'Cross-section or structure of cell/organelle',
    interactive: ['hover labels', 'zoom regions', 'toggle layers'],
    examples: ['mitochondrion structure', 'membrane dynamics', 'protein localization'],
    dataSchema: {
      structures: [
        { id: 'string', label: 'string', color: '#hex', description: 'string' }
      ],
      components: [
        { cx: 'number', cy: 'number', r: 'number', color: '#hex', label: 'string' }
      ]
    },
    defaultData: {
      structures: [
        { id: 'membrane', label: 'Outer Membrane', color: '#3b82f6', description: 'Protective boundary' },
        { id: 'inner', label: 'Inner Structure', color: '#22c55e', description: 'Core region' }
      ]
    }
  },

  anatomy_diagram: {
    name: 'Anatomy Diagram',
    category: 'biological',
    description: 'Labeled anatomical structure',
    interactive: ['hover labels', 'click to zoom', 'layer toggle'],
    examples: ['brain regions', 'organ cross-section', 'tissue layers'],
    dataSchema: {
      regions: [
        { id: 'string', label: 'string', path: 'SVG path', color: '#hex', description: 'string' }
      ],
      labels: [
        { x: 'number', y: 'number', text: 'string', region: 'string' }
      ]
    }
  },

  molecular_animation: {
    name: 'Molecular Animation',
    category: 'biological',
    description: 'Animated molecular/cellular process',
    interactive: ['play/pause', 'speed control', 'step through'],
    examples: ['protein folding', 'ion channel opening', 'vesicle fusion'],
    dataSchema: {
      frames: ['string array of frame labels'],
      duration: 'number (ms)',
      molecules: [
        { id: 'string', color: '#hex', startPos: { x: 'number', y: 'number' } }
      ]
    },
    defaultData: {
      frames: ['Resting', 'Activation', 'Open', 'Inactivation', 'Recovery'],
      duration: 3000
    }
  },

  pathway_diagram: {
    name: 'Pathway Diagram',
    category: 'biological',
    description: 'Biochemical or signaling pathway',
    interactive: ['highlight path', 'show/hide components', 'click for details'],
    examples: ['metabolic pathway', 'signal transduction', 'gene regulation'],
    dataSchema: {
      nodes: [
        { id: 'string', label: 'string', x: 'number', y: 'number', type: 'input|enzyme|intermediate|output', description: 'string' }
      ],
      edges: [
        { from: 'string (node id)', to: 'string (node id)', type: 'activation|inhibition|conversion' }
      ]
    },
    defaultData: {
      nodes: [
        { id: 'input', label: 'Substrate', x: 50, y: 100, type: 'input', description: 'Starting molecule' },
        { id: 'enzyme1', label: 'Enzyme A', x: 150, y: 100, type: 'enzyme', description: 'Catalyzes first step' },
        { id: 'output', label: 'Product', x: 250, y: 100, type: 'output', description: 'Final product' }
      ],
      edges: [
        { from: 'input', to: 'enzyme1', type: 'conversion' },
        { from: 'enzyme1', to: 'output', type: 'conversion' }
      ]
    }
  },

  // ============================================================================
  // PHYSICAL/MECHANICAL VISUALIZATIONS
  // ============================================================================

  force_simulation: {
    name: 'Force Simulation',
    category: 'physical',
    description: 'Interactive physics simulation',
    interactive: ['drag objects', 'adjust parameters', 'see real-time response'],
    examples: ['membrane tension', 'AFM probing', 'fluid dynamics'],
    dataSchema: {
      membrane: {
        yPosition: 'number',
        stiffness: 'number (0-100)'
      },
      forceRange: { min: 'number', max: 'number' }
    },
    defaultData: {
      membrane: { yPosition: 90, stiffness: 50 },
      forceRange: { min: 10, max: 100 }
    }
  },

  parameter_explorer: {
    name: 'Parameter Explorer',
    category: 'physical',
    description: 'Sliders to explore mathematical relationships',
    interactive: ['adjust variables', 'see equation update', 'preset conditions'],
    examples: ['Rayleigh-Plateau instability', 'dose-response curves', 'kinetic models'],
    dataSchema: {
      parameters: [
        { name: 'string', min: 'number', max: 'number', default: 'number', unit: 'string' }
      ],
      equation: 'string (LaTeX or text)',
      visualization: 'function that takes params and returns SVG path'
    },
    defaultData: {
      parameters: [
        { name: 'σ (Surface Tension)', min: 0, max: 100, default: 50, unit: 'mN/m' },
        { name: 'κ (Bending Rigidity)', min: 0, max: 100, default: 30, unit: 'pN·nm' },
        { name: 'R (Tube Radius)', min: 10, max: 100, default: 50, unit: 'nm' }
      ]
    }
  },

  // ============================================================================
  // COMPARATIVE VISUALIZATIONS
  // ============================================================================

  before_after: {
    name: 'Before/After Comparison',
    category: 'comparative',
    description: 'Side-by-side or toggle comparison',
    interactive: ['slider reveal', 'toggle switch', 'highlight differences'],
    examples: ['treatment effect', 'wild-type vs mutant', 'time points'],
    dataSchema: {
      before: { label: 'string', description: 'string', color: '#hex' },
      after: { label: 'string', description: 'string', color: '#hex' }
    },
    defaultData: {
      before: { label: 'Control', description: 'Untreated condition', color: '#3b82f6' },
      after: { label: 'Treatment', description: 'After intervention', color: '#22c55e' }
    }
  },

  condition_matrix: {
    name: 'Condition Matrix',
    category: 'comparative',
    description: 'Grid showing multiple conditions',
    interactive: ['hover details', 'filter conditions', 'sort by metric'],
    examples: ['drug screen results', 'genetic knockouts', 'environmental conditions'],
    dataSchema: {
      conditions: ['string array of column headers'],
      measurements: ['string array of row labels'],
      values: '2D array of numbers or { value: number, annotation: string }'
    },
    defaultData: {
      conditions: ['Control', 'Drug A', 'Drug B'],
      measurements: ['Viability', 'Proliferation', 'Migration'],
      values: [
        [100, 75, 45],
        [100, 60, 30],
        [100, 80, 20]
      ]
    }
  },

  // ============================================================================
  // TEMPORAL VISUALIZATIONS
  // ============================================================================

  timeline_animation: {
    name: 'Timeline Animation',
    category: 'temporal',
    description: 'Animated sequence over time',
    interactive: ['scrub timeline', 'play/pause', 'speed control'],
    examples: ['disease progression', 'developmental stages', 'experiment timeline'],
    dataSchema: {
      steps: [
        { label: 'string', description: 'string', time: 'string (optional)' }
      ],
      autoplayInterval: 'number (ms, optional)'
    },
    defaultData: {
      steps: [
        { label: 'Day 0', description: 'Baseline measurement' },
        { label: 'Day 3', description: 'Early response' },
        { label: 'Day 7', description: 'Peak effect' },
        { label: 'Day 14', description: 'Sustained response' },
        { label: 'Day 28', description: 'Long-term outcome' }
      ]
    }
  },

  recovery_curve: {
    name: 'Recovery Curve',
    category: 'temporal',
    description: 'FRAP-style recovery or dynamic measurement',
    interactive: ['play animation', 'show half-time', 'compare conditions'],
    examples: ['FRAP', 'calcium transients', 'fluorescence decay'],
    dataSchema: {
      timepoints: ['number array'],
      values: ['number array (same length as timepoints)'],
      halfTime: 'number',
      unit: 'string'
    },
    defaultData: {
      timepoints: [0, 0.5, 1, 2, 3, 5, 8, 12, 20],
      values: [100, 15, 22, 35, 48, 65, 78, 88, 95],
      halfTime: 3.2,
      unit: 'seconds'
    }
  },

  // ============================================================================
  // STRUCTURAL VISUALIZATIONS
  // ============================================================================

  network_graph: {
    name: 'Network Graph',
    category: 'structural',
    description: 'Connected nodes showing relationships',
    interactive: ['drag nodes', 'highlight connections', 'filter by type'],
    examples: ['protein interactions', 'neural circuits', 'gene networks'],
    dataSchema: {
      nodes: [
        { id: 'string', label: 'string', x: 'number', y: 'number', size: 'small|medium|large', type: 'string (optional)' }
      ],
      edges: [
        { from: 'string', to: 'string', weight: 'number (optional)', type: 'string (optional)' }
      ]
    },
    defaultData: {
      nodes: [
        { id: 'hub', label: 'Hub Gene', x: 200, y: 100, size: 'large' },
        { id: 'target1', label: 'Target 1', x: 100, y: 50, size: 'medium' },
        { id: 'target2', label: 'Target 2', x: 300, y: 50, size: 'medium' },
        { id: 'target3', label: 'Target 3', x: 100, y: 150, size: 'small' },
        { id: 'target4', label: 'Target 4', x: 300, y: 150, size: 'small' }
      ],
      edges: [
        { from: 'hub', to: 'target1', weight: 3 },
        { from: 'hub', to: 'target2', weight: 2 },
        { from: 'hub', to: 'target3', weight: 1 },
        { from: 'hub', to: 'target4', weight: 2 },
        { from: 'target1', to: 'target2', weight: 1 }
      ]
    }
  },

  // ============================================================================
  // QUANTITATIVE VISUALIZATIONS
  // ============================================================================

  bar_chart: {
    name: 'Bar Chart',
    category: 'quantitative',
    description: 'Bar chart for numerical group comparisons',
    interactive: ['hover values', 'sort bars', 'toggle error bars'],
    examples: ['expression levels', 'treatment groups', 'category counts'],
    dataSchema: {
      labels: ['string array'],
      values: ['number array'],
      errors: ['number array (optional, for error bars)']
    },
    defaultData: {
      labels: ['Control', 'Treatment A', 'Treatment B', 'Treatment C'],
      values: [100, 75, 120, 45]
    }
  },

  line_graph: {
    name: 'Line Graph',
    category: 'quantitative',
    description: 'Line graph for time series or continuous data',
    interactive: ['hover values', 'zoom range', 'toggle series'],
    examples: ['time course', 'dose response', 'growth curves'],
    dataSchema: {
      labels: ['string array (x-axis)'],
      values: ['number array (y-axis)'],
      series: 'array of { name: string, values: number[] } for multiple lines'
    },
    defaultData: {
      labels: ['0h', '6h', '12h', '24h', '48h'],
      values: [1, 2.5, 8, 15, 22]
    }
  }
}

/**
 * Get recommended visualization type based on data characteristics
 */
export function recommendVisualizationType(dataCharacteristics) {
  const { hasTimeSeries, hasComparison, hasSpatialStructure, hasNetwork, hasPhysics, isQuantitative } = dataCharacteristics

  if (hasNetwork) return 'network_graph'
  if (hasPhysics) return 'parameter_explorer'
  if (hasSpatialStructure) return 'cell_diagram'
  if (hasTimeSeries && hasComparison) return 'recovery_curve'
  if (hasTimeSeries) return 'timeline_animation'
  if (hasComparison) return 'before_after'
  if (isQuantitative) return 'bar_chart'

  return 'cell_diagram' // Default
}

/**
 * Validate data against schema
 */
export function validateVisualizationData(type, data) {
  const schema = VISUALIZATION_TYPES[type]
  if (!schema) {
    return { valid: false, errors: [`Unknown visualization type: ${type}`] }
  }

  const errors = []

  // Basic validation - check required fields exist
  // This is a simple validation; a full implementation would recursively validate against dataSchema

  if (!data) {
    return { valid: false, errors: ['No data provided'] }
  }

  return { valid: errors.length === 0, errors }
}

/**
 * Get default data for a visualization type
 */
export function getDefaultData(type) {
  const schema = VISUALIZATION_TYPES[type]
  return schema?.defaultData || {}
}

/**
 * Color palette for scientific visualizations
 */
export const COLORS = {
  // Primary semantic colors
  healthy: '#22c55e',      // Green - positive, normal, healthy
  stress: '#ef4444',       // Red - stress, danger, abnormal
  neutral: '#3b82f6',      // Blue - neutral, baseline, control
  intermediate: '#f59e0b', // Amber - intermediate, warning
  genetics: '#8b5cf6',     // Purple - genetic, molecular

  // Background colors
  dark: '#1f2937',
  darker: '#111827',

  // Gray scale
  gray: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a'
  }
}

/**
 * Helper to generate SVG gradient definition
 */
export function createGradient(id, color, direction = 'vertical') {
  const [x1, y1, x2, y2] = direction === 'vertical'
    ? ['0%', '0%', '0%', '100%']
    : ['0%', '0%', '100%', '0%']

  return `
    <linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">
      <stop offset="0%" stopColor="${color}" stopOpacity="0.8"/>
      <stop offset="100%" stopColor="${color}" stopOpacity="0.2"/>
    </linearGradient>
  `
}

/**
 * Helper to generate glow filter
 */
export function createGlowFilter(id, stdDeviation = 3) {
  return `
    <filter id="${id}">
      <feGaussianBlur stdDeviation="${stdDeviation}" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  `
}

export default {
  VISUALIZATION_TYPES,
  recommendVisualizationType,
  validateVisualizationData,
  getDefaultData,
  COLORS,
  createGradient,
  createGlowFilter
}
