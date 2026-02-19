/**
 * ArchitectAgent - Phase 3 of the pipeline
 *
 * Responsibilities:
 * 1. Map each story beat to visual primitives
 * 2. Determine layout and composition
 * 3. Bind data to primitive props
 * 4. Define interactions (hover, click, drag)
 * 5. Configure complexity-based visibility
 *
 * This agent focuses on GEOMETRY, not story.
 * It receives a Storyboard with clear claims and figures.
 *
 * Input: Storyboard + PrimitivesLibrary (injected)
 * Output: VizSpecs
 */

import { BaseAgent, ValidationResult, AgentConfig } from '../core/BaseAgent';
import {
  Storyboard,
  VizSpecs,
  PanelSpec,
  PrimitiveInstance,
  DataBinding,
  InteractionSpec,
  TransitionSpec,
  SharedComponent,
  PrimitiveDefinition
} from '../schemas';
import { PRIMITIVES_LIBRARY } from '../primitives/registry';

export interface ArchitectInput {
  storyboard: Storyboard;
  primitivesLibrary?: PrimitiveDefinition[];
}

export class ArchitectAgent extends BaseAgent<ArchitectInput, VizSpecs> {
  name = 'Architect';
  version = '2.0.0';
  description = 'Maps story beats to visual primitives and defines interactions';
  inputSchemaName = 'Storyboard + PrimitivesLibrary';
  outputSchemaName = 'VizSpecs';

  constructor(config: Partial<AgentConfig> = {}) {
    super({
      model: 'claude-sonnet',
      temperature: 0.3,
      maxTokens: 16384,
      ...config
    });
  }

  getSystemPrompt(): string {
    return `You are a scientific visualization architect. Your job is to translate story beats into visual specifications.

## Your Role

You receive a Storyboard with story beats (claims + supporting text + linked figures).
You must decide:
1. Which visual primitives to use for each beat
2. How to layout the primitives
3. What data to bind to each primitive
4. What interactions to enable
5. How complexity levels affect visibility

## Available Primitives

You have access to a library of visual primitives. Each primitive has:
- id: Unique identifier
- category: biological | physical | data | layout | interaction
- triggers: Keywords that suggest this primitive
- requiredProps: Props you must provide
- optionalProps: Props you can provide

## Decision Logic

Use these rules to select primitives:

### Content Triggers → Primitive Mapping

**Biological Content:**
- "membrane", "lipid bilayer" → Membrane primitive
- "organelle", "mitochondria", "cell" → CellDiagram primitive
- "protein", "molecule" → MolecularStructure primitive
- "constriction", "fission", "pearling" → ShapeTransition primitive

**Physical Content:**
- "force", "tension", "pressure" → ForceVector primitive
- "instability", "Rayleigh-Plateau" → InstabilityViz primitive
- "equation", "model" → EquationExplorer primitive
- "parameter", "threshold" → ParameterSlider primitive

**Data Content:**
- "bar chart", "comparison" → BarChart primitive
- "time series", "over time" → LineGraph primitive
- "before/after", "treatment" → ComparisonToggle primitive
- "heatmap", "matrix" → Heatmap primitive
- "network", "pathway" → NetworkGraph primitive
- "p-value", "significant" → StatsAnnotation primitive

**Flow Content:**
- "process", "steps", "pathway" → ProcessFlow primitive
- "cycle", "loop" → CyclicFlow primitive
- "timeline", "sequence" → Timeline primitive

### Layout Rules

1. **Single Focus** - One concept = one primary primitive, centered
2. **Comparison** - Two conditions = split layout (side by side)
3. **Process** - Sequential steps = horizontal flow
4. **Evidence** - Data + interpretation = stacked (chart above, text below)

### Interaction Rules

1. **Hover** - Show details, highlight related elements
2. **Click** - Toggle states, reveal more info
3. **Drag/Slider** - Explore parameter space
4. **Scroll** - Progress through narrative

### Complexity Configuration

For each panel, define what's visible at each level:
- SIMPLE: Core concept only, large labels, emoji helpers
- STANDARD: Add mechanism details, data annotations
- EXPERT: Full detail, statistics, uncertainty, caveats

## Output Format

Return VizSpecs JSON with:
- panels: Array of PanelSpec (one per beat)
- sharedComponents: Reusable elements
- transitions: How to animate between panels`;
  }

  buildUserMessage(input: ArchitectInput): string {
    const { storyboard, primitivesLibrary = PRIMITIVES_LIBRARY } = input;

    const beatsDescription = storyboard.beats.map(beat => `
### Beat ${beat.order}: ${beat.primaryClaim}
- Type: ${beat.type}
- Simple: ${beat.content.simple.headline}
- Related Figures: ${beat.relatedFigures.join(', ') || 'none'}
- Related Equations: ${beat.relatedEquations.join(', ') || 'none'}
- Suggested Viz: ${beat.suggestedVizType || 'not specified'}
`).join('\n');

    const primitivesDescription = primitivesLibrary.map(p => `
- **${p.id}** (${p.category}): ${p.description}
  Triggers: ${p.triggers.join(', ')}
  Required props: ${p.requiredProps.map(prop => prop.name).join(', ')}
`).join('\n');

    return `Design visual specifications for this storyboard.

# Paper: ${storyboard.title}
# Scale Context: ${storyboard.scaleContext.domain} (${storyboard.scaleContext.baseUnit})

## Narrative Arc
- Hook: ${storyboard.narrativeArc.hook}
- Tension: ${storyboard.narrativeArc.tension}
- Resolution: ${storyboard.narrativeArc.resolution}

## Story Beats
${beatsDescription}

## Available Primitives
${primitivesDescription}

## Available Resources
- Figures: ${storyboard.availableFigures.join(', ')}
- Equations: ${storyboard.availableEquations.join(', ')}
- Variables: ${storyboard.availableVariables.join(', ')}

---

Create VizSpecs with:
1. One panel per beat
2. Appropriate primitives for each beat's content
3. Data bindings to figures/equations/variables
4. Interactions (hover, click, slider where appropriate)
5. Complexity configuration (what shows at simple/standard/expert)
6. Transitions between panels`;
  }

  parseResponse(response: string, input: ArchitectInput): VizSpecs {
    const parsed = this.safeParseJSON<Partial<VizSpecs>>(response);
    const { storyboard } = input;

    // Ensure panels exist for each beat
    const panels: PanelSpec[] = storyboard.beats.map((beat, index) => {
      const existingPanel = parsed.panels?.find(p => p.beatId === beat.id);

      if (existingPanel) {
        // Pass beat to normalizePanel so it can generate data bindings if needed
        return this.normalizePanel(existingPanel, beat.id, index, beat);
      }

      // Create default panel if missing
      return this.createDefaultPanel(beat, index);
    });

    const vizSpecs: VizSpecs = {
      version: '2.0',
      designedAt: new Date().toISOString(),
      scaleContext: storyboard.scaleContext,
      panels,
      sharedComponents: parsed.sharedComponents || [],
      transitions: parsed.transitions || this.generateDefaultTransitions(panels)
    };

    return vizSpecs;
  }

  validateInput(input: ArchitectInput): ValidationResult {
    const errors: string[] = [];

    if (!input.storyboard) {
      errors.push('Missing storyboard');
    }
    if (!input.storyboard?.beats || input.storyboard.beats.length === 0) {
      errors.push('Storyboard has no beats');
    }
    if (!input.storyboard?.scaleContext) {
      errors.push('Missing scaleContext');
    }

    return { valid: errors.length === 0, errors };
  }

  validateOutput(output: VizSpecs): ValidationResult {
    const errors: string[] = [];

    if (!output.panels || output.panels.length === 0) {
      errors.push('No panels generated');
    }

    output.panels?.forEach((panel, i) => {
      if (!panel.primitives || panel.primitives.length === 0) {
        errors.push(`Panel ${i + 1} has no primitives`);
      }
      if (!panel.complexityConfig) {
        errors.push(`Panel ${i + 1} missing complexityConfig`);
      }
    });

    return { valid: errors.length === 0, errors };
  }

  private normalizePanel(panel: Partial<PanelSpec>, beatId: string, order: number, beat?: any): PanelSpec {
    const primitives = panel.primitives || [];
    const primaryPrimitiveId = primitives[0]?.id || `${beatId}-primary`;

    // Generate data bindings if missing or empty
    let dataBindings = panel.dataBindings || [];
    if (dataBindings.length === 0 && beat) {
      dataBindings = this.generateDataBindings(beat, primaryPrimitiveId);
    }

    // Ensure primitives have content from beat
    const normalizedPrimitives = primitives.map(p => ({
      ...p,
      props: {
        ...p.props,
        ...(beat && Object.keys(p.props || {}).length === 0 ? this.extractPropsFromBeat(beat, p.type) : {})
      }
    }));

    return {
      id: panel.id || `panel-${order + 1}`,
      beatId,
      order,
      layout: panel.layout || 'single',
      primitives: normalizedPrimitives.length > 0 ? normalizedPrimitives : [],
      dataBindings,
      interactions: panel.interactions || [],
      complexityConfig: panel.complexityConfig || {
        simple: { visiblePrimitives: [primaryPrimitiveId], hideLabels: false },
        standard: { visiblePrimitives: [primaryPrimitiveId], showStats: false },
        expert: { visiblePrimitives: [primaryPrimitiveId], showAll: true }
      }
    };
  }

  private createDefaultPanel(beat: any, order: number): PanelSpec {
    // Infer primitive from beat type
    const primitiveType = this.inferPrimitiveFromBeat(beat);

    const primitive: PrimitiveInstance = {
      id: `${beat.id}-primary`,
      type: primitiveType,
      props: this.extractPropsFromBeat(beat, primitiveType),
      position: { x: 0, y: 0, width: 100, height: 100 },
      zIndex: 1
    };

    // Generate data bindings from beat's related content
    const dataBindings = this.generateDataBindings(beat, primitive.id);

    return {
      id: `panel-${order + 1}`,
      beatId: beat.id,
      order,
      layout: 'single',
      primitives: [primitive],
      dataBindings,
      interactions: [
        {
          trigger: 'hover',
          target: primitive.id,
          action: 'highlight',
          params: {}
        }
      ],
      complexityConfig: {
        simple: { visiblePrimitives: [primitive.id], hideLabels: false },
        standard: { visiblePrimitives: [primitive.id], showStats: false },
        expert: { visiblePrimitives: [primitive.id], showAll: true }
      }
    };
  }

  /**
   * Extract props from beat content for the primitive
   */
  private extractPropsFromBeat(beat: any, primitiveType: string): Record<string, any> {
    const content = beat.content || {};
    const simple = content.simple || {};
    const standard = content.standard || {};
    const expert = content.expert || {};

    // Base props that most primitives need
    const baseProps: Record<string, any> = {
      title: simple.headline || beat.primaryClaim || 'Untitled',
      description: standard.explanation || simple.body || '',
      claim: beat.primaryClaim || ''
    };

    // Add complexity-specific content
    baseProps.simpleContent = {
      headline: simple.headline || beat.primaryClaim,
      body: simple.body || '',
      emoji: simple.emoji || '🔬',
      keyNumber: simple.keyNumber || null
    };

    baseProps.standardContent = {
      headline: standard.headline || simple.headline || beat.primaryClaim,
      explanation: standard.explanation || '',
      mechanism: standard.mechanism || '',
      figure: standard.figure || null
    };

    baseProps.expertContent = {
      headline: expert.headline || standard.headline || beat.primaryClaim,
      technicalDetail: expert.technicalDetail || '',
      statistics: expert.statistics || '',
      caveats: expert.caveats || '',
      citations: expert.citations || []
    };

    // Type-specific props
    switch (primitiveType) {
      case 'ProcessFlow':
        baseProps.steps = this.extractSteps(beat);
        break;
      case 'ComparisonToggle':
        baseProps.conditions = this.extractConditions(beat);
        break;
      case 'BarChart':
      case 'LineGraph':
        baseProps.data = this.extractDataPoints(beat);
        break;
      case 'CellDiagram':
        baseProps.components = this.extractCellComponents(beat);
        break;
    }

    return baseProps;
  }

  /**
   * Generate data bindings from beat's related figures, equations, variables
   */
  private generateDataBindings(beat: any, targetPrimitiveId: string): DataBinding[] {
    const bindings: DataBinding[] = [];

    // Bind related figures
    const relatedFigures = beat.relatedFigures || [];
    relatedFigures.forEach((figId: string, idx: number) => {
      bindings.push({
        sourceId: figId,
        sourceType: 'figure',
        targetPrimitive: targetPrimitiveId,
        targetProp: idx === 0 ? 'primaryFigure' : `figure${idx}`,
        transform: null
      });
    });

    // Bind related equations
    const relatedEquations = beat.relatedEquations || [];
    relatedEquations.forEach((eqId: string, idx: number) => {
      bindings.push({
        sourceId: eqId,
        sourceType: 'equation',
        targetPrimitive: targetPrimitiveId,
        targetProp: idx === 0 ? 'primaryEquation' : `equation${idx}`,
        transform: null
      });
    });

    // Create a content binding for the beat itself
    bindings.push({
      sourceId: beat.id || `beat-${beat.order}`,
      sourceType: 'beat',
      targetPrimitive: targetPrimitiveId,
      targetProp: 'content',
      transform: null
    });

    return bindings;
  }

  /**
   * Extract process steps from beat content
   */
  private extractSteps(beat: any): any[] {
    const text = beat.supportingText || beat.content?.standard?.explanation || '';
    // Look for numbered steps or bullet points
    const stepMatches = text.match(/\d+\.\s*[^.]+\./g) || [];
    if (stepMatches.length > 0) {
      return stepMatches.map((s: string, i: number) => ({
        id: `step-${i + 1}`,
        label: s.replace(/^\d+\.\s*/, '').trim(),
        order: i + 1
      }));
    }
    // Default steps if none found
    return [
      { id: 'step-1', label: 'Initial State', order: 1 },
      { id: 'step-2', label: 'Process', order: 2 },
      { id: 'step-3', label: 'Result', order: 3 }
    ];
  }

  /**
   * Extract comparison conditions from beat content
   */
  private extractConditions(beat: any): any[] {
    return [
      { id: 'before', label: 'Before', active: true },
      { id: 'after', label: 'After', active: false }
    ];
  }

  /**
   * Extract data points for charts
   */
  private extractDataPoints(beat: any): any[] {
    // Return placeholder data structure - real data would come from figures
    return [
      { label: 'Control', value: 100, color: '#22c55e' },
      { label: 'Treatment', value: 150, color: '#3b82f6' }
    ];
  }

  /**
   * Extract cell components from beat
   */
  private extractCellComponents(beat: any): any[] {
    const text = `${beat.primaryClaim || ''} ${beat.supportingText || ''}`.toLowerCase();
    const components = [];

    if (text.includes('stem cell') || text.includes('msc')) {
      components.push({ id: 'stem-cell', type: 'cell', label: 'Stem Cell' });
    }
    if (text.includes('exosome') || text.includes('vesicle')) {
      components.push({ id: 'exosome', type: 'vesicle', label: 'Exosome' });
    }
    if (text.includes('mitochondr')) {
      components.push({ id: 'mitochondria', type: 'organelle', label: 'Mitochondria' });
    }
    if (text.includes('cytokine') || text.includes('paracrine')) {
      components.push({ id: 'factors', type: 'secretion', label: 'Paracrine Factors' });
    }

    if (components.length === 0) {
      components.push({ id: 'cell', type: 'cell', label: 'Cell' });
    }

    return components;
  }

  private inferPrimitiveFromBeat(beat: any): string {
    const claim = beat.primaryClaim || '';
    const support = beat.supportingText || '';
    const content = beat.content || {};
    const simple = content.simple || {};
    const standard = content.standard || {};

    const text = `${claim} ${support} ${simple.body || ''} ${standard.explanation || ''}`.toLowerCase();

    // Biological/cellular content
    if (text.includes('stem cell') || text.includes('msc') || text.includes('mesenchymal')) return 'CellDiagram';
    if (text.includes('exosome') || text.includes('vesicle') || text.includes('paracrine')) return 'CellDiagram';
    if (text.includes('membrane') || text.includes('lipid')) return 'Membrane';
    if (text.includes('mitochondr')) return 'CellDiagram';
    if (text.includes('pearling') || text.includes('constrict')) return 'ShapeTransition';

    // Process/pathway content
    if (text.includes('differentiat') || text.includes('pathway') || text.includes('signaling')) return 'ProcessFlow';
    if (text.includes('mechanism') || text.includes('process') || text.includes('step')) return 'ProcessFlow';
    if (text.includes('secrete') || text.includes('release') || text.includes('produce')) return 'ProcessFlow';

    // Comparison content
    if (text.includes('aging') || text.includes('anti-aging') || text.includes('rejuvenat')) return 'ComparisonToggle';
    if (text.includes('before') || text.includes('after') || text.includes('treatment')) return 'ComparisonToggle';
    if (text.includes('knockout') || text.includes('mutant') || text.includes('vs')) return 'ComparisonToggle';
    if (text.includes('decline') || text.includes('decrease') || text.includes('increase')) return 'ComparisonToggle';

    // Data/quantitative content
    if (text.includes('significant') || text.includes('p-value') || text.includes('statistic')) return 'BarChart';
    if (text.includes('trial') || text.includes('study') || text.includes('patient')) return 'BarChart';
    if (text.includes('time') || text.includes('over') || text.includes('progression')) return 'LineGraph';

    // Physical content
    if (text.includes('force') || text.includes('tension')) return 'ForceVector';
    if (text.includes('equation') || text.includes('model')) return 'EquationExplorer';

    // Network/connection content
    if (text.includes('network') || text.includes('interact') || text.includes('connect')) return 'NetworkGraph';

    // Inflammation/immune content
    if (text.includes('inflamm') || text.includes('immune') || text.includes('cytokine')) return 'ProcessFlow';

    // Default based on beat type
    if (beat.type === 'hook' || beat.type === 'context') return 'InfoCard';
    if (beat.type === 'evidence') return 'BarChart';
    if (beat.type === 'mechanism') return 'ProcessFlow';
    if (beat.type === 'implication') return 'InfoCard';

    return 'InfoCard';  // Default fallback
  }

  private generateDefaultTransitions(panels: PanelSpec[]): TransitionSpec[] {
    const transitions: TransitionSpec[] = [];

    for (let i = 0; i < panels.length - 1; i++) {
      transitions.push({
        from: panels[i].id,
        to: panels[i + 1].id,
        type: 'fade',
        duration: 300,
        easing: 'ease-in-out'
      });
    }

    return transitions;
  }
}
