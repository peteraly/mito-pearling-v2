/**
 * OrchestratorAgent - Coordinates all agents in the pipeline
 *
 * Responsibilities:
 * - Receive and validate input
 * - Coordinate pipeline execution
 * - Monitor all other agents
 * - Handle errors and retries
 * - Report progress to user
 */

import { BaseAgent, AgentState } from './BaseAgent.js'
import { eventBus, AgentEvents } from '../lib/eventBus.js'

// Import all agents
import { ExtractorAgent } from './ExtractorAgent.js'
import { AnalyzerAgent } from './AnalyzerAgent.js'
import { VisualizerAgent } from './VisualizerAgent.js'
import { ValidatorAgent } from './ValidatorAgent.js'
import { QualityAgent } from './QualityAgent.js'
import { RepairAgent } from './RepairAgent.js'

export class OrchestratorAgent extends BaseAgent {
  constructor(options = {}) {
    super('Orchestrator', {
      maxRetries: 2,
      timeout: 300000, // 5 minutes total
      ...options
    })

    // Initialize all agents
    this.agents = {
      extractor: new ExtractorAgent(),
      analyzer: new AnalyzerAgent(),
      visualizer: new VisualizerAgent(),
      validator: new ValidatorAgent(),
      quality: new QualityAgent(),
      repair: new RepairAgent()
    }

    // Pipeline state
    this.pipelineState = {
      status: 'idle',
      currentPhase: null,
      progress: 0,
      startTime: null,
      panels: [],
      errors: []
    }

    // Configuration
    this.config = {
      maxPanelRetries: 3,
      parallelBatchSize: 3,
      enableQA: true,
      enableAutoRepair: true,
      ...options.config
    }

    // Setup event listeners
    this.setupEventListeners()
  }

  /**
   * Setup event listeners for monitoring
   */
  setupEventListeners() {
    // Listen for all agent events
    eventBus.on('*', (event, data) => {
      this.logAgentActivity(event, data)
    })

    // Listen for specific error events
    eventBus.on(AgentEvents.AGENT_ERROR, (data) => {
      this.handleAgentError(data)
    })
  }

  /**
   * Log agent activity
   */
  logAgentActivity(event, data) {
    if (this.config.verbose) {
      console.log(`[Orchestrator] Event: ${event}`, data)
    }
  }

  /**
   * Handle agent errors
   */
  handleAgentError(data) {
    this.pipelineState.errors.push({
      agent: data.agent,
      error: data.error,
      timestamp: new Date().toISOString()
    })
  }

  /**
   * Execute the full pipeline
   * @param {Object} input - { type, content, panelCount }
   * @returns {Promise<Object>} Generated panels
   */
  async execute(input) {
    const { type, content, panelCount = 8 } = input

    if (!type || !content) {
      throw new Error('Invalid input: requires type and content')
    }

    // Initialize pipeline state
    this.pipelineState = {
      status: 'running',
      currentPhase: 'extraction',
      progress: 0,
      startTime: Date.now(),
      panels: [],
      errors: []
    }

    this.emit(AgentEvents.PIPELINE_STARTED, {
      type,
      contentLength: content.length,
      panelCount
    })

    try {
      // Phase 1: Extraction
      this.updatePhase('extraction', 5)
      const extractedData = await this.runExtraction({ type, content })

      // Phase 2: Analysis
      this.updatePhase('analysis', 20)
      const analysis = await this.runAnalysis(extractedData)

      // Phase 3: Visualization (parallel batches)
      this.updatePhase('visualization', 30)
      const panels = await this.runVisualization(analysis, extractedData, panelCount)

      // Phase 4: Quality Assurance
      if (this.config.enableQA) {
        this.updatePhase('quality', 85)
        await this.runQualityAssurance(panels, extractedData)
      }

      // Complete
      this.updatePhase('complete', 100)

      this.pipelineState.status = 'complete'

      this.emit(AgentEvents.PIPELINE_COMPLETE, {
        panelCount: panels.length,
        duration: Date.now() - this.pipelineState.startTime,
        errors: this.pipelineState.errors.length
      })

      return {
        success: true,
        panels: this.pipelineState.panels,
        metadata: {
          extractedData,
          analysis: analysis.contentAnalysis,
          duration: Date.now() - this.pipelineState.startTime,
          errors: this.pipelineState.errors
        }
      }

    } catch (error) {
      this.pipelineState.status = 'error'

      this.emit(AgentEvents.PIPELINE_ERROR, {
        error: error.message,
        phase: this.pipelineState.currentPhase
      })

      throw error
    }
  }

  /**
   * Update pipeline phase and progress
   */
  updatePhase(phase, progress) {
    this.pipelineState.currentPhase = phase
    this.pipelineState.progress = progress
    this.setProgress(progress)

    this.emit('pipeline:phase', {
      phase,
      progress
    })
  }

  /**
   * Run extraction phase
   */
  async runExtraction(input) {
    try {
      return await this.agents.extractor.run(input)
    } catch (error) {
      // Try to repair
      if (this.config.enableAutoRepair) {
        const repairResult = await this.agents.repair.run({
          error,
          context: JSON.stringify(input)
        })

        if (repairResult.success && repairResult.action === 'retry') {
          await this.sleep(repairResult.delay || 1000)
          return await this.agents.extractor.run(input)
        }
      }
      throw error
    }
  }

  /**
   * Run analysis phase
   */
  async runAnalysis(extractedData) {
    try {
      return await this.agents.analyzer.run(extractedData)
    } catch (error) {
      // Try to repair
      if (this.config.enableAutoRepair) {
        const repairResult = await this.agents.repair.run({
          error,
          context: JSON.stringify(extractedData).substring(0, 1000)
        })

        if (repairResult.success && repairResult.action === 'retry') {
          await this.sleep(repairResult.delay || 1000)
          return await this.agents.analyzer.run(extractedData)
        }
      }
      throw error
    }
  }

  /**
   * Run visualization phase for all panels
   */
  async runVisualization(analysis, extractedData, panelCount) {
    const panelSpecs = analysis.panels.slice(0, panelCount)
    const results = []

    // Process in batches
    for (let i = 0; i < panelSpecs.length; i += this.config.parallelBatchSize) {
      const batch = panelSpecs.slice(i, i + this.config.parallelBatchSize)

      // Update progress
      const progressStart = 30
      const progressEnd = 85
      const batchProgress = progressStart + (i / panelSpecs.length) * (progressEnd - progressStart)
      this.setProgress(batchProgress)

      this.emit('pipeline:batch', {
        batchStart: i,
        batchSize: batch.length,
        total: panelSpecs.length
      })

      // Process batch in parallel
      const batchPromises = batch.map((panelSpec, batchIndex) =>
        this.processPanel(panelSpec, extractedData, analysis.contentAnalysis, i + batchIndex)
      )

      const batchResults = await Promise.all(batchPromises)

      // Add to results
      batchResults.forEach(result => {
        if (result) {
          results.push(result)
          this.pipelineState.panels.push(result)

          this.emit('panel:generated', {
            panelId: result.panelId,
            title: result.title,
            totalGenerated: results.length
          })
        }
      })
    }

    return results
  }

  /**
   * Process a single panel through visualizer and validator
   */
  async processPanel(panelSpec, extractedData, contentAnalysis, index) {
    let attempts = 0

    while (attempts < this.config.maxPanelRetries) {
      try {
        attempts++

        // Visualize
        const vizSpec = await this.agents.visualizer.run({
          panelSpec,
          extractedData,
          contentAnalysis
        })

        // Validate
        const validation = await this.agents.validator.run({
          vizSpec,
          panelSpec,
          extractedData
        })

        if (validation.passed) {
          return validation.validatedSpec || vizSpec
        }

        // Validation failed - try to repair
        if (this.config.enableAutoRepair && attempts < this.config.maxPanelRetries) {
          const repairResult = await this.agents.repair.run({
            error: new Error(validation.issues.join('; ')),
            vizSpec,
            panelSpec
          })

          if (repairResult.success && repairResult.fixedSpec) {
            // Retry validation with fixed spec
            const revalidation = await this.agents.validator.run({
              vizSpec: repairResult.fixedSpec,
              panelSpec,
              extractedData
            })

            if (revalidation.passed) {
              return revalidation.validatedSpec || repairResult.fixedSpec
            }
          }
        }

        // Continue to next attempt
        console.warn(`[Orchestrator] Panel ${index + 1} validation failed, attempt ${attempts}`)

      } catch (error) {
        console.error(`[Orchestrator] Panel ${index + 1} error:`, error.message)

        // Try repair
        if (this.config.enableAutoRepair && attempts < this.config.maxPanelRetries) {
          const repairResult = await this.agents.repair.run({
            error,
            panelSpec
          })

          if (repairResult.success && repairResult.fixedSpec) {
            return repairResult.fixedSpec
          }
        }
      }
    }

    // Return fallback panel after all retries
    return this.createFallbackPanel(panelSpec, index)
  }

  /**
   * Run quality assurance on all panels
   */
  async runQualityAssurance(panels, extractedData) {
    const qaResults = []

    for (const panel of panels) {
      try {
        const qaResult = await this.agents.quality.run({
          vizSpec: panel
        })

        qaResults.push({
          panelId: panel.panelId,
          ...qaResult
        })

        // Update panel with QA metadata
        panel.qaScore = qaResult.score
        panel.qaGrade = qaResult.grade

      } catch (error) {
        console.warn(`[Orchestrator] QA failed for panel ${panel.panelId}:`, error.message)
        qaResults.push({
          panelId: panel.panelId,
          passed: true,
          score: 70,
          error: error.message
        })
      }
    }

    return qaResults
  }

  /**
   * Create fallback panel when generation fails
   */
  createFallbackPanel(panelSpec, index) {
    return {
      panelId: panelSpec.panelId || index + 1,
      title: panelSpec.title || `Panel ${index + 1}`,
      visualizationType: 'bar_chart',
      color: '#3b82f6',
      icon: '📊',
      error: 'Panel generation failed after multiple attempts',
      data: {
        labels: ['Finding 1', 'Finding 2', 'Finding 3'],
        values: [70, 85, 60]
      },
      content: {
        simple: {
          emoji: '⚠️',
          headline: panelSpec.title || 'Panel',
          analogy: 'This panel encountered issues during generation.',
          keyNumber: { value: 'Retry', label: 'recommended' }
        },
        standard: {
          mechanism: 'Panel generation encountered errors. Please try regenerating.',
          findings: ['Generation error - retry recommended'],
          methods: 'N/A'
        },
        expert: {
          technicalDetail: 'Panel failed to generate properly.',
          statistics: 'N/A',
          caveats: 'This panel needs regeneration',
          citation: panelSpec.reference || 'N/A'
        }
      }
    }
  }

  /**
   * Get current pipeline status
   */
  getStatus() {
    return {
      ...this.pipelineState,
      agents: Object.fromEntries(
        Object.entries(this.agents).map(([name, agent]) => [name, agent.getStatus()])
      )
    }
  }

  /**
   * Cancel the pipeline
   */
  cancel() {
    this.pipelineState.status = 'cancelled'
    this.emit(AgentEvents.PIPELINE_CANCELLED, {
      phase: this.pipelineState.currentPhase,
      progress: this.pipelineState.progress
    })
  }

  /**
   * Reset the orchestrator
   */
  reset() {
    super.reset()
    this.pipelineState = {
      status: 'idle',
      currentPhase: null,
      progress: 0,
      startTime: null,
      panels: [],
      errors: []
    }

    // Reset all agents
    Object.values(this.agents).forEach(agent => agent.reset())
  }
}

export default OrchestratorAgent
