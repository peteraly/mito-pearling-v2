/**
 * Agent Ecosystem v2 - Public API
 *
 * This is the main entry point for the agent ecosystem.
 * Import from here for a clean API.
 *
 * @example
 * ```typescript
 * import { Pipeline, createPipeline } from './agents/v2';
 *
 * const pipeline = createPipeline({ model: 'claude-sonnet' });
 * const result = await pipeline.run({ type: 'text', content: paperText });
 * ```
 */

// ============================================================================
// Core
// ============================================================================

export { BaseAgent } from './core/BaseAgent';
export type {
  AgentConfig,
  AgentState,
  ProgressUpdate,
  ValidationResult,
  AgentDescription,
  EventCallback
} from './core/BaseAgent';

export { Pipeline, createPipeline } from './core/Pipeline';
export type {
  PipelineConfig,
  PipelineResult,
  PipelineStage
} from './core/Pipeline';

// ============================================================================
// Agents
// ============================================================================

export { ExtractorAgent } from './agents/ExtractorAgent';
export { ChunkerAgent } from './agents/ChunkerAgent';
export { ArchitectAgent } from './agents/ArchitectAgent';
export type { ArchitectInput } from './agents/ArchitectAgent';
export { AssemblerAgent } from './agents/AssemblerAgent';
export type { AssemblerInput } from './agents/AssemblerAgent';
export { VerifierAgent } from './agents/VerifierAgent';
export type { VerifierInput } from './agents/VerifierAgent';
export { RepairAgent, quickRepair } from './agents/RepairAgent';
export type { RepairInput, RepairOutput, RepairLog } from './agents/RepairAgent';

// ============================================================================
// Schemas (Types)
// ============================================================================

export type {
  // Scale & Context
  ScaleContext,
  SemanticLayer,

  // Uncertainty
  Uncertainty,
  MeasuredValue,
  SourceRef,

  // Pipeline Schemas
  PaperInput,
  RawManifest,
  Section,
  Figure,
  Table,
  Equation,
  Variable,
  ExtractedDataPoint,

  Storyboard,
  NarrativeArc,
  StoryBeat,

  VizSpecs,
  PanelSpec,
  PrimitiveInstance,
  DataBinding,
  InteractionSpec,
  SharedComponent,
  TransitionSpec,

  FinalConfig,
  RenderedPanel,
  ScrollTrigger,
  ZoomConfig,
  ZoomLevel,
  AnimationKeyframe,

  ValidationReport,
  ValidationCheck,
  ValidationError,
  ValidationWarning,
  SuggestedFix,

  // Primitives
  PrimitiveDefinition,
  PropDefinition
} from './schemas';

// ============================================================================
// Primitives Registry
// ============================================================================

export {
  PRIMITIVES_LIBRARY,
  getPrimitivesByCategory,
  getPrimitiveById,
  findPrimitivesByTriggers,
  getAllPrimitiveIds
} from './primitives/registry';

// ============================================================================
// Convenience Factory
// ============================================================================

/**
 * Quick start - create a pipeline and run it
 *
 * @example
 * ```typescript
 * import { runPipeline } from './agents/v2';
 *
 * const result = await runPipeline(paperText);
 * if (result.success) {
 *   renderVisualization(result.config);
 * }
 * ```
 */
export async function runPipeline(
  content: string,
  options?: {
    type?: 'text' | 'pdf' | 'url';
    model?: 'claude-sonnet' | 'claude-opus' | 'claude-haiku';
    onProgress?: (stage: string, progress: number, message: string) => void;
  }
) {
  const pipeline = createPipeline({
    model: options?.model || 'claude-sonnet',
    onProgress: options?.onProgress
  });

  return pipeline.run({
    type: options?.type || 'text',
    content
  });
}

/**
 * Stream pipeline with progress updates
 *
 * @example
 * ```typescript
 * import { streamPipeline } from './agents/v2';
 *
 * for await (const update of streamPipeline(paperText)) {
 *   console.log(`${update.stage}: ${update.progress}% - ${update.message}`);
 * }
 * ```
 */
export async function* streamPipeline(
  content: string,
  options?: {
    type?: 'text' | 'pdf' | 'url';
    model?: 'claude-sonnet' | 'claude-opus' | 'claude-haiku';
  }
) {
  const pipeline = createPipeline({
    model: options?.model || 'claude-sonnet'
  });

  yield* pipeline.stream({
    type: options?.type || 'text',
    content
  });
}
