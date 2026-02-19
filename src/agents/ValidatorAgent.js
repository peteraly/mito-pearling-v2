/**
 * ValidatorAgent - Validates visualization accuracy and quality
 *
 * Responsibilities:
 * - Check viz matches paper content
 * - Verify data accuracy
 * - Ensure no hallucinated information
 * - Validate viz type is appropriate
 * - Check complexity levels are distinct
 */

import { BaseAgent } from './BaseAgent.js'
import { AgentEvents } from '../lib/eventBus.js'

export class ValidatorAgent extends BaseAgent {
  constructor(options = {}) {
    super('Validator', {
      maxRetries: 2,
      timeout: 30000,
      ...options
    })
  }

  /**
   * Execute validation
   * @param {Object} input - { vizSpec, panelSpec, extractedData }
   * @returns {Promise<Object>} Validation result
   */
  async execute(input) {
    const { vizSpec, panelSpec, extractedData } = input

    if (!vizSpec) {
      throw new Error('No visualization specification provided')
    }

    this.currentTask = `Validating: ${vizSpec.title}`
    this.setProgress(10)

    this.emit(AgentEvents.VALIDATION_STARTED, {
      panelId: vizSpec.panelId,
      title: vizSpec.title
    })

    try {
      const validationResult = await this.validate(vizSpec, panelSpec, extractedData)

      this.setProgress(100)

      if (validationResult.passed) {
        this.emit(AgentEvents.VALIDATION_PASSED, {
          panelId: vizSpec.panelId,
          score: validationResult.score
        })
      } else {
        this.emit(AgentEvents.VALIDATION_FAILED, {
          panelId: vizSpec.panelId,
          issues: validationResult.issues
        })
      }

      return validationResult
    } catch (error) {
      this.emit(AgentEvents.VALIDATION_FAILED, {
        panelId: vizSpec?.panelId,
        error: error.message
      })
      throw error
    }
  }

  /**
   * Run all validation checks
   */
  async validate(vizSpec, panelSpec, extractedData) {
    const checks = []
    let totalScore = 0

    // Check 1: Structure validation
    this.setProgress(20)
    const structureCheck = this.validateStructure(vizSpec)
    checks.push(structureCheck)
    totalScore += structureCheck.score

    // Check 2: Content validation
    this.setProgress(40)
    const contentCheck = this.validateContent(vizSpec, extractedData)
    checks.push(contentCheck)
    totalScore += contentCheck.score

    // Check 3: Visualization type appropriateness
    this.setProgress(60)
    const vizTypeCheck = this.validateVisualizationType(vizSpec, panelSpec)
    checks.push(vizTypeCheck)
    totalScore += vizTypeCheck.score

    // Check 4: Complexity level distinction
    this.setProgress(80)
    const complexityCheck = this.validateComplexityLevels(vizSpec)
    checks.push(complexityCheck)
    totalScore += complexityCheck.score

    // Check 5: Data integrity
    this.setProgress(90)
    const dataCheck = this.validateData(vizSpec)
    checks.push(dataCheck)
    totalScore += dataCheck.score

    const averageScore = totalScore / checks.length
    const issues = checks.filter(c => !c.passed).map(c => c.issue)
    const passed = averageScore >= 60 && !checks.some(c => c.critical && !c.passed)

    return {
      passed,
      score: Math.round(averageScore),
      checks,
      issues,
      validatedSpec: passed ? vizSpec : null,
      suggestions: this.generateSuggestions(checks),
      timestamp: new Date().toISOString()
    }
  }

  /**
   * Validate structure of vizSpec
   */
  validateStructure(vizSpec) {
    const requiredFields = [
      'panelId',
      'title',
      'visualizationType',
      'content',
      'color'
    ]

    const missingFields = requiredFields.filter(field => !vizSpec[field])

    if (missingFields.length > 0) {
      return {
        name: 'structure',
        passed: false,
        critical: true,
        score: 0,
        issue: `Missing required fields: ${missingFields.join(', ')}`
      }
    }

    // Check content structure
    const content = vizSpec.content
    const hasSimple = content?.simple?.headline || content?.simple?.emoji
    const hasStandard = content?.standard?.mechanism || content?.standard?.findings
    const hasExpert = content?.expert?.technicalDetail || content?.expert?.statistics

    const contentScore = [hasSimple, hasStandard, hasExpert].filter(Boolean).length * 33

    return {
      name: 'structure',
      passed: missingFields.length === 0,
      critical: true,
      score: Math.min(100, contentScore + (missingFields.length === 0 ? 1 : 0)),
      issue: contentScore < 66 ? 'Incomplete content structure' : null
    }
  }

  /**
   * Validate content against extracted data
   */
  validateContent(vizSpec, extractedData) {
    if (!extractedData) {
      return {
        name: 'content_match',
        passed: true,
        critical: false,
        score: 70,
        issue: 'Cannot validate without extracted data'
      }
    }

    const issues = []
    let score = 100

    // Check title relevance
    const title = vizSpec.title?.toLowerCase() || ''
    const paperTitle = extractedData.title?.toLowerCase() || ''
    const abstract = extractedData.abstract?.toLowerCase() || ''

    // Check if vizSpec content relates to paper
    const headline = vizSpec.content?.simple?.headline?.toLowerCase() || ''
    const mechanism = vizSpec.content?.standard?.mechanism?.toLowerCase() || ''

    // Simple relevance check
    const paperWords = new Set([...paperTitle.split(/\s+/), ...abstract.split(/\s+/)]
      .filter(w => w.length > 4))
    const vizWords = [...title.split(/\s+/), ...headline.split(/\s+/)]
      .filter(w => w.length > 4)

    const matchCount = vizWords.filter(w => paperWords.has(w)).length
    const relevanceScore = Math.min(100, (matchCount / Math.max(vizWords.length, 1)) * 200)

    if (relevanceScore < 30) {
      issues.push('Content may not match paper subject')
      score -= 30
    }

    // Check for potential hallucinations (specific numbers not in source)
    const keyNumber = vizSpec.content?.simple?.keyNumber?.value
    if (keyNumber && typeof keyNumber === 'number' && keyNumber > 0) {
      const numberInPaper = extractedData.statistics?.some(s =>
        s.value?.includes(String(keyNumber))
      ) || abstract.includes(String(keyNumber))

      if (!numberInPaper) {
        issues.push('Key number may not match paper data')
        score -= 20
      }
    }

    return {
      name: 'content_match',
      passed: score >= 70,
      critical: false,
      score: Math.max(0, score),
      issue: issues.length > 0 ? issues.join('; ') : null
    }
  }

  /**
   * Validate visualization type is appropriate
   */
  validateVisualizationType(vizSpec, panelSpec) {
    const vizType = vizSpec.visualizationType
    const focus = (panelSpec?.focus || vizSpec.title || '').toLowerCase()

    // Define appropriate viz types for content patterns
    const appropriateTypes = {
      structure: ['cell_diagram', 'anatomy_diagram'],
      mechanism: ['molecular_animation', 'pathway_diagram'],
      comparison: ['before_after', 'condition_matrix', 'bar_chart'],
      temporal: ['timeline_animation', 'recovery_curve', 'line_graph'],
      physical: ['force_simulation', 'parameter_explorer'],
      network: ['network_graph', 'pathway_diagram'],
      quantitative: ['bar_chart', 'line_graph', 'condition_matrix']
    }

    // Detect content type from focus
    let contentType = 'general'
    if (/structure|anatomy|diagram/i.test(focus)) contentType = 'structure'
    if (/mechanism|process|how/i.test(focus)) contentType = 'mechanism'
    if (/compar|vs|versus|effect|treat/i.test(focus)) contentType = 'comparison'
    if (/time|progress|recover|kinetic/i.test(focus)) contentType = 'temporal'
    if (/force|tension|mechanical|AFM/i.test(focus)) contentType = 'physical'
    if (/network|interact|connect/i.test(focus)) contentType = 'network'
    if (/quantif|level|amount|measure/i.test(focus)) contentType = 'quantitative'

    const recommended = appropriateTypes[contentType] || []
    const isAppropriate = recommended.length === 0 || recommended.includes(vizType)

    return {
      name: 'viz_type',
      passed: isAppropriate,
      critical: false,
      score: isAppropriate ? 100 : 60,
      issue: isAppropriate ? null : `${vizType} may not be ideal for ${contentType} content`
    }
  }

  /**
   * Validate complexity levels are distinct
   */
  validateComplexityLevels(vizSpec) {
    const { simple, standard, expert } = vizSpec.content || {}

    const issues = []
    let score = 100

    // Check simple level
    if (!simple?.headline && !simple?.emoji) {
      issues.push('Simple level missing headline/emoji')
      score -= 20
    }
    if (!simple?.analogy) {
      issues.push('Simple level missing analogy')
      score -= 10
    }

    // Check standard level
    if (!standard?.mechanism && !standard?.findings?.length) {
      issues.push('Standard level missing mechanism/findings')
      score -= 20
    }

    // Check expert level
    if (!expert?.technicalDetail && !expert?.statistics) {
      issues.push('Expert level missing technical details')
      score -= 20
    }

    // Check for distinction between levels
    const simpleText = simple?.headline || ''
    const standardText = standard?.mechanism || ''
    const expertText = expert?.technicalDetail || ''

    if (simpleText === standardText || standardText === expertText) {
      issues.push('Complexity levels are not distinct')
      score -= 30
    }

    return {
      name: 'complexity',
      passed: score >= 60,
      critical: false,
      score: Math.max(0, score),
      issue: issues.length > 0 ? issues[0] : null
    }
  }

  /**
   * Validate data structure for visualization
   */
  validateData(vizSpec) {
    const vizType = vizSpec.visualizationType
    const data = vizSpec.data

    if (!data) {
      return {
        name: 'data',
        passed: false,
        critical: true,
        score: 0,
        issue: 'Missing visualization data'
      }
    }

    // Type-specific data validation
    const validationRules = {
      cell_diagram: () => data.structures?.length > 0,
      molecular_animation: () => data.frames?.length > 0,
      pathway_diagram: () => data.nodes?.length > 0,
      force_simulation: () => data.membrane || data.forceRange,
      parameter_explorer: () => data.parameters?.length > 0,
      before_after: () => data.before && data.after,
      timeline_animation: () => data.frames?.length > 0 || data.steps?.length > 0,
      recovery_curve: () => data.timepoints?.length > 0 && data.values?.length > 0,
      network_graph: () => data.nodes?.length > 0,
      condition_matrix: () => data.conditions?.length > 0 && data.measurements?.length > 0,
      bar_chart: () => data.labels?.length > 0 && data.values?.length > 0,
      line_graph: () => data.labels?.length > 0 && data.values?.length > 0
    }

    const validator = validationRules[vizType]
    const isValid = !validator || validator()

    return {
      name: 'data',
      passed: isValid,
      critical: true,
      score: isValid ? 100 : 30,
      issue: isValid ? null : `Invalid data structure for ${vizType}`
    }
  }

  /**
   * Generate improvement suggestions
   */
  generateSuggestions(checks) {
    const suggestions = []

    checks.forEach(check => {
      if (!check.passed) {
        switch (check.name) {
          case 'structure':
            suggestions.push('Add missing required fields to visualization spec')
            break
          case 'content_match':
            suggestions.push('Review content to ensure it matches source paper')
            break
          case 'viz_type':
            suggestions.push('Consider using a more appropriate visualization type')
            break
          case 'complexity':
            suggestions.push('Ensure each complexity level provides distinct information')
            break
          case 'data':
            suggestions.push('Provide complete data structure for visualization')
            break
        }
      }
    })

    return suggestions
  }
}

export default ValidatorAgent
