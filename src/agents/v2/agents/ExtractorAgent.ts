/**
 * ExtractorAgent - Phase 1 of the pipeline
 *
 * Responsibilities:
 * 1. Parse PDF/text for raw content
 * 2. Extract LaTeX equations with variables
 * 3. Identify figures and their types
 * 4. Detect scientific domain
 * 5. INJECT SCALE CONTEXT (critical for downstream)
 *
 * Input: PaperInput
 * Output: RawManifest
 */

import { BaseAgent, ValidationResult, AgentConfig } from '../core/BaseAgent';
import {
  PaperInput,
  RawManifest,
  ScaleContext,
  Section,
  Figure,
  Table,
  Equation,
  Variable,
  SemanticLayer
} from '../schemas';

export class ExtractorAgent extends BaseAgent<PaperInput, RawManifest> {
  name = 'Extractor';
  version = '2.0.0';
  description = 'Parses scientific papers and extracts structured content with scale normalization';
  inputSchemaName = 'PaperInput';
  outputSchemaName = 'RawManifest';

  constructor(config: Partial<AgentConfig> = {}) {
    super({
      model: 'claude-sonnet',
      temperature: 0.2,  // Low temp for accurate extraction
      maxTokens: 16384,  // Papers can be long
      ...config
    });
  }

  getSystemPrompt(): string {
    return `You are a scientific paper extraction specialist. Your job is to analyze research papers and extract structured information.

## Your Responsibilities

1. **Identify the Scientific Domain**
   - Detect the field: cell_biology, molecular_biology, neuroscience, physics, astrophysics, climate_science, genomics, chemistry, social_science, etc.
   - This determines the SCALE CONTEXT for all measurements.

2. **Extract Scale Context**
   Based on the domain, determine:
   - baseUnit: The primary unit of measurement (nm, μm, mm, m, km, etc.)
   - magnitude: Scientific notation (1e-9 for nm, 1e-6 for μm, etc.)
   - domain: atomic | molecular | cellular | tissue | organism | population | planetary | cosmic

   Examples:
   - Cell biology paper about mitochondria → { domain: "cellular", baseUnit: "μm", magnitude: 1e-6 }
   - Astrophysics paper about galaxies → { domain: "cosmic", baseUnit: "kpc", magnitude: 3.086e19 }
   - Genomics paper about DNA → { domain: "molecular", baseUnit: "bp", magnitude: 3.4e-10 }

3. **Extract Sections**
   Identify: abstract, introduction, methods, results, discussion, conclusion
   For each section, extract:
   - Key findings (claims made)
   - Page range
   - Important terminology

4. **Extract Figures**
   For each figure:
   - Caption text
   - Figure type: micrograph, graph, schematic, photo, composite
   - Sub-figures (A, B, C, etc.)
   - If it's a graph, describe what's being plotted

5. **Extract Equations**
   - LaTeX representation
   - Variable definitions
   - Physical meaning

6. **Extract Variables**
   All scientific variables mentioned:
   - Symbol (γ, τ, C, P, etc.)
   - Name (surface tension, time constant, concentration, etc.)
   - Units
   - Typical ranges if mentioned
   - Measured values from the paper

## Output Format

Return a JSON object matching the RawManifest schema. Be precise with:
- Units (always include)
- Uncertainty (if mentioned: ± values, p-values, n values)
- Source references (which figure/table/section)

## Critical Rules

1. PRESERVE mathematical relationships exactly as written
2. ALWAYS determine scale context - this is critical for visualization
3. Extract uncertainty/error information when present
4. Note confidence level for extracted data (high/medium/inferred)`;
  }

  buildUserMessage(input: PaperInput): string {
    let content = '';

    if (input.type === 'text') {
      content = input.content as string;
    } else if (input.type === 'pdf') {
      // In production, PDF would be parsed first
      // For now, assume content is extracted text
      content = `[PDF Content - ${(input.content as string).length} characters]\n\n${input.content}`;
    } else if (input.type === 'url') {
      content = `[Paper from URL: ${input.content}]`;
    }

    const metadataHint = input.metadata
      ? `\n\nKnown metadata:\n- Title: ${input.metadata.title || 'Unknown'}\n- Authors: ${input.metadata.authors?.join(', ') || 'Unknown'}\n- DOI: ${input.metadata.doi || 'Unknown'}`
      : '';

    return `Extract structured information from this scientific paper:

${content}
${metadataHint}

Return a complete RawManifest JSON with:
1. scaleContext (REQUIRED - determine domain and units)
2. metadata (title, authors, abstract, domain, keywords)
3. sections (all major sections with key findings)
4. figures (all figures with captions and types)
5. tables (if any)
6. equations (all mathematical expressions)
7. variables (all scientific variables with units)

Be thorough and precise. Include uncertainty values where mentioned.`;
  }

  parseResponse(response: string, input: PaperInput): RawManifest {
    const parsed = this.safeParseJSON<Partial<RawManifest>>(response);
    const rawText = typeof input.content === 'string' ? input.content : '';

    // Run programmatic extraction to enrich AI-extracted data
    const enrichedData = this.enrichWithProgrammaticExtraction(rawText, parsed);

    // Ensure required fields and add defaults
    const manifest: RawManifest = {
      version: '2.0',
      extractedAt: new Date().toISOString(),
      scaleContext: this.ensureScaleContext(parsed.scaleContext, parsed.metadata?.domain),
      metadata: {
        title: parsed.metadata?.title || input.metadata?.title || 'Untitled',
        authors: this.toArray(parsed.metadata?.authors) || input.metadata?.authors || [],
        abstract: parsed.metadata?.abstract || '',
        doi: parsed.metadata?.doi || input.metadata?.doi,
        domain: parsed.metadata?.domain || 'unknown',
        keywords: this.toArray(parsed.metadata?.keywords) || []
      },
      sections: this.toArray(parsed.sections),
      figures: this.toArray(parsed.figures),
      tables: this.toArray(parsed.tables),
      equations: this.toArray(parsed.equations),
      variables: this.mergeVariables(this.toArray(parsed.variables), enrichedData.variables),
      // New enriched fields
      extractedData: enrichedData
    };

    return manifest;
  }

  /**
   * Programmatic extraction to supplement AI extraction
   */
  private enrichWithProgrammaticExtraction(text: string, aiExtracted: Partial<RawManifest>): any {
    // Extract quantitative data
    const numbers = this.extractNumbers(text);
    const statistics = this.extractStatistics(text);
    const biologicalEntities = this.extractBiologicalEntities(text);
    const methods = this.extractMethods(text);
    const comparisons = this.extractComparisons(text);

    return {
      numbers,
      statistics,
      biologicalEntities,
      methods,
      comparisons,
      variables: this.extractVariablesFromNumbers(numbers),
      summary: {
        totalDataPoints: numbers.length,
        hasPValues: statistics.pValues.length > 0,
        sampleSizes: statistics.sampleSizes,
        mainEntities: biologicalEntities.cells.concat(biologicalEntities.proteins).slice(0, 10),
        techniques: methods.techniques.slice(0, 10)
      }
    };
  }

  /**
   * Extract numbers with context from text
   */
  private extractNumbers(text: string): any[] {
    const patterns = [
      { regex: /(\d+(?:\.\d+)?)\s*%/g, type: 'percentage', unit: '%' },
      { regex: /[pP][\s-]*(?:value)?[\s:=<>]+(\d*\.?\d+)/g, type: 'p-value', unit: '' },
      { regex: /[nN]\s*[=:]\s*(\d+)/g, type: 'sample-size', unit: '' },
      { regex: /(\d+(?:\.\d+)?)\s*(μM|mM|nM|mg\/mL|μg\/mL)/gi, type: 'concentration', unit: null },
      { regex: /(\d+(?:\.\d+)?)\s*(h|hr|hours?|days?|weeks?)/gi, type: 'duration', unit: null },
      { regex: /(\d+(?:\.\d+)?)\s*°?\s*C/gi, type: 'temperature', unit: '°C' },
      { regex: /(\d+(?:\.\d+)?)\s*[-]?\s*fold/gi, type: 'fold-change', unit: 'fold' },
      { regex: /(\d+(?:\.\d+)?)\s*(nm|μm|mm)/gi, type: 'dimension', unit: null }
    ];

    const results: any[] = [];
    const seen = new Set();

    for (const { regex, type, unit } of patterns) {
      let match;
      const re = new RegExp(regex.source, regex.flags);
      while ((match = re.exec(text)) !== null) {
        const value = parseFloat(match[1]);
        const extractedUnit = unit === null ? (match[2] || '') : unit;
        const key = `${type}-${value}-${extractedUnit}`;

        if (!seen.has(key) && !isNaN(value)) {
          seen.add(key);
          const start = Math.max(0, match.index - 40);
          const end = Math.min(text.length, match.index + match[0].length + 40);
          results.push({
            value,
            unit: extractedUnit,
            type,
            raw: match[0],
            context: text.slice(start, end).replace(/\s+/g, ' ').trim()
          });
        }
      }
    }
    return results;
  }

  /**
   * Extract statistical values
   */
  private extractStatistics(text: string): any {
    const stats = {
      pValues: [] as any[],
      sampleSizes: [] as number[],
      foldChanges: [] as any[],
      means: [] as any[]
    };

    // P-values
    const pMatches = text.matchAll(/[pP][\s-]*(?:value)?[\s:=<>]+(\d*\.?\d+)/g);
    for (const match of pMatches) {
      const value = parseFloat(match[1]);
      if (value <= 1) {
        stats.pValues.push({ value, significant: value < 0.05 });
      }
    }

    // Sample sizes
    const nMatches = text.matchAll(/[nN]\s*[=:]\s*(\d+)/g);
    for (const match of nMatches) {
      stats.sampleSizes.push(parseInt(match[1]));
    }

    // Fold changes
    const foldMatches = text.matchAll(/(\d+\.?\d*)\s*[-]?\s*fold\s*(increase|decrease|change)?/gi);
    for (const match of foldMatches) {
      stats.foldChanges.push({
        value: parseFloat(match[1]),
        direction: match[2]?.toLowerCase() || 'change'
      });
    }

    // Mean ± SD
    const meanMatches = text.matchAll(/(\d+\.?\d*)\s*[±+\/-]\s*(\d+\.?\d*)/g);
    for (const match of meanMatches) {
      stats.means.push({ mean: parseFloat(match[1]), sd: parseFloat(match[2]) });
    }

    return stats;
  }

  /**
   * Extract biological entities
   */
  private extractBiologicalEntities(text: string): any {
    const entities = {
      cells: [] as string[],
      proteins: [] as string[],
      pathways: [] as string[],
      molecules: [] as string[]
    };

    const cellTypes = ['stem cell', 'MSC', 'mesenchymal', 'fibroblast', 'macrophage',
      'T cell', 'B cell', 'dendritic', 'epithelial', 'endothelial'];
    const pathways = ['NF-κB', 'MAPK', 'PI3K', 'Akt', 'Wnt', 'TGF-β', 'mTOR', 'AMPK'];
    const molecules = ['exosome', 'vesicle', 'cytokine', 'interleukin', 'growth factor'];

    for (const term of cellTypes) {
      if (new RegExp(`\\b${term}s?\\b`, 'gi').test(text)) {
        entities.cells.push(term);
      }
    }

    for (const term of pathways) {
      if (text.includes(term)) {
        entities.pathways.push(term);
      }
    }

    for (const term of molecules) {
      if (new RegExp(`\\b${term}s?\\b`, 'gi').test(text)) {
        entities.molecules.push(term);
      }
    }

    // Protein markers (CD markers)
    const proteinMatches = text.match(/\bCD\d+\b/g) || [];
    entities.proteins = [...new Set(proteinMatches)];

    return entities;
  }

  /**
   * Extract experimental methods
   */
  private extractMethods(text: string): any {
    const techniques = ['PCR', 'Western blot', 'ELISA', 'flow cytometry', 'microscopy',
      'sequencing', 'centrifugation', 'FACS', 'immunofluorescence', 'chromatography'];

    const found: string[] = [];
    for (const tech of techniques) {
      if (new RegExp(`\\b${tech}\\b`, 'gi').test(text)) {
        found.push(tech);
      }
    }
    return { techniques: found };
  }

  /**
   * Extract comparison groups
   */
  private extractComparisons(text: string): any[] {
    const comparisons: any[] = [];
    const matches = text.matchAll(/(\w+(?:\s+\w+)?)\s+(?:vs\.?|versus|compared to)\s+(\w+(?:\s+\w+)?)/gi);
    for (const match of matches) {
      comparisons.push({ groupA: match[1], groupB: match[2] });
    }
    return comparisons;
  }

  /**
   * Convert extracted numbers to variable format
   */
  private extractVariablesFromNumbers(numbers: any[]): any[] {
    const variables: any[] = [];
    const types = new Map<string, any[]>();

    for (const num of numbers) {
      if (!types.has(num.type)) {
        types.set(num.type, []);
      }
      types.get(num.type)!.push(num);
    }

    for (const [type, nums] of types) {
      if (nums.length > 0) {
        variables.push({
          symbol: type.charAt(0).toUpperCase(),
          name: type.replace('-', ' '),
          unit: nums[0].unit,
          values: nums.map(n => n.value),
          contexts: nums.map(n => n.context).slice(0, 3)
        });
      }
    }

    return variables;
  }

  /**
   * Merge AI-extracted variables with programmatically extracted ones
   */
  private mergeVariables(aiVars: any[], progVars: any[]): any[] {
    const merged = [...aiVars];
    const existingSymbols = new Set(aiVars.map(v => v.symbol?.toLowerCase()));

    for (const pv of progVars) {
      if (!existingSymbols.has(pv.symbol?.toLowerCase())) {
        merged.push(pv);
      }
    }

    return merged;
  }

  /**
   * Normalize any value to an array
   */
  private toArray(value: any): any[] {
    if (!value) return [];
    if (Array.isArray(value)) return value;
    if (typeof value === 'object') {
      // Convert object to array, preserving keys as 'type' or 'name'
      return Object.entries(value).map(([key, val]) => {
        if (typeof val === 'object' && val !== null) {
          return { type: key, name: key, ...val };
        }
        return { type: key, name: key, value: val };
      });
    }
    return [value];
  }

  validateInput(input: PaperInput): ValidationResult {
    const errors: string[] = [];

    if (!input.type) {
      errors.push('Missing required field: type');
    }
    if (!input.content) {
      errors.push('Missing required field: content');
    }
    if (!['pdf', 'text', 'url'].includes(input.type)) {
      errors.push(`Invalid type: ${input.type}. Must be pdf, text, or url`);
    }

    return { valid: errors.length === 0, errors };
  }

  validateOutput(output: RawManifest): ValidationResult {
    const errors: string[] = [];

    if (!output.scaleContext) {
      errors.push('Missing scaleContext - critical for visualization');
    }
    if (!output.metadata?.domain) {
      errors.push('Missing domain classification');
    }
    if (output.sections.length === 0) {
      errors.push('No sections extracted');
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * Ensure scale context exists with sensible defaults
   */
  private ensureScaleContext(
    context: Partial<ScaleContext> | undefined,
    domain: string | undefined
  ): ScaleContext {
    if (context && context.domain && context.baseUnit) {
      return {
        domain: context.domain,
        baseUnit: context.baseUnit,
        magnitude: context.magnitude || this.getMagnitude(context.baseUnit),
        renderScale: context.renderScale || 1,
        semanticLayers: context.semanticLayers || this.getDefaultLayers(context.domain)
      };
    }

    // Infer from domain
    const domainDefaults = this.getDomainDefaults(domain || 'cellular');
    return {
      ...domainDefaults,
      semanticLayers: this.getDefaultLayers(domainDefaults.domain)
    };
  }

  private getDomainDefaults(domain: string): Omit<ScaleContext, 'semanticLayers'> {
    const defaults: Record<string, Omit<ScaleContext, 'semanticLayers'>> = {
      atomic: { domain: 'atomic', baseUnit: 'Å', magnitude: 1e-10, renderScale: 100 },
      molecular: { domain: 'molecular', baseUnit: 'nm', magnitude: 1e-9, renderScale: 10 },
      cellular: { domain: 'cellular', baseUnit: 'μm', magnitude: 1e-6, renderScale: 1 },
      tissue: { domain: 'tissue', baseUnit: 'mm', magnitude: 1e-3, renderScale: 0.1 },
      organism: { domain: 'organism', baseUnit: 'cm', magnitude: 1e-2, renderScale: 0.01 },
      population: { domain: 'population', baseUnit: 'km', magnitude: 1e3, renderScale: 0.0001 },
      planetary: { domain: 'planetary', baseUnit: 'km', magnitude: 1e3, renderScale: 1e-6 },
      cosmic: { domain: 'cosmic', baseUnit: 'ly', magnitude: 9.461e15, renderScale: 1e-16 }
    };

    return defaults[domain] || defaults.cellular;
  }

  private getMagnitude(unit: string): number {
    const magnitudes: Record<string, number> = {
      'Å': 1e-10, 'nm': 1e-9, 'μm': 1e-6, 'mm': 1e-3,
      'cm': 1e-2, 'm': 1, 'km': 1e3, 'ly': 9.461e15,
      'bp': 3.4e-10, 'kDa': 1.66e-21
    };
    return magnitudes[unit] || 1;
  }

  private getDefaultLayers(domain: ScaleContext['domain']): SemanticLayer[] {
    // Default semantic zoom layers based on domain
    return [
      { minZoom: 0, maxZoom: 0.5, visibleElements: ['outline', 'labels'], detailLevel: 'schematic' },
      { minZoom: 0.5, maxZoom: 1.5, visibleElements: ['outline', 'labels', 'components'], detailLevel: 'simplified' },
      { minZoom: 1.5, maxZoom: 3, visibleElements: ['all'], detailLevel: 'detailed' },
      { minZoom: 3, maxZoom: 10, visibleElements: ['all', 'substructure'], detailLevel: 'atomic' }
    ];
  }
}
