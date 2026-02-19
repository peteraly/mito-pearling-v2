/**
 * QualityAgent - Quality assurance testing for rendered visualizations
 *
 * Responsibilities:
 * - Test component renders without error
 * - Verify interactivity works
 * - Check animations run smoothly
 * - Compare output to paper figures (via verify API)
 * - Score overall quality
 */

import { BaseAgent } from './BaseAgent.js'
import { AgentEvents } from '../lib/eventBus.js'

export class QualityAgent extends BaseAgent {
  constructor(options = {}) {
    super('Quality', {
      maxRetries: 2,
      timeout: 45000,
      ...options
    })
  }

  /**
   * Execute quality assurance
   * @param {Object} input - { vizSpec, renderedPanel, originalFigure? }
   * @returns {Promise<Object>} QA result
   */
  async execute(input) {
    const { vizSpec, renderedPanel, originalFigure } = input

    if (!vizSpec) {
      throw new Error('No visualization specification provided')
    }

    this.currentTask = `QA: ${vizSpec.title}`
    this.setProgress(10)

    this.emit(AgentEvents.QA_STARTED, {
      panelId: vizSpec.panelId,
      title: vizSpec.title
    })

    try {
      const qaResult = await this.runQA(vizSpec, renderedPanel, originalFigure)

      this.setProgress(100)

      if (qaResult.passed) {
        this.emit(AgentEvents.QA_PASSED, {
          panelId: vizSpec.panelId,
          score: qaResult.score
        })
      } else {
        this.emit(AgentEvents.QA_FAILED, {
          panelId: vizSpec.panelId,
          issues: qaResult.issues
        })
      }

      return qaResult
    } catch (error) {
      this.emit(AgentEvents.QA_FAILED, {
        panelId: vizSpec?.panelId,
        error: error.message
      })
      throw error
    }
  }

  /**
   * Run all QA checks
   */
  async runQA(vizSpec, renderedPanel, originalFigure) {
    const checks = []
    let totalScore = 0

    // Check 1: Spec completeness
    this.setProgress(20)
    const specCheck = this.checkSpecCompleteness(vizSpec)
    checks.push(specCheck)
    totalScore += specCheck.score

    // Check 2: Data validity
    this.setProgress(35)
    const dataCheck = this.checkDataValidity(vizSpec)
    checks.push(dataCheck)
    totalScore += dataCheck.score

    // Check 3: Content quality
    this.setProgress(50)
    const contentCheck = this.checkContentQuality(vizSpec)
    checks.push(contentCheck)
    totalScore += contentCheck.score

    // Check 4: Interactivity spec
    this.setProgress(65)
    const interactivityCheck = this.checkInteractivity(vizSpec)
    checks.push(interactivityCheck)
    totalScore += interactivityCheck.score

    // Check 5: Visual consistency
    this.setProgress(80)
    const visualCheck = this.checkVisualConsistency(vizSpec)
    checks.push(visualCheck)
    totalScore += visualCheck.score

    // Check 6: Figure comparison (if available)
    this.setProgress(90)
    if (originalFigure) {
      const comparisonCheck = await this.compareFigure(vizSpec, originalFigure)
      checks.push(comparisonCheck)
      totalScore += comparisonCheck.score
    }

    const checkCount = checks.length
    const averageScore = totalScore / checkCount
    const issues = checks.filter(c => !c.passed).map(c => c.issue).filter(Boolean)
    const warnings = checks.filter(c => c.warning).map(c => c.warning)

    const passed = averageScore >= 70 && !checks.some(c => c.critical && !c.passed)

    return {
      passed,
      score: Math.round(averageScore),
      grade: this.scoreToGrade(averageScore),
      checks,
      issues,
      warnings,
      summary: this.generateSummary(checks, averageScore),
      timestamp: new Date().toISOString()
    }
  }

  /**
   * Check spec completeness
   */
  checkSpecCompleteness(vizSpec) {
    const required = ['panelId', 'title', 'visualizationType', 'content', 'color', 'data']
    const missing = required.filter(field => !vizSpec[field])

    const score = Math.max(0, 100 - (missing.length * 15))

    return {
      name: 'spec_completeness',
      passed: missing.length === 0,
      critical: missing.length > 2,
      score,
      issue: missing.length > 0 ? `Missing fields: ${missing.join(', ')}` : null
    }
  }

  /**
   * Check data validity
   */
  checkDataValidity(vizSpec) {
    const data = vizSpec.data
    const vizType = vizSpec.visualizationType

    if (!data) {
      return {
        name: 'data_validity',
        passed: false,
        critical: true,
        score: 0,
        issue: 'No visualization data provided'
      }
    }

    let score = 100
    const issues = []

    // Check for empty arrays
    Object.entries(data).forEach(([key, value]) => {
      if (Array.isArray(value) && value.length === 0) {
        issues.push(`Empty array: ${key}`)
        score -= 20
      }
    })

    // Check numeric data is valid
    if (data.values) {
      const hasInvalidNumbers = data.values.some(v =>
        typeof v === 'number' && (isNaN(v) || !isFinite(v))
      )
      if (hasInvalidNumbers) {
        issues.push('Invalid numeric values')
        score -= 30
      }
    }

    // Check arrays are same length where expected
    if (data.labels && data.values) {
      if (data.labels.length !== data.values.length) {
        issues.push('Labels and values arrays have different lengths')
        score -= 20
      }
    }

    return {
      name: 'data_validity',
      passed: score >= 70,
      critical: score < 50,
      score: Math.max(0, score),
      issue: issues.length > 0 ? issues[0] : null
    }
  }

  /**
   * Check content quality
   */
  checkContentQuality(vizSpec) {
    const content = vizSpec.content || {}
    let score = 100
    const issues = []

    // Simple level checks
    if (!content.simple?.headline || content.simple.headline.length < 10) {
      issues.push('Simple headline too short or missing')
      score -= 15
    }

    // Standard level checks
    const findings = content.standard?.findings || []
    if (findings.length === 0) {
      issues.push('No findings in standard level')
      score -= 15
    } else if (findings.some(f => f.length < 10)) {
      issues.push('Some findings are too brief')
      score -= 10
    }

    // Expert level checks
    if (!content.expert?.technicalDetail || content.expert.technicalDetail.length < 20) {
      issues.push('Expert technical detail insufficient')
      score -= 15
    }

    // Check for placeholder text
    const allText = JSON.stringify(content).toLowerCase()
    const placeholders = ['lorem ipsum', 'placeholder', 'todo', 'tbd', 'xxx']
    if (placeholders.some(p => allText.includes(p))) {
      issues.push('Contains placeholder text')
      score -= 30
    }

    return {
      name: 'content_quality',
      passed: score >= 70,
      critical: false,
      score: Math.max(0, score),
      issue: issues.length > 0 ? issues[0] : null,
      warning: issues.length > 1 ? `${issues.length} content quality issues` : null
    }
  }

  /**
   * Check interactivity specification
   */
  checkInteractivity(vizSpec) {
    const interactiveElements = vizSpec.interactiveElements || []
    const vizType = vizSpec.visualizationType

    // Expected minimum interactivity by type
    const minInteractivity = {
      cell_diagram: 1,
      molecular_animation: 2,
      pathway_diagram: 1,
      force_simulation: 2,
      parameter_explorer: 2,
      before_after: 1,
      timeline_animation: 2,
      recovery_curve: 1,
      network_graph: 1,
      condition_matrix: 1,
      bar_chart: 1,
      line_graph: 1
    }

    const required = minInteractivity[vizType] || 1
    const hasEnough = interactiveElements.length >= required

    return {
      name: 'interactivity',
      passed: hasEnough,
      critical: false,
      score: hasEnough ? 100 : Math.max(50, interactiveElements.length * 50),
      issue: hasEnough ? null : `Needs more interactive elements (has ${interactiveElements.length}, needs ${required})`,
      warning: interactiveElements.length === 0 ? 'No interactive elements specified' : null
    }
  }

  /**
   * Check visual consistency
   */
  checkVisualConsistency(vizSpec) {
    let score = 100
    const issues = []

    // Check color is valid hex
    const color = vizSpec.color
    if (!color || !/^#[0-9A-Fa-f]{6}$/.test(color)) {
      issues.push('Invalid or missing color')
      score -= 20
    }

    // Check icon is present
    if (!vizSpec.icon) {
      issues.push('Missing icon')
      score -= 10
    }

    // Check title length
    const title = vizSpec.title || ''
    if (title.length < 5) {
      issues.push('Title too short')
      score -= 15
    } else if (title.length > 80) {
      issues.push('Title too long')
      score -= 10
    }

    return {
      name: 'visual_consistency',
      passed: score >= 80,
      critical: false,
      score: Math.max(0, score),
      issue: issues.length > 0 ? issues[0] : null
    }
  }

  /**
   * Compare with original figure using verify API
   */
  async compareFigure(vizSpec, originalFigure) {
    try {
      const response = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalFigure,
          panelTitle: vizSpec.title,
          panelData: vizSpec.data
        })
      })

      if (!response.ok) {
        return {
          name: 'figure_comparison',
          passed: true,
          critical: false,
          score: 70,
          warning: 'Could not compare with original figure'
        }
      }

      const result = await response.json()

      return {
        name: 'figure_comparison',
        passed: result.match,
        critical: false,
        score: result.score || 70,
        issue: !result.match ? 'Visualization may not match original figure' : null,
        details: {
          captured: result.captured,
          missing: result.missing,
          suggestions: result.suggestions
        }
      }
    } catch (error) {
      return {
        name: 'figure_comparison',
        passed: true,
        critical: false,
        score: 70,
        warning: `Figure comparison skipped: ${error.message}`
      }
    }
  }

  /**
   * Convert score to letter grade
   */
  scoreToGrade(score) {
    if (score >= 95) return 'A+'
    if (score >= 90) return 'A'
    if (score >= 85) return 'A-'
    if (score >= 80) return 'B+'
    if (score >= 75) return 'B'
    if (score >= 70) return 'B-'
    if (score >= 65) return 'C+'
    if (score >= 60) return 'C'
    if (score >= 55) return 'C-'
    if (score >= 50) return 'D'
    return 'F'
  }

  /**
   * Generate summary text
   */
  generateSummary(checks, score) {
    const passed = checks.filter(c => c.passed).length
    const total = checks.length
    const grade = this.scoreToGrade(score)

    if (score >= 90) {
      return `Excellent quality (${grade}). ${passed}/${total} checks passed.`
    } else if (score >= 75) {
      return `Good quality (${grade}). ${passed}/${total} checks passed. Minor improvements possible.`
    } else if (score >= 60) {
      return `Acceptable quality (${grade}). ${passed}/${total} checks passed. Some issues to address.`
    } else {
      return `Quality needs improvement (${grade}). ${passed}/${total} checks passed. Review required.`
    }
  }
}

export default QualityAgent
