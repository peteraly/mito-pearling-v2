/**
 * BaseAgent - Abstract base class for all agents in the ecosystem
 *
 * Provides common functionality:
 * - Event emission via EventBus
 * - Retry logic with exponential backoff
 * - State management
 * - Error handling
 */

import { eventBus, AgentEvents } from '../lib/eventBus.js'

export const AgentState = {
  IDLE: 'idle',
  RUNNING: 'running',
  COMPLETE: 'complete',
  ERROR: 'error',
  RETRYING: 'retrying'
}

export class BaseAgent {
  constructor(name, options = {}) {
    this.name = name
    this.state = AgentState.IDLE
    this.options = {
      maxRetries: 3,
      retryDelay: 1000,
      timeout: 60000,
      ...options
    }
    this.currentTask = null
    this.progress = 0
    this.error = null
    this.retryCount = 0
    this.startTime = null
    this.endTime = null
    this.metrics = {
      totalRuns: 0,
      successfulRuns: 0,
      failedRuns: 0,
      averageRunTime: 0
    }
  }

  /**
   * Main entry point - runs the agent with retry logic
   * @param {*} input - Input data for the agent
   * @returns {Promise<*>} Agent output
   */
  async run(input) {
    this.startTime = Date.now()
    this.state = AgentState.RUNNING
    this.error = null
    this.progress = 0
    this.retryCount = 0
    this.metrics.totalRuns++

    this.emit(AgentEvents.AGENT_STARTED, {
      agent: this.name,
      input: this.summarizeInput(input)
    })

    try {
      const result = await this.executeWithRetry(input)

      this.state = AgentState.COMPLETE
      this.progress = 100
      this.endTime = Date.now()
      this.metrics.successfulRuns++
      this.updateAverageRunTime()

      this.emit(AgentEvents.AGENT_COMPLETE, {
        agent: this.name,
        duration: this.endTime - this.startTime,
        output: this.summarizeOutput(result)
      })

      return result
    } catch (error) {
      this.state = AgentState.ERROR
      this.error = error.message
      this.endTime = Date.now()
      this.metrics.failedRuns++

      this.emit(AgentEvents.AGENT_ERROR, {
        agent: this.name,
        error: error.message,
        retries: this.retryCount,
        duration: this.endTime - this.startTime
      })

      throw error
    }
  }

  /**
   * Execute with retry logic
   */
  async executeWithRetry(input) {
    let lastError = null

    for (let attempt = 0; attempt <= this.options.maxRetries; attempt++) {
      try {
        if (attempt > 0) {
          this.state = AgentState.RETRYING
          this.retryCount = attempt

          this.emit(AgentEvents.AGENT_RETRY, {
            agent: this.name,
            attempt,
            maxRetries: this.options.maxRetries
          })

          // Exponential backoff
          const delay = this.options.retryDelay * Math.pow(2, attempt - 1)
          await this.sleep(delay)
        }

        // Execute with timeout
        const result = await this.withTimeout(
          this.execute(input),
          this.options.timeout
        )

        return result
      } catch (error) {
        lastError = error
        console.error(`[${this.name}] Attempt ${attempt + 1} failed:`, error.message)

        // Check if error is retryable
        if (!this.isRetryable(error)) {
          throw error
        }
      }
    }

    throw lastError
  }

  /**
   * Abstract method - must be implemented by subclasses
   * @param {*} input - Input data
   * @returns {Promise<*>} Output data
   */
  async execute(input) {
    throw new Error(`${this.name}: execute() must be implemented`)
  }

  /**
   * Emit an event via the EventBus
   */
  emit(event, data) {
    eventBus.emit(event, {
      ...data,
      timestamp: Date.now()
    })
  }

  /**
   * Subscribe to an event
   */
  on(event, handler) {
    return eventBus.on(event, handler)
  }

  /**
   * Update progress (0-100)
   */
  setProgress(progress) {
    this.progress = Math.min(100, Math.max(0, progress))
    this.emit(`${this.name.toLowerCase()}:progress`, {
      agent: this.name,
      progress: this.progress
    })
  }

  /**
   * Check if an error is retryable
   */
  isRetryable(error) {
    const nonRetryableErrors = [
      'Invalid input',
      'Authentication failed',
      'Permission denied',
      'Not found'
    ]

    return !nonRetryableErrors.some(msg =>
      error.message.toLowerCase().includes(msg.toLowerCase())
    )
  }

  /**
   * Execute a promise with timeout
   */
  async withTimeout(promise, timeout) {
    return Promise.race([
      promise,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Timeout')), timeout)
      )
    ])
  }

  /**
   * Sleep utility
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  /**
   * Summarize input for logging (override for sensitive data)
   */
  summarizeInput(input) {
    if (typeof input === 'string') {
      return input.substring(0, 100) + (input.length > 100 ? '...' : '')
    }
    if (typeof input === 'object') {
      return Object.keys(input).join(', ')
    }
    return String(input)
  }

  /**
   * Summarize output for logging (override for sensitive data)
   */
  summarizeOutput(output) {
    if (typeof output === 'string') {
      return output.substring(0, 100) + (output.length > 100 ? '...' : '')
    }
    if (Array.isArray(output)) {
      return `Array[${output.length}]`
    }
    if (typeof output === 'object' && output !== null) {
      return Object.keys(output).join(', ')
    }
    return String(output)
  }

  /**
   * Update average run time metric
   */
  updateAverageRunTime() {
    const runTime = this.endTime - this.startTime
    const totalRuns = this.metrics.successfulRuns
    this.metrics.averageRunTime =
      (this.metrics.averageRunTime * (totalRuns - 1) + runTime) / totalRuns
  }

  /**
   * Get current status
   */
  getStatus() {
    return {
      name: this.name,
      state: this.state,
      progress: this.progress,
      currentTask: this.currentTask,
      error: this.error,
      retryCount: this.retryCount,
      metrics: { ...this.metrics }
    }
  }

  /**
   * Reset agent to initial state
   */
  reset() {
    this.state = AgentState.IDLE
    this.progress = 0
    this.error = null
    this.currentTask = null
    this.retryCount = 0
    this.startTime = null
    this.endTime = null
  }
}

export default BaseAgent
