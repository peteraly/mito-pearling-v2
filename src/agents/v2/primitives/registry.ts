/**
 * Visual Primitives Registry
 *
 * This is the library of visual components that the Architect agent
 * can choose from when designing visualizations.
 *
 * Each primitive is domain-agnostic and composable.
 * The Architect maps story beats to primitives based on content triggers.
 */

import { PrimitiveDefinition } from '../schemas';

// ============================================================================
// BIOLOGICAL PRIMITIVES
// ============================================================================

const biologicalPrimitives: PrimitiveDefinition[] = [
  {
    id: 'Membrane',
    name: 'Membrane',
    category: 'biological',
    description: 'Lipid bilayer membrane with curvature and tension properties',
    triggers: ['membrane', 'lipid', 'bilayer', 'curvature', 'tension', 'surface'],
    requiredProps: [
      { name: 'curvature', type: 'number', description: 'Curvature value (-1 to 1)', default: 0 }
    ],
    optionalProps: [
      { name: 'tension', type: 'number', description: 'Surface tension', default: 0.5 },
      { name: 'color', type: 'color', description: 'Membrane color', default: '#4ade80' },
      { name: 'showLipids', type: 'boolean', description: 'Show individual lipid heads', default: false }
    ],
    dataBindable: true,
    animatable: true,
    complexityModes: ['simple', 'standard', 'expert']
  },
  {
    id: 'CellDiagram',
    name: 'Cell Diagram',
    category: 'biological',
    description: 'Schematic cell with organelles',
    triggers: ['cell', 'organelle', 'cytoplasm', 'nucleus', 'cellular'],
    requiredProps: [
      { name: 'organelles', type: 'array', description: 'List of organelles to show' }
    ],
    optionalProps: [
      { name: 'highlightedOrganelle', type: 'string', description: 'Which organelle to highlight' },
      { name: 'showLabels', type: 'boolean', description: 'Show organelle labels', default: true }
    ],
    dataBindable: true,
    animatable: true,
    complexityModes: ['simple', 'standard', 'expert']
  },
  {
    id: 'Mitochondrion',
    name: 'Mitochondrion',
    category: 'biological',
    description: 'Mitochondria with inner/outer membrane and cristae',
    triggers: ['mitochondria', 'mitochondrion', 'cristae', 'matrix', 'IMM', 'OMM'],
    requiredProps: [],
    optionalProps: [
      { name: 'state', type: 'string', description: 'normal|pearled|fragmented', default: 'normal' },
      { name: 'constrictionRatio', type: 'number', description: 'Constriction amount (0-1)', default: 0 },
      { name: 'showCristae', type: 'boolean', description: 'Show inner membrane folds', default: true }
    ],
    dataBindable: true,
    animatable: true,
    complexityModes: ['simple', 'standard', 'expert']
  },
  {
    id: 'ShapeTransition',
    name: 'Shape Transition',
    category: 'biological',
    description: 'Morphing between two biological shapes (e.g., tubule to pearls)',
    triggers: ['pearling', 'constriction', 'fission', 'morphology', 'transition', 'transform'],
    requiredProps: [
      { name: 'fromShape', type: 'string', description: 'Starting shape type' },
      { name: 'toShape', type: 'string', description: 'Ending shape type' }
    ],
    optionalProps: [
      { name: 'progress', type: 'number', description: 'Transition progress (0-1)', default: 0 },
      { name: 'stages', type: 'number', description: 'Number of intermediate stages', default: 5 }
    ],
    dataBindable: true,
    animatable: true,
    complexityModes: ['simple', 'standard', 'expert']
  },
  {
    id: 'MolecularStructure',
    name: 'Molecular Structure',
    category: 'biological',
    description: 'Protein or molecular complex visualization',
    triggers: ['protein', 'molecule', 'complex', 'structure', 'MICOS', 'Drp1'],
    requiredProps: [
      { name: 'moleculeId', type: 'string', description: 'Identifier for the molecule' }
    ],
    optionalProps: [
      { name: 'style', type: 'string', description: 'cartoon|surface|ribbon', default: 'cartoon' },
      { name: 'highlightedRegions', type: 'array', description: 'Regions to highlight' }
    ],
    dataBindable: true,
    animatable: true,
    complexityModes: ['standard', 'expert']
  }
];

// ============================================================================
// PHYSICAL PRIMITIVES
// ============================================================================

const physicalPrimitives: PrimitiveDefinition[] = [
  {
    id: 'ForceVector',
    name: 'Force Vector',
    category: 'physical',
    description: 'Arrow representing force magnitude and direction',
    triggers: ['force', 'tension', 'pressure', 'stress', 'vector', 'mechanical'],
    requiredProps: [
      { name: 'magnitude', type: 'number', description: 'Force magnitude' },
      { name: 'direction', type: 'number', description: 'Angle in degrees' }
    ],
    optionalProps: [
      { name: 'color', type: 'color', description: 'Arrow color', default: '#ef4444' },
      { name: 'label', type: 'string', description: 'Force label' },
      { name: 'showValue', type: 'boolean', description: 'Display magnitude value', default: false }
    ],
    dataBindable: true,
    animatable: true,
    complexityModes: ['simple', 'standard', 'expert']
  },
  {
    id: 'InstabilityViz',
    name: 'Instability Visualization',
    category: 'physical',
    description: 'Rayleigh-Plateau or other instability visualization',
    triggers: ['instability', 'Rayleigh', 'Plateau', 'wavelength', 'perturbation'],
    requiredProps: [
      { name: 'type', type: 'string', description: 'rayleigh-plateau|buckling|wrinkling' }
    ],
    optionalProps: [
      { name: 'wavelength', type: 'number', description: 'Characteristic wavelength' },
      { name: 'amplitude', type: 'number', description: 'Perturbation amplitude', default: 0.1 },
      { name: 'showThreshold', type: 'boolean', description: 'Show stability threshold', default: true }
    ],
    dataBindable: true,
    animatable: true,
    complexityModes: ['standard', 'expert']
  },
  {
    id: 'EquationExplorer',
    name: 'Equation Explorer',
    category: 'physical',
    description: 'Interactive mathematical equation with parameter sliders',
    triggers: ['equation', 'formula', 'model', 'parameter', 'calculate'],
    requiredProps: [
      { name: 'latex', type: 'string', description: 'LaTeX equation string' },
      { name: 'variables', type: 'array', description: 'Variable definitions with ranges' }
    ],
    optionalProps: [
      { name: 'showGraph', type: 'boolean', description: 'Show output graph', default: true },
      { name: 'solver', type: 'string', description: 'Solver function name' }
    ],
    dataBindable: true,
    animatable: false,
    complexityModes: ['standard', 'expert']
  },
  {
    id: 'ParameterSlider',
    name: 'Parameter Slider',
    category: 'physical',
    description: 'Slider for exploring parameter space',
    triggers: ['parameter', 'slider', 'adjust', 'threshold', 'range'],
    requiredProps: [
      { name: 'variable', type: 'string', description: 'Variable name' },
      { name: 'range', type: 'array', description: '[min, max] values' }
    ],
    optionalProps: [
      { name: 'unit', type: 'string', description: 'Unit label' },
      { name: 'step', type: 'number', description: 'Step size' },
      { name: 'showEquation', type: 'boolean', description: 'Show related equation', default: false }
    ],
    dataBindable: true,
    animatable: false,
    complexityModes: ['simple', 'standard', 'expert']
  }
];

// ============================================================================
// DATA PRIMITIVES
// ============================================================================

const dataPrimitives: PrimitiveDefinition[] = [
  {
    id: 'BarChart',
    name: 'Bar Chart',
    category: 'data',
    description: 'Bar chart for comparing values across categories',
    triggers: ['bar', 'comparison', 'groups', 'categories', 'difference'],
    requiredProps: [
      { name: 'data', type: 'array', description: 'Array of {label, value, error?}' }
    ],
    optionalProps: [
      { name: 'showErrorBars', type: 'boolean', description: 'Show error bars', default: true },
      { name: 'showSignificance', type: 'boolean', description: 'Show significance stars', default: true },
      { name: 'horizontal', type: 'boolean', description: 'Horizontal bars', default: false }
    ],
    dataBindable: true,
    animatable: true,
    complexityModes: ['simple', 'standard', 'expert']
  },
  {
    id: 'LineGraph',
    name: 'Line Graph',
    category: 'data',
    description: 'Line graph for time series or continuous data',
    triggers: ['line', 'time', 'series', 'trend', 'over time', 'kinetics'],
    requiredProps: [
      { name: 'data', type: 'array', description: 'Array of {x, y} points' }
    ],
    optionalProps: [
      { name: 'showPoints', type: 'boolean', description: 'Show data points', default: true },
      { name: 'showArea', type: 'boolean', description: 'Fill area under curve', default: false },
      { name: 'showConfidenceBand', type: 'boolean', description: 'Show confidence interval', default: false }
    ],
    dataBindable: true,
    animatable: true,
    complexityModes: ['simple', 'standard', 'expert']
  },
  {
    id: 'Heatmap',
    name: 'Heatmap',
    category: 'data',
    description: 'Matrix visualization with color intensity',
    triggers: ['heatmap', 'matrix', 'correlation', 'grid', 'intensity'],
    requiredProps: [
      { name: 'data', type: 'array', description: '2D array of values' },
      { name: 'rowLabels', type: 'array', description: 'Row labels' },
      { name: 'colLabels', type: 'array', description: 'Column labels' }
    ],
    optionalProps: [
      { name: 'colorScale', type: 'string', description: 'viridis|plasma|coolwarm', default: 'viridis' },
      { name: 'showValues', type: 'boolean', description: 'Show values in cells', default: false }
    ],
    dataBindable: true,
    animatable: true,
    complexityModes: ['standard', 'expert']
  },
  {
    id: 'StatsAnnotation',
    name: 'Statistics Annotation',
    category: 'data',
    description: 'Statistical significance annotation (p-values, n values)',
    triggers: ['p-value', 'significant', 'n=', 'statistics', 'error'],
    requiredProps: [
      { name: 'pValue', type: 'number', description: 'P-value' }
    ],
    optionalProps: [
      { name: 'n', type: 'number', description: 'Sample size' },
      { name: 'style', type: 'string', description: 'stars|exact|bracket', default: 'stars' }
    ],
    dataBindable: true,
    animatable: false,
    complexityModes: ['standard', 'expert']
  },
  {
    id: 'UncertaintyGlyph',
    name: 'Uncertainty Glyph',
    category: 'data',
    description: 'Visual representation of measurement uncertainty',
    triggers: ['uncertainty', 'error', 'confidence', '±', 'interval'],
    requiredProps: [
      { name: 'value', type: 'number', description: 'Central value' },
      { name: 'uncertainty', type: 'object', description: 'Uncertainty object with type and bounds' }
    ],
    optionalProps: [
      { name: 'style', type: 'string', description: 'errorbar|gradient|jitter', default: 'errorbar' }
    ],
    dataBindable: true,
    animatable: true,
    complexityModes: ['simple', 'standard', 'expert']
  }
];

// ============================================================================
// LAYOUT PRIMITIVES
// ============================================================================

const layoutPrimitives: PrimitiveDefinition[] = [
  {
    id: 'ComparisonToggle',
    name: 'Comparison Toggle',
    category: 'layout',
    description: 'Before/after or condition comparison with multiple view modes',
    triggers: ['before', 'after', 'comparison', 'treatment', 'control', 'wild-type', 'mutant'],
    requiredProps: [
      { name: 'conditionA', type: 'object', description: 'First condition content' },
      { name: 'conditionB', type: 'object', description: 'Second condition content' }
    ],
    optionalProps: [
      { name: 'mode', type: 'string', description: 'toggle|side-by-side|slider|overlay', default: 'toggle' },
      { name: 'labelA', type: 'string', description: 'Label for condition A', default: 'Before' },
      { name: 'labelB', type: 'string', description: 'Label for condition B', default: 'After' }
    ],
    dataBindable: true,
    animatable: true,
    complexityModes: ['simple', 'standard', 'expert']
  },
  {
    id: 'ProcessFlow',
    name: 'Process Flow',
    category: 'layout',
    description: 'Linear sequence of steps (A → B → C)',
    triggers: ['process', 'steps', 'sequence', 'pathway', 'mechanism', 'flow'],
    requiredProps: [
      { name: 'steps', type: 'array', description: 'Array of step objects' }
    ],
    optionalProps: [
      { name: 'direction', type: 'string', description: 'horizontal|vertical', default: 'horizontal' },
      { name: 'activeStep', type: 'number', description: 'Currently highlighted step' },
      { name: 'animated', type: 'boolean', description: 'Animate arrows', default: true }
    ],
    dataBindable: true,
    animatable: true,
    complexityModes: ['simple', 'standard', 'expert']
  },
  {
    id: 'CyclicFlow',
    name: 'Cyclic Flow',
    category: 'layout',
    description: 'Circular process diagram',
    triggers: ['cycle', 'loop', 'circular', 'recurring'],
    requiredProps: [
      { name: 'steps', type: 'array', description: 'Array of step objects' }
    ],
    optionalProps: [
      { name: 'size', type: 'number', description: 'Diameter of cycle' },
      { name: 'activeStep', type: 'number', description: 'Currently highlighted step' }
    ],
    dataBindable: true,
    animatable: true,
    complexityModes: ['simple', 'standard', 'expert']
  },
  {
    id: 'Timeline',
    name: 'Timeline',
    category: 'layout',
    description: 'Temporal sequence with time markers',
    triggers: ['timeline', 'temporal', 'minutes', 'seconds', 'hours', 'duration'],
    requiredProps: [
      { name: 'events', type: 'array', description: 'Array of {time, label, content}' }
    ],
    optionalProps: [
      { name: 'unit', type: 'string', description: 'Time unit (s, min, hr)', default: 's' },
      { name: 'showProgress', type: 'boolean', description: 'Show playback progress', default: true }
    ],
    dataBindable: true,
    animatable: true,
    complexityModes: ['simple', 'standard', 'expert']
  },
  {
    id: 'NetworkGraph',
    name: 'Network Graph',
    category: 'layout',
    description: 'Node-link diagram for relationships',
    triggers: ['network', 'graph', 'nodes', 'connections', 'interactions', 'pathway'],
    requiredProps: [
      { name: 'nodes', type: 'array', description: 'Array of node objects' },
      { name: 'edges', type: 'array', description: 'Array of edge objects' }
    ],
    optionalProps: [
      { name: 'layout', type: 'string', description: 'force|hierarchical|circular', default: 'force' },
      { name: 'directed', type: 'boolean', description: 'Show edge direction', default: true }
    ],
    dataBindable: true,
    animatable: true,
    complexityModes: ['standard', 'expert']
  }
];

// ============================================================================
// INTERACTION PRIMITIVES
// ============================================================================

const interactionPrimitives: PrimitiveDefinition[] = [
  {
    id: 'InfoCard',
    name: 'Info Card',
    category: 'interaction',
    description: 'Simple card with headline and description',
    triggers: ['info', 'text', 'description', 'explain', 'summary'],
    requiredProps: [
      { name: 'headline', type: 'string', description: 'Main headline' }
    ],
    optionalProps: [
      { name: 'description', type: 'string', description: 'Supporting text' },
      { name: 'icon', type: 'string', description: 'Emoji or icon' },
      { name: 'keyNumber', type: 'object', description: '{value, unit, label}' }
    ],
    dataBindable: false,
    animatable: false,
    complexityModes: ['simple', 'standard', 'expert']
  },
  {
    id: 'Tooltip',
    name: 'Tooltip',
    category: 'interaction',
    description: 'Hover tooltip with additional information',
    triggers: ['tooltip', 'hover', 'details', 'more info'],
    requiredProps: [
      { name: 'content', type: 'string', description: 'Tooltip content' }
    ],
    optionalProps: [
      { name: 'position', type: 'string', description: 'top|bottom|left|right', default: 'top' },
      { name: 'showOnClick', type: 'boolean', description: 'Show on click instead of hover', default: false }
    ],
    dataBindable: false,
    animatable: false,
    complexityModes: ['simple', 'standard', 'expert']
  },
  {
    id: 'SourceBadge',
    name: 'Source Badge',
    category: 'interaction',
    description: 'Badge showing source reference with confidence',
    triggers: ['source', 'reference', 'figure', 'citation'],
    requiredProps: [
      { name: 'reference', type: 'string', description: 'Source reference (e.g., "Figure 4G")' }
    ],
    optionalProps: [
      { name: 'confidence', type: 'string', description: 'high|medium|inferred', default: 'high' },
      { name: 'page', type: 'number', description: 'Page number' }
    ],
    dataBindable: false,
    animatable: false,
    complexityModes: ['standard', 'expert']
  }
];

// ============================================================================
// COMBINED REGISTRY
// ============================================================================

export const PRIMITIVES_LIBRARY: PrimitiveDefinition[] = [
  ...biologicalPrimitives,
  ...physicalPrimitives,
  ...dataPrimitives,
  ...layoutPrimitives,
  ...interactionPrimitives
];

// ============================================================================
// LOOKUP FUNCTIONS
// ============================================================================

/**
 * Find primitives by category
 */
export function getPrimitivesByCategory(category: PrimitiveDefinition['category']): PrimitiveDefinition[] {
  return PRIMITIVES_LIBRARY.filter(p => p.category === category);
}

/**
 * Find primitive by ID
 */
export function getPrimitiveById(id: string): PrimitiveDefinition | undefined {
  return PRIMITIVES_LIBRARY.find(p => p.id === id);
}

/**
 * Find primitives that match trigger keywords
 */
export function findPrimitivesByTriggers(text: string): PrimitiveDefinition[] {
  const lowerText = text.toLowerCase();
  return PRIMITIVES_LIBRARY.filter(p =>
    p.triggers.some(trigger => lowerText.includes(trigger.toLowerCase()))
  ).sort((a, b) => {
    // Sort by number of matching triggers (more matches = more relevant)
    const aMatches = a.triggers.filter(t => lowerText.includes(t.toLowerCase())).length;
    const bMatches = b.triggers.filter(t => lowerText.includes(t.toLowerCase())).length;
    return bMatches - aMatches;
  });
}

/**
 * Get all primitive IDs
 */
export function getAllPrimitiveIds(): string[] {
  return PRIMITIVES_LIBRARY.map(p => p.id);
}
