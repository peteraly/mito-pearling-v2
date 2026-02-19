# Agent Ecosystem v2 - Technical Specification

## Overview

A 5-agent pipeline that converts scientific papers into interactive visualizations. Each agent is model-agnostic and communicates via JSON contracts.

```
Paper Input → Extractor → Chunker → Architect → Assembler → Verifier → Visualization
                                                    ↑
                                            RepairAgent (inline)
```

---

## Architecture

### Agent Pipeline

| Stage | Agent | Model | Input Schema | Output Schema | Purpose |
|-------|-------|-------|--------------|---------------|---------|
| 1 | **Extractor** | claude-sonnet | `PaperInput` | `RawManifest` | Parse paper, detect domain, inject scale context |
| 2 | **Chunker** | claude-sonnet | `RawManifest` | `Storyboard` | Create 4-8 story beats with 3 complexity levels |
| 3 | **Architect** | claude-sonnet | `Storyboard` | `VizSpecs` | Map beats to visual primitives |
| 4 | **Assembler** | claude-haiku | `VizSpecs` | `FinalConfig` | Add scroll triggers, zoom, accessibility |
| 5 | **Verifier** | claude-sonnet | `FinalConfig` | `ValidationReport` | Validate accuracy, suggest fixes |
| * | **RepairAgent** | claude-haiku | `RepairInput` | `RepairOutput` | Fix malformed outputs inline |

### Data Flow

```
PaperInput {
  type: 'text' | 'pdf' | 'url'
  content: string
  metadata?: { title, authors, doi }
}
    ↓
RawManifest {
  scaleContext: { domain, baseUnit, magnitude, semanticLayers }
  metadata: { title, abstract, domain, keywords }
  sections: Section[]
  figures: Figure[]
  equations: Equation[]
  variables: Variable[]
}
    ↓
Storyboard {
  narrativeArc: { hook, tension, resolution, implication }
  beats: StoryBeat[]  // 4-8 beats
  availableFigures: string[]
  availableEquations: string[]
}
    ↓
VizSpecs {
  panels: PanelSpec[]
  sharedComponents: SharedComponent[]
  globalInteractions: InteractionSpec[]
}
    ↓
FinalConfig {
  panels: RenderedPanel[]
  scrollConfig: ScrollTrigger[]
  zoomConfig: ZoomConfig
  accessibility: { labels, descriptions }
}
```

---

## Known Limitations

### 1. LLM Response Variability

**Problem**: Claude returns data in inconsistent formats:
- `sections` as object `{ abstract: {...} }` instead of array `[{ type: 'abstract', ... }]`
- Field names vary: `claim` vs `primaryClaim`, `title` vs `headline`
- Missing required fields

**Current Workarounds**:
- `toArray()` helper in Extractor normalizes objects to arrays
- `normalizeToArray()` in Chunker as defense-in-depth
- Flexible field mapping in `parseResponse()`:
  ```typescript
  const primaryClaim = beat.primaryClaim || beat.claim || beat.title || beat.headline
  ```

**Recommended Fix**: Add JSON Schema enforcement in system prompts, or use Claude's structured output mode when available.

### 2. Model Availability

**Problem**: Model IDs change and some don't exist yet:
- `claude-haiku-4-0-20250514` returns 404
- Model naming conventions vary

**Current Workaround**:
```javascript
// In server.js
if (model === 'claude-haiku-4-0-20250514') {
  model = 'claude-3-5-haiku-20241022'
}
```

**Recommended Fix**: Create a model registry with fallback chains:
```typescript
const MODEL_REGISTRY = {
  'claude-haiku': ['claude-3-5-haiku-20241022', 'claude-3-haiku-20240307'],
  'claude-sonnet': ['claude-sonnet-4-20250514', 'claude-3-5-sonnet-20241022'],
  'claude-opus': ['claude-opus-4-0-20250514']
}
```

### 3. Browser Security

**Problem**: Anthropic SDK blocks browser-side API calls to protect API keys.

**Current Workaround**: Local Express server proxies requests:
```
Browser → localhost:3333/api/agent → Anthropic API
```

**Limitations**:
- Requires running two servers locally
- No streaming in browser (falls back to batch)
- CORS must be enabled

**Recommended Fix**:
- For production: Vercel/Netlify serverless functions
- For local dev: Current approach is fine

### 4. Error Recovery

**Problem**: Errors in `buildUserMessage()` happen BEFORE API call, so RepairAgent can't catch them.

**Current Workaround**: Defensive normalization in each agent's `buildUserMessage()`.

**Recommended Fix**: Add a pre-flight validation step:
```typescript
async run(input: TInput): Promise<TOutput> {
  // Pre-flight: normalize input before building message
  const normalizedInput = this.normalizeInput(input);
  const validation = this.validateInput(normalizedInput);
  // ... continue
}
```

### 5. Scale Context Detection

**Problem**: Domain detection relies on keyword matching, may misclassify.

**Current Approach**:
```typescript
const domainDefaults = {
  cellular: { baseUnit: 'μm', magnitude: 1e-6 },
  molecular: { baseUnit: 'nm', magnitude: 1e-9 },
  cosmic: { baseUnit: 'ly', magnitude: 9.461e15 }
}
```

**Limitation**: A paper about "cellular automata" (CS) might be classified as cell biology.

**Recommended Fix**: Use Claude to classify domain explicitly in Extractor prompt, with confidence score.

### 6. Primitives Library Coverage

**Current Primitives** (25 total):
- Biological: Membrane, CellDiagram, Mitochondrion, ShapeTransition, MolecularStructure
- Physical: ForceVector, InstabilityViz, EquationExplorer, ParameterSlider
- Data: BarChart, LineGraph, Heatmap, StatsAnnotation, UncertaintyGlyph
- Layout: ComparisonToggle, ProcessFlow, CyclicFlow, Timeline, NetworkGraph
- Interaction: InfoCard, Tooltip, SourceBadge

**Gaps**:
- No 3D primitives
- No geographic/map primitives
- Limited chemical structure support
- No phylogenetic tree primitive

**Recommended Fix**: Make primitives registry extensible, allow custom primitives per domain.

---

## API Endpoints

### Local Development Server (server.js)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/agent` | POST | Run single agent step |
| `/api/agent/stream` | POST | Stream agent response (SSE) |
| `/api/health` | GET | Health check |

**Request Format**:
```json
{
  "systemPrompt": "You are a...",
  "userMessage": "Extract from this paper...",
  "model": "claude-sonnet-4-20250514"
}
```

**Response Format**:
```json
{
  "content": "{ \"sections\": [...] }"
}
```

---

## Configuration

### Pipeline Config

```typescript
interface PipelineConfig {
  model?: 'claude-sonnet' | 'claude-opus' | 'claude-haiku';
  enableRepair?: boolean;  // Default: true
  maxRetries?: number;     // Default: 2
  onProgress?: (stage, progress, message) => void;
}
```

### Agent Config

```typescript
interface AgentConfig {
  model: ModelId;
  temperature?: number;    // Default: 0.3
  maxTokens?: number;      // Default: 8192
  timeout?: number;        // Default: 60000ms
  maxRetries?: number;     // Default: 3
  retryDelay?: number;     // Default: 1000ms (exponential backoff)
}
```

---

## Testing Checklist

### Unit Tests Needed

- [ ] `toArray()` handles: null, undefined, array, object, primitive
- [ ] `normalizeToArray()` preserves key as `name` field
- [ ] `safeParseJSON()` extracts JSON from markdown code blocks
- [ ] Model ID fallback works correctly
- [ ] RepairAgent deterministic fixes work for common patterns

### Integration Tests Needed

- [ ] Full pipeline with sample paper
- [ ] Pipeline with malformed Extractor output
- [ ] Pipeline with missing fields in Chunker output
- [ ] RepairAgent recovery from validation failure
- [ ] Timeout handling for slow API responses

### Manual Testing

- [ ] Upload plain text paper
- [ ] Upload PDF (if supported)
- [ ] Test all 3 complexity levels render
- [ ] Test scroll interactions
- [ ] Test on mobile viewport

---

## Suggested Improvements

### Priority 1 (Bugs/Stability)

1. **Add input normalization layer** - Normalize all inputs before `buildUserMessage()`
2. **Add model registry** - Centralized model ID management with fallbacks
3. **Add request timeout** - Currently relies on Anthropic SDK timeout

### Priority 2 (Features)

1. **Streaming progress** - Show token-by-token output for long generations
2. **Panel regeneration** - Allow regenerating single panel without full re-run
3. **Export functionality** - Export visualization as standalone HTML/React

### Priority 3 (Architecture)

1. **Schema validation** - Use Zod or similar for runtime type checking
2. **Event persistence** - Store pipeline events for debugging/replay
3. **Caching layer** - Cache Extractor output for same paper

---

## Files Reference

```
src/agents/v2/
├── core/
│   ├── BaseAgent.ts      # Abstract base class, model-agnostic
│   └── Pipeline.ts       # Orchestrator with repair loop
├── agents/
│   ├── ExtractorAgent.ts # Phase 1: Parse + scale injection
│   ├── ChunkerAgent.ts   # Phase 2: Story beats
│   ├── ArchitectAgent.ts # Phase 3: Visual mapping
│   ├── AssemblerAgent.ts # Phase 4: Scroll + zoom
│   ├── VerifierAgent.ts  # Phase 5: Validation
│   └── RepairAgent.ts    # Inline repair for failures
├── primitives/
│   └── registry.ts       # 25 visual primitives
├── schemas/
│   └── index.ts          # TypeScript interfaces
└── index.ts              # Public API exports

src/lib/
└── useGenerationV2.js    # React hook for pipeline

src/components/platform/
├── PlatformPageV2.jsx    # Main page
├── ProcessingStatusV2.jsx # Progress UI
└── PaperVisualization.jsx # Output renderer

server.js                  # Local API proxy
```

---

## Questions for Audit

1. Should we add explicit JSON Schema to system prompts to reduce response variability?
2. Is the current retry strategy (exponential backoff, 3 retries) appropriate?
3. Should RepairAgent use a different model than Haiku for complex repairs?
4. Should we add a "confidence score" to each agent's output?
5. How should we handle papers with no figures/equations (purely textual)?
6. Should primitives be loaded dynamically or bundled?
