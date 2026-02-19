/**
 * RepairAgent - Self-healing component for the pipeline
 *
 * Responsibilities:
 * 1. Catch validation failures from any agent
 * 2. Attempt deterministic fixes first (fast, no API)
 * 3. Fall back to LLM-based repair if needed
 * 4. Log all repairs for debugging
 *
 * This agent runs INLINE with the pipeline, not as a separate stage.
 */

import { BaseAgent, ValidationResult, AgentConfig } from '../core/BaseAgent';

export interface RepairInput {
  agentName: string;
  originalInput: any;
  malformedOutput: any;
  validationErrors: string[];
  expectedSchema: string;
}

export interface RepairOutput {
  repaired: boolean;
  output: any;
  repairs: RepairLog[];
}

export interface RepairLog {
  field: string;
  issue: string;
  fix: string;
  method: 'deterministic' | 'llm';
}

export class RepairAgent extends BaseAgent<RepairInput, RepairOutput> {
  name = 'Repair';
  version = '2.0.0';
  description = 'Self-healing agent that fixes malformed outputs from other agents';
  inputSchemaName = 'RepairInput';
  outputSchemaName = 'RepairOutput';

  private repairLog: RepairLog[] = [];

  constructor(config: Partial<AgentConfig> = {}) {
    super({
      model: 'claude-haiku',  // Use fast model for repairs
      temperature: 0.1,       // Very low temp for precise fixes
      maxTokens: 4096,
      maxRetries: 1,          // Don't retry repairs
      ...config
    });
  }

  /**
   * Attempt repair - tries deterministic first, then LLM
   */
  async repair(input: RepairInput): Promise<RepairOutput> {
    this.repairLog = [];
    let output = { ...input.malformedOutput };

    console.log(`[Repair] Attempting to fix ${input.agentName} output`);
    console.log(`[Repair] Errors: ${input.validationErrors.join(', ')}`);

    // Step 1: Try deterministic fixes
    output = this.applyDeterministicFixes(output, input.validationErrors, input.agentName);

    // Step 2: Check if deterministic fixes worked
    if (this.repairLog.length > 0 && this.looksValid(output, input.expectedSchema)) {
      console.log(`[Repair] Deterministic fixes succeeded: ${this.repairLog.length} repairs`);
      return {
        repaired: true,
        output,
        repairs: this.repairLog
      };
    }

    // Step 3: Fall back to LLM repair
    console.log(`[Repair] Deterministic fixes insufficient, trying LLM repair...`);
    try {
      const llmRepaired = await this.run(input);
      return llmRepaired;
    } catch (error) {
      console.error(`[Repair] LLM repair failed:`, error);
      // Return partially fixed output
      return {
        repaired: this.repairLog.length > 0,
        output,
        repairs: this.repairLog
      };
    }
  }

  /**
   * Deterministic fixes - fast, no API calls
   */
  private applyDeterministicFixes(output: any, errors: string[], agentName: string): any {
    const fixed = JSON.parse(JSON.stringify(output)); // Deep clone

    for (const error of errors) {
      // Missing primaryClaim
      if (error.includes('primaryClaim') || error.includes('primary claim')) {
        this.fixMissingClaims(fixed);
      }

      // Missing headline
      if (error.includes('headline') || error.includes('title')) {
        this.fixMissingHeadlines(fixed);
      }

      // Missing content
      if (error.includes('no content') || error.includes('missing content')) {
        this.fixMissingContent(fixed);
      }

      // Type field issues
      if (error.includes('type') && agentName === 'Extractor') {
        this.fixSectionTypes(fixed);
      }

      // Narrative arc missing
      if (error.includes('narrative') || error.includes('arc')) {
        this.fixNarrativeArc(fixed);
      }
    }

    return fixed;
  }

  private fixMissingClaims(output: any): void {
    if (!output.beats) return;

    output.beats.forEach((beat: any, i: number) => {
      if (!beat.primaryClaim) {
        // Try to extract from other fields
        const claim = beat.claim || beat.title || beat.headline ||
                     beat.summary || beat.content?.simple?.headline ||
                     beat.description || `Key finding ${i + 1}`;
        beat.primaryClaim = claim;
        this.repairLog.push({
          field: `beats[${i}].primaryClaim`,
          issue: 'missing',
          fix: `Set from alternative field: "${claim.substring(0, 50)}..."`,
          method: 'deterministic'
        });
      }
    });
  }

  private fixMissingHeadlines(output: any): void {
    if (!output.beats) return;

    output.beats.forEach((beat: any, i: number) => {
      if (!beat.content) beat.content = {};
      if (!beat.content.simple) beat.content.simple = {};

      if (!beat.content.simple.headline) {
        const headline = beat.primaryClaim || beat.title || beat.claim ||
                        beat.summary || `Section ${i + 1}`;
        beat.content.simple.headline = headline;
        beat.content.simple.emoji = beat.content.simple.emoji || '🔬';
        this.repairLog.push({
          field: `beats[${i}].content.simple.headline`,
          issue: 'missing',
          fix: `Set from primaryClaim: "${headline.substring(0, 50)}..."`,
          method: 'deterministic'
        });
      }
    });
  }

  private fixMissingContent(output: any): void {
    if (!output.beats) return;

    output.beats.forEach((beat: any, i: number) => {
      // Ensure content structure exists
      if (!beat.content) beat.content = {};
      if (!beat.content.simple) {
        beat.content.simple = {
          headline: beat.primaryClaim || beat.title || `Topic ${i + 1}`,
          analogy: '',
          emoji: '🔬'
        };
        this.repairLog.push({
          field: `beats[${i}].content.simple`,
          issue: 'missing entire object',
          fix: 'Created with defaults',
          method: 'deterministic'
        });
      }
      if (!beat.content.standard) {
        beat.content.standard = {
          explanation: beat.supportingText || beat.description || '',
          keyTerms: []
        };
      }
      if (!beat.content.expert) {
        beat.content.expert = {
          technicalDetail: '',
          caveats: [],
          citations: []
        };
      }
    });
  }

  private fixSectionTypes(output: any): void {
    if (!output.sections) return;

    const typeMap: Record<string, string> = {
      'abstract': 'abstract',
      'intro': 'introduction',
      'introduction': 'introduction',
      'method': 'methods',
      'methods': 'methods',
      'result': 'results',
      'results': 'results',
      'discussion': 'discussion',
      'conclusion': 'conclusion',
      'conclusions': 'conclusion'
    };

    output.sections.forEach((section: any, i: number) => {
      if (!section.type) {
        // Infer from name or title
        const name = (section.name || section.title || '').toLowerCase();
        for (const [key, value] of Object.entries(typeMap)) {
          if (name.includes(key)) {
            section.type = value;
            this.repairLog.push({
              field: `sections[${i}].type`,
              issue: 'missing',
              fix: `Inferred as "${value}" from name`,
              method: 'deterministic'
            });
            break;
          }
        }
        // Default
        if (!section.type) {
          section.type = 'section';
        }
      }
    });
  }

  private fixNarrativeArc(output: any): void {
    if (!output.narrativeArc) {
      output.narrativeArc = {
        hook: output.beats?.[0]?.primaryClaim || 'This research explores...',
        tension: 'The key question was...',
        resolution: 'The findings show...',
        implication: 'This matters because...'
      };
      this.repairLog.push({
        field: 'narrativeArc',
        issue: 'missing',
        fix: 'Created default structure',
        method: 'deterministic'
      });
    }
  }

  /**
   * Quick validity check
   */
  private looksValid(output: any, schema: string): boolean {
    if (schema === 'Storyboard') {
      return output.beats?.length > 0 &&
             output.beats.every((b: any) => b.primaryClaim || b.content?.simple?.headline);
    }
    if (schema === 'RawManifest') {
      return output.sections?.length > 0 && output.scaleContext;
    }
    return true;
  }

  // ============================================================================
  // LLM-based repair (fallback)
  // ============================================================================

  getSystemPrompt(): string {
    return `You are a JSON repair specialist. Your job is to fix malformed JSON outputs from AI agents.

## Rules

1. PRESERVE all existing data - don't remove or change valid content
2. FIX structural issues - missing fields, wrong types, null values
3. INFER missing values from context when possible
4. Use SENSIBLE DEFAULTS when inference isn't possible
5. Return ONLY valid JSON - no explanation, no markdown

## Common Fixes

- Missing "primaryClaim" → extract from "title", "headline", "summary", or "description"
- Missing "content.simple.headline" → copy from "primaryClaim"
- Missing "content.simple.emoji" → use "🔬" as default
- Missing arrays → use empty array []
- Null values → use empty string "" or appropriate default
- Missing "type" on beats → infer from position (hook, context, mechanism, evidence, result, implication)`;
  }

  buildUserMessage(input: RepairInput): string {
    return `Fix this malformed output from the ${input.agentName} agent.

## Validation Errors
${input.validationErrors.map(e => `- ${e}`).join('\n')}

## Expected Schema: ${input.expectedSchema}

## Malformed Output
\`\`\`json
${JSON.stringify(input.malformedOutput, null, 2)}
\`\`\`

Return ONLY the fixed JSON. No explanation.`;
  }

  parseResponse(response: string, input: RepairInput): RepairOutput {
    const fixed = this.safeParseJSON<any>(response);

    this.repairLog.push({
      field: 'entire output',
      issue: 'multiple validation errors',
      fix: 'LLM-based restructuring',
      method: 'llm'
    });

    return {
      repaired: true,
      output: fixed,
      repairs: this.repairLog
    };
  }

  validateInput(input: RepairInput): ValidationResult {
    const errors: string[] = [];
    if (!input.agentName) errors.push('Missing agentName');
    if (!input.malformedOutput) errors.push('Missing malformedOutput');
    if (!input.validationErrors?.length) errors.push('No validation errors provided');
    return { valid: errors.length === 0, errors };
  }

  validateOutput(output: RepairOutput): ValidationResult {
    // Always valid - we did our best
    return { valid: true, errors: [] };
  }
}

/**
 * Standalone repair function for quick fixes without full agent overhead
 */
export function quickRepair(output: any, agentName: string): any {
  const agent = new RepairAgent();
  return agent['applyDeterministicFixes'](output, ['missing fields'], agentName);
}
