/**
 * Agent Ecosystem v2 - Inter-Agent Schemas
 *
 * These schemas define the contracts between agents.
 * Each agent reads ONE schema, writes ONE schema.
 * Changing a schema is a breaking change - version accordingly.
 */

// ============================================================================
// SCALE & UNIT CONTEXT (flows through entire pipeline)
// ============================================================================

export interface ScaleContext {
  domain: 'atomic' | 'molecular' | 'cellular' | 'tissue' | 'organism' | 'population' | 'planetary' | 'cosmic';
  baseUnit: string;           // e.g., "nm", "μm", "km"
  magnitude: number;          // e.g., 1e-9 for nm
  renderScale: number;        // pixels per base unit at default zoom
  semanticLayers: SemanticLayer[];
}

export interface SemanticLayer {
  minZoom: number;
  maxZoom: number;
  visibleElements: string[];
  detailLevel: 'schematic' | 'simplified' | 'detailed' | 'atomic';
}

// ============================================================================
// UNCERTAINTY (first-class citizen in all data)
// ============================================================================

export interface Uncertainty {
  type: 'standard_error' | 'standard_deviation' | 'confidence_interval' | 'range' | 'unknown';
  value?: number;              // ± value for symmetric
  lower?: number;              // for asymmetric or CI
  upper?: number;
  confidence?: number;         // 0.95 for 95% CI
  n?: number;                  // sample size
  pValue?: number;
  significance?: '' | '*' | '**' | '***';
}

export interface MeasuredValue {
  value: number;
  unit: string;
  uncertainty?: Uncertainty;
  source: SourceRef;
}

export interface SourceRef {
  type: 'figure' | 'table' | 'text' | 'equation' | 'methods';
  reference: string;          // "Figure 4G", "Table 2", "Results, p.5"
  page?: number;
  verbatimQuote?: string;     // exact text from paper
  confidence: 'high' | 'medium' | 'inferred';
}

// ============================================================================
// SCHEMA 1: PaperInput (User → Extractor)
// ============================================================================

export interface PaperInput {
  type: 'pdf' | 'text' | 'url';
  content: string | ArrayBuffer;  // base64 for PDF, raw text, or URL
  metadata?: {
    title?: string;
    authors?: string[];
    doi?: string;
    journal?: string;
    year?: number;
  };
  options?: {
    extractFigures?: boolean;
    extractTables?: boolean;
    extractEquations?: boolean;
    targetPanelCount?: number;  // hint for chunker
  };
}

// ============================================================================
// SCHEMA 2: RawManifest (Extractor → Chunker)
// ============================================================================

export interface RawManifest {
  version: '2.0';
  extractedAt: string;        // ISO timestamp
  scaleContext: ScaleContext;

  metadata: {
    title: string;
    authors: string[];
    abstract: string;
    doi?: string;
    domain: string;           // detected: "cell_biology", "astrophysics", etc.
    keywords: string[];
  };

  sections: Section[];
  figures: Figure[];
  tables: Table[];
  equations: Equation[];
  variables: Variable[];      // all scientific variables found
  extractedData?: ExtractedData;  // Enriched programmatic extraction
}

// ============================================================================
// ENRICHED EXTRACTED DATA (programmatic extraction supplement)
// ============================================================================

export interface ExtractedData {
  numbers: ExtractedNumber[];
  statistics: ExtractedStatistics;
  biologicalEntities: BiologicalEntities;
  methods: ExtractedMethods;
  comparisons: ExtractedComparison[];
  variables: EnrichedVariable[];
  summary: {
    totalDataPoints: number;
    hasPValues: boolean;
    sampleSizes: number[];
    mainEntities: string[];
    techniques: string[];
  };
}

export interface ExtractedNumber {
  value: number;
  unit: string;
  type: 'percentage' | 'p-value' | 'sample-size' | 'concentration' | 'duration' | 'temperature' | 'fold-change' | 'dimension' | 'number';
  raw: string;
  context: string;
}

export interface ExtractedStatistics {
  pValues: { value: number; significant: boolean; context?: string }[];
  sampleSizes: number[];
  foldChanges: { value: number; direction: string; context?: string }[];
  means: { mean: number; sd: number; context?: string }[];
  confidenceIntervals?: { level: number; lower: number; upper: number }[];
}

export interface BiologicalEntities {
  cells: string[];
  proteins: string[];
  pathways: string[];
  molecules: string[];
  genes?: string[];
  organelles?: string[];
}

export interface ExtractedMethods {
  techniques: string[];
  equipment?: string[];
  procedures?: string[];
  conditions?: { value: string; context: string }[];
}

export interface ExtractedComparison {
  groupA: string;
  groupB: string;
  context?: string;
}

export interface EnrichedVariable {
  symbol: string;
  name: string;
  unit: string;
  values: number[];
  contexts: string[];
}

export interface Section {
  id: string;
  type: 'abstract' | 'introduction' | 'methods' | 'results' | 'discussion' | 'conclusion' | 'other';
  title: string;
  text: string;
  pageRange: [number, number];
  keyFindings: string[];      // extracted claims
}

export interface Figure {
  id: string;
  caption: string;
  page: number;
  type: 'micrograph' | 'graph' | 'schematic' | 'photo' | 'composite' | 'unknown';
  subFigures?: string[];      // ["A", "B", "C"]
  extractedData?: ExtractedDataPoint[];  // if OCR'd
  imageBase64?: string;       // for vision comparison
}

export interface Table {
  id: string;
  caption: string;
  page: number;
  headers: string[];
  rows: MeasuredValue[][];    // structured with units + uncertainty
}

export interface Equation {
  id: string;
  latex: string;
  description: string;
  variables: string[];        // referenced variable IDs
  source: SourceRef;
}

export interface Variable {
  id: string;
  symbol: string;             // "γ", "C", "P"
  name: string;               // "surface tension", "calcium concentration"
  unit: string;
  typicalRange?: [number, number];
  measuredValues: MeasuredValue[];
}

export interface ExtractedDataPoint {
  x: MeasuredValue;
  y: MeasuredValue;
  label?: string;
  series?: string;
}

// ============================================================================
// SCHEMA 3: Storyboard (Chunker → Architect)
// ============================================================================

export interface Storyboard {
  version: '2.0';
  chunkedAt: string;
  scaleContext: ScaleContext;  // passed through

  title: string;
  narrativeArc: NarrativeArc;
  beats: StoryBeat[];

  // Cross-references for the Architect
  availableFigures: string[];   // figure IDs
  availableEquations: string[]; // equation IDs
  availableVariables: string[]; // variable IDs
}

export interface NarrativeArc {
  hook: string;               // one-sentence "why care"
  tension: string;            // the scientific question
  resolution: string;         // the key finding
  implication: string;        // why it matters
}

export interface StoryBeat {
  id: string;
  order: number;
  type: 'hook' | 'context' | 'mechanism' | 'evidence' | 'result' | 'implication';

  // The story
  primaryClaim: string;       // one sentence
  supportingText: string;     // 2-3 sentences

  // Links to source material
  relatedSections: string[];  // section IDs
  relatedFigures: string[];   // figure IDs
  relatedEquations: string[]; // equation IDs
  keyVariables: string[];     // variable IDs

  // Complexity-specific content
  content: {
    simple: { headline: string; analogy?: string; emoji?: string };
    standard: { explanation: string; keyTerms: string[] };
    expert: { technicalDetail: string; caveats: string[]; citations: string[] };
  };

  // Hints for Architect (optional, Chunker can suggest)
  suggestedVizType?: string;
  suggestedInteraction?: string;
}

// ============================================================================
// SCHEMA 4: VizSpecs (Architect → Assembler)
// ============================================================================

export interface VizSpecs {
  version: '2.0';
  designedAt: string;
  scaleContext: ScaleContext;

  panels: PanelSpec[];
  sharedComponents: SharedComponent[];  // reused across panels
  transitions: TransitionSpec[];        // between panels
}

export interface PanelSpec {
  id: string;
  beatId: string;             // links to StoryBeat
  order: number;

  // Visual structure
  layout: 'single' | 'split' | 'grid' | 'overlay';
  primitives: PrimitiveInstance[];

  // Data bindings
  dataBindings: DataBinding[];

  // Interaction
  interactions: InteractionSpec[];

  // Complexity rendering
  complexityConfig: {
    simple: { visiblePrimitives: string[]; hideLabels: boolean };
    standard: { visiblePrimitives: string[]; showStats: boolean };
    expert: { visiblePrimitives: string[]; showAll: boolean };
  };
}

export interface PrimitiveInstance {
  id: string;
  type: string;               // from PrimitivesRegistry
  props: Record<string, any>;
  position: { x: number; y: number; width: number; height: number };
  zIndex: number;
}

export interface DataBinding {
  primitiveId: string;
  prop: string;
  source: 'variable' | 'equation' | 'figure' | 'static';
  sourceId: string;
  transform?: string;         // e.g., "normalize", "log", "percentage"
}

export interface InteractionSpec {
  trigger: 'hover' | 'click' | 'drag' | 'scroll' | 'slider';
  target: string;             // primitive ID
  action: 'highlight' | 'reveal' | 'animate' | 'update' | 'navigate';
  params: Record<string, any>;
}

export interface SharedComponent {
  id: string;
  type: string;
  props: Record<string, any>;
  usedInPanels: string[];
}

export interface TransitionSpec {
  from: string;               // panel ID
  to: string;                 // panel ID
  type: 'fade' | 'slide' | 'morph' | 'zoom';
  duration: number;           // ms
  easing: string;
}

// ============================================================================
// SCHEMA 5: FinalConfig (Assembler → Verifier / UI)
// ============================================================================

export interface FinalConfig {
  version: '2.0';
  assembledAt: string;
  scaleContext: ScaleContext;

  // Metadata for UI
  title: string;
  description: string;
  estimatedReadTime: number;  // minutes

  // Panels with full render specs
  panels: RenderedPanel[];

  // Scroll-based triggers
  scrollTriggers: ScrollTrigger[];

  // Semantic zoom configuration
  zoomConfig: ZoomConfig;

  // Preloaded data (denormalized for performance)
  data: {
    variables: Record<string, Variable>;
    equations: Record<string, Equation>;
  };
}

export interface RenderedPanel extends PanelSpec {
  // Additional render-ready data
  svgTemplate?: string;       // pre-rendered SVG if applicable
  animationKeyframes?: AnimationKeyframe[];
  accessibilityLabel: string;

  // Scroll position
  scrollStart: number;        // 0-1 normalized
  scrollEnd: number;
}

export interface ScrollTrigger {
  scrollPosition: number;     // 0-1
  panelId: string;
  action: 'enter' | 'exit' | 'progress';
  stateChange: {
    primitiveId: string;
    property: string;
    value: any;
  };
}

export interface ZoomConfig {
  levels: ZoomLevel[];
  defaultLevel: number;
  enablePinch: boolean;
  enableWheel: boolean;
}

export interface ZoomLevel {
  scale: number;
  complexity: 'simple' | 'standard' | 'expert';
  visibleLayers: string[];
}

export interface AnimationKeyframe {
  time: number;               // 0-1 normalized
  primitiveId: string;
  properties: Record<string, any>;
}

// ============================================================================
// SCHEMA 6: ValidationReport (Verifier → Repair / User)
// ============================================================================

export interface ValidationReport {
  version: '2.0';
  validatedAt: string;

  passed: boolean;
  overallScore: number;       // 0-100

  checks: ValidationCheck[];
  errors: ValidationError[];
  warnings: ValidationWarning[];

  // For repair agent
  suggestedFixes: SuggestedFix[];
}

export interface ValidationCheck {
  name: string;
  category: 'accuracy' | 'completeness' | 'rendering' | 'accessibility' | 'performance';
  passed: boolean;
  score: number;
  details: string;
}

export interface ValidationError {
  code: string;
  severity: 'critical' | 'major' | 'minor';
  panelId?: string;
  primitiveId?: string;
  message: string;
  expected?: any;
  actual?: any;
}

export interface ValidationWarning {
  code: string;
  panelId?: string;
  message: string;
  suggestion: string;
}

export interface SuggestedFix {
  errorCode: string;
  fixType: 'auto' | 'manual';
  description: string;
  patch?: {
    path: string;             // JSON path
    operation: 'replace' | 'add' | 'remove';
    value?: any;
  };
}

// ============================================================================
// PRIMITIVES REGISTRY (for Architect)
// ============================================================================

export interface PrimitiveDefinition {
  id: string;
  name: string;
  category: 'biological' | 'physical' | 'data' | 'layout' | 'interaction';
  description: string;

  // When to use this primitive
  triggers: string[];         // keywords that suggest this primitive

  // Required and optional props
  requiredProps: PropDefinition[];
  optionalProps: PropDefinition[];

  // What it can bind to
  dataBindable: boolean;
  animatable: boolean;

  // Complexity behavior
  complexityModes: ('simple' | 'standard' | 'expert')[];
}

export interface PropDefinition {
  name: string;
  type: 'number' | 'string' | 'boolean' | 'color' | 'array' | 'object';
  description: string;
  default?: any;
  constraints?: {
    min?: number;
    max?: number;
    enum?: any[];
  };
}
