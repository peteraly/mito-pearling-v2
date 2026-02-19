// Scientific Visualization Components
// Main export file for all visualization primitives, renderers, and utilities

// Schema and validation
export {
  validateVizSpec,
  sanitizeVizSpec,
  createDefaultSpec,
  VizTypes,
  VizSchema,
  // Phase 7: Advanced source tracing helpers
  createSourceRef,
  isRichSource,
  sourceToString,
  hasTriangulation,
  getSourceConfidence,
  getConfidenceColor,
  getConfidenceBgColor
} from '../../lib/vizSchema';

// Triangulation verification (Phase 7)
export {
  EvidenceTypes,
  TriangulationStatus,
  isTriangulated,
  getTriangulationStatus,
  createTriangulatedSource,
  findCorroboratingEvidence,
  validateTriangulation,
  enhanceWithTriangulation,
  calculateTriangulationScore,
  getTriangulationBadge
} from '../../lib/triangulation';

// Primitives - reusable interactive components
export { VariableSlider } from './primitives/VariableSlider';
export { DataPoint, DataBar } from './primitives/DataPoint';
export { ProcessFlow, CyclicProcessFlow } from './primitives/ProcessFlow';
export { ComparisonToggle } from './primitives/ComparisonToggle';
export { EquationSandbox, RayleighPlateauSandbox } from './primitives/EquationSandbox';

// Source traceability components (Phase 7: Enhanced with coordinates and triangulation)
export { SourceTrace, SourceTraceSvg, SourceList, ConfidenceLegend, default as SourceTraceDefault } from './SourceTrace';

// PDF viewer integration (Phase 7)
export { PDFViewer, SplitPDFView, PDFSourcePortal } from './PDFViewer';

// Confidence heatmap (Phase 7)
export {
  ConfidenceHeatmap,
  InlineConfidenceIndicator,
  PanelConfidenceSummary,
  ConfidenceOverlay
} from './ConfidenceHeatmap';

// Knowledge graph visualization (Phase 8)
export {
  KnowledgeGraphViz,
  MiniKnowledgeGraph,
  KnowledgeGraphStats
} from './KnowledgeGraphViz';

// Knowledge graph utilities (Phase 8)
export {
  ConceptTypes,
  RelationshipTypes,
  createConcept,
  createRelationship,
  KnowledgeGraph,
  getGlobalGraph,
  setGlobalGraph
} from '../../lib/knowledgeGraph';

// Concept extraction (Phase 8)
export {
  extractConcepts,
  extractRelationships,
  processPaperForKnowledgeGraph,
  findRelatedPapers,
  getConceptSuggestions
} from '../../lib/conceptExtraction';

// Accessibility utilities
export {
  generateId as generateAriaId,
  announce,
  useFocusTrap,
  useKeyboardNavigation,
  getSkipLinkProps,
  visuallyHiddenClass,
  ariaProps,
  checkContrast,
  useReducedMotion,
  useHighContrast
} from '../../lib/accessibility';

// Renderers - type-specific visualization renderers
export { StructureDiagram, CellDiagram } from './renderers/StructureDiagram';
export { MechanismAnimation, PearlingAnimation } from './renderers/MechanismAnimation';
export { GenericVisualization, AutoVisualization } from './renderers/GenericVisualization';

// Guided exploration - helps users learn through interaction
export { GuidedExploration, ExplorationHint, generateExplorationHints } from './GuidedExploration';

// User feedback - thumbs up/down, error reporting
export { QuickFeedback, ErrorReportModal, PanelFeedbackBar, feedbackStore } from './UserFeedback';

// Verification badge - shows verification status
export { VerificationBadge, VerificationIndicator, VerificationSummary } from './VerificationBadge';

// Confidence display - shows extraction and data confidence scores
export {
  ConfidenceBadge,
  ConfidenceBar,
  ExtractionQualitySummary,
  DataConfidence,
  WithConfidence
} from './ConfidenceDisplay';

// Interaction controls - reset, undo/redo, presets
export {
  useInteractionHistory,
  ResetButton,
  UndoRedoButtons,
  InteractionControlBar,
  KeyboardHints,
  PresetSelector
} from './InteractionControls';
