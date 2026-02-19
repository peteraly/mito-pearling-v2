/**
 * VisualizerAgent - Designs custom visualizations for each panel
 *
 * Responsibilities:
 * - Design custom visualization for content
 * - Choose appropriate viz type (diagram, animation, simulation)
 * - Plan interactive elements
 * - Specify visual elements and colors
 * - Create specifications for all 3 complexity levels
 */

import { BaseAgent } from './BaseAgent.js'
import { AgentEvents } from '../lib/eventBus.js'

export class VisualizerAgent extends BaseAgent {
  constructor(options = {}) {
    super('Visualizer', {
      maxRetries: 3,
      timeout: 45000,
      ...options
    })
  }

  /**
   * Execute visualization design
   * @param {Object} input - { panelSpec, extractedData, contentAnalysis }
   * @returns {Promise<Object>} Visualization specification
   */
  async execute(input) {
    const { panelSpec, extractedData, contentAnalysis } = input

    if (!panelSpec) {
      throw new Error('No panel specification provided')
    }

    this.currentTask = `Designing: ${panelSpec.title}`
    this.setProgress(10)

    this.emit(AgentEvents.VISUALIZATION_STARTED, {
      panelId: panelSpec.panelId,
      vizType: panelSpec.visualizationType
    })

    try {
      // Generate the full panel specification
      const vizSpec = await this.designVisualization(panelSpec, extractedData, contentAnalysis)

      this.setProgress(100)

      this.emit(AgentEvents.VISUALIZATION_COMPLETE, {
        panelId: panelSpec.panelId,
        title: vizSpec.title
      })

      return vizSpec
    } catch (error) {
      this.emit(AgentEvents.VISUALIZATION_ERROR, {
        panelId: panelSpec.panelId,
        error: error.message
      })
      throw error
    }
  }

  /**
   * Design the visualization specification
   */
  async designVisualization(panelSpec, extractedData, contentAnalysis) {
    this.setProgress(20)

    // Generate color based on content type
    const color = this.selectColor(panelSpec, contentAnalysis)

    // Generate icon
    const icon = this.selectIcon(panelSpec.visualizationType, contentAnalysis)

    this.setProgress(40)

    // Generate content for all complexity levels
    const content = this.generateContent(panelSpec, extractedData, contentAnalysis)

    this.setProgress(60)

    // Generate visualization data
    const data = this.generateVisualizationData(panelSpec, extractedData)

    this.setProgress(80)

    return {
      panelId: panelSpec.panelId,
      title: panelSpec.title,
      paperFigure: panelSpec.reference || '',
      visualizationType: panelSpec.visualizationType,
      color,
      icon,
      content,
      data,
      svgDescription: panelSpec.svgDescription,
      interactiveElements: panelSpec.interactiveElements,
      metadata: {
        designedAt: new Date().toISOString(),
        source: panelSpec.source || 'inferred',
        priority: panelSpec.priority || 'medium'
      }
    }
  }

  /**
   * Select color based on content
   */
  selectColor(panelSpec, contentAnalysis) {
    const vizType = panelSpec.visualizationType
    const focus = (panelSpec.focus || '').toLowerCase()

    // Semantic color mapping
    if (/stress|damage|death|injury|harm/i.test(focus)) return '#ef4444'  // Red
    if (/healthy|normal|control|recovery/i.test(focus)) return '#22c55e'  // Green
    if (/calcium|ca2?\+/i.test(focus)) return '#ef4444'  // Red (calcium)
    if (/gene|genetic|mutation|knockout/i.test(focus)) return '#8b5cf6'  // Purple
    if (/intermediate|partial|moderate/i.test(focus)) return '#f59e0b'  // Amber

    // Fallback by visualization type
    const vizColors = {
      cell_diagram: '#3b82f6',
      molecular_animation: '#22c55e',
      pathway_diagram: '#8b5cf6',
      force_simulation: '#ef4444',
      parameter_explorer: '#f59e0b',
      before_after: '#3b82f6',
      timeline_animation: '#22c55e',
      recovery_curve: '#8b5cf6',
      network_graph: '#f59e0b',
      condition_matrix: '#3b82f6',
      bar_chart: '#22c55e',
      line_graph: '#3b82f6'
    }

    return vizColors[vizType] || '#3b82f6'
  }

  /**
   * Select icon for visualization
   */
  selectIcon(vizType, contentAnalysis) {
    const icons = {
      cell_diagram: '🔬',
      molecular_animation: '⚡',
      pathway_diagram: '🔀',
      force_simulation: '💪',
      parameter_explorer: '📐',
      before_after: '↔️',
      timeline_animation: '⏱️',
      recovery_curve: '📈',
      network_graph: '🕸️',
      condition_matrix: '📊',
      bar_chart: '📊',
      line_graph: '📉'
    }

    // Override based on content
    const scienceType = contentAnalysis?.scienceType
    if (scienceType === 'neuroscience') return '🧠'
    if (scienceType === 'genetics') return '🧬'
    if (scienceType === 'clinical') return '🏥'

    return icons[vizType] || '🔬'
  }

  /**
   * Generate content for all complexity levels
   */
  generateContent(panelSpec, extractedData, contentAnalysis) {
    const title = panelSpec.title
    const focus = panelSpec.focus || 'Research findings'
    const paperTitle = extractedData?.title || 'Research Paper'

    return {
      simple: {
        emoji: this.selectIcon(panelSpec.visualizationType, contentAnalysis),
        headline: this.generateSimpleHeadline(focus),
        analogy: this.generateAnalogy(panelSpec.visualizationType, focus),
        keyNumber: this.extractKeyNumber(extractedData, panelSpec)
      },
      standard: {
        mechanism: this.generateMechanism(focus, extractedData),
        findings: this.generateFindings(focus, extractedData),
        methods: this.inferMethods(panelSpec.visualizationType)
      },
      expert: {
        technicalDetail: this.generateTechnicalDetail(focus, extractedData),
        statistics: this.extractStatistics(extractedData),
        caveats: this.generateCaveats(panelSpec),
        citation: this.generateCitation(panelSpec, extractedData)
      }
    }
  }

  /**
   * Generate simple headline
   */
  generateSimpleHeadline(focus) {
    // Convert technical focus to accessible headline
    const simplified = focus
      .replace(/mitochondri\w*/gi, 'cell powerhouses')
      .replace(/calcium/gi, 'cellular signals')
      .replace(/membrane/gi, 'cell barriers')
      .replace(/phosphorylation/gi, 'chemical switches')

    return simplified.charAt(0).toUpperCase() + simplified.slice(1)
  }

  /**
   * Generate relatable analogy
   */
  generateAnalogy(vizType, focus) {
    const analogies = {
      cell_diagram: 'Like looking at a cross-section of a building to see all its rooms.',
      molecular_animation: 'Like watching a factory assembly line in slow motion.',
      pathway_diagram: 'Like following a recipe with each step leading to the next.',
      force_simulation: 'Like pressing on a balloon and watching how it deforms.',
      parameter_explorer: 'Like adjusting knobs on a machine to see what happens.',
      before_after: 'Like before-and-after photos showing a transformation.',
      timeline_animation: 'Like a flipbook showing changes over time.',
      recovery_curve: 'Like watching a rubber band snap back to its original shape.',
      network_graph: 'Like a social network showing who is connected to whom.',
      condition_matrix: 'Like a grid comparing different options side by side.',
      bar_chart: 'Like measuring heights of different stacks.',
      line_graph: 'Like tracking changes in temperature throughout the day.'
    }

    return analogies[vizType] || 'This visualization helps us understand complex data.'
  }

  /**
   * Extract key number from data
   */
  extractKeyNumber(extractedData, panelSpec) {
    if (extractedData?.statistics?.length > 0) {
      const stat = extractedData.statistics[0]
      return { value: stat.value, label: stat.type }
    }

    if (extractedData?.quantitativeData?.length > 0) {
      const quant = extractedData.quantitativeData[0]
      return { value: quant.value, label: 'measurement' }
    }

    return { value: 'See paper', label: 'for details' }
  }

  /**
   * Generate mechanism description
   */
  generateMechanism(focus, extractedData) {
    const abstract = extractedData?.abstract || ''

    // Try to extract a sentence about mechanism from abstract
    const sentences = abstract.split(/[.!?]+/).filter(s => s.length > 20)
    const mechanismSentence = sentences.find(s =>
      /mechanism|process|induc|caus|lead|result/i.test(s)
    )

    if (mechanismSentence) {
      return mechanismSentence.trim() + '.'
    }

    return `This panel illustrates ${focus.toLowerCase()}, showing the underlying process and its effects.`
  }

  /**
   * Generate findings list
   */
  generateFindings(focus, extractedData) {
    const findings = []

    // Extract from abstract
    const abstract = extractedData?.abstract || ''
    const sentences = abstract.split(/[.!?]+/).filter(s => s.length > 20)

    // Look for result-type sentences
    sentences.forEach(s => {
      if (/show|demonstrat|reveal|found|discover|observ/i.test(s) && findings.length < 3) {
        findings.push(s.trim())
      }
    })

    // Fallback
    if (findings.length === 0) {
      findings.push('Key finding related to ' + focus)
    }

    return findings.slice(0, 3)
  }

  /**
   * Infer methods from visualization type
   */
  inferMethods(vizType) {
    const methods = {
      cell_diagram: 'Fluorescence microscopy and structural analysis',
      molecular_animation: 'Time-lapse imaging and molecular dynamics',
      pathway_diagram: 'Biochemical assays and pathway analysis',
      force_simulation: 'Atomic force microscopy (AFM)',
      parameter_explorer: 'Mathematical modeling and simulation',
      before_after: 'Comparative imaging analysis',
      timeline_animation: 'Longitudinal study with repeated measurements',
      recovery_curve: 'FRAP (Fluorescence Recovery After Photobleaching)',
      network_graph: 'Network analysis and interaction mapping',
      condition_matrix: 'High-throughput screening',
      bar_chart: 'Quantitative measurements',
      line_graph: 'Time-course experiments'
    }

    return methods[vizType] || 'Standard scientific methods'
  }

  /**
   * Generate technical detail
   */
  generateTechnicalDetail(focus, extractedData) {
    const abstract = extractedData?.abstract || ''

    // Extract technical content
    const sentences = abstract.split(/[.!?]+/).filter(s => s.length > 30)
    const technicalSentence = sentences.find(s =>
      /[0-9]|μ|mM|nm|kDa|Hz/i.test(s) || /statistic|significant|p\s*[<>=]/i.test(s)
    )

    if (technicalSentence) {
      return technicalSentence.trim() + '.'
    }

    return `Technical analysis of ${focus} using quantitative methods.`
  }

  /**
   * Extract statistics string
   */
  extractStatistics(extractedData) {
    if (!extractedData?.statistics?.length) {
      return 'See paper for statistical details'
    }

    return extractedData.statistics
      .slice(0, 3)
      .map(s => s.value)
      .join('; ')
  }

  /**
   * Generate caveats
   */
  generateCaveats(panelSpec) {
    const caveats = [
      'Results may vary under different experimental conditions',
      'Visualization is simplified for clarity',
      'See original paper for complete methodology'
    ]

    if (panelSpec.priority === 'low') {
      return 'This visualization is inferred from available data'
    }

    return caveats[panelSpec.panelId % caveats.length]
  }

  /**
   * Generate citation
   */
  generateCitation(panelSpec, extractedData) {
    if (panelSpec.reference) {
      return `${panelSpec.reference}, ${extractedData?.title?.split(':')[0] || 'Paper'}`
    }

    return extractedData?.title?.substring(0, 50) || 'Research Paper'
  }

  /**
   * Generate visualization-specific data
   */
  generateVisualizationData(panelSpec, extractedData) {
    const vizType = panelSpec.visualizationType

    switch (vizType) {
      case 'cell_diagram':
      case 'anatomy_diagram':
        return this.generateCellDiagramData(panelSpec)

      case 'molecular_animation':
      case 'timeline_animation':
        return this.generateAnimationData(panelSpec)

      case 'pathway_diagram':
      case 'network_graph':
        return this.generateNetworkData(panelSpec)

      case 'force_simulation':
        return this.generateForceSimData(panelSpec)

      case 'parameter_explorer':
        return this.generateParameterData(panelSpec)

      case 'before_after':
        return this.generateComparisonData(panelSpec)

      case 'recovery_curve':
        return this.generateRecoveryData(panelSpec)

      case 'condition_matrix':
        return this.generateMatrixData(panelSpec)

      case 'bar_chart':
        return this.generateBarData(panelSpec, extractedData)

      case 'line_graph':
        return this.generateLineData(panelSpec, extractedData)

      default:
        return { description: panelSpec.svgDescription }
    }
  }

  /**
   * Generate cell diagram data
   */
  generateCellDiagramData(panelSpec) {
    return {
      structures: [
        { id: 'outer', label: 'Outer Membrane', color: '#3b82f6', description: 'Protective boundary' },
        { id: 'inner', label: 'Inner Structure', color: '#22c55e', description: 'Core functional region' },
        { id: 'component', label: 'Key Component', color: '#f59e0b', description: 'Active element' }
      ],
      description: panelSpec.svgDescription
    }
  }

  /**
   * Generate animation data
   */
  generateAnimationData(panelSpec) {
    return {
      frames: ['Initial State', 'Activation', 'Transition', 'Peak', 'Recovery'],
      duration: 4000,
      description: panelSpec.svgDescription
    }
  }

  /**
   * Generate network data
   */
  generateNetworkData(panelSpec) {
    return {
      nodes: [
        { id: 'start', label: 'Input', x: 50, y: 100, description: 'Starting point' },
        { id: 'process', label: 'Process', x: 200, y: 100, description: 'Main process' },
        { id: 'end', label: 'Output', x: 350, y: 100, description: 'Result' }
      ],
      edges: [
        { from: 'start', to: 'process' },
        { from: 'process', to: 'end' }
      ],
      description: panelSpec.svgDescription
    }
  }

  /**
   * Generate force simulation data
   */
  generateForceSimData(panelSpec) {
    return {
      membrane: { yPosition: 90, stiffness: 50 },
      forceRange: { min: 10, max: 100 },
      description: panelSpec.svgDescription
    }
  }

  /**
   * Generate parameter explorer data
   */
  generateParameterData(panelSpec) {
    return {
      parameters: [
        { name: 'Parameter 1', min: 0, max: 100, default: 50, unit: 'units' },
        { name: 'Parameter 2', min: 0, max: 100, default: 30, unit: 'units' }
      ],
      description: panelSpec.svgDescription
    }
  }

  /**
   * Generate comparison data
   */
  generateComparisonData(panelSpec) {
    return {
      before: { label: 'Before', description: 'Initial state', color: '#3b82f6' },
      after: { label: 'After', description: 'Final state', color: '#22c55e' },
      description: panelSpec.svgDescription
    }
  }

  /**
   * Generate recovery curve data
   */
  generateRecoveryData(panelSpec) {
    return {
      timepoints: [0, 1, 2, 3, 5, 8, 12, 20],
      values: [100, 15, 25, 40, 60, 78, 88, 95],
      halfTime: 3.5,
      unit: 'seconds',
      description: panelSpec.svgDescription
    }
  }

  /**
   * Generate matrix data
   */
  generateMatrixData(panelSpec) {
    return {
      conditions: ['Control', 'Treatment A', 'Treatment B'],
      measurements: ['Metric 1', 'Metric 2', 'Metric 3'],
      description: panelSpec.svgDescription
    }
  }

  /**
   * Generate bar chart data
   */
  generateBarData(panelSpec, extractedData) {
    // Try to use real data
    const labels = ['Control', 'Group A', 'Group B', 'Group C']
    const values = [100, 75, 120, 85]

    return { labels, values, description: panelSpec.svgDescription }
  }

  /**
   * Generate line graph data
   */
  generateLineData(panelSpec, extractedData) {
    return {
      labels: ['0h', '6h', '12h', '24h', '48h'],
      values: [1, 2.5, 5, 8, 10],
      description: panelSpec.svgDescription
    }
  }
}

export default VisualizerAgent
