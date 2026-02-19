# Universal Scientific Visualization Toolkit Architecture

**Role:** You are a Principal Software Architect and Scientific Visualization Specialist.

**Objective:** Design a modular, extensible toolkit to transform static scientific papers into interactive, multi-level visual experiences. The toolkit must work across ALL scientific domains—not just biology.

---

## Context: Current State

The mito-pearling-viz codebase provides a foundation:

### Existing Primitives (5)
- `VariableSlider` - Parameter control with equation display
- `ProcessFlow` - Linear step diagrams (A→B→C)
- `CyclicProcessFlow` - Circular process diagrams
- `ComparisonToggle` - Before/after with multiple modes
- `EquationSandbox` - Mathematical equation explorer

### Existing Infrastructure
- Multi-agent pipeline (Orchestrator → Extractor → Analyzer → Visualizer → Validator → QA → Repair)
- EventBus for agent coordination
- 3-level complexity system (simple/standard/expert)
- Rich source traceability with confidence scoring
- SSE streaming for async operations
- Self-healing RepairAgent

### What's Missing for "Universal"
- Scale & Unit Manager (μm ≠ km)
- Narrative Controller (sync viz to scroll/text position)
- Domain-agnostic primitives (current ones are biology-biased)
- OCR-to-Data pipeline for legacy PDFs
- Uncertainty visualization (error bars, confidence regions)
- 3D volumetric rendering (astrophysics, climate)
- High-density 1D track viewers (genomics)
- Network/flow visualizations (social science, epidemiology)

---

## Deliverables

### 1. Priority Matrix (Impact × Reusability)

Rank components by how often they appear across Nature, Science, Cell, and arXiv. Consider:

| Component | Impact (1-10) | Reusability (1-10) | Score | Build Order |
|-----------|---------------|-------------------|-------|-------------|
| ? | ? | ? | ? | ? |

**Categories to evaluate:**
- Data primitives (axes, legends, error bars)
- Animation behaviors (morph, flow, pulse)
- Layout containers (grid, semantic zoom, split view)
- Domain-specific elements (cells, molecules, maps, graphs)
- Interactive controls (sliders, toggles, scrubbers)
- Narrative elements (scroll sync, guided tours)

### 2. Core Architecture & Dependency Graph

Define the 5-layer build order:

```
Layer 0: The Data Kernel
├── Universal schema for stats, spatial coords, temporal data
├── Scale & Unit Manager (normalize μm, nm, km to render space)
└── Uncertainty representation (confidence intervals, p-values)

Layer 1: Atomic Primitives
├── Geometric: vectors, shapes, paths, gradients
├── Biological: membranes, organelles, molecules
├── Physical: fields, forces, waves
├── Data: axes, data points, error bars, legends
└── Text: labels, annotations, equations (LaTeX)

Layer 2: Behavioral Wrappers
├── Animation: morph, flow, pulse, highlight
├── Interaction: hover, drag, pinch, scroll
├── State: visibility, selection, focus, disabled
└── Timing: keyframes, easing, synchronization

Layer 3: Composite Components
├── Charts: bar, line, scatter, heatmap, sankey
├── Diagrams: process flow, network graph, anatomy
├── Explorers: parameter space, phase diagram
├── Comparisons: before/after, condition matrix
└── Temporal: timeline, recovery curve, animation player

Layer 4: Narrative Orchestrator
├── ScrollSync: tie viz state to scroll position
├── StepController: click-to-advance through states
├── FocusManager: highlight relevant elements per section
├── TransitionDirector: choreograph multi-element animations
└── ProgressTracker: show user's position in the narrative
```

### 3. Component Specifications (Top 10)

For each high-priority component, provide:

#### Template:
```
## ComponentName

**Purpose:** One-line description

**API Interface:**
```jsx
<ComponentName
  prop1={type}
  prop2={type}
  onEvent={(data) => void}
/>
```

**Interactive Logic:**
- Hover: [behavior]
- Click: [behavior]
- Drag: [behavior]

**Scientific Guardrails:**
- Prevents: [unphysical representations]
- Enforces: [data constraints]
- Warns: [edge cases]

**Uncertainty Support:**
- How error bars/confidence intervals are displayed
- How missing data is handled

**Complexity Levels:**
- Simple: [what shows]
- Standard: [what shows]
- Expert: [what shows]

**Example Usage:**
```jsx
// Real example from a paper
```

**Estimated Complexity:** S / M / L
```

### 4. Universal Figure Schema (JSON)

Design a schema that can represent:

**A. Experimental Plot (data-driven)**
```json
{
  "type": "experimental_plot",
  "data": [...],
  "axes": {...},
  "statistics": {...}
}
```

**B. Schematic Diagram (entity-relationship-driven)**
```json
{
  "type": "schematic",
  "entities": [...],
  "relationships": [...],
  "layout": {...}
}
```

**C. Mathematical Model (equation-driven)**
```json
{
  "type": "mathematical_model",
  "equations": [...],
  "parameters": [...],
  "solver": {...}
}
```

**D. Temporal Sequence (animation-driven)**
```json
{
  "type": "temporal_sequence",
  "keyframes": [...],
  "duration": {...},
  "controls": {...}
}
```

Include:
- `scale` object with `unit`, `magnitude`, `referenceSize`
- `uncertainty` object for all numeric values
- `source` object with paper reference and confidence
- `narrative` object linking to text sections

### 5. Scale & Unit Manager Specification

Design a system that:
- Normalizes all measurements to a canonical render space
- Handles semantic zoom (more detail at higher magnification)
- Generates appropriate scale bars
- Converts between unit systems
- Prevents visual "hallucination" (showing nm-scale detail on km-scale map)

```typescript
interface ScaleContext {
  domain: 'molecular' | 'cellular' | 'tissue' | 'organism' | 'population' | 'planetary';
  baseUnit: string;
  magnitude: number;
  renderScale: number; // pixels per base unit
  zoomLevel: number;
  semanticLayers: SemanticLayer[];
}

interface SemanticLayer {
  minZoom: number;
  maxZoom: number;
  visibleElements: string[];
  detailLevel: 'schematic' | 'realistic' | 'atomic';
}
```

### 6. AI-Assisted Transformation Pipeline

Detail the logic for converting paper content to visualization specs:

**A. OCR-to-Data (Legacy PDF Figures)**
```
Input: Rasterized figure image
├── Figure Segmentation (separate axes, legend, data)
├── Axis Detection (scale, labels, units)
├── Data Point Extraction (coordinates, error bars)
├── Legend Parsing (series labels, colors)
├── Confidence Scoring (per extracted value)
└── Human-in-Loop Correction UI
Output: Structured data with uncertainty bounds
```

**B. Text-to-State (Natural Language → Props)**
```
Input: "The mitochondria constricted by 50% within 30 seconds"
├── Entity Extraction: "mitochondria"
├── Property Extraction: "constriction"
├── Value Extraction: 0.5 (50%)
├── Temporal Extraction: 30s
├── Confidence Assessment
└── Prop Generation
Output: { entity: "mitochondria", constriction_ratio: 0.5, duration_s: 30 }
```

**C. Equation-to-Interactive**
```
Input: LaTeX equation with parameter definitions
├── Parse to AST
├── Identify free variables (sliders)
├── Identify constants (display)
├── Determine valid ranges (physical constraints)
├── Generate solver function
└── Create interactive explorer
Output: EquationSandbox configuration
```

### 7. Uncertainty & Error Visualization

First-class support for scientific uncertainty:

**Visual Representations:**
- Error bars (symmetric, asymmetric)
- Confidence bands (shaded regions)
- Fuzzy boundaries (gradient edges)
- Jittered/transparent elements (low confidence)
- Significance indicators (*, **, ***)
- "Data not available" placeholders

**Data Schema:**
```json
{
  "value": 42.5,
  "uncertainty": {
    "type": "confidence_interval",
    "lower": 38.2,
    "upper": 46.8,
    "confidence": 0.95
  },
  "n": 24,
  "p_value": 0.003,
  "significance": "**"
}
```

### 8. Narrative Controller Specification

The system that syncs visualization state to the user's reading position:

```typescript
interface NarrativeController {
  // Sections of the paper
  sections: NarrativeSection[];

  // Current reading position
  currentPosition: {
    sectionId: string;
    scrollProgress: number; // 0-1 within section
  };

  // Visualization state per section
  getVizState(sectionId: string): VizState;

  // Transitions between sections
  transitions: Map<[string, string], TransitionConfig>;

  // Event handlers
  onScroll(scrollY: number): void;
  onSectionEnter(sectionId: string): void;
  onSectionExit(sectionId: string): void;
}

interface VizState {
  visiblePanels: string[];
  focusedElements: string[];
  animationStates: Map<string, AnimationState>;
  complexity: 'simple' | 'standard' | 'expert';
  highlightedData: DataPoint[];
}
```

### 9. Gap Analysis by Domain

Compare current mito-pearling capabilities against needs of other domains:

| Capability | Mito-Pearling | Genomics | Astrophysics | Social Science | Climate |
|------------|---------------|----------|--------------|----------------|---------|
| 2D diagrams | ✓ | ✓ | partial | ✓ | partial |
| 3D volumes | ✗ | ✗ | **required** | ✗ | **required** |
| Time series | ✓ | ✓ | ✓ | ✓ | ✓ |
| Network graphs | partial | **required** | partial | **required** | partial |
| Geographic maps | ✗ | ✗ | ✗ | **required** | **required** |
| High-density tracks | ✗ | **required** | ✗ | ✗ | ✗ |
| Sankey/flow | ✗ | ✗ | ✗ | **required** | ✓ |
| Vector fields | partial | ✗ | **required** | ✗ | **required** |
| Statistical plots | ✓ | ✓ | ✓ | ✓ | ✓ |
| Molecular structure | ✓ | **required** | ✗ | ✗ | ✗ |

**Priority additions per domain:**
- Genomics: Track viewer, sequence alignment, expression heatmaps
- Astrophysics: 3D renderer, vector fields, spectral plots
- Social Science: Sankey diagrams, geographic maps, demographic pyramids
- Climate: Contour maps, temporal geographic, carbon cycle diagrams

### 10. Implementation Roadmap

**Phase 1: Data Kernel (Foundation)**
- [ ] Universal measurement schema with uncertainty
- [ ] Scale & Unit Manager
- [ ] Enhanced source traceability

**Phase 2: Primitive Expansion**
- [ ] 10 new atomic primitives (domain-agnostic)
- [ ] 5 new behavioral wrappers
- [ ] Animation choreography system

**Phase 3: Composite Components**
- [ ] Network graph renderer
- [ ] Geographic map integration
- [ ] 3D volumetric viewer (optional WebGL)

**Phase 4: Narrative Layer**
- [ ] Scroll-sync controller
- [ ] Section-aware focus management
- [ ] Guided exploration mode

**Phase 5: AI Pipeline Enhancement**
- [ ] OCR-to-Data for legacy figures
- [ ] Improved equation parsing
- [ ] Cross-domain concept extraction

---

## Success Criteria

The resulting toolkit should enable:
- **80%** of common paper figures recreatable with existing components
- **<1 day** to build new paper visualizations (vs. weeks)
- **Consistent** visual language across all generated content
- **Scientifically accurate** with traceable sources
- **Accessible** to all three audience levels
- **Domain-agnostic** (works for biology, physics, social science, climate)

---

## Output Format

Provide your analysis as structured markdown with:
1. Completed Priority Matrix (table)
2. Dependency graph (ASCII or mermaid)
3. Top 10 component specifications (using template above)
4. JSON schemas for all 4 figure types
5. Scale & Unit Manager TypeScript interface
6. Transformation pipeline pseudocode
7. Gap analysis table with specific recommendations
8. Phase-by-phase implementation checklist
