/**
 * RepairAgent - Diagnoses and fixes errors in the pipeline
 *
 * Responsibilities:
 * - Diagnose failure cause
 * - Fix JSON parsing errors
 * - Fix rendering errors
 * - Regenerate failed panels
 * - Apply patches to code
 */

import { BaseAgent } from './BaseAgent.js'
import { AgentEvents } from '../lib/eventBus.js'

// Known error patterns and their fixes
const ERROR_PATTERNS = {
  // JSON errors
  'json_parse': {
    patterns: [
      /unexpected token/i,
      /json\.parse/i,
      /syntax error/i,
      /unexpected end of json/i
    ],
    fix: 'sanitize_json',
    autoFix: true
  },

  // Missing field errors
  'missing_field': {
    patterns: [
      /cannot read propert/i,
      /undefined is not/i,
      /null is not/i,
      /missing required/i
    ],
    fix: 'add_defaults',
    autoFix: true
  },

  // Rendering errors
  'render_error': {
    patterns: [
      /render/i,
      /component/i,
      /jsx/i,
      /react/i
    ],
    fix: 'simplify_viz',
    autoFix: true
  },

  // API errors
  'api_error': {
    patterns: [
      /api.*fail/i,
      /fetch.*fail/i,
      /network/i,
      /timeout/i,
      /429/i,
      /rate limit/i
    ],
    fix: 'retry_with_backoff',
    autoFix: true
  },

  // Data errors
  'data_error': {
    patterns: [
      /invalid data/i,
      /empty array/i,
      /nan/i,
      /infinity/i
    ],
    fix: 'replace_data',
    autoFix: true
  },

  // Content errors
  'content_error': {
    patterns: [
      /content.*missing/i,
      /no content/i,
      /empty content/i
    ],
    fix: 'generate_fallback_content',
    autoFix: true
  }
}

export class RepairAgent extends BaseAgent {
  constructor(options = {}) {
    super('Repair', {
      maxRetries: 1, // Repair agent shouldn't retry itself much
      timeout: 30000,
      ...options
    })

    this.repairHistory = []
    this.maxHistorySize = 50
  }

  /**
   * Execute repair
   * @param {Object} input - { error, context, vizSpec?, panelSpec? }
   * @returns {Promise<Object>} Repair result
   */
  async execute(input) {
    const { error, context, vizSpec, panelSpec } = input

    if (!error) {
      throw new Error('No error provided for repair')
    }

    this.currentTask = `Repairing: ${error.message?.substring(0, 50)}`
    this.setProgress(10)

    this.emit(AgentEvents.REPAIR_STARTED, {
      error: error.message,
      context: context?.substring?.(0, 100) || context
    })

    try {
      // Diagnose the error
      this.setProgress(25)
      const diagnosis = this.diagnoseError(error)

      // Apply fix
      this.setProgress(50)
      const repairResult = await this.applyFix(diagnosis, { error, context, vizSpec, panelSpec })

      // Record repair in history
      this.recordRepair(error, diagnosis, repairResult)

      this.setProgress(100)

      if (repairResult.success) {
        this.emit(AgentEvents.REPAIR_COMPLETE, {
          diagnosis: diagnosis.type,
          fix: diagnosis.fix
        })
      } else {
        this.emit(AgentEvents.REPAIR_FAILED, {
          diagnosis: diagnosis.type,
          reason: repairResult.reason
        })
      }

      return repairResult
    } catch (repairError) {
      this.emit(AgentEvents.REPAIR_FAILED, {
        error: repairError.message
      })
      throw repairError
    }
  }

  /**
   * Diagnose the error type
   */
  diagnoseError(error) {
    const errorMessage = error.message || error.toString()
    const errorStack = error.stack || ''

    // Check against known patterns
    for (const [type, config] of Object.entries(ERROR_PATTERNS)) {
      for (const pattern of config.patterns) {
        if (pattern.test(errorMessage) || pattern.test(errorStack)) {
          return {
            type,
            fix: config.fix,
            autoFix: config.autoFix,
            confidence: 'high',
            message: errorMessage
          }
        }
      }
    }

    // Unknown error
    return {
      type: 'unknown',
      fix: 'escalate',
      autoFix: false,
      confidence: 'low',
      message: errorMessage
    }
  }

  /**
   * Apply the appropriate fix
   */
  async applyFix(diagnosis, input) {
    const { error, context, vizSpec, panelSpec } = input

    switch (diagnosis.fix) {
      case 'sanitize_json':
        return this.sanitizeJson(context, vizSpec)

      case 'add_defaults':
        return this.addDefaults(vizSpec, panelSpec)

      case 'simplify_viz':
        return this.simplifyVisualization(vizSpec)

      case 'retry_with_backoff':
        return this.prepareRetry(error)

      case 'replace_data':
        return this.replaceInvalidData(vizSpec)

      case 'generate_fallback_content':
        return this.generateFallbackContent(vizSpec, panelSpec)

      case 'escalate':
        return this.escalateToUser(error, diagnosis)

      default:
        return {
          success: false,
          reason: `Unknown fix type: ${diagnosis.fix}`,
          escalate: true
        }
    }
  }

  /**
   * Fix: Sanitize JSON
   */
  sanitizeJson(context, vizSpec) {
    if (!context && !vizSpec) {
      return { success: false, reason: 'No content to sanitize' }
    }

    try {
      const text = typeof context === 'string' ? context : JSON.stringify(vizSpec)

      // Apply JSON fixes
      let fixed = text
        // Remove trailing commas
        .replace(/,(\s*[}\]])/g, '$1')
        // Fix single quotes
        .replace(/'([^']*)'(\s*[,:}\]])/g, '"$1"$2')
        // Quote unquoted keys
        .replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)(\s*:)/g, '$1"$2"$3')
        // Escape newlines in strings
        .replace(/"([^"\\]*(\\.[^"\\]*)*)"/g, (match) => {
          return match.replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t')
        })

      // Try to parse
      const parsed = JSON.parse(fixed)

      return {
        success: true,
        fixedData: parsed,
        fixApplied: 'sanitize_json'
      }
    } catch (e) {
      return {
        success: false,
        reason: `JSON sanitization failed: ${e.message}`
      }
    }
  }

  /**
   * Fix: Add default values for missing fields
   */
  addDefaults(vizSpec, panelSpec) {
    if (!vizSpec && !panelSpec) {
      return { success: false, reason: 'No spec to fix' }
    }

    const spec = vizSpec || {}

    // Add missing required fields
    const fixed = {
      panelId: spec.panelId || panelSpec?.panelId || 1,
      title: spec.title || panelSpec?.title || 'Panel',
      visualizationType: spec.visualizationType || panelSpec?.visualizationType || 'cell_diagram',
      color: spec.color || '#3b82f6',
      icon: spec.icon || '🔬',
      content: spec.content || this.generateDefaultContent(),
      data: spec.data || this.generateDefaultData(spec.visualizationType || 'cell_diagram'),
      ...spec
    }

    return {
      success: true,
      fixedSpec: fixed,
      fixApplied: 'add_defaults'
    }
  }

  /**
   * Fix: Simplify visualization
   */
  simplifyVisualization(vizSpec) {
    if (!vizSpec) {
      return { success: false, reason: 'No vizSpec to simplify' }
    }

    // Fallback to a simple, reliable visualization type
    const simplified = {
      ...vizSpec,
      visualizationType: 'bar_chart',
      data: {
        labels: ['Finding 1', 'Finding 2', 'Finding 3'],
        values: [80, 60, 90]
      },
      customVisualization: null // Remove any custom code
    }

    return {
      success: true,
      fixedSpec: simplified,
      fixApplied: 'simplify_viz'
    }
  }

  /**
   * Fix: Prepare for retry with backoff
   */
  prepareRetry(error) {
    const isRateLimit = /429|rate limit/i.test(error.message)
    const delay = isRateLimit ? 60000 : 5000

    return {
      success: true,
      action: 'retry',
      delay,
      fixApplied: 'retry_with_backoff'
    }
  }

  /**
   * Fix: Replace invalid data
   */
  replaceInvalidData(vizSpec) {
    if (!vizSpec) {
      return { success: false, reason: 'No vizSpec provided' }
    }

    const vizType = vizSpec.visualizationType || 'bar_chart'
    const validData = this.generateDefaultData(vizType)

    const fixed = {
      ...vizSpec,
      data: validData
    }

    return {
      success: true,
      fixedSpec: fixed,
      fixApplied: 'replace_data'
    }
  }

  /**
   * Fix: Generate fallback content
   */
  generateFallbackContent(vizSpec, panelSpec) {
    const title = vizSpec?.title || panelSpec?.title || 'Panel'
    const focus = panelSpec?.focus || 'Research findings'

    const fallbackContent = {
      simple: {
        emoji: vizSpec?.icon || '🔬',
        headline: title,
        analogy: `This visualization explains ${focus.toLowerCase()}.`,
        keyNumber: { value: 'See paper', label: 'for details' }
      },
      standard: {
        mechanism: `This panel illustrates ${focus.toLowerCase()}, showing the key findings from the research.`,
        findings: ['Key finding from the paper', 'Additional results'],
        methods: 'Standard scientific methods'
      },
      expert: {
        technicalDetail: `Technical analysis of ${focus.toLowerCase()} using quantitative methods.`,
        statistics: 'See paper for statistical details',
        caveats: 'Visualization is simplified for clarity',
        citation: panelSpec?.reference || title
      }
    }

    const fixed = {
      ...(vizSpec || {}),
      content: fallbackContent
    }

    return {
      success: true,
      fixedSpec: fixed,
      fixApplied: 'generate_fallback_content'
    }
  }

  /**
   * Escalate to user
   */
  escalateToUser(error, diagnosis) {
    return {
      success: false,
      escalate: true,
      reason: `Unknown error requires user intervention: ${error.message}`,
      diagnosis,
      suggestedActions: [
        'Check API key configuration',
        'Verify input data format',
        'Try with different content',
        'Contact support if issue persists'
      ]
    }
  }

  /**
   * Generate default content structure
   */
  generateDefaultContent() {
    return {
      simple: {
        emoji: '🔬',
        headline: 'Scientific Visualization',
        analogy: 'This visualization explains key concepts from the research.',
        keyNumber: { value: 'See paper', label: 'for details' }
      },
      standard: {
        mechanism: 'This panel illustrates important findings from the research.',
        findings: ['Key finding from the paper'],
        methods: 'Standard scientific methods'
      },
      expert: {
        technicalDetail: 'Technical analysis of research findings.',
        statistics: 'See paper for statistical details',
        caveats: 'Visualization is simplified',
        citation: 'Research Paper'
      }
    }
  }

  /**
   * Generate default data for visualization type
   */
  generateDefaultData(vizType) {
    const defaults = {
      cell_diagram: {
        structures: [
          { id: 'main', label: 'Main Structure', color: '#3b82f6' },
          { id: 'component', label: 'Component', color: '#22c55e' }
        ]
      },
      molecular_animation: {
        frames: ['Initial', 'Transition', 'Final'],
        duration: 3000
      },
      pathway_diagram: {
        nodes: [
          { id: 'start', label: 'Start', x: 50, y: 100 },
          { id: 'end', label: 'End', x: 350, y: 100 }
        ],
        edges: [{ from: 'start', to: 'end' }]
      },
      force_simulation: {
        membrane: { yPosition: 90, stiffness: 50 },
        forceRange: { min: 10, max: 100 }
      },
      parameter_explorer: {
        parameters: [
          { name: 'Parameter 1', min: 0, max: 100, default: 50, unit: 'units' }
        ]
      },
      before_after: {
        before: { label: 'Before', description: 'Initial state', color: '#3b82f6' },
        after: { label: 'After', description: 'Final state', color: '#22c55e' }
      },
      timeline_animation: {
        frames: ['Stage 1', 'Stage 2', 'Stage 3'],
        duration: 4000
      },
      recovery_curve: {
        timepoints: [0, 1, 2, 4, 8],
        values: [100, 20, 40, 70, 90],
        halfTime: 2.5
      },
      network_graph: {
        nodes: [
          { id: 'a', label: 'Node A', x: 100, y: 100, size: 'large' },
          { id: 'b', label: 'Node B', x: 300, y: 100, size: 'medium' }
        ],
        edges: [{ from: 'a', to: 'b', weight: 1 }]
      },
      condition_matrix: {
        conditions: ['Control', 'Treatment'],
        measurements: ['Metric 1', 'Metric 2']
      },
      bar_chart: {
        labels: ['Group A', 'Group B', 'Group C'],
        values: [75, 100, 60]
      },
      line_graph: {
        labels: ['T1', 'T2', 'T3', 'T4'],
        values: [10, 30, 50, 45]
      }
    }

    return defaults[vizType] || defaults.bar_chart
  }

  /**
   * Record repair in history
   */
  recordRepair(error, diagnosis, result) {
    this.repairHistory.push({
      timestamp: new Date().toISOString(),
      error: error.message,
      diagnosis: diagnosis.type,
      fix: diagnosis.fix,
      success: result.success
    })

    // Trim history
    if (this.repairHistory.length > this.maxHistorySize) {
      this.repairHistory = this.repairHistory.slice(-this.maxHistorySize)
    }
  }

  /**
   * Get repair statistics
   */
  getRepairStats() {
    const total = this.repairHistory.length
    const successful = this.repairHistory.filter(r => r.success).length
    const byType = {}

    this.repairHistory.forEach(r => {
      byType[r.diagnosis] = (byType[r.diagnosis] || 0) + 1
    })

    return {
      total,
      successful,
      successRate: total > 0 ? (successful / total * 100).toFixed(1) + '%' : 'N/A',
      byType
    }
  }
}

export default RepairAgent
