/**
 * AnalyzerAgent - Analyzes extracted content to plan visualizations
 *
 * Responsibilities:
 * - Classify paper type (biology, physics, clinical, etc.)
 * - Identify key scientific concepts
 * - Determine panel structure (how many, what topics)
 * - Map content to visualization types
 * - Extract quantitative data points
 */

import { BaseAgent } from './BaseAgent.js'
import { AgentEvents } from '../lib/eventBus.js'

// Visualization type taxonomy
const VISUALIZATION_TAXONOMY = {
  cell_diagram: {
    keywords: ['cell', 'organelle', 'membrane', 'structure', 'localization'],
    contentTypes: ['structure', 'anatomy', 'localization']
  },
  molecular_animation: {
    keywords: ['process', 'mechanism', 'dynamics', 'folding', 'transport'],
    contentTypes: ['process', 'mechanism', 'dynamics']
  },
  pathway_diagram: {
    keywords: ['pathway', 'signaling', 'cascade', 'regulation', 'metabolic'],
    contentTypes: ['pathway', 'signaling', 'network']
  },
  force_simulation: {
    keywords: ['force', 'tension', 'mechanical', 'AFM', 'stiffness', 'probe'],
    contentTypes: ['physics', 'mechanics', 'force']
  },
  parameter_explorer: {
    keywords: ['equation', 'model', 'parameter', 'mathematical', 'simulation'],
    contentTypes: ['model', 'equation', 'simulation']
  },
  before_after: {
    keywords: ['treatment', 'effect', 'comparison', 'control', 'vs', 'versus'],
    contentTypes: ['comparison', 'treatment', 'effect']
  },
  timeline_animation: {
    keywords: ['time', 'progression', 'stage', 'development', 'course'],
    contentTypes: ['temporal', 'progression', 'stages']
  },
  recovery_curve: {
    keywords: ['FRAP', 'recovery', 'kinetics', 'decay', 'transient'],
    contentTypes: ['kinetics', 'recovery', 'dynamics']
  },
  network_graph: {
    keywords: ['network', 'interaction', 'connection', 'relationship', 'graph'],
    contentTypes: ['network', 'interactions', 'connections']
  },
  condition_matrix: {
    keywords: ['conditions', 'screen', 'matrix', 'multiple', 'treatments'],
    contentTypes: ['matrix', 'screen', 'conditions']
  },
  bar_chart: {
    keywords: ['quantification', 'measurement', 'levels', 'expression', 'amount'],
    contentTypes: ['quantitative', 'comparison', 'levels']
  },
  line_graph: {
    keywords: ['time course', 'dose response', 'curve', 'trend', 'series'],
    contentTypes: ['timeseries', 'dose-response', 'trend']
  }
}

export class AnalyzerAgent extends BaseAgent {
  constructor(options = {}) {
    super('Analyzer', {
      maxRetries: 2,
      timeout: 45000,
      ...options
    })
  }

  /**
   * Execute analysis
   * @param {Object} extractedData - Output from ExtractorAgent
   * @returns {Promise<Object>} Analysis with panel specifications
   */
  async execute(extractedData) {
    if (!extractedData) {
      throw new Error('No extracted data provided')
    }

    this.currentTask = `Analyzing: ${extractedData.title?.substring(0, 50)}`
    this.setProgress(10)

    this.emit(AgentEvents.ANALYSIS_STARTED, {
      title: extractedData.title
    })

    try {
      // Step 1: Classify content type
      this.setProgress(20)
      const contentAnalysis = this.analyzeContent(extractedData)

      // Step 2: Identify visualization opportunities
      this.setProgress(40)
      const vizOpportunities = this.identifyVisualizationOpportunities(extractedData, contentAnalysis)

      // Step 3: Plan panel structure
      this.setProgress(60)
      const panelPlan = this.planPanels(extractedData, contentAnalysis, vizOpportunities)

      // Step 4: Enrich with data specifications
      this.setProgress(80)
      const enrichedPanels = this.enrichPanelSpecs(panelPlan, extractedData)

      this.setProgress(100)

      const result = {
        contentAnalysis,
        vizOpportunities,
        panels: enrichedPanels,
        metadata: {
          paperTitle: extractedData.title,
          paperType: contentAnalysis.scienceType,
          totalPanels: enrichedPanels.length,
          analyzedAt: new Date().toISOString()
        }
      }

      this.emit(AgentEvents.ANALYSIS_COMPLETE, {
        scienceType: contentAnalysis.scienceType,
        panelCount: enrichedPanels.length,
        vizTypes: [...new Set(enrichedPanels.map(p => p.visualizationType))]
      })

      return result
    } catch (error) {
      this.emit(AgentEvents.ANALYSIS_ERROR, { error: error.message })
      throw error
    }
  }

  /**
   * Analyze the scientific content
   */
  analyzeContent(data) {
    const text = [
      data.title || '',
      data.abstract || '',
      ...(data.sections?.map(s => s.content) || [])
    ].join(' ').toLowerCase()

    return {
      scienceType: data.paperType || this.classifyScienceType(text),
      keyConcepts: this.extractKeyConcepts(text, data),
      primaryStructures: this.extractStructures(text),
      processes: this.extractProcesses(text),
      comparisons: this.extractComparisons(text),
      quantitativeData: data.quantitativeData || [],
      statistics: data.statistics || [],
      figures: data.figures || []
    }
  }

  /**
   * Classify the type of science
   */
  classifyScienceType(text) {
    const scores = {
      cell_biology: 0,
      neuroscience: 0,
      biophysics: 0,
      genetics: 0,
      clinical: 0,
      chemistry: 0,
      ecology: 0
    }

    const patterns = {
      cell_biology: /cell|mitochondri|membrane|organelle|cytoplasm|nucleus|vesicle/gi,
      neuroscience: /neuron|brain|synapse|neural|cortex|hippocampus|axon/gi,
      biophysics: /force|tension|mechanics|AFM|stiffness|elastic|viscosity/gi,
      genetics: /gene|mutation|knockout|expression|DNA|RNA|chromosome/gi,
      clinical: /patient|clinical|trial|treatment|disease|therapy|diagnosis/gi,
      chemistry: /molecule|compound|reaction|synthesis|catalysis|bond/gi,
      ecology: /population|ecosystem|species|environment|habitat|biodiversity/gi
    }

    for (const [type, pattern] of Object.entries(patterns)) {
      const matches = text.match(pattern) || []
      scores[type] = matches.length
    }

    const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1])
    return sorted[0][0]
  }

  /**
   * Extract key concepts
   */
  extractKeyConcepts(text, data) {
    const concepts = []

    // Use existing key concepts if available
    if (data.keyConcepts?.length > 0) {
      concepts.push(...data.keyConcepts.map(c => ({
        concept: c,
        type: 'inferred',
        visualizationApproach: this.suggestVisualization(c)
      })))
    }

    // Look for defined terms (often in bold or capitalized)
    const definedTerms = text.match(/[A-Z][A-Z0-9]{2,}/g) || []
    const uniqueTerms = [...new Set(definedTerms)].slice(0, 10)
    uniqueTerms.forEach(term => {
      if (!concepts.find(c => c.concept.toUpperCase() === term)) {
        concepts.push({
          concept: term,
          type: 'abbreviation',
          visualizationApproach: 'label'
        })
      }
    })

    return concepts.slice(0, 15)
  }

  /**
   * Extract biological/physical structures
   */
  extractStructures(text) {
    const structures = []
    const patterns = [
      { pattern: /mitochondri\w*/gi, type: 'organelle' },
      { pattern: /membrane/gi, type: 'structure' },
      { pattern: /nucleus/gi, type: 'organelle' },
      { pattern: /cytoplasm/gi, type: 'region' },
      { pattern: /cristae/gi, type: 'structure' },
      { pattern: /cell\s+body/gi, type: 'structure' },
      { pattern: /axon/gi, type: 'structure' },
      { pattern: /dendrite/gi, type: 'structure' },
      { pattern: /synapse/gi, type: 'structure' }
    ]

    patterns.forEach(({ pattern, type }) => {
      const matches = text.match(pattern) || []
      matches.forEach(m => {
        const normalized = m.toLowerCase()
        if (!structures.find(s => s.name === normalized)) {
          structures.push({ name: normalized, type })
        }
      })
    })

    return structures
  }

  /**
   * Extract processes/mechanisms
   */
  extractProcesses(text) {
    const processes = []
    const patterns = [
      /\w+tion(?:\s+of\s+\w+)?/gi,  // words ending in -tion
      /\w+ing(?:\s+of\s+\w+)?/gi,   // words ending in -ing
      /calcium\s+\w+/gi,
      /membrane\s+\w+/gi,
      /mitochondrial\s+\w+/gi
    ]

    patterns.forEach(pattern => {
      const matches = text.match(pattern) || []
      matches.slice(0, 5).forEach(m => {
        if (m.length > 5 && !processes.includes(m.toLowerCase())) {
          processes.push(m.toLowerCase())
        }
      })
    })

    return [...new Set(processes)].slice(0, 10)
  }

  /**
   * Extract comparisons made in the paper
   */
  extractComparisons(text) {
    const comparisons = []

    // vs/versus patterns
    const vsMatches = text.match(/(\w+)\s+(?:vs\.?|versus)\s+(\w+)/gi) || []
    vsMatches.forEach(m => comparisons.push(m))

    // compared to patterns
    const comparedMatches = text.match(/compared\s+to\s+\w+/gi) || []
    comparedMatches.forEach(m => comparisons.push(m))

    // with/without patterns
    const withWithout = text.match(/with(?:out)?\s+\w+/gi) || []
    withWithout.slice(0, 5).forEach(m => comparisons.push(m))

    return [...new Set(comparisons)].slice(0, 8)
  }

  /**
   * Suggest visualization type for a concept
   */
  suggestVisualization(concept) {
    const lower = concept.toLowerCase()

    for (const [vizType, { keywords }] of Object.entries(VISUALIZATION_TAXONOMY)) {
      if (keywords.some(k => lower.includes(k))) {
        return vizType
      }
    }

    return 'cell_diagram'
  }

  /**
   * Identify visualization opportunities
   */
  identifyVisualizationOpportunities(data, analysis) {
    const opportunities = []

    // Based on figures mentioned
    if (data.figures?.length > 0) {
      data.figures.forEach(fig => {
        opportunities.push({
          source: 'figure',
          reference: fig.id,
          caption: fig.caption,
          suggestedViz: this.inferVizFromCaption(fig.caption)
        })
      })
    }

    // Based on processes found
    analysis.processes.forEach(process => {
      opportunities.push({
        source: 'process',
        content: process,
        suggestedViz: 'molecular_animation'
      })
    })

    // Based on comparisons found
    analysis.comparisons.forEach(comparison => {
      opportunities.push({
        source: 'comparison',
        content: comparison,
        suggestedViz: 'before_after'
      })
    })

    // Based on structures found
    if (analysis.primaryStructures.length > 0) {
      opportunities.push({
        source: 'structure',
        content: analysis.primaryStructures.map(s => s.name).join(', '),
        suggestedViz: 'cell_diagram'
      })
    }

    // Based on quantitative data
    if (analysis.quantitativeData.length > 0) {
      opportunities.push({
        source: 'quantitative',
        content: 'Numerical measurements',
        suggestedViz: 'bar_chart'
      })
    }

    return opportunities
  }

  /**
   * Infer visualization type from figure caption
   */
  inferVizFromCaption(caption) {
    if (!caption) return 'cell_diagram'

    const lower = caption.toLowerCase()

    if (/time\s*course|kinetic|recovery/i.test(lower)) return 'recovery_curve'
    if (/model|equation|simulation/i.test(lower)) return 'parameter_explorer'
    if (/comparison|vs|versus|effect/i.test(lower)) return 'before_after'
    if (/pathway|signaling|cascade/i.test(lower)) return 'pathway_diagram'
    if (/network|interaction/i.test(lower)) return 'network_graph'
    if (/force|AFM|mechanical/i.test(lower)) return 'force_simulation'
    if (/structure|diagram|cross.*section/i.test(lower)) return 'cell_diagram'
    if (/bar|quantif|level/i.test(lower)) return 'bar_chart'
    if (/graph|curve|plot/i.test(lower)) return 'line_graph'

    return 'cell_diagram'
  }

  /**
   * Plan the panel structure
   */
  planPanels(data, analysis, opportunities, panelCount = 8) {
    const panels = []

    // Panel 1: Always start with overview/introduction
    panels.push({
      panelId: 1,
      title: `Overview: ${data.title?.substring(0, 40) || 'Research Summary'}`,
      focus: 'Introduction to the research question and main findings',
      visualizationType: 'cell_diagram',
      priority: 'high'
    })

    // Use opportunities to fill remaining panels
    const usedTypes = new Set(['cell_diagram'])

    opportunities.forEach((opp, idx) => {
      if (panels.length >= panelCount) return

      // Prefer variety in visualization types
      const vizType = usedTypes.has(opp.suggestedViz) && opportunities.length > panelCount
        ? this.findAlternativeViz(opp.suggestedViz, usedTypes)
        : opp.suggestedViz

      panels.push({
        panelId: panels.length + 1,
        title: this.generatePanelTitle(opp, vizType),
        focus: opp.content || opp.caption || 'Key finding',
        visualizationType: vizType,
        source: opp.source,
        reference: opp.reference,
        priority: opp.source === 'figure' ? 'high' : 'medium'
      })

      usedTypes.add(vizType)
    })

    // Fill remaining slots with inferred panels
    while (panels.length < panelCount) {
      const idx = panels.length
      panels.push({
        panelId: idx + 1,
        title: `Finding ${idx}`,
        focus: 'Additional research findings',
        visualizationType: this.selectVizForSlot(idx, usedTypes, analysis),
        priority: 'low'
      })
    }

    return panels.slice(0, panelCount)
  }

  /**
   * Find alternative visualization type
   */
  findAlternativeViz(preferred, usedTypes) {
    const alternatives = Object.keys(VISUALIZATION_TAXONOMY)
    for (const alt of alternatives) {
      if (!usedTypes.has(alt)) return alt
    }
    return preferred
  }

  /**
   * Select visualization type for a slot
   */
  selectVizForSlot(idx, usedTypes, analysis) {
    const sequence = [
      'cell_diagram',
      'molecular_animation',
      'before_after',
      'pathway_diagram',
      'parameter_explorer',
      'recovery_curve',
      'network_graph',
      'bar_chart'
    ]

    for (const viz of sequence) {
      if (!usedTypes.has(viz)) {
        usedTypes.add(viz)
        return viz
      }
    }

    return sequence[idx % sequence.length]
  }

  /**
   * Generate panel title
   */
  generatePanelTitle(opportunity, vizType) {
    const vizNames = {
      cell_diagram: 'Structure',
      molecular_animation: 'Mechanism',
      pathway_diagram: 'Pathway',
      force_simulation: 'Force Analysis',
      parameter_explorer: 'Model',
      before_after: 'Comparison',
      timeline_animation: 'Timeline',
      recovery_curve: 'Dynamics',
      network_graph: 'Network',
      condition_matrix: 'Conditions',
      bar_chart: 'Quantification',
      line_graph: 'Trends'
    }

    const prefix = vizNames[vizType] || 'Analysis'

    if (opportunity.reference) {
      return `${prefix}: ${opportunity.reference}`
    }

    if (opportunity.content) {
      const content = opportunity.content.substring(0, 30)
      return `${prefix}: ${content}`
    }

    return prefix
  }

  /**
   * Enrich panel specifications with data details
   */
  enrichPanelSpecs(panels, extractedData) {
    return panels.map(panel => ({
      ...panel,
      paperContext: {
        title: extractedData.title,
        abstract: extractedData.abstract?.substring(0, 300)
      },
      svgDescription: this.generateSvgDescription(panel, extractedData),
      interactiveElements: this.suggestInteractivity(panel.visualizationType),
      keyData: this.extractKeyData(panel, extractedData),
      complexityGuidance: {
        simple: 'Use analogies and key numbers',
        standard: 'Include mechanism and findings',
        expert: 'Add statistics, caveats, and citations'
      }
    }))
  }

  /**
   * Generate SVG description for visualization
   */
  generateSvgDescription(panel, data) {
    const vizDescriptions = {
      cell_diagram: 'Cross-section showing cellular/organelle structure with labeled components',
      molecular_animation: 'Animated sequence showing molecular process step by step',
      pathway_diagram: 'Flow diagram with nodes and arrows showing signaling/metabolic pathway',
      force_simulation: 'Interactive physics simulation with adjustable force parameters',
      parameter_explorer: 'Sliders controlling mathematical model parameters with real-time visualization',
      before_after: 'Side-by-side comparison with slider to reveal changes',
      timeline_animation: 'Timeline with markers showing progression through stages',
      recovery_curve: 'Animated curve showing dynamic recovery process with key timepoints',
      network_graph: 'Node-link diagram showing connections and relationships',
      condition_matrix: 'Grid heatmap showing values across conditions',
      bar_chart: 'Horizontal bars comparing numerical values across groups',
      line_graph: 'Connected points showing trends over time or conditions'
    }

    return vizDescriptions[panel.visualizationType] || 'Scientific visualization'
  }

  /**
   * Suggest interactive elements for visualization type
   */
  suggestInteractivity(vizType) {
    const interactions = {
      cell_diagram: ['hover for labels', 'click to zoom', 'toggle layers'],
      molecular_animation: ['play/pause', 'speed control', 'step through frames'],
      pathway_diagram: ['highlight path', 'click nodes for details', 'filter components'],
      force_simulation: ['drag to apply force', 'adjust strength slider', 'reset button'],
      parameter_explorer: ['adjust sliders', 'see equation update', 'preset buttons'],
      before_after: ['drag slider', 'toggle view', 'highlight differences'],
      timeline_animation: ['click steps', 'play animation', 'adjust speed'],
      recovery_curve: ['play recovery', 'show half-time', 'hover for values'],
      network_graph: ['drag nodes', 'hover for connections', 'filter by type'],
      condition_matrix: ['hover cells', 'sort rows/columns', 'filter conditions'],
      bar_chart: ['hover for values', 'sort bars', 'toggle groups'],
      line_graph: ['hover for values', 'zoom range', 'toggle series']
    }

    return interactions[vizType] || ['hover for details']
  }

  /**
   * Extract key data points for panel
   */
  extractKeyData(panel, data) {
    const keyData = []

    // Include relevant statistics
    if (data.statistics?.length > 0) {
      data.statistics.slice(0, 3).forEach(stat => {
        keyData.push(stat.value)
      })
    }

    // Include quantitative data
    if (data.quantitativeData?.length > 0) {
      data.quantitativeData.slice(0, 3).forEach(q => {
        keyData.push(q.value)
      })
    }

    return keyData
  }
}

export default AnalyzerAgent
