// Validation & Normalization Wrapper
// Validates panel spec and normalizes data for renderers

import { validateVizSpec, createDefaultSpec, VizTypes } from './vizSchema.js';
import { logger } from './logger.js';

/**
 * Normalize chart data to canonical format
 * Handles multiple input formats from Claude
 */
export function normalizeChartData(data, vizType) {
  if (!data) return { labels: [], values: [], unit: null };

  // Already in canonical format
  if (data.labels && data.values) {
    return {
      labels: Array.isArray(data.labels) ? data.labels : [],
      values: Array.isArray(data.values) ? data.values : [],
      unit: data.unit || null
    };
  }

  // Array of objects with name/value
  if (Array.isArray(data)) {
    return {
      labels: data.map(d => d.name || d.label || d.category || d.x || String(d) || ''),
      values: data.map(d => {
        const val = d.value ?? d.count ?? d.amount ?? d.y ?? d.mean ?? 0;
        return typeof val === 'number' ? val : parseFloat(val) || 0;
      }),
      unit: data[0]?.unit || null
    };
  }

  // Object with groups
  if (data.groups && Array.isArray(data.groups)) {
    return {
      labels: data.groups.map(g => g.name || g.label || ''),
      values: data.groups.map(g => g.value ?? g.mean ?? g.count ?? 0),
      unit: data.unit || null
    };
  }

  // Object with points
  if (data.points && Array.isArray(data.points)) {
    return {
      labels: data.points.map(p => p.x ?? p.label ?? ''),
      values: data.points.map(p => p.y ?? p.value ?? 0),
      unit: data.unit || null
    };
  }

  // Object with x/y arrays
  if (data.x && data.y && Array.isArray(data.x)) {
    return {
      labels: data.x,
      values: data.y,
      unit: data.unit || null
    };
  }

  // Object with dataPoints
  if (data.dataPoints && Array.isArray(data.dataPoints)) {
    return {
      labels: data.dataPoints.map(dp => dp.label || dp.name || ''),
      values: data.dataPoints.map(dp => dp.value ?? 0),
      unit: data.dataPoints[0]?.unit || data.unit || null
    };
  }

  // Key-value object (last resort)
  if (typeof data === 'object' && !Array.isArray(data)) {
    const keys = Object.keys(data).filter(k =>
      !['unit', 'source', 'type', 'format', 'normalized'].includes(k)
    );
    if (keys.length > 0 && keys.some(k => typeof data[k] === 'number')) {
      return {
        labels: keys,
        values: keys.map(k => typeof data[k] === 'number' ? data[k] : 0),
        unit: data.unit || null
      };
    }
  }

  return { labels: [], values: [], unit: null };
}

/**
 * Normalize process/flow data
 */
export function normalizeProcessData(data) {
  if (!data) return { steps: [] };

  // Already has steps array
  if (data.steps && Array.isArray(data.steps)) {
    return {
      steps: data.steps.map((s, i) => ({
        id: s.id || `step-${i}`,
        label: s.label || s.title || s.name || `Step ${i + 1}`,
        description: s.description || s.detail || s.content || '',
        icon: s.icon || null,
        source: s.source || null
      }))
    };
  }

  // Array of strings or objects
  if (Array.isArray(data)) {
    return {
      steps: data.map((s, i) => ({
        id: `step-${i}`,
        label: typeof s === 'string' ? s : (s.label || s.name || s.title || `Step ${i + 1}`),
        description: typeof s === 'object' ? (s.description || s.detail || '') : '',
        icon: typeof s === 'object' ? s.icon : null,
        source: typeof s === 'object' ? s.source : null
      }))
    };
  }

  // Object with stages/phases
  if (data.stages && Array.isArray(data.stages)) {
    return normalizeProcessData({ steps: data.stages });
  }
  if (data.phases && Array.isArray(data.phases)) {
    return normalizeProcessData({ steps: data.phases });
  }

  return { steps: [] };
}

/**
 * Normalize comparison data
 */
export function normalizeComparisonData(data) {
  if (!data) return { conditionA: null, conditionB: null };

  const normalizeCondition = (cond, fallbackLabel) => {
    if (!cond) return { label: fallbackLabel, value: null, unit: '', description: '' };
    return {
      label: cond.label || cond.name || fallbackLabel,
      value: cond.value ?? cond.mean ?? cond.count ?? null,
      unit: cond.unit || '',
      description: cond.description || cond.detail || '',
      source: cond.source || null
    };
  };

  // Direct conditionA/conditionB
  if (data.conditionA || data.conditionB) {
    return {
      conditionA: normalizeCondition(data.conditionA, 'Condition A'),
      conditionB: normalizeCondition(data.conditionB, 'Condition B')
    };
  }

  // Before/after
  if (data.before || data.after) {
    return {
      conditionA: normalizeCondition(data.before, 'Before'),
      conditionB: normalizeCondition(data.after, 'After')
    };
  }

  // Control/treatment
  if (data.control || data.treatment) {
    return {
      conditionA: normalizeCondition(data.control, 'Control'),
      conditionB: normalizeCondition(data.treatment, 'Treatment')
    };
  }

  // Array of conditions
  if (data.conditions && Array.isArray(data.conditions) && data.conditions.length >= 2) {
    return {
      conditionA: normalizeCondition(data.conditions[0], 'Condition A'),
      conditionB: normalizeCondition(data.conditions[1], 'Condition B')
    };
  }

  return { conditionA: null, conditionB: null };
}

/**
 * Normalize parameter explorer data
 */
export function normalizeParameterData(data) {
  if (!data) return { equation: '', variables: [] };

  const normalizeVariable = (v) => ({
    symbol: v.symbol || v.name || v.key || '',
    name: v.name || v.label || v.description || v.symbol || '',
    min: v.min ?? v.range?.[0] ?? 0,
    max: v.max ?? v.range?.[1] ?? 100,
    default: v.default ?? v.value ?? v.initial ?? ((v.min ?? 0) + (v.max ?? 100)) / 2,
    unit: v.unit || '',
    step: v.step || null
  });

  return {
    equation: data.equation || data.formula || '',
    displayEquation: data.displayEquation || data.latex || data.equation || '',
    variables: (data.variables || data.params || data.parameters || []).map(normalizeVariable),
    resultLabel: data.resultLabel || data.outputLabel || 'Result',
    resultUnit: data.resultUnit || data.outputUnit || ''
  };
}

/**
 * Infer shape from element label if not explicitly provided
 * Uses common scientific terminology to guess appropriate shapes
 */
function inferShapeFromLabel(label, type) {
  const lowerLabel = (label || '').toLowerCase();
  const lowerType = (type || '').toLowerCase();

  // Tubular structures
  if (/vessel|tube|axon|dendrite|tract|duct|cord|pipe|channel|artery|vein|capillary/.test(lowerLabel)) {
    return 'tubular';
  }

  // Circular structures
  if (/nucleus|nuclei|node|vesicle|sphere|ball|dot|point|center/.test(lowerLabel)) {
    return 'circle';
  }

  // Irregular/organic shapes
  if (/cortex|tissue|region|area|zone|lobe|cerebrum|cytoplasm|plasm|mass/.test(lowerLabel)) {
    return 'irregular';
  }

  // Oval/elliptical shapes
  if (/cell|organelle|mitochond|organ|body|cerebellum|ovary|eye|egg/.test(lowerLabel)) {
    return 'oval';
  }

  // Rounded rectangles for membranes/layers
  if (/membrane|layer|wall|barrier|sheath|coat|envelope/.test(lowerLabel)) {
    return 'rounded';
  }

  // Check type field for hints
  if (lowerType === 'organelle' || lowerType === 'cell') return 'oval';
  if (lowerType === 'membrane') return 'rounded';
  if (lowerType === 'circle') return 'circle';
  if (lowerType === 'node') return 'circle';

  // Default to oval for biological/organic structures
  return 'oval';
}

/**
 * Normalize structure diagram data
 */
export function normalizeStructureData(data) {
  if (!data) return { elements: [], connections: [] };

  const normalizeElement = (e, i) => {
    const label = e.label || e.name || e.title || `Element ${i + 1}`;
    // Use explicit shape if provided, otherwise infer from label/type
    const shape = e.shape || inferShapeFromLabel(label, e.type);

    return {
      id: e.id || `element-${i}`,
      label,
      description: e.description || e.tooltip || e.function || e.detail || '',
      shape, // Normalized shape field
      type: e.type || 'component',
      color: e.color || null,
      position: e.position || { x: 0.5, y: 0.5 },
      size: e.size || { width: 0.15, height: 0.1 },
      tooltip: e.tooltip || e.description || '',
      source: e.source || null,
      interactive: e.interactive !== false
    };
  };

  const elements = (data.elements || data.components || data.parts || data.structures || [])
    .map(normalizeElement);

  const connections = (data.connections || data.edges || data.links || []).map((c, i) => ({
    id: c.id || `conn-${i}`,
    from: c.from || c.source || c.start,
    to: c.to || c.target || c.end,
    label: c.label || '',
    style: c.style || c.type || 'solid',
    color: c.color || null
  }));

  return { elements, connections };
}

/**
 * Normalize timeline data
 */
export function normalizeTimelineData(data) {
  if (!data) return { events: [] };

  const normalizeEvent = (e, i) => ({
    id: e.id || `event-${i}`,
    label: e.label || e.title || e.name || `Event ${i + 1}`,
    time: e.time || e.timestamp || e.date || e.when || i,
    description: e.description || e.detail || '',
    source: e.source || null
  });

  if (data.events && Array.isArray(data.events)) {
    return { events: data.events.map(normalizeEvent) };
  }

  if (data.frames && Array.isArray(data.frames)) {
    return { events: data.frames.map(normalizeEvent) };
  }

  if (Array.isArray(data)) {
    return { events: data.map(normalizeEvent) };
  }

  return { events: [] };
}

/**
 * Normalize network/graph data
 */
export function normalizeNetworkData(data) {
  if (!data) return { nodes: [], edges: [] };

  const normalizeNode = (n, i) => ({
    id: n.id || `node-${i}`,
    label: n.label || n.name || `Node ${i + 1}`,
    size: n.size || n.weight || 'medium',
    color: n.color || null,
    x: n.x ?? null,
    y: n.y ?? null
  });

  const normalizeEdge = (e, i) => ({
    id: e.id || `edge-${i}`,
    from: e.from || e.source,
    to: e.to || e.target,
    weight: e.weight || 1,
    label: e.label || ''
  });

  return {
    nodes: (data.nodes || []).map(normalizeNode),
    edges: (data.edges || data.links || data.connections || []).map(normalizeEdge)
  };
}

/**
 * Main validation and normalization function
 * @param {object} spec - Raw panel specification
 * @returns {{ ok: boolean, spec: object, validation: object }}
 */
export function validateAndNormalize(spec) {
  // Step 1: Validate schema
  const validation = validateVizSpec(spec);

  logger.validate.result(
    spec?.panelId,
    validation.valid,
    validation.errors
  );

  // If critical errors, return fallback
  if (!validation.valid) {
    const fallbackSpec = createDefaultSpec({
      panelId: spec?.panelId,
      title: spec?.title || 'Panel Error',
      error: {
        code: 'SCHEMA_VALIDATION_FAILED',
        message: validation.errors.join('; '),
        recoverable: true
      }
    });

    return {
      ok: false,
      spec: fallbackSpec,
      validation
    };
  }

  // Step 2: Normalize data based on viz type
  const normalizedSpec = { ...spec };
  const vizType = spec.vizType || VizTypes.STRUCTURE_DIAGRAM;

  try {
    switch (vizType) {
      case VizTypes.DATA_CHART:
      case 'bar_chart':
      case 'line_graph':
      case 'scatter':
        normalizedSpec.data = {
          ...spec.data,
          normalized: normalizeChartData(spec.data, vizType)
        };
        break;

      case VizTypes.PROCESS_DIAGRAM:
      case VizTypes.TIMELINE:
      case 'process_diagram':
      case 'timeline':
      case 'timeline_animation':
        normalizedSpec.data = {
          ...spec.data,
          normalized: vizType.includes('timeline')
            ? normalizeTimelineData(spec.data)
            : normalizeProcessData(spec.data)
        };
        break;

      case VizTypes.COMPARISON:
      case 'comparison':
      case 'before_after':
        normalizedSpec.data = {
          ...spec.data,
          normalized: normalizeComparisonData(spec.data)
        };
        break;

      case VizTypes.PARAMETER_EXPLORER:
      case 'parameter_explorer':
        normalizedSpec.data = {
          ...spec.data,
          normalized: normalizeParameterData(spec.data)
        };
        break;

      case VizTypes.STRUCTURE_DIAGRAM:
      case 'structure_diagram':
      case 'cell_diagram':
      case 'anatomy_diagram':
        // Elements can be at spec.elements OR spec.data.elements
        const structureData = {
          elements: spec.elements || spec.data?.elements || [],
          connections: spec.connections || spec.data?.connections || []
        };
        const normalizedStructure = normalizeStructureData(structureData);
        normalizedSpec.data = {
          ...spec.data,
          normalized: normalizedStructure
        };
        // Also put normalized elements at top level for renderer access
        normalizedSpec.elements = normalizedStructure.elements;
        normalizedSpec.connections = normalizedStructure.connections;
        break;

      case VizTypes.NETWORK:
      case 'network':
      case 'network_graph':
        normalizedSpec.data = {
          ...spec.data,
          normalized: normalizeNetworkData(spec.data)
        };
        break;

      default:
        // Keep data as-is for unknown types
        break;
    }
  } catch (e) {
    logger.warn('Data normalization failed', { vizType, error: e.message });
    // Keep original data if normalization fails
  }

  return {
    ok: true,
    spec: normalizedSpec,
    validation
  };
}

/**
 * Check if normalized data has content
 */
export function hasNormalizedContent(data) {
  if (!data?.normalized) return false;

  const norm = data.normalized;

  // Check for chart data
  if (norm.labels?.length > 0 || norm.values?.length > 0) return true;

  // Check for process/timeline data
  if (norm.steps?.length > 0 || norm.events?.length > 0) return true;

  // Check for comparison data
  if (norm.conditionA || norm.conditionB) return true;

  // Check for structure data
  if (norm.elements?.length > 0) return true;

  // Check for network data
  if (norm.nodes?.length > 0) return true;

  // Check for parameter data
  if (norm.variables?.length > 0) return true;

  return false;
}

export default {
  validateAndNormalize,
  normalizeChartData,
  normalizeProcessData,
  normalizeComparisonData,
  normalizeParameterData,
  normalizeStructureData,
  normalizeTimelineData,
  normalizeNetworkData,
  hasNormalizedContent
};
