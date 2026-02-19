/**
 * AssemblerAgent - Phase 4 of the pipeline
 *
 * Responsibilities:
 * 1. Add scroll-based triggers
 * 2. Configure semantic zoom levels
 * 3. Denormalize data for performance
 * 4. Generate accessibility labels
 * 5. Calculate reading time estimate
 *
 * Input: VizSpecs + RawManifest (for data)
 * Output: FinalConfig (production-ready)
 */

import { BaseAgent, ValidationResult, AgentConfig } from '../core/BaseAgent';
import {
  VizSpecs,
  RawManifest,
  FinalConfig,
  RenderedPanel,
  ScrollTrigger,
  ZoomConfig,
  Variable,
  Equation
} from '../schemas';

export interface AssemblerInput {
  vizSpecs: VizSpecs;
  rawManifest: RawManifest;
}

export class AssemblerAgent extends BaseAgent<AssemblerInput, FinalConfig> {
  name = 'Assembler';
  version = '2.0.0';
  description = 'Combines visualization specs with scroll triggers and zoom configuration';
  inputSchemaName = 'VizSpecs + RawManifest';
  outputSchemaName = 'FinalConfig';

  constructor(config: Partial<AgentConfig> = {}) {
    super({
      model: 'claude-haiku',  // Lighter model - more deterministic task
      temperature: 0.1,
      maxTokens: 8192,
      ...config
    });
  }

  getSystemPrompt(): string {
    return `You are a UI configuration specialist. Your job is to add scroll triggers and zoom behavior to visualization specs.

## Your Responsibilities

1. **Scroll Triggers** - Define what happens at each scroll position:
   - When does each panel enter/exit view?
   - What state changes occur during scroll?
   - How do animations sync with scroll progress?

2. **Zoom Configuration** - Define semantic zoom behavior:
   - What complexity level at what zoom?
   - What elements appear/disappear?
   - How does detail change with zoom?

3. **Performance Optimization**:
   - Denormalize frequently accessed data
   - Precompute derived values
   - Ensure fast lookups

4. **Accessibility**:
   - Generate descriptive labels for each panel
   - Ensure screen reader compatibility

## Scroll Trigger Rules

1. Panels should occupy ~20% of scroll each (5 panels = 100%)
2. Enter trigger at scrollStart, exit at scrollEnd
3. Progress events for animations during scroll
4. State changes should be reversible (scroll up restores previous state)

## Zoom Level Rules

Default zoom levels:
- 0.5x - 1x: Simple complexity (overview)
- 1x - 2x: Standard complexity (details)
- 2x+: Expert complexity (full data)

## Output Format

Return FinalConfig JSON with:
- panels: Enhanced with scroll positions and a11y labels
- scrollTriggers: Array of trigger definitions
- zoomConfig: Zoom level definitions
- data: Denormalized variables and equations`;
  }

  buildUserMessage(input: AssemblerInput): string {
    const { vizSpecs, rawManifest } = input;

    const panelSummary = vizSpecs.panels.map((p, i) => `
Panel ${i + 1} (${p.id}):
- Beat: ${p.beatId}
- Primitives: ${p.primitives.map(pr => pr.type).join(', ')}
- Interactions: ${p.interactions.map(int => int.trigger).join(', ')}
`).join('\n');

    return `Add scroll triggers and zoom configuration to these visualization specs.

# Title: ${rawManifest.metadata.title}
# Total Panels: ${vizSpecs.panels.length}
# Scale Context: ${vizSpecs.scaleContext.domain}

## Panels
${panelSummary}

## Available Variables
${rawManifest.variables.map(v => `- ${v.id}: ${v.symbol} (${v.name})`).join('\n')}

## Available Equations
${rawManifest.equations.map(e => `- ${e.id}: ${e.latex}`).join('\n')}

---

Generate FinalConfig with:
1. scrollTriggers for each panel (enter, progress, exit)
2. zoomConfig with 3 levels (simple, standard, expert)
3. Reading time estimate
4. Accessibility labels for each panel
5. Denormalized data lookups`;
  }

  parseResponse(response: string, input: AssemblerInput): FinalConfig {
    const { vizSpecs, rawManifest } = input;
    const parsed = this.safeParseJSON<Partial<FinalConfig>>(response);

    const totalPanels = vizSpecs.panels.length;

    // Generate rendered panels with scroll positions
    const panels: RenderedPanel[] = vizSpecs.panels.map((panel, index) => {
      const scrollStart = index / totalPanels;
      const scrollEnd = (index + 1) / totalPanels;

      return {
        ...panel,
        scrollStart,
        scrollEnd,
        accessibilityLabel: this.generateA11yLabel(panel, index),
        animationKeyframes: parsed.panels?.[index]?.animationKeyframes || []
      };
    });

    // Generate scroll triggers
    const scrollTriggers: ScrollTrigger[] = parsed.scrollTriggers ||
      this.generateDefaultScrollTriggers(panels);

    // Generate zoom config
    const zoomConfig: ZoomConfig = parsed.zoomConfig || {
      levels: [
        { scale: 0.5, complexity: 'simple', visibleLayers: ['outline', 'labels'] },
        { scale: 1.0, complexity: 'standard', visibleLayers: ['all'] },
        { scale: 2.0, complexity: 'expert', visibleLayers: ['all', 'annotations'] }
      ],
      defaultLevel: 1,
      enablePinch: true,
      enableWheel: true
    };

    // Denormalize data
    const variablesMap: Record<string, Variable> = {};
    rawManifest.variables.forEach(v => {
      variablesMap[v.id] = v;
    });

    const equationsMap: Record<string, Equation> = {};
    rawManifest.equations.forEach(e => {
      equationsMap[e.id] = e;
    });

    const config: FinalConfig = {
      version: '2.0',
      assembledAt: new Date().toISOString(),
      scaleContext: vizSpecs.scaleContext,
      title: rawManifest.metadata.title,
      description: rawManifest.metadata.abstract,
      estimatedReadTime: this.calculateReadTime(panels),
      panels,
      scrollTriggers,
      zoomConfig,
      data: {
        variables: variablesMap,
        equations: equationsMap
      }
    };

    return config;
  }

  validateInput(input: AssemblerInput): ValidationResult {
    const errors: string[] = [];

    if (!input.vizSpecs) {
      errors.push('Missing vizSpecs');
    }
    if (!input.rawManifest) {
      errors.push('Missing rawManifest');
    }
    if (!input.vizSpecs?.panels || input.vizSpecs.panels.length === 0) {
      errors.push('No panels in vizSpecs');
    }

    return { valid: errors.length === 0, errors };
  }

  validateOutput(output: FinalConfig): ValidationResult {
    const errors: string[] = [];

    if (!output.panels || output.panels.length === 0) {
      errors.push('No panels in output');
    }
    if (!output.scrollTriggers || output.scrollTriggers.length === 0) {
      errors.push('No scroll triggers defined');
    }
    if (!output.zoomConfig) {
      errors.push('Missing zoom configuration');
    }

    // Validate scroll positions
    output.panels?.forEach((panel, i) => {
      if (panel.scrollStart === undefined || panel.scrollEnd === undefined) {
        errors.push(`Panel ${i + 1} missing scroll positions`);
      }
      if (!panel.accessibilityLabel) {
        errors.push(`Panel ${i + 1} missing accessibility label`);
      }
    });

    return { valid: errors.length === 0, errors };
  }

  private generateA11yLabel(panel: any, index: number): string {
    const primitiveTypes = panel.primitives?.map((p: any) => p.type).join(', ') || 'content';
    return `Panel ${index + 1}: Interactive visualization showing ${primitiveTypes}. Use arrow keys to navigate.`;
  }

  private generateDefaultScrollTriggers(panels: RenderedPanel[]): ScrollTrigger[] {
    const triggers: ScrollTrigger[] = [];

    panels.forEach((panel, index) => {
      // Enter trigger
      triggers.push({
        scrollPosition: panel.scrollStart,
        panelId: panel.id,
        action: 'enter',
        stateChange: {
          primitiveId: '*',
          property: 'visible',
          value: true
        }
      });

      // Progress trigger (midpoint)
      triggers.push({
        scrollPosition: (panel.scrollStart + panel.scrollEnd) / 2,
        panelId: panel.id,
        action: 'progress',
        stateChange: {
          primitiveId: '*',
          property: 'animationProgress',
          value: 0.5
        }
      });

      // Exit trigger
      triggers.push({
        scrollPosition: panel.scrollEnd,
        panelId: panel.id,
        action: 'exit',
        stateChange: {
          primitiveId: '*',
          property: 'visible',
          value: false
        }
      });
    });

    return triggers;
  }

  private calculateReadTime(panels: RenderedPanel[]): number {
    // Rough estimate: 30 seconds per panel for interactive content
    return Math.ceil(panels.length * 0.5);  // Returns minutes
  }
}
