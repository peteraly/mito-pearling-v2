/**
 * Pipeline - Orchestrates the agent ecosystem
 *
 * This is the main entry point for running paper-to-visualization conversion.
 * It coordinates the 5-agent pipeline with optional repair loop.
 *
 * Flow:
 * Extractor → Chunker → Architect → Assembler → Verifier
 *                                                   ↓
 *                                         (if failed) Repair → retry
 */

import { EventCallback } from './BaseAgent';
import { ExtractorAgent } from '../agents/ExtractorAgent';
import { ChunkerAgent } from '../agents/ChunkerAgent';
import { ArchitectAgent } from '../agents/ArchitectAgent';
import { AssemblerAgent } from '../agents/AssemblerAgent';
import { VerifierAgent } from '../agents/VerifierAgent';
import { RepairAgent } from '../agents/RepairAgent';

import {
  PaperInput,
  RawManifest,
  Storyboard,
  VizSpecs,
  FinalConfig,
  ValidationReport
} from '../schemas';

// ============================================================================
// Types
// ============================================================================

export interface PipelineConfig {
  model?: 'claude-sonnet' | 'claude-opus' | 'claude-haiku';
  enableRepair?: boolean;
  maxRetries?: number;
  onProgress?: (stage: string, progress: number, message: string) => void;
}

export interface PipelineResult {
  success: boolean;
  config?: FinalConfig;
  validation?: ValidationReport;
  stages: {
    extraction?: RawManifest;
    storyboard?: Storyboard;
    vizSpecs?: VizSpecs;
    finalConfig?: FinalConfig;
    validation?: ValidationReport;
  };
  timing: {
    total: number;
    byStage: Record<string, number>;
  };
  errors?: Error[];
}

export type PipelineStage = 'extraction' | 'chunking' | 'architecture' | 'assembly' | 'verification' | 'repair';

// ============================================================================
// Pipeline Class
// ============================================================================

export class Pipeline {
  private config: Required<PipelineConfig>;

  // Agents (initialized lazily)
  private _extractor?: ExtractorAgent;
  private _chunker?: ChunkerAgent;
  private _architect?: ArchitectAgent;
  private _assembler?: AssemblerAgent;
  private _verifier?: VerifierAgent;
  private _repair?: RepairAgent;

  // Event listeners
  private listeners: Map<string, EventCallback[]> = new Map();

  constructor(config: PipelineConfig = {}) {
    this.config = {
      model: config.model || 'claude-sonnet',
      enableRepair: config.enableRepair ?? true,
      maxRetries: config.maxRetries || 2,
      onProgress: config.onProgress || (() => {})
    };
  }

  // ============================================================================
  // Agent Accessors (lazy initialization)
  // ============================================================================

  get extractor(): ExtractorAgent {
    if (!this._extractor) {
      this._extractor = new ExtractorAgent({ model: this.config.model });
      this.attachAgentListeners(this._extractor);
    }
    return this._extractor;
  }

  get chunker(): ChunkerAgent {
    if (!this._chunker) {
      this._chunker = new ChunkerAgent({ model: this.config.model });
      this.attachAgentListeners(this._chunker);
    }
    return this._chunker;
  }

  get architect(): ArchitectAgent {
    if (!this._architect) {
      this._architect = new ArchitectAgent({ model: this.config.model });
      this.attachAgentListeners(this._architect);
    }
    return this._architect;
  }

  get assembler(): AssemblerAgent {
    if (!this._assembler) {
      this._assembler = new AssemblerAgent({ model: 'claude-haiku' });  // Lighter model
      this.attachAgentListeners(this._assembler);
    }
    return this._assembler;
  }

  get verifier(): VerifierAgent {
    if (!this._verifier) {
      this._verifier = new VerifierAgent({ model: this.config.model });
      this.attachAgentListeners(this._verifier);
    }
    return this._verifier;
  }

  get repair(): RepairAgent {
    if (!this._repair) {
      this._repair = new RepairAgent({ model: 'claude-haiku' });
      this.attachAgentListeners(this._repair);
    }
    return this._repair;
  }

  // ============================================================================
  // Main Execution
  // ============================================================================

  /**
   * Run the full pipeline
   */
  async run(input: PaperInput): Promise<PipelineResult> {
    const startTime = Date.now();
    const timing: Record<string, number> = {};
    const stages: PipelineResult['stages'] = {};
    const errors: Error[] = [];

    try {
      // Stage 1: Extraction
      this.emit('stage:start', { stage: 'extraction' });
      this.config.onProgress('extraction', 0, 'Extracting paper content...');

      const extractStart = Date.now();
      const manifest = await this.extractor.run(input);
      timing.extraction = Date.now() - extractStart;
      stages.extraction = manifest;

      this.emit('stage:complete', { stage: 'extraction', result: manifest });
      this.config.onProgress('extraction', 100, 'Extraction complete');

      // Stage 2: Chunking (with inline repair)
      this.emit('stage:start', { stage: 'chunking' });
      this.config.onProgress('chunking', 0, 'Creating narrative structure...');

      const chunkStart = Date.now();
      let storyboard: Storyboard;
      try {
        storyboard = await this.chunker.run(manifest);
      } catch (chunkError: any) {
        // If chunking fails, try inline repair
        if (this.config.enableRepair && chunkError.message?.includes('Invalid output')) {
          this.emit('stage:start', { stage: 'repair' });
          this.config.onProgress('chunking', 50, 'Repairing chunker output...');

          const repairResult = await this.repair.repair({
            agentName: 'Chunker',
            originalInput: manifest,
            malformedOutput: this.chunker.lastRawOutput || {},
            validationErrors: chunkError.message.split(', '),
            expectedSchema: 'Storyboard'
          });

          if (repairResult.repaired) {
            storyboard = repairResult.output as Storyboard;
            this.emit('repair:success', { agent: 'Chunker', repairs: repairResult.repairs });
          } else {
            throw chunkError;
          }
        } else {
          throw chunkError;
        }
      }
      timing.chunking = Date.now() - chunkStart;
      stages.storyboard = storyboard;

      this.emit('stage:complete', { stage: 'chunking', result: storyboard });
      this.config.onProgress('chunking', 100, 'Storyboard complete');

      // Stage 3: Architecture
      this.emit('stage:start', { stage: 'architecture' });
      this.config.onProgress('architecture', 0, 'Designing visualizations...');

      const archStart = Date.now();
      const vizSpecs = await this.architect.run({ storyboard });
      timing.architecture = Date.now() - archStart;
      stages.vizSpecs = vizSpecs;

      this.emit('stage:complete', { stage: 'architecture', result: vizSpecs });
      this.config.onProgress('architecture', 100, 'Visual specs complete');

      // Stage 4: Assembly
      this.emit('stage:start', { stage: 'assembly' });
      this.config.onProgress('assembly', 0, 'Assembling final configuration...');

      const assemblyStart = Date.now();
      const finalConfig = await this.assembler.run({ vizSpecs, rawManifest: manifest });
      timing.assembly = Date.now() - assemblyStart;
      stages.finalConfig = finalConfig;

      this.emit('stage:complete', { stage: 'assembly', result: finalConfig });
      this.config.onProgress('assembly', 100, 'Assembly complete');

      // Stage 5: Verification
      this.emit('stage:start', { stage: 'verification' });
      this.config.onProgress('verification', 0, 'Validating output...');

      const verifyStart = Date.now();
      let validation = await this.verifier.run({ config: finalConfig, manifest });
      timing.verification = Date.now() - verifyStart;
      stages.validation = validation;

      this.emit('stage:complete', { stage: 'verification', result: validation });

      // Repair loop if enabled and validation failed
      if (!validation.passed && this.config.enableRepair) {
        this.config.onProgress('repair', 0, 'Attempting repairs...');
        this.emit('stage:start', { stage: 'repair' });

        for (let attempt = 0; attempt < this.config.maxRetries; attempt++) {
          try {
            // Apply suggested fixes
            const repairedConfig = this.applyFixes(finalConfig, validation.suggestedFixes);

            // Re-verify
            validation = await this.verifier.run({ config: repairedConfig, manifest });
            stages.validation = validation;

            if (validation.passed) {
              stages.finalConfig = repairedConfig;
              this.emit('stage:complete', { stage: 'repair', result: repairedConfig });
              break;
            }
          } catch (repairError) {
            errors.push(repairError as Error);
          }
        }
      }

      this.config.onProgress('verification', 100, validation.passed ? 'Validation passed' : 'Validation complete with warnings');

      return {
        success: validation.passed,
        config: stages.finalConfig,
        validation,
        stages,
        timing: {
          total: Date.now() - startTime,
          byStage: timing
        },
        errors: errors.length > 0 ? errors : undefined
      };

    } catch (error) {
      this.emit('pipeline:error', { error });

      return {
        success: false,
        stages,
        timing: {
          total: Date.now() - startTime,
          byStage: timing
        },
        errors: [error as Error]
      };
    }
  }

  /**
   * Stream the pipeline with progress updates
   */
  async *stream(input: PaperInput): AsyncGenerator<{
    stage: PipelineStage;
    progress: number;
    message: string;
    result?: any;
  }, PipelineResult> {
    const startTime = Date.now();
    const timing: Record<string, number> = {};
    const stages: PipelineResult['stages'] = {};

    try {
      // Stage 1: Extraction
      yield { stage: 'extraction', progress: 0, message: 'Starting extraction...' };
      const extractStart = Date.now();

      for await (const update of this.extractor.stream(input)) {
        yield { stage: 'extraction', progress: update.progress * 0.2, message: update.message };
      }

      const manifest = await this.extractor.run(input);  // Get final result
      timing.extraction = Date.now() - extractStart;
      stages.extraction = manifest;
      yield { stage: 'extraction', progress: 20, message: 'Extraction complete', result: manifest };

      // Stage 2: Chunking
      yield { stage: 'chunking', progress: 20, message: 'Creating storyboard...' };
      const chunkStart = Date.now();

      const storyboard = await this.chunker.run(manifest);
      timing.chunking = Date.now() - chunkStart;
      stages.storyboard = storyboard;
      yield { stage: 'chunking', progress: 40, message: 'Storyboard complete', result: storyboard };

      // Stage 3: Architecture
      yield { stage: 'architecture', progress: 40, message: 'Designing visuals...' };
      const archStart = Date.now();

      const vizSpecs = await this.architect.run({ storyboard });
      timing.architecture = Date.now() - archStart;
      stages.vizSpecs = vizSpecs;
      yield { stage: 'architecture', progress: 60, message: 'Visual specs complete', result: vizSpecs };

      // Stage 4: Assembly
      yield { stage: 'assembly', progress: 60, message: 'Assembling config...' };
      const assemblyStart = Date.now();

      const finalConfig = await this.assembler.run({ vizSpecs, rawManifest: manifest });
      timing.assembly = Date.now() - assemblyStart;
      stages.finalConfig = finalConfig;
      yield { stage: 'assembly', progress: 80, message: 'Assembly complete', result: finalConfig };

      // Stage 5: Verification
      yield { stage: 'verification', progress: 80, message: 'Validating...' };
      const verifyStart = Date.now();

      const validation = await this.verifier.run({ config: finalConfig, manifest });
      timing.verification = Date.now() - verifyStart;
      stages.validation = validation;
      yield { stage: 'verification', progress: 100, message: 'Complete', result: validation };

      return {
        success: validation.passed,
        config: finalConfig,
        validation,
        stages,
        timing: {
          total: Date.now() - startTime,
          byStage: timing
        }
      };

    } catch (error) {
      return {
        success: false,
        stages,
        timing: {
          total: Date.now() - startTime,
          byStage: timing
        },
        errors: [error as Error]
      };
    }
  }

  // ============================================================================
  // Events
  // ============================================================================

  on(event: string, callback: EventCallback): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);

    return () => {
      const callbacks = this.listeners.get(event);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index > -1) callbacks.splice(index, 1);
      }
    };
  }

  private emit(event: string, data: any): void {
    const callbacks = this.listeners.get(event) || [];
    const wildcardCallbacks = this.listeners.get('*') || [];

    [...callbacks, ...wildcardCallbacks].forEach(cb => {
      try {
        cb(event, data);
      } catch (error) {
        console.error('Event listener error:', error);
      }
    });
  }

  private attachAgentListeners(agent: any): void {
    agent.on('*', (event: string, data: any) => {
      this.emit(`agent:${event}`, { agent: agent.name, ...data });
    });
  }

  // ============================================================================
  // Repair
  // ============================================================================

  private applyFixes(config: FinalConfig, fixes: any[]): FinalConfig {
    // Deep clone
    const repaired = JSON.parse(JSON.stringify(config));

    for (const fix of fixes) {
      if (fix.fixType !== 'auto' || !fix.patch) continue;

      try {
        const { path, operation, value } = fix.patch;
        this.applyPatch(repaired, path, operation, value);
      } catch (error) {
        console.warn(`Failed to apply fix: ${fix.errorCode}`, error);
      }
    }

    return repaired;
  }

  private applyPatch(obj: any, path: string, operation: string, value: any): void {
    const parts = path.match(/[^[\].]+|\[\d+\]/g) || [];
    let current = obj;

    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i].replace(/[\[\]]/g, '');
      current = current[part];
    }

    const lastPart = parts[parts.length - 1].replace(/[\[\]]/g, '');

    switch (operation) {
      case 'replace':
      case 'add':
        current[lastPart] = value;
        break;
      case 'remove':
        delete current[lastPart];
        break;
    }
  }
}

// ============================================================================
// Factory Function
// ============================================================================

export function createPipeline(config?: PipelineConfig): Pipeline {
  return new Pipeline(config);
}
