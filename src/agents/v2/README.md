# Agent Ecosystem v2

## Philosophy

The agents ARE the product. The UI is just a view layer.

As AI models improve, swap the model → tool improves automatically.
Each agent is a standalone unit with:
- Clear input schema
- Clear output schema
- Single responsibility
- No knowledge of other agents (decoupled via JSON contracts)

## Pipeline

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  EXTRACTOR  │───▶│   CHUNKER   │───▶│  ARCHITECT  │───▶│  ASSEMBLER  │───▶│  VERIFIER   │
│             │    │             │    │             │    │             │    │             │
│ Parse +     │    │ Story beats │    │ Map to      │    │ Scroll +    │    │ Compare to  │
│ Normalize   │    │ + claims    │    │ primitives  │    │ zoom config │    │ source      │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
      │                                                                            │
      │                        ┌─────────────┐                                     │
      │                        │   REPAIR    │◀────────────────────────────────────┘
      │                        │             │         (if validation fails)
      │                        │ Diagnose +  │
      │                        │ fix errors  │
      │                        └─────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              SCALE & UNIT CONTEXT                                        │
│  Injected at extraction, flows through entire pipeline                                  │
│  { domain: "molecular", baseUnit: "nm", magnitude: 1e-9, renderScale: 0.01 }           │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

## JSON Contracts (Inter-Agent Schemas)

Each agent reads ONE schema, writes ONE schema:

| Agent | Input Schema | Output Schema |
|-------|--------------|---------------|
| Extractor | `PaperInput` | `RawManifest` |
| Chunker | `RawManifest` | `Storyboard` |
| Architect | `Storyboard` + `PrimitivesLibrary` | `VizSpecs` |
| Assembler | `VizSpecs` | `FinalConfig` |
| Verifier | `FinalConfig` + `OriginalFigures` | `ValidationReport` |
| Repair | `ValidationReport` + `FailedOutput` | `CorrectedOutput` |

## Agent Interface

Every agent implements:

```typescript
interface Agent<TInput, TOutput> {
  name: string;
  version: string;

  // The AI model to use (swappable)
  model: 'claude-sonnet' | 'claude-opus' | 'gpt-4o' | 'local';

  // System prompt for this agent
  systemPrompt: string;

  // Validate input before processing
  validateInput(input: TInput): ValidationResult;

  // Core execution
  run(input: TInput): Promise<TOutput>;

  // Stream execution for long tasks
  stream(input: TInput): AsyncGenerator<ProgressUpdate, TOutput>;

  // Self-describe capabilities (for orchestrator)
  describe(): AgentDescription;
}
```

## File Structure

```
src/agents/v2/
├── README.md              # This file
├── schemas/               # JSON schemas (contracts)
│   ├── PaperInput.ts
│   ├── RawManifest.ts
│   ├── Storyboard.ts
│   ├── VizSpecs.ts
│   ├── FinalConfig.ts
│   └── ValidationReport.ts
├── core/
│   ├── BaseAgent.ts       # Abstract base class
│   ├── AgentRunner.ts     # Pipeline executor
│   ├── EventBus.ts        # Inter-agent events
│   └── ScaleContext.ts    # Unit normalization
├── agents/
│   ├── ExtractorAgent.ts
│   ├── ChunkerAgent.ts
│   ├── ArchitectAgent.ts
│   ├── AssemblerAgent.ts
│   ├── VerifierAgent.ts
│   └── RepairAgent.ts
├── primitives/            # Visual primitive registry
│   └── registry.ts
└── index.ts               # Public API
```

## Usage

```javascript
import { Pipeline } from './agents/v2';

const pipeline = new Pipeline({
  model: 'claude-sonnet',  // Swap models here
  enableRepair: true,
  maxRetries: 2
});

// Run full pipeline
const result = await pipeline.run({
  type: 'pdf',
  content: pdfBuffer,
  options: { extractFigures: true }
});

// Or run individual agents
const manifest = await pipeline.extractor.run(paperInput);
const storyboard = await pipeline.chunker.run(manifest);
// ...

// Stream with progress
for await (const update of pipeline.stream(paperInput)) {
  console.log(update.agent, update.progress, update.message);
}
```
