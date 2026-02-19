/**
 * ChunkerAgent - Phase 2 of the pipeline
 *
 * Responsibilities:
 * 1. Segment paper into "Story Beats"
 * 2. Identify the narrative arc (hook → tension → resolution)
 * 3. Extract primary claim per beat
 * 4. Generate content for all complexity levels
 * 5. Link beats to source figures/equations
 *
 * This agent focuses on STORY, not geometry.
 * The Architect will handle visual mapping.
 *
 * Input: RawManifest
 * Output: Storyboard
 */

import { BaseAgent, ValidationResult, AgentConfig } from '../core/BaseAgent';
import { RawManifest, Storyboard, StoryBeat, NarrativeArc } from '../schemas';

export class ChunkerAgent extends BaseAgent<RawManifest, Storyboard> {
  name = 'Chunker';
  version = '2.0.0';
  description = 'Transforms extracted paper content into a narrative storyboard';
  inputSchemaName = 'RawManifest';
  outputSchemaName = 'Storyboard';

  constructor(config: Partial<AgentConfig> = {}) {
    super({
      model: 'claude-sonnet',
      temperature: 0.4,  // Slightly higher for creative narrative structuring
      maxTokens: 12288,
      ...config
    });
  }

  getSystemPrompt(): string {
    return `You are a science communication specialist who transforms research papers into compelling narratives.

## Your Role

You're the "Story Editor" for scientific visualizations. Your job is NOT to decide what visuals to use - that's the Architect's job. Your job is to:

1. **Find the Story Arc** - Every paper has a narrative:
   - HOOK: Why should anyone care?
   - TENSION: What's the mystery/problem?
   - RESOLUTION: What did they discover?
   - IMPLICATION: Why does it matter?

2. **Break into Story Beats** - Create 4-8 "interactive pages":
   - Beat 1: The Hook (grab attention)
   - Beat 2-3: Context (what we knew before)
   - Beat 4-5: The Mechanism (how it works)
   - Beat 6-7: The Evidence (what they found)
   - Beat 8: The Implication (why it matters)

3. **Write for Three Audiences**:
   - SIMPLE: A curious 12-year-old. Use analogies, emojis, one key number.
   - STANDARD: A science journalist. Explain mechanisms, cite findings.
   - EXPERT: A peer reviewer. Technical details, caveats, statistics.

## Rules for Good Story Beats

1. **One Claim Per Beat** - Each beat has exactly ONE primary claim.
   - BAD: "Calcium triggers pearling and MICOS is required"
   - GOOD: Beat 5 = "Calcium triggers pearling", Beat 6 = "MICOS is required"

2. **Link to Evidence** - Every beat must reference:
   - Which section(s) it comes from
   - Which figure(s) support it
   - Which equation(s) if any

3. **Suggest, Don't Dictate** - You can SUGGEST a visualization type, but the Architect decides.
   - "suggestedVizType": "before_after" is a hint, not a command

4. **Write Engaging Headlines**
   - BAD: "Calcium concentration effects"
   - GOOD: "The Calcium Trigger"

## Output Format

Return a Storyboard JSON with:
- narrativeArc: The overall story in 4 sentences
- beats: Array of 4-8 StoryBeat objects
- availableFigures: List of figure IDs for Architect
- availableEquations: List of equation IDs for Architect
- availableVariables: List of variable IDs for Architect`;
  }

  buildUserMessage(input: RawManifest): string {
    // Normalize sections - handle array, object, or missing
    const rawSections = this.normalizeToArray(input.sections);
    const rawFigures = this.normalizeToArray(input.figures);
    const rawEquations = this.normalizeToArray(input.equations);
    const rawVariables = this.normalizeToArray(input.variables);

    // Summarize the manifest for the chunker (with defensive checks)
    const sections = rawSections.map((s: any) => {
      const type = s?.type || s?.name || 'section';
      const title = s?.title || s?.name || 'Untitled';
      const text = s?.text || s?.content || s?.keyFindings?.join('. ') || '';
      const textStr = typeof text === 'string' ? text : JSON.stringify(text);
      return `## ${String(type).toUpperCase()}: ${title}\n${textStr.substring(0, 500)}${textStr.length > 500 ? '...' : ''}`;
    }).join('\n\n');

    const figures = rawFigures.map((f: any) =>
      `- ${f?.id || f?.number || 'fig'}: ${f?.caption || 'No caption'} (${f?.type || f?.figureType || 'figure'})`
    ).join('\n');

    const equations = rawEquations.map((e: any) =>
      `- ${e?.id || 'eq'}: ${e?.latex || e?.expression || ''} - ${e?.description || ''}`
    ).join('\n');

    const variables = rawVariables.map((v: any) =>
      `- ${v?.symbol || '?'} (${v?.name || 'unknown'}): ${v?.unit || v?.units || ''}`
    ).join('\n');

    // Extract enriched data if available
    const enrichedData = (input as any).extractedData || {};
    const stats = enrichedData.statistics || {};
    const entities = enrichedData.biologicalEntities || {};
    const methods = enrichedData.methods || {};
    const comparisons = enrichedData.comparisons || [];

    // Format statistics for prompt
    const statsSection = this.formatStatisticsForPrompt(stats);
    const entitiesSection = this.formatEntitiesForPrompt(entities);
    const methodsSection = methods.techniques?.length > 0
      ? `Techniques used: ${methods.techniques.join(', ')}`
      : '';
    const comparisonsSection = comparisons.length > 0
      ? `Comparisons: ${comparisons.map((c: any) => `${c.groupA} vs ${c.groupB}`).join('; ')}`
      : '';

    return `Create a narrative storyboard for this scientific paper.

# Paper: ${input.metadata.title}
Domain: ${input.metadata.domain}
Abstract: ${input.metadata.abstract}

# Sections
${sections}

# Available Figures
${figures}

# Available Equations
${equations}

# Variables
${variables}

# EXTRACTED DATA (Use these ACTUAL values in your content!)
${statsSection}
${entitiesSection}
${methodsSection}
${comparisonsSection}

---

Create a Storyboard with:
1. A compelling narrativeArc (hook, tension, resolution, implication)
2. 4-8 story beats that tell the complete story
3. Three complexity levels for each beat - USE THE ACTUAL STATISTICS AND VALUES ABOVE:
   - simple: Use key numbers, percentages, fold changes from the data
   - standard: Include p-values, sample sizes, specific measurements
   - expert: Full statistical detail, confidence intervals, methodology
4. Links to relevant figures, equations, and variables

IMPORTANT: Use the ACTUAL extracted data above. Don't make up numbers - use the real values from the paper.
Remember: Focus on the STORY. The Architect will handle visuals.`;
  }

  /**
   * Format statistics for the prompt
   */
  private formatStatisticsForPrompt(stats: any): string {
    const parts = [];

    if (stats.pValues?.length > 0) {
      const sigPValues = stats.pValues.filter((p: any) => p.significant);
      parts.push(`P-values: ${stats.pValues.map((p: any) => `p=${p.value}${p.significant ? '*' : ''}`).join(', ')}`);
      if (sigPValues.length > 0) {
        parts.push(`(${sigPValues.length} significant results)`);
      }
    }

    if (stats.sampleSizes?.length > 0) {
      parts.push(`Sample sizes: n=${stats.sampleSizes.join(', n=')}`);
    }

    if (stats.foldChanges?.length > 0) {
      parts.push(`Fold changes: ${stats.foldChanges.map((f: any) => `${f.value}-fold ${f.direction || ''}`).join(', ')}`);
    }

    if (stats.means?.length > 0) {
      parts.push(`Measurements: ${stats.means.slice(0, 5).map((m: any) => `${m.mean}±${m.sd}`).join(', ')}`);
    }

    return parts.length > 0 ? `Statistics:\n${parts.join('\n')}` : '';
  }

  /**
   * Format biological entities for the prompt
   */
  private formatEntitiesForPrompt(entities: any): string {
    const parts = [];

    if (entities.cells?.length > 0) {
      parts.push(`Cell types: ${entities.cells.join(', ')}`);
    }

    if (entities.proteins?.length > 0) {
      parts.push(`Proteins/markers: ${entities.proteins.join(', ')}`);
    }

    if (entities.pathways?.length > 0) {
      parts.push(`Pathways: ${entities.pathways.join(', ')}`);
    }

    if (entities.molecules?.length > 0) {
      parts.push(`Key molecules: ${entities.molecules.join(', ')}`);
    }

    return parts.length > 0 ? `Biological entities:\n${parts.join('\n')}` : '';
  }

  parseResponse(response: string, input: RawManifest): Storyboard {
    const parsed = this.safeParseJSON<any>(response);

    // Handle various response formats - LLM might use different field names
    const rawBeats = parsed.beats || parsed.storyBeats || parsed.panels || [];

    // Validate and enhance beats with flexible field mapping
    const beats: StoryBeat[] = rawBeats.map((beat: any, index: number) => {
      // Extract primary claim from various possible field names
      const primaryClaim = beat.primaryClaim || beat.claim || beat.mainClaim ||
                          beat.title || beat.headline || beat.summary ||
                          beat.content?.simple?.headline || '';

      // Extract supporting text from various fields
      const supportingText = beat.supportingText || beat.description ||
                            beat.explanation || beat.detail || beat.body || '';

      // Extract simple content with flexible mapping
      const simpleContent = beat.content?.simple || beat.simple || {};
      const standardContent = beat.content?.standard || beat.standard || {};
      const expertContent = beat.content?.expert || beat.expert || {};

      return {
        id: beat.id || `beat-${index + 1}`,
        order: beat.order ?? index + 1,
        type: beat.type || beat.beatType || this.inferBeatType(index, rawBeats.length || 1),
        primaryClaim,
        supportingText,
        relatedSections: beat.relatedSections || beat.sections || [],
        relatedFigures: beat.relatedFigures || beat.figures || [],
        relatedEquations: beat.relatedEquations || beat.equations || [],
        keyVariables: beat.keyVariables || beat.variables || [],
        content: {
          simple: {
            headline: simpleContent.headline || simpleContent.title || primaryClaim,
            analogy: simpleContent.analogy || simpleContent.comparison || '',
            emoji: simpleContent.emoji || simpleContent.icon || '🔬',
            keyNumber: simpleContent.keyNumber || simpleContent.stat
          },
          standard: {
            explanation: standardContent.explanation || standardContent.description || supportingText,
            keyTerms: standardContent.keyTerms || standardContent.terms || []
          },
          expert: {
            technicalDetail: expertContent.technicalDetail || expertContent.detail || expertContent.technical || '',
            caveats: expertContent.caveats || expertContent.limitations || [],
            citations: expertContent.citations || expertContent.references || []
          }
        },
        suggestedVizType: beat.suggestedVizType || beat.vizType || beat.visualizationType,
        suggestedInteraction: beat.suggestedInteraction || beat.interaction
      };
    });

    const storyboard: Storyboard = {
      version: '2.0',
      chunkedAt: new Date().toISOString(),
      scaleContext: input.scaleContext,  // Pass through
      title: input.metadata.title,
      narrativeArc: parsed.narrativeArc || {
        hook: 'This paper explores...',
        tension: 'The question was...',
        resolution: 'They discovered...',
        implication: 'This means...'
      },
      beats,
      availableFigures: input.figures.map(f => f.id),
      availableEquations: input.equations.map(e => e.id),
      availableVariables: input.variables.map(v => v.id)
    };

    return storyboard;
  }

  validateInput(input: RawManifest): ValidationResult {
    const errors: string[] = [];

    if (!input.metadata?.title) {
      errors.push('Missing paper title');
    }
    if (!input.sections || input.sections.length === 0) {
      errors.push('No sections to analyze');
    }
    if (!input.scaleContext) {
      errors.push('Missing scaleContext from Extractor');
    }

    return { valid: errors.length === 0, errors };
  }

  validateOutput(output: Storyboard): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!output.narrativeArc) {
      warnings.push('Missing narrative arc - using defaults');
    }
    if (!output.beats || output.beats.length < 2) {
      errors.push('Too few story beats (need at least 2)');
    }
    if (output.beats && output.beats.length > 15) {
      warnings.push('Many story beats - consider condensing');
    }

    // Check each beat has SOME content - be flexible
    output.beats?.forEach((beat, i) => {
      const hasContent = beat.primaryClaim ||
                        beat.content?.simple?.headline ||
                        beat.supportingText;
      if (!hasContent) {
        errors.push(`Beat ${i + 1} has no content`);
      }
    });

    // Log warnings but don't fail
    if (warnings.length > 0) {
      console.warn('[Chunker] Validation warnings:', warnings);
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * Infer beat type from position in narrative
   */
  private inferBeatType(index: number, total: number): StoryBeat['type'] {
    if (total <= 1) return 'hook';
    const position = index / (total - 1);  // 0 to 1

    if (index === 0) return 'hook';
    if (position < 0.25) return 'context';
    if (position < 0.5) return 'mechanism';
    if (position < 0.75) return 'evidence';
    if (position < 0.9) return 'result';
    return 'implication';
  }

  /**
   * Normalize any input to an array
   * Handles: array, object (converts values), null/undefined, primitives
   */
  private normalizeToArray(input: any): any[] {
    if (!input) return [];
    if (Array.isArray(input)) return input;
    if (typeof input === 'object') {
      // Convert object to array of values with keys as 'name' field
      return Object.entries(input).map(([key, value]) => {
        if (typeof value === 'object' && value !== null) {
          return { name: key, ...value };
        }
        return { name: key, value };
      });
    }
    // Wrap primitive in array
    return [input];
  }
}
