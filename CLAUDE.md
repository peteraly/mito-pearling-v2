# Mitochondrial Pearling Visualization

## Project Overview
Interactive scientific visualization of mitochondrial pearling from Sturm et al. paper. This project presents complex biophysical research through an accessible, interactive web interface.

## Tech Stack
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Data Format**: JSON

## Architecture
- One component per panel (`src/components/Panel*.jsx`)
- Data stored as JSON (`src/data/panel*.json`)
- Prop-driven complexity levels

## Key Rules

### Complexity Prop
All panels receive a `complexity` prop with one of three values:
- `'simple'` - Analogies, emojis, key numbers for general audience
- `'standard'` - Mechanism descriptions, methods, findings for educated readers
- `'expert'` - Technical details, statistics, caveats, citations for researchers

### Scientific Accuracy
All scientific data must match the paper exactly:
- Include n values where available
- Include p-values for statistical significance
- Cite specific figures (e.g., "Figure 4G, Sturm et al.")

## Design System

### Colors
- `bg-gray-900` - Darkest background
- `bg-gray-800` - Card backgrounds
- `bg-gray-700` - Elevated elements
- `green-500` (#22c55e) - Healthy/positive states
- `red-500` (#ef4444) - Calcium/stress indicators
- `purple-500` (#8b5cf6) - MICOS/genetics
- `amber-500` (#f59e0b) - Intermediate effects
- `blue-500` (#3b82f6) - Interactive elements

### Component Patterns
```jsx
// Panel container
<div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">

// Mode toggle (active)
<button className="px-4 py-2 bg-blue-500 text-white rounded-lg">

// Mode toggle (inactive)
<button className="px-4 py-2 bg-gray-700 text-gray-400 rounded-lg">

// Data card
<div className="bg-{color}-500/10 border border-{color}-500/30 rounded-xl p-4">
```

## Panel Structure
- Panels 1-7: Existing (introduction through calcium dynamics)
- Panel 8: Genetic Requirements (Figure 4G)
- Panel 9: Mechanical Induction via AFM (Figure 6)
- Panel 10: Biophysical Model - Rayleigh-Plateau (Figure 7)
- Panel 11: Pearling vs Fission comparison (Figure 5)

## Commands
```bash
npm run dev    # Start development server
npm run build  # Production build
npm run preview # Preview production build
```

---

## Platform Architecture (Paper-to-Visualization)

### Overview
The platform converts any research paper into an interactive educational visualization using Claude AI.

### API Endpoints

| Endpoint | Method | Purpose | Max Duration |
|----------|--------|---------|--------------|
| `/api/extract` | POST | Extract text/structure from PDF or text input | 60s |
| `/api/generate` | POST | Generate panel specifications using Claude | 60s |
| `/api/verify` | POST | Compare generated viz to original figures (Vision) | 30s |

### Data Flow

```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Upload    │────▶│   Extract    │────▶│   Generate   │────▶│   Render     │
│  PDF/Text   │     │  Structure   │     │   Panels     │     │   Viz        │
└─────────────┘     └──────────────┘     └──────────────┘     └──────────────┘
                           │                    │                    │
                           ▼                    ▼                    ▼
                    ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
                    │   Sections   │     │  Panel JSON  │     │   React      │
                    │   Figures    │     │  Schemas     │     │   Components │
                    │   Tables     │     │              │     │              │
                    └──────────────┘     └──────────────┘     └──────────────┘
```

### Timeout Handling Strategy

1. **Streaming Responses (SSE)**
   - All long-running endpoints use Server-Sent Events
   - Progress updates sent incrementally
   - Client can display real-time status

2. **Parallel Processing**
   - Panels generated in batches of 3
   - Reduces total time from sequential processing
   - Stays within 60s Vercel limit

3. **Graceful Degradation**
   - Each panel is independent
   - Failed panels can be retried individually
   - Partial results are usable

### Directory Structure
```
api/
├── extract.js      # PDF/text extraction
├── generate.js     # Claude panel generation
└── verify.js       # Vision-based verification

src/
├── components/
│   └── platform/
│       ├── PaperUpload.jsx       # Upload interface
│       ├── ProcessingStatus.jsx  # Progress indicator
│       ├── PanelPreview.jsx      # Thumbnail grid
│       ├── DynamicPanel.jsx      # Dynamic renderer
│       └── PaperVisualization.jsx # Full container
└── lib/
    └── useGeneration.js          # Pipeline state hook
```

### Environment Variables
```
ANTHROPIC_API_KEY=your-key-here
```

---

## Agent Ecosystem Architecture

### Overview

The platform uses a multi-agent system for autonomous paper-to-visualization conversion. Each agent has specific responsibilities and can operate independently while coordinating through an event bus.

### Agent Pipeline Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    PAPER-TO-VIZ AGENT ECOSYSTEM                         │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  ORCHESTRATOR   │────▶│   EXTRACTOR     │────▶│   ANALYZER      │
│    AGENT        │     │    AGENT        │     │    AGENT        │
│                 │     │                 │     │                 │
│ • Receives input│     │ • PDF parsing   │     │ • Identify key  │
│ • Routes tasks  │     │ • Text chunking │     │   concepts      │
│ • Monitors flow │     │ • Figure detect │     │ • Classify      │
│ • Handles errors│     │ • Table extract │     │   content type  │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │
        └───────────────────────────────────────────────┐
                                                        │
                                                        ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   VISUALIZER    │────▶│   VALIDATOR     │────▶│    QUALITY      │
│    AGENT        │     │    AGENT        │     │    AGENT        │
│                 │     │                 │     │                 │
│ • Design viz    │     │ • Check accuracy│     │ • Visual QA     │
│ • Choose type   │     │ • Verify data   │     │ • Test interact │
│ • Plan interact │     │ • Test render   │     │ • Score quality │
│ • Set complexity│     │ • Flag issues   │     │ • Compare figs  │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │
        └───────────────────────────────────────────────┐
                                                        │
                                                        ▼
                                                ┌─────────────────┐
                                                │    REPAIR       │
                                                │    AGENT        │
                                                │                 │
                                                │ • Fix JSON      │
                                                │ • Fix rendering │
                                                │ • Retry failed  │
                                                │   generations   │
                                                └─────────────────┘
```

### Agent Specifications

| Agent | Trigger | Responsibilities | Auto-fix |
|-------|---------|------------------|----------|
| **Orchestrator** | User upload | Coordinate pipeline, monitor agents, handle errors | N/A |
| **Extractor** | Pipeline start | Parse PDF/text, identify sections, detect figures | No |
| **Analyzer** | Extraction complete | Classify content, identify concepts, plan panels | No |
| **Visualizer** | Analysis complete | Design visualizations, generate content for all complexity levels | No |
| **Validator** | Visualization complete | Check accuracy, verify data, validate structure | No |
| **Quality** | Validation passed | Test rendering, check interactivity, score quality | No |
| **Repair** | Error detected | Diagnose errors, apply fixes, retry operations | Yes |

### Agent Communication

Agents communicate through an EventBus system:

```javascript
// Available events
const AgentEvents = {
  // Pipeline events
  PIPELINE_STARTED: 'pipeline:started',
  PIPELINE_COMPLETE: 'pipeline:complete',
  PIPELINE_ERROR: 'pipeline:error',

  // Extraction events
  EXTRACTION_STARTED: 'extraction:started',
  EXTRACTION_COMPLETE: 'extraction:complete',

  // Analysis events
  ANALYSIS_STARTED: 'analysis:started',
  ANALYSIS_COMPLETE: 'analysis:complete',

  // Visualization events
  VISUALIZATION_STARTED: 'visualization:started',
  VISUALIZATION_COMPLETE: 'visualization:complete',

  // Validation events
  VALIDATION_PASSED: 'validation:passed',
  VALIDATION_FAILED: 'validation:failed',

  // QA events
  QA_PASSED: 'qa:passed',
  QA_FAILED: 'qa:failed',

  // Repair events
  REPAIR_STARTED: 'repair:started',
  REPAIR_COMPLETE: 'repair:complete'
}
```

### Self-Healing Capabilities

The RepairAgent automatically handles common errors:

| Error Type | Pattern | Auto-fix Action |
|------------|---------|-----------------|
| JSON Parse | `unexpected token`, `syntax error` | Sanitize JSON string |
| Missing Field | `cannot read property`, `undefined is not` | Add default values |
| Render Error | `component`, `jsx`, `react` | Simplify visualization |
| API Error | `timeout`, `rate limit`, `429` | Retry with backoff |
| Data Error | `invalid data`, `NaN`, `empty array` | Replace with defaults |
| Content Error | `missing content`, `empty content` | Generate fallback |

### Directory Structure

```
src/
├── agents/
│   ├── index.js              # Exports all agents
│   ├── BaseAgent.js          # Abstract base class
│   ├── OrchestratorAgent.js  # Pipeline coordinator
│   ├── ExtractorAgent.js     # Document extraction
│   ├── AnalyzerAgent.js      # Content analysis
│   ├── VisualizerAgent.js    # Visualization design
│   ├── ValidatorAgent.js     # Accuracy validation
│   ├── QualityAgent.js       # QA testing
│   └── RepairAgent.js        # Error fixing
├── lib/
│   ├── eventBus.js           # Agent communication
│   ├── agentRunner.js        # Autonomous execution
│   ├── useGeneration.js      # React hook for pipeline
│   └── visualizationTemplates.js  # Viz type definitions
├── components/
│   └── platform/
│       ├── AgentStatus.jsx   # Agent activity UI
│       ├── DynamicPanel.jsx  # Dynamic renderer
│       └── ...
└── api/
    ├── process.js            # Unified pipeline endpoint
    ├── extract.js            # Extraction endpoint
    ├── generate.js           # Generation endpoint
    └── verify.js             # Verification endpoint
```

### Usage Examples

#### Using the AgentRunner

```javascript
import { getAgentRunner } from './agents'

// Get runner instance
const runner = getAgentRunner({
  panelCount: 8,
  enableQA: true,
  enableAutoRepair: true
})

// Subscribe to events
runner.onEvent((event, data) => {
  console.log(`[${event}]`, data)
})

// Run pipeline
const result = await runner.run({
  type: 'text',
  content: 'Your paper text here...'
})

console.log(result.panels) // Generated visualizations
```

#### Using Individual Agents

```javascript
import { ExtractorAgent, AnalyzerAgent, VisualizerAgent } from './agents'

// Create agents
const extractor = new ExtractorAgent()
const analyzer = new AnalyzerAgent()
const visualizer = new VisualizerAgent()

// Run extraction
const extracted = await extractor.run({ type: 'text', content: 'Paper content...' })

// Run analysis
const analysis = await analyzer.run(extracted)

// Generate visualizations
for (const panelSpec of analysis.panels) {
  const vizSpec = await visualizer.run({
    panelSpec,
    extractedData: extracted,
    contentAnalysis: analysis.contentAnalysis
  })
  console.log(vizSpec)
}
```

#### Subscribing to Events

```javascript
import { eventBus, AgentEvents } from './lib/eventBus'

// Listen for specific events
eventBus.on(AgentEvents.PIPELINE_COMPLETE, (data) => {
  console.log('Pipeline complete!', data.panelCount, 'panels generated')
})

// Listen for all events
eventBus.on('*', (event, data) => {
  console.log(event, data)
})
```

### API Endpoints

| Endpoint | Method | Purpose | Max Duration |
|----------|--------|---------|--------------|
| `/api/process` | POST | Full autonomous pipeline (recommended) | 300s |
| `/api/extract` | POST | Extract text/structure only | 60s |
| `/api/generate` | POST | Generate panels only | 60s |
| `/api/verify` | POST | Vision-based verification | 30s |

### Visualization Types

The system supports 12 visualization types:

| Type | Category | Use Case |
|------|----------|----------|
| `cell_diagram` | Biological | Cell/organelle structure |
| `anatomy_diagram` | Biological | Anatomical regions |
| `molecular_animation` | Biological | Molecular processes |
| `pathway_diagram` | Biological | Signaling pathways |
| `force_simulation` | Physical | Physics simulations |
| `parameter_explorer` | Physical | Mathematical models |
| `before_after` | Comparative | Treatment effects |
| `condition_matrix` | Comparative | Multi-condition grids |
| `timeline_animation` | Temporal | Time progression |
| `recovery_curve` | Temporal | FRAP/kinetics |
| `network_graph` | Structural | Interaction networks |
| `bar_chart` | Quantitative | Group comparisons |
| `line_graph` | Quantitative | Time series |

### Best Practices

1. **Concept-First Visualization**: Choose visualization types that explain the science, not just display data
2. **Progressive Complexity**: Always provide content for all three complexity levels (simple, standard, expert)
3. **Scientific Accuracy**: Include n values, p-values, and figure citations
4. **Error Handling**: Let RepairAgent handle errors automatically when possible
5. **Event Monitoring**: Subscribe to events for real-time UI updates
