// Unit tests for vizSchema.js
import { describe, it, expect } from 'vitest';
import {
  VizTypes,
  validateVizSpec,
  createDefaultSpec,
  sanitizeVizSpec,
  createSourceRef,
  isRichSource,
  sourceToString,
  hasTriangulation,
  getSourceConfidence,
  getConfidenceColor,
  getConfidenceBgColor
} from './vizSchema';

describe('VizTypes', () => {
  it('should have all expected visualization types', () => {
    expect(VizTypes.PROCESS_DIAGRAM).toBe('process_diagram');
    expect(VizTypes.STRUCTURE_DIAGRAM).toBe('structure_diagram');
    expect(VizTypes.MECHANISM_ANIMATION).toBe('mechanism_animation');
    expect(VizTypes.PARAMETER_EXPLORER).toBe('parameter_explorer');
    expect(VizTypes.COMPARISON).toBe('comparison');
  });
});

describe('validateVizSpec', () => {
  it('should return valid for a complete spec', () => {
    const spec = createDefaultSpec({
      panelId: 1,
      title: 'Test Panel',
      concept: { summary: 'Test summary' }
    });
    const result = validateVizSpec(spec);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should return error for missing panelId', () => {
    const spec = createDefaultSpec({
      title: 'Test Panel',
      concept: { summary: 'Test summary' }
    });
    delete spec.panelId;
    const result = validateVizSpec(spec);
    expect(result.errors).toContain('Missing panelId');
  });

  it('should return error for missing title', () => {
    const spec = createDefaultSpec({
      panelId: 1,
      concept: { summary: 'Test summary' }
    });
    delete spec.title;
    const result = validateVizSpec(spec);
    expect(result.errors).toContain('Missing or invalid title');
  });

  it('should return error for missing concept', () => {
    const spec = createDefaultSpec({
      panelId: 1,
      title: 'Test Panel'
    });
    delete spec.concept;
    const result = validateVizSpec(spec);
    expect(result.errors).toContain('Missing concept object');
  });

  it('should return warning for unknown vizType', () => {
    const spec = createDefaultSpec({
      panelId: 1,
      title: 'Test Panel',
      vizType: 'unknown_type',
      concept: { summary: 'Test summary' }
    });
    const result = validateVizSpec(spec);
    expect(result.warnings.some(w => w.includes('Unknown vizType'))).toBe(true);
  });

  it('should return warning for data point missing source', () => {
    const spec = createDefaultSpec({
      panelId: 1,
      title: 'Test Panel',
      concept: {
        summary: 'Test summary',
        dataPoints: [{ label: 'Test', value: 100 }]
      }
    });
    const result = validateVizSpec(spec);
    expect(result.warnings.some(w => w.includes('missing source'))).toBe(true);
  });

  it('should validate parameter explorer requires equation', () => {
    const spec = createDefaultSpec({
      panelId: 1,
      title: 'Test Panel',
      vizType: VizTypes.PARAMETER_EXPLORER,
      concept: { summary: 'Test summary' }
    });
    const result = validateVizSpec(spec);
    expect(result.warnings.some(w => w.includes('missing equation'))).toBe(true);
  });

  it('should calculate validation score correctly', () => {
    const validSpec = createDefaultSpec({
      panelId: 1,
      title: 'Test Panel',
      concept: { summary: 'Test summary' }
    });
    const result = validateVizSpec(validSpec);
    expect(result.score).toBeGreaterThan(80);
  });
});

describe('createDefaultSpec', () => {
  it('should create a spec with default values', () => {
    const spec = createDefaultSpec();
    expect(spec.panelId).toBe(0);
    expect(spec.title).toBe('Untitled Panel');
    expect(spec.vizType).toBe(VizTypes.STRUCTURE_DIAGRAM);
    expect(spec.concept).toBeDefined();
    expect(spec.elements).toEqual([]);
    expect(spec.content.simple).toBeDefined();
  });

  it('should allow overriding default values', () => {
    const spec = createDefaultSpec({
      title: 'Custom Title',
      panelId: 5
    });
    expect(spec.title).toBe('Custom Title');
    expect(spec.panelId).toBe(5);
  });
});

describe('sanitizeVizSpec', () => {
  it('should add missing arrays', () => {
    const spec = { title: 'Test' };
    const sanitized = sanitizeVizSpec(spec);
    expect(sanitized.elements).toEqual([]);
    expect(sanitized.interactions).toEqual([]);
    expect(sanitized.concept.keyConcepts).toEqual([]);
    expect(sanitized.concept.dataPoints).toEqual([]);
  });

  it('should add missing content modes', () => {
    const spec = { title: 'Test' };
    const sanitized = sanitizeVizSpec(spec);
    expect(sanitized.content.simple).toBeDefined();
    expect(sanitized.content.standard).toBeDefined();
    expect(sanitized.content.expert).toBeDefined();
  });

  it('should generate element IDs if missing', () => {
    const spec = {
      title: 'Test',
      elements: [{ type: 'shape' }, { type: 'text' }]
    };
    const sanitized = sanitizeVizSpec(spec);
    expect(sanitized.elements[0].id).toBe('element-0');
    expect(sanitized.elements[1].id).toBe('element-1');
  });

  it('should preserve existing element IDs', () => {
    const spec = {
      title: 'Test',
      elements: [{ id: 'custom-id', type: 'shape' }]
    };
    const sanitized = sanitizeVizSpec(spec);
    expect(sanitized.elements[0].id).toBe('custom-id');
  });
});

describe('createSourceRef', () => {
  it('should create a source reference with all fields', () => {
    const source = createSourceRef({
      page: 5,
      figure: 'Figure 4G',
      section: 'Results',
      confidence: 'high',
      triangulation: [
        { type: 'figure_caption', ref: 'Fig 4G', page: 5 },
        { type: 'results_text', ref: 'Results paragraph 3', page: 6 }
      ]
    });
    expect(source.page).toBe(5);
    expect(source.figure).toBe('Figure 4G');
    expect(source.confidence).toBe('high');
    expect(source.triangulation).toHaveLength(2);
  });

  it('should provide toString method', () => {
    const source = createSourceRef({
      page: 5,
      figure: 'Figure 4G',
      section: 'Results'
    });
    const str = source.toString();
    expect(str).toContain('Figure 4G');
    expect(str).toContain('Page 5');
    expect(str).toContain('Results');
  });

  it('should use default confidence of medium', () => {
    const source = createSourceRef({ page: 1 });
    expect(source.confidence).toBe('medium');
  });
});

describe('isRichSource', () => {
  it('should return true for source objects with page', () => {
    expect(isRichSource({ page: 5 })).toBe(true);
  });

  it('should return true for source objects with figure', () => {
    expect(isRichSource({ figure: 'Figure 4G' })).toBe(true);
  });

  it('should return false for string sources', () => {
    expect(isRichSource('Figure 4G')).toBe(false);
  });

  it('should return false for null/undefined', () => {
    expect(isRichSource(null)).toBeFalsy();
    expect(isRichSource(undefined)).toBeFalsy();
  });
});

describe('sourceToString', () => {
  it('should return string source as-is', () => {
    expect(sourceToString('Figure 4G')).toBe('Figure 4G');
  });

  it('should convert rich source to string', () => {
    const source = { page: 5, figure: 'Figure 4G' };
    const str = sourceToString(source);
    expect(str).toContain('Figure 4G');
    expect(str).toContain('Page 5');
  });

  it('should handle null/undefined', () => {
    expect(sourceToString(null)).toBe('Unknown source');
    expect(sourceToString(undefined)).toBe('Unknown source');
  });
});

describe('hasTriangulation', () => {
  it('should return true for sources with 2+ triangulation points', () => {
    const source = {
      page: 5,
      triangulation: [
        { type: 'figure_caption' },
        { type: 'results_text' }
      ]
    };
    expect(hasTriangulation(source)).toBe(true);
  });

  it('should return false for sources with less than 2 triangulation points', () => {
    const source = {
      page: 5,
      triangulation: [{ type: 'figure_caption' }]
    };
    expect(hasTriangulation(source)).toBe(false);
  });

  it('should return false for string sources', () => {
    expect(hasTriangulation('Figure 4G')).toBe(false);
  });
});

describe('getSourceConfidence', () => {
  it('should return confidence from rich source', () => {
    expect(getSourceConfidence({ page: 5, confidence: 'high' })).toBe('high');
  });

  it('should return medium for string sources', () => {
    expect(getSourceConfidence('Figure 4G')).toBe('medium');
  });

  it('should return unknown for null', () => {
    expect(getSourceConfidence(null)).toBe('unknown');
  });
});

describe('getConfidenceColor', () => {
  it('should return correct colors for each level', () => {
    expect(getConfidenceColor('high')).toContain('green');
    expect(getConfidenceColor('medium')).toContain('amber');
    expect(getConfidenceColor('inference')).toContain('blue');
    expect(getConfidenceColor('unknown')).toContain('gray');
  });
});

describe('getConfidenceBgColor', () => {
  it('should return correct background colors', () => {
    expect(getConfidenceBgColor('high')).toContain('green');
    expect(getConfidenceBgColor('medium')).toContain('amber');
    expect(getConfidenceBgColor('inference')).toContain('blue');
  });
});
