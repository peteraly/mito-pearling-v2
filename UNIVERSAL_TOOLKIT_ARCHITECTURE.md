# Universal Scientific Visualization Toolkit Architecture

**Version:** 1.0.0
**Date:** 2026-01-23
**Status:** Architecture Specification

---

## Executive Summary

This document defines the architecture for transforming the mito-pearling-viz codebase into a **Universal Scientific Visualization Toolkit** capable of rendering interactive figures across all scientific domains. The design prioritizes:

- **Domain Agnosticism:** Works for genomics, astrophysics, social science, climate, neuroscience
- **Scientific Rigor:** Uncertainty quantification, source traceability, unit consistency
- **Progressive Complexity:** Simple/Standard/Expert modes for all audiences
- **Composability:** Small primitives combine into complex visualizations

---

## Table of Contents

1. [Priority Matrix](#1-priority-matrix)
2. [Dependency Graph](#2-dependency-graph)
3. [Top 10 Component Specifications](#3-top-10-component-specifications)
4. [Universal Figure Schema](#4-universal-figure-schema)
5. [Scale & Unit Manager](#5-scale--unit-manager)
6. [Gap Analysis](#6-gap-analysis)
7. [Implementation Roadmap](#7-implementation-roadmap)

---

## 1. Priority Matrix

Components ranked by **Impact × Reusability** score. Impact measures frequency in Nature/Science/Cell publications; Reusability measures applicability across domains.

| Rank | Component | Category | Impact (1-10) | Reusability (1-10) | Score | Build Order | Est. Effort |
|------|-----------|----------|---------------|-------------------|-------|-------------|-------------|
| 1 | **ScaleManager** | Foundation | 10 | 10 | 100 | Phase 1 | M |
| 2 | **UncertaintyGlyph** | Data Primitive | 10 | 10 | 100 | Phase 1 | M |
| 3 | **AxisSystem** | Data Primitive | 10 | 10 | 100 | Phase 1 | S |
| 4 | **Legend** | Data Primitive | 10 | 10 | 100 | Phase 1 | S |
| 5 | **NarrativeController** | Orchestration | 9 | 10 | 90 | Phase 2 | L |
| 6 | **DataTable** | Composite | 9 | 10 | 90 | Phase 2 | M |
| 7 | **ScatterPlot** | Composite | 9 | 10 | 90 | Phase 2 | M |
| 8 | **HeatmapGrid** | Composite | 9 | 9 | 81 | Phase 2 | M |
| 9 | **NetworkGraph** | Composite | 8 | 9 | 72 | Phase 3 | L |
| 10 | **TimelineScrubber** | Control | 8 | 9 | 72 | Phase 2 | M |
| 11 | **VectorField** | Domain-Specific | 8 | 7 | 56 | Phase 3 | L |
| 12 | **SemanticZoomContainer** | Layout | 7 | 8 | 56 | Phase 3 | L |
| 13 | **TrackViewer** | Domain-Specific | 9 | 6 | 54 | Phase 3 | L |
| 14 | **GeoMap** | Domain-Specific | 8 | 6 | 48 | Phase 4 | L |
| 15 | **SankeyDiagram** | Composite | 7 | 7 | 49 | Phase 4 | M |
| 16 | **VolumeRenderer** | Domain-Specific | 7 | 5 | 35 | Phase 5 | XL |
| 17 | **PhylogeneticTree** | Domain-Specific | 6 | 5 | 30 | Phase 5 | M |
| 18 | **SpectralPlot** | Domain-Specific | 6 | 5 | 30 | Phase 5 | M |
| 19 | **DemographicPyramid** | Domain-Specific | 5 | 5 | 25 | Phase 5 | S |
| 20 | **MoleculeViewer3D** | Domain-Specific | 7 | 4 | 28 | Phase 5 | XL |
| 21 | **ContourMap** | Domain-Specific | 6 | 6 | 36 | Phase 4 | M |
| 22 | **RadarChart** | Composite | 5 | 7 | 35 | Phase 4 | S |
| 23 | **BoxPlot** | Data Primitive | 8 | 9 | 72 | Phase 2 | S |
| 24 | **ViolinPlot** | Data Primitive | 7 | 8 | 56 | Phase 3 | M |
| 25 | **KaplanMeierCurve** | Domain-Specific | 8 | 5 | 40 | Phase 4 | M |

**Effort Key:** S = 1-2 days, M = 3-5 days, L = 1-2 weeks, XL = 2-4 weeks

---

## 2. Dependency Graph

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                           UNIVERSAL VISUALIZATION TOOLKIT                            │
│                              5-Layer Architecture                                    │
└─────────────────────────────────────────────────────────────────────────────────────┘

┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ LAYER 4: NARRATIVE ORCHESTRATION                                                    ┃
┃ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐ ┌─────────────────┐  ┃
┃ │ NarrativeController│ │  ScrollSync     │ │  StepController  │ │ ProgressTracker │  ┃
┃ │ • Section states  │ │  • Position map │ │  • Click-advance │ │ • Section dots  │  ┃
┃ │ • Viz bindings    │ │  • Throttle     │ │  • Keyboard nav  │ │ • Time estimate │  ┃
┃ └────────┬─────────┘ └────────┬────────┘ └────────┬─────────┘ └────────┬────────┘  ┃
┗━━━━━━━━━━┿━━━━━━━━━━━━━━━━━━━━┿━━━━━━━━━━━━━━━━━━━┿━━━━━━━━━━━━━━━━━━━━┿━━━━━━━━━━━┛
           │                    │                   │                    │
           ▼                    ▼                   ▼                    ▼
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ LAYER 3: COMPOSITE COMPONENTS                                                       ┃
┃ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐         ┃
┃ │ DataTable  │ │ NetworkGraph│ │ ScatterPlot│ │ HeatmapGrid│ │ SankeyDiag │         ┃
┃ └──────┬─────┘ └──────┬─────┘ └──────┬─────┘ └──────┬─────┘ └──────┬─────┘         ┃
┃ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐         ┃
┃ │ TrackViewer│ │ VectorField│ │  GeoMap    │ │ BoxPlot    │ │ TimeSeries │         ┃
┃ └──────┬─────┘ └──────┬─────┘ └──────┬─────┘ └──────┬─────┘ └──────┬─────┘         ┃
┃ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐         ┃
┃ │ProcessFlow*│ │CompToggle* │ │EqnSandbox* │ │RecoveryCurve│ │CondMatrix │         ┃
┃ └──────┬─────┘ └──────┬─────┘ └──────┬─────┘ └──────┬─────┘ └──────┬─────┘         ┃
┃        (* = existing)                                                               ┃
┗━━━━━━━━┿━━━━━━━━━━━━━━┿━━━━━━━━━━━━━━┿━━━━━━━━━━━━━━┿━━━━━━━━━━━━━━┿━━━━━━━━━━━━━━━┛
         │              │              │              │              │
         ▼              ▼              ▼              ▼              ▼
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ LAYER 2: BEHAVIORAL WRAPPERS                                                        ┃
┃ ┌───────────────────────────────────────────────────────────────────────────────┐   ┃
┃ │ Animation Behaviors          │ Interaction Behaviors    │ State Behaviors    │   ┃
┃ │ • Morph (interpolate shapes) │ • HoverHighlight        │ • FocusRing        │   ┃
┃ │ • Flow (particles along path)│ • DragHandle            │ • SelectionState   │   ┃
┃ │ • Pulse (attention draw)     │ • PinchZoom             │ • DisabledOverlay  │   ┃
┃ │ • Reveal (progressive show)  │ • ClickExpand           │ • LoadingSkeleton  │   ┃
┃ │ • Transition (tween values)  │ • TooltipTrigger        │ • ErrorBoundary    │   ┃
┃ └───────────────────────────────────────────────────────────────────────────────┘   ┃
┃ ┌───────────────────────────────────────────────────────────────────────────────┐   ┃
┃ │ Timing Behaviors              │ Layout Behaviors                              │   ┃
┃ │ • Keyframe (animation seq)    │ • SemanticZoomContainer (detail on zoom)     │   ┃
┃ │ • Easing (cubic, spring)      │ • ResponsiveContainer (breakpoint adapt)     │   ┃
┃ │ • Stagger (sequential reveal) │ • GridLayout (auto-arrange)                  │   ┃
┃ │ • SyncGroup (coordinated)     │ • SplitView (side-by-side)                   │   ┃
┃ └───────────────────────────────────────────────────────────────────────────────┘   ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
         │              │              │              │              │
         ▼              ▼              ▼              ▼              ▼
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ LAYER 1: ATOMIC PRIMITIVES                                                          ┃
┃ ┌─────────────────────────────────────────────────────────────────────────────────┐ ┃
┃ │ Geometric         │ Data              │ Text              │ Domain-Specific    │ ┃
┃ │ • Shape (rect,    │ • DataPoint       │ • Label           │ • Membrane         │ ┃
┃ │   circle, path)   │ • DataBar*        │ • Annotation      │ • Organelle        │ ┃
┃ │ • Line            │ • ErrorBar        │ • Equation (LaTeX)│ • Molecule         │ ┃
┃ │ • Arrow           │ • AxisLine        │ • CodeBlock       │ • Star/Galaxy      │ ┃
┃ │ • Polygon         │ • GridLine        │ • Citation        │ • Neuron           │ ┃
┃ │ • Gradient        │ • Marker          │ • Tooltip         │ • Gene             │ ┃
┃ │ • Pattern         │ • ConfidenceBand  │                   │ • Particle         │ ┃
┃ └─────────────────────────────────────────────────────────────────────────────────┘ ┃
┃ ┌─────────────────────────────────────────────────────────────────────────────────┐ ┃
┃ │ Interactive Controls (existing: VariableSlider*)                                │ ┃
┃ │ • VariableSlider* │ • RangeSelector   │ • TimelineScrubber │ • PlayPauseButton │ ┃
┃ │ • Checkbox        │ • RadioGroup      │ • Dropdown         │ • SearchFilter    │ ┃
┃ └─────────────────────────────────────────────────────────────────────────────────┘ ┃
┃ ┌─────────────────────────────────────────────────────────────────────────────────┐ ┃
┃ │ Uncertainty Primitives (NEW - Critical for scientific accuracy)                 │ ┃
┃ │ • UncertaintyGlyph │ • ConfidenceBand │ • SignificanceMarker │ • MissingData   │ ┃
┃ │ • FuzzyBoundary    │ • JitteredPoints │ • ErrorWhisker       │ • NAPlaceholder │ ┃
┃ └─────────────────────────────────────────────────────────────────────────────────┘ ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
         │              │              │              │              │
         ▼              ▼              ▼              ▼              ▼
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ LAYER 0: DATA KERNEL (Foundation)                                                   ┃
┃ ┌─────────────────────────────────────────────────────────────────────────────────┐ ┃
┃ │ ScaleManager                  │ UncertaintySchema         │ SourceRegistry     │ ┃
┃ │ • Unit normalization          │ • Confidence intervals    │ • Citation links   │ ┃
┃ │ • Domain detection            │ • P-values                │ • Page coordinates │ ┃
┃ │ • Semantic zoom levels        │ • Sample sizes            │ • Triangulation    │ ┃
┃ │ • Scale bar generation        │ • Significance codes      │ • Confidence score │ ┃
┃ │ • Cross-scale conversion      │ • Missing data encoding   │ • Figure refs      │ ┃
┃ └─────────────────────────────────────────────────────────────────────────────────┘ ┃
┃ ┌─────────────────────────────────────────────────────────────────────────────────┐ ┃
┃ │ Universal Data Schema                                                           │ ┃
┃ │ • Numeric with uncertainty    │ • Categorical with hierarchy                   │ ┃
┃ │ • Temporal with timezone      │ • Spatial with CRS                             │ ┃
┃ │ • Network (nodes + edges)     │ • Tabular with types                           │ ┃
┃ │ • Sequential (genomic coords) │ • Volumetric (3D grids)                        │ ┃
┃ └─────────────────────────────────────────────────────────────────────────────────┘ ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

LEGEND:
  * = Already implemented in current codebase
  ─ = Dependency flow (data/events)
  ┃ = Layer boundary
```

### Dependency Rules

1. **Layer N can only import from Layer N-1 or below**
2. **Cross-layer communication uses EventBus** (already implemented)
3. **All components receive data through ScaleManager normalization**
4. **Source traceability is mandatory for all data-bound components**

---

## 3. Top 10 Component Specifications

### 3.1 ScaleManager

**Purpose:** Normalize all measurements to a canonical render space, handle unit conversions, and manage semantic zoom levels.

**API Interface:**
```tsx
interface ScaleManagerProps {
  // Domain configuration
  domain: ScaleDomain;
  baseUnit: string;

  // Render configuration
  width: number;
  height: number;

  // Zoom state
  zoomLevel: number;
  onZoomChange?: (level: number) => void;

  // Children receive scale context
  children: React.ReactNode;
}

type ScaleDomain =
  | 'molecular'    // pm to nm (10^-12 to 10^-9 m)
  | 'cellular'     // nm to μm (10^-9 to 10^-6 m)
  | 'tissue'       // μm to mm (10^-6 to 10^-3 m)
  | 'organism'     // mm to m  (10^-3 to 10^0 m)
  | 'population'   // m to km  (10^0 to 10^3 m)
  | 'planetary'    // km to AU (10^3 to 10^11 m)
  | 'temporal'     // ms to years
  | 'genomic';     // bp to Mb

// Usage via context
const scale = useScale();
const pixelValue = scale.toPixels(150, 'nm'); // Returns pixel position
const realValue = scale.fromPixels(300);       // Returns value in base units
```

**Interactive Logic:**
- **Scroll/Pinch:** Adjusts zoom level, triggers semantic layer transitions
- **Click on scale bar:** Opens unit conversion tooltip
- **Hover on elements:** Shows real-world size annotation

**Scientific Guardrails:**
- **Prevents:** Displaying atomic detail (nm) at organism scale (m)
- **Enforces:** Scale bar must be visible and accurate
- **Warns:** When zoom crosses semantic boundaries (e.g., cells become pixels)

**Uncertainty Support:**
- Scale bars show uncertainty when measurement error is significant
- Semantic layers can have "fuzzy" boundaries at extreme zooms

**Complexity Levels:**
- **Simple:** Single fixed scale, no zoom
- **Standard:** Zoom with scale bar updates, basic unit display
- **Expert:** Full semantic zoom, multiple coordinate systems, coordinate readout

**Example Usage:**
```jsx
<ScaleManager domain="cellular" baseUnit="μm" width={800} height={600}>
  <MitochondrionDiagram data={mitoData} />
  <ScaleBar position="bottom-right" />
</ScaleManager>
```

**Estimated Complexity:** M (3-5 days)

---

### 3.2 NarrativeController

**Purpose:** Synchronize visualization state to user's reading position, enabling scroll-driven storytelling.

**API Interface:**
```tsx
interface NarrativeControllerProps {
  // Section definitions
  sections: NarrativeSection[];

  // Visualization bindings
  visualizations: Map<string, React.ReactNode>;

  // Navigation mode
  mode: 'scroll' | 'step' | 'free';

  // Callbacks
  onSectionChange?: (sectionId: string, progress: number) => void;
  onComplete?: () => void;

  // Progress indicator
  showProgress?: boolean;
  progressStyle?: 'dots' | 'bar' | 'chapters';
}

interface NarrativeSection {
  id: string;
  title: string;
  content: React.ReactNode;

  // Visualization state for this section
  vizState: {
    visiblePanels: string[];
    focusedElements: string[];
    animationTriggers: string[];
    complexity: 'simple' | 'standard' | 'expert';
  };

  // Transition to next section
  transition?: {
    type: 'fade' | 'morph' | 'slide';
    duration: number;
    stagger?: number;
  };
}

// Hook for child components
const {
  currentSection,
  progress,
  goToSection,
  isVisible
} = useNarrative();
```

**Interactive Logic:**
- **Scroll:** Smoothly interpolates viz state between sections
- **Click on progress dot:** Jumps to that section
- **Keyboard (↑↓, PgUp/PgDn):** Navigate sections

**Scientific Guardrails:**
- **Prevents:** Skipping ahead to conclusions without seeing methods
- **Enforces:** Source citations visible when data changes
- **Warns:** If user scrolls past interactive elements without engaging

**Uncertainty Support:**
- Sections can highlight uncertainty elements progressively
- "Expert mode" sections can auto-expand confidence details

**Complexity Levels:**
- **Simple:** Linear scroll, minimal transitions
- **Standard:** Section-aware highlighting, smooth transitions
- **Expert:** Branching paths, interactive deep-dives, annotation mode

**Example Usage:**
```jsx
<NarrativeController
  sections={paperSections}
  mode="scroll"
  showProgress={true}
>
  <ScrollableContent>
    <Section id="intro">...</Section>
    <Section id="methods">...</Section>
    <Section id="results">...</Section>
  </ScrollableContent>

  <VisualizationPanel sticky>
    <DynamicVisualization />
  </VisualizationPanel>
</NarrativeController>
```

**Estimated Complexity:** L (1-2 weeks)

---

### 3.3 UncertaintyGlyph

**Purpose:** First-class visual representation of scientific uncertainty (error bars, confidence intervals, significance).

**API Interface:**
```tsx
interface UncertaintyGlyphProps {
  // Core value
  value: number;

  // Uncertainty specification (multiple types supported)
  uncertainty: UncertaintySpec;

  // Display mode
  mode: 'errorBar' | 'confidenceBand' | 'fuzzyPoint' | 'jitter' | 'gradient';

  // Position (for point-based glyphs)
  x: number;
  y: number;

  // Styling
  color?: string;
  opacity?: number;
  size?: number;

  // Interaction
  onHover?: (details: UncertaintyDetails) => void;
  showTooltip?: boolean;
}

type UncertaintySpec =
  | { type: 'standard_error'; se: number; n: number }
  | { type: 'confidence_interval'; lower: number; upper: number; confidence: number }
  | { type: 'standard_deviation'; sd: number; n: number }
  | { type: 'range'; min: number; max: number }
  | { type: 'iqr'; q1: number; q3: number; median: number }
  | { type: 'credible_interval'; lower: number; upper: number; probability: number }
  | { type: 'prediction_interval'; lower: number; upper: number };

interface UncertaintyDetails {
  value: number;
  uncertainty: UncertaintySpec;
  formattedString: string;  // e.g., "42.5 ± 3.2 (n=24)"
  pValue?: number;
  significance?: string;    // *, **, ***, ns
}
```

**Interactive Logic:**
- **Hover:** Shows full uncertainty details in tooltip
- **Click:** Expands to show distribution (if available)
- **Double-click:** Cycles through display modes

**Scientific Guardrails:**
- **Prevents:** Showing error bars without n value
- **Enforces:** Asymmetric intervals displayed correctly
- **Warns:** When uncertainty > 50% of value, when n < 3

**Uncertainty Support:**
- This IS the uncertainty support component
- Handles all standard statistical uncertainty representations
- Supports Bayesian credible intervals

**Complexity Levels:**
- **Simple:** Just shows "±" with value
- **Standard:** Full error bar with n, optional significance stars
- **Expert:** Distribution preview, CI type label, raw stats

**Example Usage:**
```jsx
<ScatterPlot data={experimentalData}>
  {data.map(point => (
    <UncertaintyGlyph
      key={point.id}
      x={xScale(point.x)}
      y={yScale(point.y)}
      value={point.y}
      uncertainty={{
        type: 'confidence_interval',
        lower: point.ci_lower,
        upper: point.ci_upper,
        confidence: 0.95
      }}
      mode="errorBar"
      showTooltip
    />
  ))}
</ScatterPlot>
```

**Estimated Complexity:** M (3-5 days)

---

### 3.4 NetworkGraph

**Purpose:** Interactive node-link diagrams for relationships (protein interactions, neural circuits, social networks, citation graphs).

**API Interface:**
```tsx
interface NetworkGraphProps {
  // Data
  nodes: NetworkNode[];
  edges: NetworkEdge[];

  // Layout algorithm
  layout: 'force' | 'hierarchical' | 'circular' | 'grid' | 'custom';
  layoutOptions?: LayoutOptions;

  // Interaction
  onNodeClick?: (node: NetworkNode) => void;
  onEdgeClick?: (edge: NetworkEdge) => void;
  onSelectionChange?: (selection: Selection) => void;

  // Display options
  nodeSize?: 'fixed' | 'degree' | 'attribute';
  edgeWidth?: 'fixed' | 'weight' | 'attribute';
  colorBy?: string;  // Node attribute to color by

  // Filtering
  filters?: NetworkFilter[];
  searchTerm?: string;

  // Size
  width: number;
  height: number;
}

interface NetworkNode {
  id: string;
  label: string;
  type?: string;
  attributes?: Record<string, any>;
  position?: { x: number; y: number };  // For custom layout

  // Uncertainty
  confidence?: number;  // 0-1, affects opacity
  source?: SourceRef;
}

interface NetworkEdge {
  source: string;  // node id
  target: string;  // node id
  type?: 'directed' | 'undirected';
  weight?: number;
  label?: string;

  // Uncertainty
  confidence?: number;
  pValue?: number;
  source?: SourceRef;
}
```

**Interactive Logic:**
- **Hover node:** Highlight connected nodes and edges
- **Click node:** Select and show details panel
- **Drag node:** Reposition (if physics enabled)
- **Scroll/Pinch:** Zoom in/out
- **Double-click:** Focus on neighborhood

**Scientific Guardrails:**
- **Prevents:** Orphan nodes without connections (unless intentional)
- **Enforces:** Edge direction arrows for directed graphs
- **Warns:** Disconnected components, very dense graphs (>1000 edges)

**Uncertainty Support:**
- Node opacity reflects confidence
- Edge dash pattern indicates uncertain relationships
- Tooltip shows p-value for interactions

**Complexity Levels:**
- **Simple:** Static layout, hover labels only
- **Standard:** Interactive zoom/pan, node details on click
- **Expert:** Force layout controls, filtering, export

**Example Usage:**
```jsx
<NetworkGraph
  nodes={proteinNodes}
  edges={interactions}
  layout="force"
  layoutOptions={{
    charge: -30,
    linkDistance: 100
  }}
  nodeSize="degree"
  colorBy="pathway"
  onNodeClick={(node) => showProteinDetails(node)}
/>
```

**Estimated Complexity:** L (1-2 weeks)

---

### 3.5 VectorField

**Purpose:** Visualize force fields, flow patterns, gradients (physics, climate, fluid dynamics).

**API Interface:**
```tsx
interface VectorFieldProps {
  // Field data (2D grid of vectors)
  field: Vector2D[][] | ((x: number, y: number) => Vector2D);

  // Grid configuration
  gridSize: { cols: number; rows: number };
  bounds: { xMin: number; xMax: number; yMin: number; yMax: number };

  // Display mode
  mode: 'arrows' | 'streamlines' | 'particles' | 'LIC';

  // Styling
  colorBy: 'magnitude' | 'direction' | 'divergence' | 'curl' | 'attribute';
  colorScale: ColorScale;
  arrowScale?: number;

  // Animation (for particles/streamlines)
  animated?: boolean;
  speed?: number;
  particleCount?: number;

  // Overlay
  backgroundImage?: string;
  contourLines?: boolean;

  // Size
  width: number;
  height: number;
}

interface Vector2D {
  x: number;  // x component
  y: number;  // y component
  magnitude?: number;  // Computed if not provided
  uncertainty?: {
    magnitudeError: number;
    directionError: number;  // In radians
  };
}
```

**Interactive Logic:**
- **Hover:** Shows vector magnitude and direction at point
- **Click:** Places marker with persistent annotation
- **Drag:** Pans the view
- **Scroll:** Zooms, adjusts arrow density

**Scientific Guardrails:**
- **Prevents:** Arrow overlap that hides patterns
- **Enforces:** Consistent arrow scaling across zoom levels
- **Warns:** When field has singularities, when divergence is non-physical

**Uncertainty Support:**
- Arrow opacity reflects magnitude uncertainty
- Fuzzy arrowheads for directional uncertainty
- Confidence bands on streamlines

**Complexity Levels:**
- **Simple:** Static arrows, basic coloring
- **Standard:** Animated particles, magnitude coloring
- **Expert:** LIC rendering, divergence/curl overlays, probe tool

**Example Usage:**
```jsx
<VectorField
  field={windData}
  gridSize={{ cols: 50, rows: 30 }}
  bounds={{ xMin: -180, xMax: 180, yMin: -90, yMax: 90 }}
  mode="streamlines"
  colorBy="magnitude"
  colorScale="viridis"
  animated
  speed={2}
/>
```

**Estimated Complexity:** L (1-2 weeks)

---

### 3.6 TrackViewer

**Purpose:** High-density 1D data visualization for genomics (genome browser style) and similar sequential data.

**API Interface:**
```tsx
interface TrackViewerProps {
  // Coordinate system
  region: GenomicRegion;
  assembly?: string;  // e.g., 'hg38', 'mm10'

  // Tracks to display
  tracks: Track[];

  // Navigation
  onRegionChange?: (region: GenomicRegion) => void;

  // Display options
  showRuler?: boolean;
  showGeneName?: boolean;
  compactMode?: boolean;

  // Size
  width: number;
  height?: number;  // Auto if not provided
}

interface GenomicRegion {
  chromosome: string;
  start: number;
  end: number;
}

interface Track {
  id: string;
  name: string;
  type: TrackType;
  data: TrackData;

  // Display
  height?: number;
  color?: string | ColorScale;

  // Data source
  source?: SourceRef;
}

type TrackType =
  | 'signal'      // Continuous signal (ChIP-seq, ATAC-seq)
  | 'annotation'  // Gene models, features
  | 'variants'    // SNPs, indels
  | 'alignment'   // Read alignments
  | 'arc'         // Interactions (Hi-C)
  | 'heatmap';    // Multi-sample signal

type TrackData =
  | SignalData
  | AnnotationData
  | VariantData
  | AlignmentData;
```

**Interactive Logic:**
- **Drag:** Pan along chromosome
- **Scroll/Pinch:** Zoom in/out (bp to Mb scale)
- **Click on gene:** Show gene details
- **Shift+Click:** Create selection region

**Scientific Guardrails:**
- **Prevents:** Displaying more detail than data resolution supports
- **Enforces:** Coordinate consistency across tracks
- **Warns:** When viewing region with no data, assembly mismatch

**Uncertainty Support:**
- Signal tracks show confidence intervals
- Variant tracks show quality scores
- Annotation tracks show prediction confidence

**Complexity Levels:**
- **Simple:** Single track, fixed region, basic labels
- **Standard:** Multiple tracks, pan/zoom, gene labels
- **Expert:** Custom tracks, region selection, data export, UCSC links

**Example Usage:**
```jsx
<TrackViewer
  region={{ chromosome: 'chr7', start: 55000000, end: 56000000 }}
  assembly="hg38"
  tracks={[
    { id: 'genes', type: 'annotation', data: geneData, name: 'Genes' },
    { id: 'chip', type: 'signal', data: chipSeqData, name: 'H3K4me3', color: 'blue' },
    { id: 'atac', type: 'signal', data: atacData, name: 'ATAC-seq', color: 'orange' }
  ]}
  showRuler
/>
```

**Estimated Complexity:** L (1-2 weeks)

---

### 3.7 GeoMap

**Purpose:** Geographic data visualization (epidemiology, climate, demographics, field studies).

**API Interface:**
```tsx
interface GeoMapProps {
  // Base map
  basemap: 'natural' | 'satellite' | 'minimal' | 'none';
  projection: 'mercator' | 'equalArea' | 'orthographic' | 'custom';

  // View
  center: [number, number];  // [lng, lat]
  zoom: number;
  bounds?: [[number, number], [number, number]];

  // Data layers
  layers: GeoLayer[];

  // Interaction
  onFeatureClick?: (feature: GeoFeature) => void;
  onViewChange?: (view: MapView) => void;

  // Controls
  showZoomControl?: boolean;
  showScaleBar?: boolean;
  showLegend?: boolean;

  // Size
  width: number;
  height: number;
}

interface GeoLayer {
  id: string;
  name: string;
  type: 'choropleth' | 'point' | 'heatmap' | 'line' | 'polygon' | 'cluster';
  data: GeoJSON | DataArray;

  // Styling
  colorBy?: string;
  colorScale?: ColorScale;
  radiusBy?: string;
  opacity?: number;

  // Visibility
  visible?: boolean;
  minZoom?: number;
  maxZoom?: number;

  // Source
  source?: SourceRef;
}

interface GeoFeature {
  id: string;
  geometry: GeoJSON.Geometry;
  properties: Record<string, any>;
  uncertainty?: {
    positionError?: number;  // meters
    valueError?: number;
  };
}
```

**Interactive Logic:**
- **Drag:** Pan the map
- **Scroll/Pinch:** Zoom in/out
- **Click on feature:** Show detail popup
- **Hover:** Highlight feature, show value

**Scientific Guardrails:**
- **Prevents:** Choropleth of non-area-normalized data
- **Enforces:** Appropriate projection for data type
- **Warns:** Missing data regions, coordinate system mismatches

**Uncertainty Support:**
- Point size/opacity reflects confidence
- Choropleth hatching for uncertain regions
- Error ellipses for location uncertainty

**Complexity Levels:**
- **Simple:** Static map with single layer
- **Standard:** Pan/zoom, multiple layers, popups
- **Expert:** Layer toggling, data filtering, custom projections

**Example Usage:**
```jsx
<GeoMap
  basemap="minimal"
  projection="equalArea"
  center={[-98, 39]}
  zoom={4}
  layers={[
    {
      id: 'counties',
      type: 'choropleth',
      data: countyGeoJSON,
      colorBy: 'incidenceRate',
      colorScale: 'sequential'
    },
    {
      id: 'hospitals',
      type: 'point',
      data: hospitalLocations,
      radiusBy: 'beds'
    }
  ]}
  showLegend
/>
```

**Estimated Complexity:** L (1-2 weeks)

---

### 3.8 SemanticZoomContainer

**Purpose:** Container that shows/hides detail based on zoom level, preventing visual clutter and ensuring appropriate detail at each scale.

**API Interface:**
```tsx
interface SemanticZoomContainerProps {
  // Zoom state
  zoomLevel: number;
  minZoom?: number;
  maxZoom?: number;
  onZoomChange?: (level: number) => void;

  // Semantic layers
  layers: SemanticLayer[];

  // Transition behavior
  transitionDuration?: number;
  transitionStyle?: 'fade' | 'morph' | 'instant';

  // Size
  width: number;
  height: number;

  children?: React.ReactNode;
}

interface SemanticLayer {
  id: string;
  minZoom: number;
  maxZoom: number;

  // What to render at this zoom level
  render: () => React.ReactNode;

  // Detail level hint
  detailLevel: 'schematic' | 'simplified' | 'detailed' | 'atomic';

  // Optional: elements to show/hide
  visibleElements?: string[];
  hiddenElements?: string[];
}

// Hook for child components
const {
  zoomLevel,
  currentLayer,
  isTransitioning,
  visibleElements
} = useSemanticZoom();
```

**Interactive Logic:**
- **Scroll/Pinch:** Adjusts zoom level
- **Double-click:** Jump to next detail level
- **Ctrl+0:** Reset to default zoom
- **Layer buttons:** Jump to specific semantic level

**Scientific Guardrails:**
- **Prevents:** Showing molecular detail at tissue scale
- **Enforces:** Smooth transitions between detail levels
- **Warns:** When current zoom has no appropriate detail level

**Uncertainty Support:**
- Lower detail levels can aggregate uncertainty
- Transitions reveal uncertainty information progressively

**Complexity Levels:**
- **Simple:** Two levels (overview/detail)
- **Standard:** Multiple levels with smooth transitions
- **Expert:** Custom zoom breakpoints, level annotations

**Example Usage:**
```jsx
<SemanticZoomContainer
  zoomLevel={currentZoom}
  onZoomChange={setCurrentZoom}
  layers={[
    {
      id: 'overview',
      minZoom: 0, maxZoom: 2,
      detailLevel: 'schematic',
      render: () => <CellOverview />
    },
    {
      id: 'organelles',
      minZoom: 2, maxZoom: 5,
      detailLevel: 'simplified',
      render: () => <OrganelleView />
    },
    {
      id: 'molecular',
      minZoom: 5, maxZoom: 10,
      detailLevel: 'detailed',
      render: () => <MolecularView />
    }
  ]}
  transitionStyle="morph"
/>
```

**Estimated Complexity:** L (1-2 weeks)

---

### 3.9 TimelineScrubber

**Purpose:** Temporal navigation control for animations, time series, and experimental sequences.

**API Interface:**
```tsx
interface TimelineScrubberProps {
  // Time configuration
  duration: number;          // Total duration in ms or frames
  currentTime: number;       // Current position
  onTimeChange: (time: number) => void;

  // Display mode
  mode: 'continuous' | 'discrete' | 'events';

  // For discrete mode
  steps?: TimelineStep[];

  // For events mode
  events?: TimelineEvent[];

  // Playback controls
  playing?: boolean;
  onPlayPause?: () => void;
  playbackSpeed?: number;
  onSpeedChange?: (speed: number) => void;

  // Display options
  showLabels?: boolean;
  showTicks?: boolean;
  tickInterval?: number;
  formatTime?: (time: number) => string;

  // Size
  width: number;
  height?: number;
}

interface TimelineStep {
  time: number;
  label: string;
  description?: string;
  source?: SourceRef;
}

interface TimelineEvent {
  time: number;
  duration?: number;
  label: string;
  type: 'point' | 'range';
  color?: string;
}
```

**Interactive Logic:**
- **Drag scrubber:** Seek to position
- **Click on track:** Jump to position
- **Spacebar:** Play/pause
- **Left/Right arrows:** Step frame by frame
- **Scroll on timeline:** Zoom time range

**Scientific Guardrails:**
- **Prevents:** Scrubbing to invalid time points
- **Enforces:** Time labels are accurate and readable
- **Warns:** When playback speed distorts perception

**Uncertainty Support:**
- Shows temporal uncertainty as fuzzy markers
- Event ranges can have uncertain boundaries

**Complexity Levels:**
- **Simple:** Basic scrubber with play/pause
- **Standard:** Discrete steps, speed control, time labels
- **Expert:** Multiple tracks, event markers, zoom, export frames

**Example Usage:**
```jsx
<TimelineScrubber
  duration={30000}  // 30 seconds
  currentTime={currentTime}
  onTimeChange={setCurrentTime}
  mode="discrete"
  steps={[
    { time: 0, label: 'Baseline', source: 'Figure 2A' },
    { time: 5000, label: 'Calcium addition', source: 'Figure 2B' },
    { time: 15000, label: 'Pearling onset', source: 'Figure 2C' },
    { time: 30000, label: 'Full pearling', source: 'Figure 2D' }
  ]}
  playing={isPlaying}
  onPlayPause={togglePlay}
  playbackSpeed={playbackSpeed}
  showLabels
/>
```

**Estimated Complexity:** M (3-5 days)

---

### 3.10 DataTable

**Purpose:** Interactive tabular data display with sorting, filtering, and scientific formatting.

**API Interface:**
```tsx
interface DataTableProps {
  // Data
  data: Record<string, any>[];
  columns: ColumnDef[];

  // Features
  sortable?: boolean;
  filterable?: boolean;
  searchable?: boolean;
  paginated?: boolean;
  pageSize?: number;

  // Selection
  selectable?: boolean;
  selectedRows?: string[];
  onSelectionChange?: (rows: string[]) => void;

  // Row actions
  onRowClick?: (row: Record<string, any>) => void;
  rowActions?: RowAction[];

  // Export
  exportFormats?: ('csv' | 'json' | 'excel')[];

  // Display
  striped?: boolean;
  compact?: boolean;
  stickyHeader?: boolean;
}

interface ColumnDef {
  key: string;
  header: string;

  // Data type (affects formatting and sorting)
  type: 'text' | 'number' | 'date' | 'boolean' | 'uncertainty' | 'pvalue' | 'link';

  // Formatting
  format?: string | ((value: any) => string);
  precision?: number;
  unit?: string;

  // Uncertainty display
  uncertaintyKey?: string;  // Key for uncertainty value

  // Sorting
  sortable?: boolean;
  defaultSort?: 'asc' | 'desc';

  // Filtering
  filterable?: boolean;
  filterType?: 'text' | 'range' | 'select' | 'boolean';

  // Display
  width?: number | string;
  align?: 'left' | 'center' | 'right';

  // Source tracing
  source?: SourceRef;
}
```

**Interactive Logic:**
- **Click header:** Sort by column
- **Type in filter:** Filter rows
- **Click row:** Select or trigger action
- **Shift+Click:** Range select
- **Ctrl+C:** Copy selected data

**Scientific Guardrails:**
- **Prevents:** Sorting p-values as text
- **Enforces:** Proper decimal alignment for numbers
- **Warns:** Missing data in critical columns

**Uncertainty Support:**
- Inline uncertainty display (value ± error)
- Significance highlighting for p-values
- Confidence coloring for uncertain values

**Complexity Levels:**
- **Simple:** Read-only table with basic sorting
- **Standard:** Sorting, filtering, pagination
- **Expert:** Multi-column sort, advanced filters, export, row actions

**Example Usage:**
```jsx
<DataTable
  data={experimentalResults}
  columns={[
    { key: 'gene', header: 'Gene', type: 'text', sortable: true },
    {
      key: 'foldChange',
      header: 'Fold Change',
      type: 'number',
      precision: 2,
      uncertaintyKey: 'foldChangeError'
    },
    {
      key: 'pValue',
      header: 'p-value',
      type: 'pvalue',
      format: (v) => v < 0.001 ? '< 0.001' : v.toFixed(3)
    },
    { key: 'significant', header: 'Sig.', type: 'boolean' }
  ]}
  sortable
  filterable
  stickyHeader
  striped
/>
```

**Estimated Complexity:** M (3-5 days)

---

## 4. Universal Figure Schema

### 4.1 Experimental Plot Schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "title": "ExperimentalPlotSchema",
  "required": ["type", "data", "axes"],
  "properties": {
    "type": { "const": "experimental_plot" },

    "data": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["x", "y"],
        "properties": {
          "x": { "type": "number" },
          "y": { "type": "number" },
          "uncertainty": { "$ref": "#/$defs/UncertaintySpec" },
          "group": { "type": "string" },
          "label": { "type": "string" },
          "source": { "$ref": "#/$defs/SourceRef" }
        }
      }
    },

    "axes": {
      "type": "object",
      "properties": {
        "x": { "$ref": "#/$defs/AxisSpec" },
        "y": { "$ref": "#/$defs/AxisSpec" }
      }
    },

    "statistics": {
      "type": "object",
      "properties": {
        "test": { "type": "string" },
        "pValue": { "type": "number" },
        "n": { "type": "integer" },
        "effectSize": { "type": "number" },
        "confidenceLevel": { "type": "number", "default": 0.95 }
      }
    },

    "annotations": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "type": { "enum": ["significance", "trendline", "threshold", "label"] },
          "position": { "type": "object" },
          "content": { "type": "string" }
        }
      }
    },

    "scale": { "$ref": "#/$defs/ScaleSpec" },
    "source": { "$ref": "#/$defs/SourceRef" },
    "narrative": { "$ref": "#/$defs/NarrativeLink" }
  },

  "$defs": {
    "UncertaintySpec": {
      "type": "object",
      "required": ["type"],
      "properties": {
        "type": {
          "enum": ["standard_error", "confidence_interval", "standard_deviation",
                   "range", "iqr", "credible_interval", "prediction_interval"]
        },
        "lower": { "type": "number" },
        "upper": { "type": "number" },
        "value": { "type": "number" },
        "confidence": { "type": "number" },
        "n": { "type": "integer" }
      }
    },

    "AxisSpec": {
      "type": "object",
      "properties": {
        "label": { "type": "string" },
        "unit": { "type": "string" },
        "scale": { "enum": ["linear", "log", "sqrt", "time"] },
        "domain": { "type": "array", "items": { "type": "number" }, "minItems": 2, "maxItems": 2 },
        "ticks": { "type": "array", "items": { "type": "number" } }
      }
    },

    "ScaleSpec": {
      "type": "object",
      "properties": {
        "domain": { "type": "string" },
        "baseUnit": { "type": "string" },
        "magnitude": { "type": "number" },
        "referenceSize": { "type": "string" }
      }
    },

    "SourceRef": {
      "type": "object",
      "properties": {
        "page": { "type": "integer" },
        "figure": { "type": "string" },
        "section": { "type": "string" },
        "verbatimQuote": { "type": "string" },
        "confidence": { "enum": ["high", "medium", "inference"] },
        "coordinates": {
          "type": "object",
          "properties": {
            "x": { "type": "number" },
            "y": { "type": "number" },
            "width": { "type": "number" },
            "height": { "type": "number" }
          }
        },
        "triangulation": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "type": { "type": "string" },
              "ref": { "type": "string" },
              "page": { "type": "integer" }
            }
          }
        }
      }
    },

    "NarrativeLink": {
      "type": "object",
      "properties": {
        "sectionId": { "type": "string" },
        "triggerOnScroll": { "type": "boolean" },
        "highlightElements": { "type": "array", "items": { "type": "string" } }
      }
    }
  }
}
```

### 4.2 Schematic Diagram Schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "title": "SchematicDiagramSchema",
  "required": ["type", "entities", "relationships"],
  "properties": {
    "type": { "const": "schematic" },

    "entities": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "label", "type"],
        "properties": {
          "id": { "type": "string" },
          "label": { "type": "string" },
          "type": {
            "enum": ["process", "structure", "molecule", "cell", "organ",
                     "concept", "input", "output", "intermediate"]
          },
          "position": {
            "type": "object",
            "properties": {
              "x": { "type": "number" },
              "y": { "type": "number" }
            }
          },
          "size": { "enum": ["small", "medium", "large"] },
          "color": { "type": "string" },
          "icon": { "type": "string" },
          "description": { "type": "string" },
          "source": { "$ref": "#/$defs/SourceRef" }
        }
      }
    },

    "relationships": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["from", "to", "type"],
        "properties": {
          "from": { "type": "string" },
          "to": { "type": "string" },
          "type": {
            "enum": ["activates", "inhibits", "converts", "contains",
                     "produces", "requires", "regulates", "interacts"]
          },
          "label": { "type": "string" },
          "weight": { "type": "number" },
          "style": { "enum": ["solid", "dashed", "dotted"] },
          "bidirectional": { "type": "boolean" },
          "source": { "$ref": "#/$defs/SourceRef" }
        }
      }
    },

    "layout": {
      "type": "object",
      "properties": {
        "algorithm": { "enum": ["force", "hierarchical", "circular", "manual"] },
        "direction": { "enum": ["TB", "BT", "LR", "RL"] },
        "spacing": { "type": "number" }
      }
    },

    "groups": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": { "type": "string" },
          "label": { "type": "string" },
          "entities": { "type": "array", "items": { "type": "string" } },
          "color": { "type": "string" }
        }
      }
    },

    "scale": { "$ref": "#/$defs/ScaleSpec" },
    "source": { "$ref": "#/$defs/SourceRef" },
    "narrative": { "$ref": "#/$defs/NarrativeLink" }
  }
}
```

### 4.3 Mathematical Model Schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "title": "MathematicalModelSchema",
  "required": ["type", "equations", "parameters"],
  "properties": {
    "type": { "const": "mathematical_model" },

    "equations": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "latex"],
        "properties": {
          "id": { "type": "string" },
          "latex": { "type": "string" },
          "code": { "type": "string" },
          "description": { "type": "string" },
          "type": { "enum": ["definition", "constraint", "objective", "dynamics"] },
          "source": { "$ref": "#/$defs/SourceRef" }
        }
      }
    },

    "parameters": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["symbol", "name"],
        "properties": {
          "symbol": { "type": "string" },
          "name": { "type": "string" },
          "unit": { "type": "string" },
          "range": {
            "type": "array",
            "items": { "type": "number" },
            "minItems": 2,
            "maxItems": 2
          },
          "default": { "type": "number" },
          "step": { "type": "number" },
          "type": { "enum": ["free", "fixed", "derived"] },
          "description": { "type": "string" },
          "uncertainty": { "$ref": "#/$defs/UncertaintySpec" },
          "source": { "$ref": "#/$defs/SourceRef" }
        }
      }
    },

    "solver": {
      "type": "object",
      "properties": {
        "type": { "enum": ["algebraic", "ode", "pde", "optimization", "stochastic"] },
        "method": { "type": "string" },
        "initialConditions": { "type": "object" },
        "timespan": {
          "type": "array",
          "items": { "type": "number" },
          "minItems": 2,
          "maxItems": 2
        }
      }
    },

    "outputs": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "variable": { "type": "string" },
          "label": { "type": "string" },
          "unit": { "type": "string" },
          "visualization": { "enum": ["line", "phase", "heatmap", "surface"] }
        }
      }
    },

    "thresholds": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "value": { "type": "number" },
          "label": { "type": "string" },
          "color": { "type": "string" },
          "condition": { "type": "string" }
        }
      }
    },

    "source": { "$ref": "#/$defs/SourceRef" },
    "narrative": { "$ref": "#/$defs/NarrativeLink" }
  }
}
```

### 4.4 Temporal Sequence Schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "title": "TemporalSequenceSchema",
  "required": ["type", "keyframes", "duration"],
  "properties": {
    "type": { "const": "temporal_sequence" },

    "keyframes": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["time", "state"],
        "properties": {
          "time": { "type": "number" },
          "label": { "type": "string" },
          "description": { "type": "string" },
          "state": {
            "type": "object",
            "additionalProperties": true
          },
          "transitions": {
            "type": "object",
            "properties": {
              "duration": { "type": "number" },
              "easing": { "type": "string" }
            }
          },
          "source": { "$ref": "#/$defs/SourceRef" }
        }
      }
    },

    "duration": {
      "type": "object",
      "properties": {
        "total": { "type": "number" },
        "unit": { "enum": ["ms", "s", "min", "h", "day", "frame"] },
        "realTime": { "type": "boolean" }
      }
    },

    "controls": {
      "type": "object",
      "properties": {
        "playPause": { "type": "boolean", "default": true },
        "scrubber": { "type": "boolean", "default": true },
        "speedControl": { "type": "boolean", "default": false },
        "stepButtons": { "type": "boolean", "default": false },
        "loop": { "type": "boolean", "default": false },
        "autoplay": { "type": "boolean", "default": false }
      }
    },

    "events": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "time": { "type": "number" },
          "type": { "enum": ["trigger", "pause", "annotation", "branch"] },
          "action": { "type": "string" },
          "condition": { "type": "string" }
        }
      }
    },

    "tracks": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": { "type": "string" },
          "name": { "type": "string" },
          "type": { "enum": ["animation", "audio", "data", "annotation"] },
          "data": { "type": "array" }
        }
      }
    },

    "scale": { "$ref": "#/$defs/ScaleSpec" },
    "source": { "$ref": "#/$defs/SourceRef" },
    "narrative": { "$ref": "#/$defs/NarrativeLink" }
  }
}
```

---

## 5. Scale & Unit Manager

### Full TypeScript Interface

```typescript
// ============================================================================
// SCALE MANAGER - Core unit normalization and semantic zoom system
// ============================================================================

/**
 * Scientific domains with their characteristic scales
 */
export type ScaleDomain =
  | 'molecular'    // 10^-12 to 10^-9 m (pm to nm)
  | 'cellular'     // 10^-9 to 10^-6 m (nm to μm)
  | 'tissue'       // 10^-6 to 10^-3 m (μm to mm)
  | 'organism'     // 10^-3 to 10^0 m (mm to m)
  | 'population'   // 10^0 to 10^3 m (m to km)
  | 'planetary'    // 10^3 to 10^11 m (km to AU)
  | 'cosmological' // 10^16 to 10^26 m (ly to Gpc)
  | 'temporal'     // Time-based scales
  | 'genomic'      // Sequence-based scales (bp to Gb)
  | 'custom';      // User-defined

/**
 * Unit system definitions
 */
export interface UnitSystem {
  name: string;
  baseUnit: string;
  prefixes: Map<string, number>;  // e.g., 'μ' -> 1e-6
  aliases: Map<string, string>;   // e.g., 'micron' -> 'μm'
}

/**
 * Predefined unit systems
 */
export const UNIT_SYSTEMS: Record<string, UnitSystem> = {
  SI_LENGTH: {
    name: 'SI Length',
    baseUnit: 'm',
    prefixes: new Map([
      ['Y', 1e24], ['Z', 1e21], ['E', 1e18], ['P', 1e15], ['T', 1e12],
      ['G', 1e9], ['M', 1e6], ['k', 1e3], ['h', 1e2], ['da', 1e1],
      ['d', 1e-1], ['c', 1e-2], ['m', 1e-3], ['μ', 1e-6], ['n', 1e-9],
      ['p', 1e-12], ['f', 1e-15], ['a', 1e-18]
    ]),
    aliases: new Map([
      ['micron', 'μm'], ['angstrom', 'Å'], ['nanometer', 'nm']
    ])
  },

  SI_TIME: {
    name: 'SI Time',
    baseUnit: 's',
    prefixes: new Map([
      ['h', 3600], ['min', 60], ['ms', 1e-3], ['μs', 1e-6], ['ns', 1e-9]
    ]),
    aliases: new Map([
      ['hour', 'h'], ['minute', 'min'], ['second', 's'], ['millisecond', 'ms']
    ])
  },

  GENOMIC: {
    name: 'Genomic',
    baseUnit: 'bp',
    prefixes: new Map([
      ['G', 1e9], ['M', 1e6], ['k', 1e3]
    ]),
    aliases: new Map([
      ['basepair', 'bp'], ['kilobase', 'kb'], ['megabase', 'Mb']
    ])
  }
};

/**
 * Domain-specific scale characteristics
 */
export interface DomainConfig {
  domain: ScaleDomain;
  minMagnitude: number;     // Smallest sensible value (log10)
  maxMagnitude: number;     // Largest sensible value (log10)
  baseUnit: string;
  typicalUnits: string[];
  semanticLevels: SemanticLevel[];
  referenceObjects: ReferenceObject[];
}

/**
 * Semantic zoom level definition
 */
export interface SemanticLevel {
  id: string;
  name: string;
  minZoom: number;          // Minimum zoom to show this level
  maxZoom: number;          // Maximum zoom for this level
  detailLevel: 'schematic' | 'simplified' | 'detailed' | 'atomic';
  visibleElements: string[];
  hiddenElements: string[];
  labelDensity: 'sparse' | 'normal' | 'dense';
  description: string;
}

/**
 * Reference objects for scale comprehension
 */
export interface ReferenceObject {
  name: string;
  size: number;
  unit: string;
  domain: ScaleDomain;
  icon?: string;
}

/**
 * Scale context provided to child components
 */
export interface ScaleContext {
  // Current configuration
  domain: ScaleDomain;
  baseUnit: string;
  renderScale: number;      // Pixels per base unit
  zoomLevel: number;

  // Semantic state
  currentSemanticLevel: SemanticLevel | null;

  // Conversion functions
  toPixels: (value: number, unit?: string) => number;
  fromPixels: (pixels: number, unit?: string) => number;
  convert: (value: number, fromUnit: string, toUnit: string) => number;

  // Scale bar generation
  getScaleBar: () => ScaleBarSpec;

  // Reference objects for current scale
  getReferences: () => ReferenceObject[];

  // Validation
  isValidForDomain: (value: number, unit: string) => ValidationResult;
}

/**
 * Scale bar specification
 */
export interface ScaleBarSpec {
  length: number;           // Pixel length
  value: number;            // Real-world value
  unit: string;             // Display unit
  label: string;            // Formatted label
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

/**
 * Validation result for scale checks
 */
export interface ValidationResult {
  valid: boolean;
  warnings: string[];
  errors: string[];
  suggestions: string[];
}

// ============================================================================
// IMPLEMENTATION
// ============================================================================

/**
 * Detect appropriate domain based on value and unit
 */
export function detectDomain(value: number, unit: string): ScaleDomain {
  const normalizedValue = normalizeToSI(value, unit);

  // Length-based domains
  if (isLengthUnit(unit)) {
    if (normalizedValue < 1e-9) return 'molecular';
    if (normalizedValue < 1e-6) return 'cellular';
    if (normalizedValue < 1e-3) return 'tissue';
    if (normalizedValue < 1e3) return 'organism';
    if (normalizedValue < 1e9) return 'planetary';
    return 'cosmological';
  }

  // Time-based domain
  if (isTimeUnit(unit)) return 'temporal';

  // Genomic domain
  if (isGenomicUnit(unit)) return 'genomic';

  return 'custom';
}

/**
 * Normalize value to SI base unit
 */
export function normalizeToSI(value: number, unit: string): number {
  // Find appropriate unit system
  for (const system of Object.values(UNIT_SYSTEMS)) {
    const resolvedUnit = system.aliases.get(unit) || unit;
    const prefix = resolvedUnit.slice(0, -system.baseUnit.length);
    const multiplier = system.prefixes.get(prefix);

    if (multiplier !== undefined) {
      return value * multiplier;
    }
  }

  // Handle common special cases
  const specialUnits: Record<string, number> = {
    'Å': 1e-10,      // Angstrom to meters
    'ly': 9.461e15,  // Light year to meters
    'AU': 1.496e11,  // Astronomical unit to meters
    'pc': 3.086e16,  // Parsec to meters
  };

  if (specialUnits[unit]) {
    return value * specialUnits[unit];
  }

  return value; // Return as-is if unknown
}

/**
 * Format value with appropriate unit for display
 */
export function formatWithUnit(
  value: number,
  baseUnit: string,
  options: { precision?: number; forceUnit?: string } = {}
): string {
  const { precision = 2, forceUnit } = options;

  if (forceUnit) {
    const converted = convertUnit(value, baseUnit, forceUnit);
    return `${converted.toFixed(precision)} ${forceUnit}`;
  }

  // Auto-select best unit based on magnitude
  const magnitude = Math.log10(Math.abs(value));
  const prefixes = [
    { prefix: 'G', exp: 9 },
    { prefix: 'M', exp: 6 },
    { prefix: 'k', exp: 3 },
    { prefix: '', exp: 0 },
    { prefix: 'm', exp: -3 },
    { prefix: 'μ', exp: -6 },
    { prefix: 'n', exp: -9 },
    { prefix: 'p', exp: -12 },
  ];

  for (const { prefix, exp } of prefixes) {
    if (magnitude >= exp - 1) {
      const displayValue = value / Math.pow(10, exp);
      return `${displayValue.toFixed(precision)} ${prefix}${baseUnit}`;
    }
  }

  return `${value.toExponential(precision)} ${baseUnit}`;
}

/**
 * Convert between units
 */
export function convertUnit(value: number, fromUnit: string, toUnit: string): number {
  const siValue = normalizeToSI(value, fromUnit);
  const toMultiplier = normalizeToSI(1, toUnit);
  return siValue / toMultiplier;
}

/**
 * Generate appropriate scale bar for current view
 */
export function generateScaleBar(
  viewWidth: number,
  renderScale: number,  // pixels per base unit
  baseUnit: string
): ScaleBarSpec {
  // Target scale bar width: 10-20% of view width
  const targetWidth = viewWidth * 0.15;
  const targetRealSize = targetWidth / renderScale;

  // Round to nice number
  const magnitude = Math.floor(Math.log10(targetRealSize));
  const normalized = targetRealSize / Math.pow(10, magnitude);

  let niceValue: number;
  if (normalized < 1.5) niceValue = 1;
  else if (normalized < 3.5) niceValue = 2;
  else if (normalized < 7.5) niceValue = 5;
  else niceValue = 10;

  const realSize = niceValue * Math.pow(10, magnitude);
  const pixelLength = realSize * renderScale;

  const formatted = formatWithUnit(realSize, baseUnit);

  return {
    length: pixelLength,
    value: realSize,
    unit: baseUnit,
    label: formatted,
    position: 'bottom-right'
  };
}

/**
 * Validate that visualization is appropriate for scale
 */
export function validateScale(
  elements: Array<{ size: number; unit: string; detailLevel: string }>,
  currentZoom: number,
  domain: ScaleDomain
): ValidationResult {
  const result: ValidationResult = {
    valid: true,
    warnings: [],
    errors: [],
    suggestions: []
  };

  for (const element of elements) {
    const siSize = normalizeToSI(element.size, element.unit);
    const elementDomain = detectDomain(siSize, 'm');

    // Check if element domain matches view domain
    if (elementDomain !== domain) {
      if (Math.abs(getDomainOrder(elementDomain) - getDomainOrder(domain)) > 2) {
        result.errors.push(
          `Element (${element.size} ${element.unit}) is ${elementDomain} scale, ` +
          `but view is ${domain} scale. This may cause visual hallucination.`
        );
        result.valid = false;
      } else {
        result.warnings.push(
          `Element (${element.size} ${element.unit}) spans different scale domain.`
        );
      }
    }

    // Check detail level vs zoom
    if (element.detailLevel === 'atomic' && currentZoom < 5) {
      result.warnings.push(
        `Atomic detail shown at low zoom. Consider using schematic at this scale.`
      );
    }
  }

  return result;
}

// Helper functions
function isLengthUnit(unit: string): boolean {
  return ['m', 'nm', 'μm', 'mm', 'cm', 'km', 'Å', 'pm', 'fm'].some(
    u => unit.endsWith(u)
  );
}

function isTimeUnit(unit: string): boolean {
  return ['s', 'ms', 'μs', 'ns', 'min', 'h', 'day', 'year'].some(
    u => unit.endsWith(u) || unit === u
  );
}

function isGenomicUnit(unit: string): boolean {
  return ['bp', 'kb', 'Mb', 'Gb'].includes(unit);
}

function getDomainOrder(domain: ScaleDomain): number {
  const order: Record<ScaleDomain, number> = {
    molecular: 0, cellular: 1, tissue: 2, organism: 3,
    population: 4, planetary: 5, cosmological: 6,
    temporal: -1, genomic: -1, custom: -1
  };
  return order[domain];
}

// ============================================================================
// REACT HOOK
// ============================================================================

/**
 * React hook for accessing scale context
 */
export function useScale(): ScaleContext {
  const context = React.useContext(ScaleContext);
  if (!context) {
    throw new Error('useScale must be used within a ScaleManager');
  }
  return context;
}

/**
 * React hook for semantic zoom state
 */
export function useSemanticZoom(levels: SemanticLevel[], zoomLevel: number) {
  const currentLevel = React.useMemo(() => {
    return levels.find(
      level => zoomLevel >= level.minZoom && zoomLevel <= level.maxZoom
    ) || null;
  }, [levels, zoomLevel]);

  const isTransitioning = React.useMemo(() => {
    if (!currentLevel) return false;
    const threshold = 0.1;
    return (
      Math.abs(zoomLevel - currentLevel.minZoom) < threshold ||
      Math.abs(zoomLevel - currentLevel.maxZoom) < threshold
    );
  }, [currentLevel, zoomLevel]);

  return { currentLevel, isTransitioning };
}
```

---

## 6. Gap Analysis

### Current Capabilities vs. Domain Requirements

| Capability | Current | Genomics | Astrophysics | Social Science | Climate | Neuroscience |
|------------|---------|----------|--------------|----------------|---------|--------------|
| **2D Diagrams** | ✅ Full | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Process Flow** | ✅ Full | ✅ | ⚠️ Partial | ✅ | ⚠️ Partial | ✅ |
| **Cyclic Flow** | ✅ Full | ⚠️ Partial | ⚠️ Partial | ✅ | ✅ | ⚠️ Partial |
| **Comparison Toggle** | ✅ Full | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Equation Sandbox** | ✅ Full | ⚠️ Partial | ✅ | ⚠️ Partial | ✅ | ✅ |
| **Variable Slider** | ✅ Full | ✅ | ✅ | ✅ | ✅ | ✅ |
| **3D Volumes** | ❌ Missing | ⚠️ Partial | 🔴 **Critical** | ❌ | 🔴 **Critical** | 🔴 **Critical** |
| **Time Series** | ⚠️ Basic | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Network Graphs** | ⚠️ Basic | 🔴 **Critical** | ⚠️ Partial | 🔴 **Critical** | ⚠️ Partial | 🔴 **Critical** |
| **Geographic Maps** | ❌ Missing | ❌ | ❌ | 🔴 **Critical** | 🔴 **Critical** | ⚠️ Partial |
| **1D Track Viewer** | ❌ Missing | 🔴 **Critical** | ❌ | ❌ | ❌ | ❌ |
| **Sankey/Flow** | ❌ Missing | ⚠️ Partial | ❌ | 🔴 **Critical** | ✅ | ⚠️ Partial |
| **Vector Fields** | ❌ Missing | ❌ | 🔴 **Critical** | ❌ | 🔴 **Critical** | ⚠️ Partial |
| **Heatmaps** | ⚠️ Basic | 🔴 **Critical** | ✅ | ✅ | ✅ | 🔴 **Critical** |
| **Statistical Plots** | ⚠️ Basic | ✅ | ✅ | 🔴 **Critical** | ✅ | ✅ |
| **Error Bars/Uncertainty** | ⚠️ Basic | ✅ | ✅ | 🔴 **Critical** | ✅ | ✅ |
| **Molecular Structure** | ✅ Full | 🔴 **Critical** | ❌ | ❌ | ❌ | ⚠️ Partial |
| **Scale Manager** | ❌ Missing | ✅ | 🔴 **Critical** | ✅ | 🔴 **Critical** | ✅ |
| **Narrative Scroll** | ❌ Missing | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Semantic Zoom** | ❌ Missing | ⚠️ Partial | 🔴 **Critical** | ⚠️ Partial | ⚠️ Partial | 🔴 **Critical** |

**Legend:**
- ✅ = Fully supported / Not needed for domain
- ⚠️ = Partial support / Nice to have
- 🔴 = Missing and Critical for domain
- ❌ = Missing / Not applicable

### Domain-Specific Recommendations

#### Genomics
| Priority | Component | Use Case | Effort |
|----------|-----------|----------|--------|
| 1 | TrackViewer | Genome browser, ChIP-seq visualization | L |
| 2 | NetworkGraph | Protein interactions, gene networks | L |
| 3 | HeatmapGrid | Expression matrices, correlation | M |
| 4 | SequenceViewer | Alignment visualization | M |
| 5 | PhylogeneticTree | Evolutionary relationships | M |

#### Astrophysics
| Priority | Component | Use Case | Effort |
|----------|-----------|----------|--------|
| 1 | VolumeRenderer | 3D simulation data, galaxy clusters | XL |
| 2 | VectorField | Magnetic fields, velocity fields | L |
| 3 | ScaleManager | AU to parsec visualization | M |
| 4 | SpectralPlot | Emission/absorption spectra | M |
| 5 | SemanticZoom | Star to galaxy scale transitions | L |

#### Social Science
| Priority | Component | Use Case | Effort |
|----------|-----------|----------|--------|
| 1 | GeoMap | Demographic mapping, survey results | L |
| 2 | SankeyDiagram | Flow visualization, transitions | M |
| 3 | NetworkGraph | Social networks, citation analysis | L |
| 4 | UncertaintyGlyph | Survey confidence intervals | M |
| 5 | DemographicPyramid | Age/gender distributions | S |

#### Climate Science
| Priority | Component | Use Case | Effort |
|----------|-----------|----------|--------|
| 1 | GeoMap | Temperature anomalies, precipitation | L |
| 2 | VectorField | Wind patterns, ocean currents | L |
| 3 | ContourMap | Isobars, isotherms | M |
| 4 | TemporalGeoMap | Climate change over time | L |
| 5 | VolumeRenderer | Atmospheric data | XL |

#### Neuroscience
| Priority | Component | Use Case | Effort |
|----------|-----------|----------|--------|
| 1 | NetworkGraph | Neural circuits, connectomes | L |
| 2 | HeatmapGrid | fMRI activation, connectivity matrices | M |
| 3 | VolumeRenderer | Brain atlases, 3D reconstruction | XL |
| 4 | TraceViewer | Electrophysiology, calcium imaging | M |
| 5 | SemanticZoom | Synapse to brain region | L |

---

## 7. Implementation Roadmap

### Phase 1: Data Kernel (Foundation) - Weeks 1-3

**Goal:** Establish the core data infrastructure that all components depend on.

- [ ] **1.1 Universal Measurement Schema** (Week 1)
  - [ ] Define TypeScript interfaces for all data types
  - [ ] Implement uncertainty representation schema
  - [ ] Create JSON Schema validators
  - [ ] Write unit tests for schema validation

- [ ] **1.2 Scale & Unit Manager** (Week 1-2)
  - [ ] Implement unit conversion system
  - [ ] Add domain detection logic
  - [ ] Create semantic zoom level definitions
  - [ ] Build scale bar generator
  - [ ] Create React context provider

- [ ] **1.3 Enhanced Source Registry** (Week 2-3)
  - [ ] Extend existing source tracing with coordinates
  - [ ] Implement triangulation verification
  - [ ] Add confidence scoring system
  - [ ] Create source linking UI components

**Deliverables:**
- `src/lib/scaleManager.ts`
- `src/lib/unitConversion.ts`
- `src/lib/schemas/*.json`
- Updated `src/lib/vizSchema.js`

### Phase 2: Primitive Expansion - Weeks 4-6

**Goal:** Build the atomic components needed by all composite visualizations.

- [ ] **2.1 Uncertainty Primitives** (Week 4)
  - [ ] UncertaintyGlyph component
  - [ ] ConfidenceBand component
  - [ ] SignificanceMarker component
  - [ ] MissingDataPlaceholder component

- [ ] **2.2 Data Primitives** (Week 4-5)
  - [ ] AxisSystem component (x, y, polar)
  - [ ] Legend component (categorical, continuous)
  - [ ] GridLines component
  - [ ] DataMarker component (multiple shapes)

- [ ] **2.3 Interactive Controls** (Week 5-6)
  - [ ] TimelineScrubber component
  - [ ] RangeSelector component
  - [ ] PlayPauseButton component
  - [ ] SearchFilter component

- [ ] **2.4 Behavioral Wrappers** (Week 6)
  - [ ] HoverHighlight wrapper
  - [ ] TooltipTrigger wrapper
  - [ ] FocusRing wrapper
  - [ ] AnimationTransition wrapper

**Deliverables:**
- `src/components/viz/primitives/UncertaintyGlyph.jsx`
- `src/components/viz/primitives/AxisSystem.jsx`
- `src/components/viz/primitives/TimelineScrubber.jsx`
- `src/components/viz/behaviors/*.jsx`

### Phase 3: Core Composites - Weeks 7-10

**Goal:** Build the most universally-needed composite components.

- [ ] **3.1 DataTable** (Week 7)
  - [ ] Sortable columns
  - [ ] Filterable data
  - [ ] Uncertainty display
  - [ ] Export functionality

- [ ] **3.2 ScatterPlot + BoxPlot** (Week 7-8)
  - [ ] Full axis support
  - [ ] Error bar integration
  - [ ] Multiple series
  - [ ] Trend lines

- [ ] **3.3 HeatmapGrid** (Week 8-9)
  - [ ] Color scale options
  - [ ] Clustering support
  - [ ] Row/column labels
  - [ ] Zoom and pan

- [ ] **3.4 NetworkGraph** (Week 9-10)
  - [ ] Force-directed layout
  - [ ] Node/edge styling
  - [ ] Interactive filtering
  - [ ] Export to standard formats

**Deliverables:**
- `src/components/viz/composites/DataTable.jsx`
- `src/components/viz/composites/ScatterPlot.jsx`
- `src/components/viz/composites/HeatmapGrid.jsx`
- `src/components/viz/composites/NetworkGraph.jsx`

### Phase 4: Narrative Layer - Weeks 11-13

**Goal:** Enable scroll-driven storytelling and guided exploration.

- [ ] **4.1 NarrativeController** (Week 11-12)
  - [ ] Section state management
  - [ ] Scroll position tracking
  - [ ] Visualization state binding
  - [ ] Transition choreography

- [ ] **4.2 SemanticZoomContainer** (Week 12-13)
  - [ ] Zoom level tracking
  - [ ] Layer visibility management
  - [ ] Smooth transitions
  - [ ] Detail level indicators

- [ ] **4.3 ProgressTracker** (Week 13)
  - [ ] Section dots
  - [ ] Time estimates
  - [ ] Navigation shortcuts
  - [ ] Completion tracking

**Deliverables:**
- `src/components/narrative/NarrativeController.jsx`
- `src/components/narrative/SemanticZoomContainer.jsx`
- `src/components/narrative/ProgressTracker.jsx`

### Phase 5: Domain-Specific Components - Weeks 14-18

**Goal:** Add specialized components for key scientific domains.

- [ ] **5.1 TrackViewer (Genomics)** (Week 14-15)
  - [ ] Coordinate system
  - [ ] Multiple track types
  - [ ] Pan/zoom navigation
  - [ ] Region selection

- [ ] **5.2 VectorField (Physics/Climate)** (Week 15-16)
  - [ ] Arrow rendering
  - [ ] Streamlines
  - [ ] Particle animation
  - [ ] Magnitude coloring

- [ ] **5.3 GeoMap (Geography)** (Week 16-17)
  - [ ] Base map integration
  - [ ] Choropleth layers
  - [ ] Point/cluster layers
  - [ ] Projection options

- [ ] **5.4 SankeyDiagram (Flows)** (Week 17-18)
  - [ ] Node/link layout
  - [ ] Flow magnitude
  - [ ] Interactive highlighting
  - [ ] Multi-level support

**Deliverables:**
- `src/components/viz/domain/TrackViewer.jsx`
- `src/components/viz/domain/VectorField.jsx`
- `src/components/viz/domain/GeoMap.jsx`
- `src/components/viz/domain/SankeyDiagram.jsx`

### Phase 6: AI Pipeline Enhancement - Weeks 19-22

**Goal:** Improve automated figure-to-visualization conversion.

- [ ] **6.1 OCR-to-Data Pipeline** (Week 19-20)
  - [ ] Figure segmentation
  - [ ] Axis detection
  - [ ] Data point extraction
  - [ ] Confidence scoring

- [ ] **6.2 Improved Equation Parsing** (Week 20-21)
  - [ ] LaTeX to AST
  - [ ] Variable identification
  - [ ] Range inference
  - [ ] Interactive generation

- [ ] **6.3 Cross-Domain Concept Extraction** (Week 21-22)
  - [ ] Domain detection
  - [ ] Concept mapping
  - [ ] Visualization recommendation
  - [ ] Validation rules

**Deliverables:**
- `src/agents/OCRAgent.js`
- `src/lib/equationParser.ts`
- `src/agents/ConceptExtractor.js`

---

## Appendix A: File Structure

```
src/
├── lib/
│   ├── scaleManager.ts           # NEW: Scale & unit management
│   ├── unitConversion.ts         # NEW: Unit conversion utilities
│   ├── schemas/                  # NEW: JSON Schema definitions
│   │   ├── experimental-plot.json
│   │   ├── schematic.json
│   │   ├── mathematical-model.json
│   │   └── temporal-sequence.json
│   ├── vizSchema.js              # EXISTING: Enhanced with new types
│   ├── visualizationTemplates.js # EXISTING: Extended templates
│   ├── eventBus.js               # EXISTING: Agent communication
│   ├── knowledgeGraph.js         # EXISTING: Concept extraction
│   └── triangulation.js          # EXISTING: Source verification
│
├── components/
│   ├── viz/
│   │   ├── primitives/
│   │   │   ├── VariableSlider.jsx      # EXISTING
│   │   │   ├── ProcessFlow.jsx         # EXISTING
│   │   │   ├── ComparisonToggle.jsx    # EXISTING
│   │   │   ├── EquationSandbox.jsx     # EXISTING
│   │   │   ├── DataPoint.jsx           # EXISTING
│   │   │   ├── UncertaintyGlyph.jsx    # NEW
│   │   │   ├── AxisSystem.jsx          # NEW
│   │   │   ├── Legend.jsx              # NEW
│   │   │   ├── TimelineScrubber.jsx    # NEW
│   │   │   └── index.js
│   │   │
│   │   ├── behaviors/                  # NEW: Behavioral wrappers
│   │   │   ├── HoverHighlight.jsx
│   │   │   ├── TooltipTrigger.jsx
│   │   │   ├── AnimationTransition.jsx
│   │   │   └── index.js
│   │   │
│   │   ├── composites/                 # NEW: Composite components
│   │   │   ├── DataTable.jsx
│   │   │   ├── ScatterPlot.jsx
│   │   │   ├── BoxPlot.jsx
│   │   │   ├── HeatmapGrid.jsx
│   │   │   ├── NetworkGraph.jsx
│   │   │   └── index.js
│   │   │
│   │   ├── domain/                     # NEW: Domain-specific
│   │   │   ├── TrackViewer.jsx
│   │   │   ├── VectorField.jsx
│   │   │   ├── GeoMap.jsx
│   │   │   ├── SankeyDiagram.jsx
│   │   │   └── index.js
│   │   │
│   │   └── index.js                    # Main export
│   │
│   └── narrative/                      # NEW: Narrative layer
│       ├── NarrativeController.jsx
│       ├── SemanticZoomContainer.jsx
│       ├── ScrollSync.jsx
│       ├── ProgressTracker.jsx
│       └── index.js
│
├── agents/
│   ├── BaseAgent.js              # EXISTING
│   ├── ExtractorAgent.js         # EXISTING
│   ├── AnalyzerAgent.js          # EXISTING
│   ├── VisualizerAgent.js        # EXISTING
│   ├── ValidatorAgent.js         # EXISTING
│   ├── QualityAgent.js           # EXISTING
│   ├── RepairAgent.js            # EXISTING
│   ├── OrchestratorAgent.js      # EXISTING
│   ├── OCRAgent.js               # NEW: Figure data extraction
│   └── index.js
│
└── data/
    ├── panel*.json               # EXISTING: Panel data
    ├── domains/                  # NEW: Domain configurations
    │   ├── genomics.json
    │   ├── astrophysics.json
    │   ├── climate.json
    │   └── neuroscience.json
    └── references/               # NEW: Reference objects
        └── scale-references.json
```

---

## Appendix B: Success Metrics

| Metric | Current | Target | Measurement |
|--------|---------|--------|-------------|
| Figure types renderable | ~5 | 80%+ of Nature/Science figures | Manual audit of 100 papers |
| Time to new paper viz | ~2 weeks | <1 day | Development time tracking |
| Domain coverage | 1 (biology) | 5+ domains | Supported component inventory |
| Uncertainty representation | Basic | First-class | All data components support error bars |
| Scale accuracy | None | 100% | Automated scale bar validation |
| Source traceability | 70% | 100% | Audit of generated visualizations |
| Narrative sync | None | Full scroll-sync | Feature completion |
| Complexity levels | 3 | 3 (maintained) | All components support all levels |

---

## Appendix C: Technology Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Rendering | SVG + Canvas hybrid | SVG for interactivity, Canvas for high-density |
| State management | React Context + EventBus | Existing pattern, proven at scale |
| Animation | Framer Motion | Declarative, spring physics, gesture support |
| Map tiles | MapLibre GL | Open source, vector tiles, WebGL |
| 3D rendering | Three.js (future) | Industry standard, good React integration |
| Charts | Custom (D3 utilities) | Full control over scientific accuracy |
| Testing | Vitest + Testing Library | Fast, compatible with existing setup |

---

*Document generated by Principal Software Architect analysis of mito-pearling-viz codebase.*

*Last updated: 2026-01-23*
