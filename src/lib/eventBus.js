/**
 * EventBus - Central event system for agent communication
 *
 * Enables decoupled communication between agents in the pipeline.
 * Supports typed events, subscriptions, and event history for debugging.
 */

class EventBus {
  constructor() {
    this.listeners = new Map()
    this.eventHistory = []
    this.maxHistorySize = 100
  }

  /**
   * Subscribe to an event
   * @param {string} event - Event name (e.g., 'extraction:complete')
   * @param {Function} callback - Handler function
   * @returns {Function} Unsubscribe function
   */
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event).add(callback)

    // Return unsubscribe function
    return () => this.off(event, callback)
  }

  /**
   * Subscribe to an event once
   * @param {string} event - Event name
   * @param {Function} callback - Handler function
   */
  once(event, callback) {
    const wrapper = (...args) => {
      this.off(event, wrapper)
      callback(...args)
    }
    this.on(event, wrapper)
  }

  /**
   * Unsubscribe from an event
   * @param {string} event - Event name
   * @param {Function} callback - Handler to remove
   */
  off(event, callback) {
    const handlers = this.listeners.get(event)
    if (handlers) {
      handlers.delete(callback)
    }
  }

  /**
   * Emit an event
   * @param {string} event - Event name
   * @param {*} data - Event payload
   */
  emit(event, data) {
    const timestamp = Date.now()
    const eventRecord = { event, data, timestamp }

    // Store in history
    this.eventHistory.push(eventRecord)
    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory.shift()
    }

    // Log for debugging
    console.log(`[EventBus] ${event}`, data ? JSON.stringify(data).slice(0, 100) : '')

    // Notify listeners
    const handlers = this.listeners.get(event)
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data, eventRecord)
        } catch (error) {
          console.error(`[EventBus] Error in handler for ${event}:`, error)
          this.emit('error:handler', { event, error: error.message })
        }
      })
    }

    // Also emit to wildcard listeners
    const wildcardHandlers = this.listeners.get('*')
    if (wildcardHandlers) {
      wildcardHandlers.forEach(handler => {
        try {
          handler(event, data, eventRecord)
        } catch (error) {
          console.error(`[EventBus] Error in wildcard handler:`, error)
        }
      })
    }
  }

  /**
   * Wait for an event (Promise-based)
   * @param {string} event - Event to wait for
   * @param {number} timeout - Timeout in ms (default: 30000)
   * @returns {Promise} Resolves with event data
   */
  waitFor(event, timeout = 30000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.off(event, handler)
        reject(new Error(`Timeout waiting for event: ${event}`))
      }, timeout)

      const handler = (data) => {
        clearTimeout(timer)
        resolve(data)
      }

      this.once(event, handler)
    })
  }

  /**
   * Get event history
   * @param {string} eventFilter - Optional event name filter
   * @returns {Array} Event records
   */
  getHistory(eventFilter = null) {
    if (eventFilter) {
      return this.eventHistory.filter(e => e.event === eventFilter)
    }
    return [...this.eventHistory]
  }

  /**
   * Clear all listeners and history
   */
  clear() {
    this.listeners.clear()
    this.eventHistory = []
  }

  /**
   * Get all registered events
   * @returns {Array} Event names
   */
  getRegisteredEvents() {
    return Array.from(this.listeners.keys())
  }
}

// Singleton instance for the application
export const eventBus = new EventBus()

// Event type constants
export const AgentEvents = {
  // Pipeline events
  PIPELINE_STARTED: 'pipeline:started',
  PIPELINE_COMPLETE: 'pipeline:complete',
  PIPELINE_ERROR: 'pipeline:error',
  PIPELINE_CANCELLED: 'pipeline:cancelled',

  // Extraction events
  EXTRACTION_STARTED: 'extraction:started',
  EXTRACTION_PROGRESS: 'extraction:progress',
  EXTRACTION_COMPLETE: 'extraction:complete',
  EXTRACTION_ERROR: 'extraction:error',

  // Analysis events
  ANALYSIS_STARTED: 'analysis:started',
  ANALYSIS_COMPLETE: 'analysis:complete',
  ANALYSIS_ERROR: 'analysis:error',

  // Visualization events
  VISUALIZATION_STARTED: 'visualization:started',
  VISUALIZATION_PROGRESS: 'visualization:progress',
  VISUALIZATION_COMPLETE: 'visualization:complete',
  VISUALIZATION_ERROR: 'visualization:error',

  // Validation events
  VALIDATION_STARTED: 'validation:started',
  VALIDATION_PASSED: 'validation:passed',
  VALIDATION_FAILED: 'validation:failed',

  // Rendering events
  RENDER_STARTED: 'render:started',
  RENDER_COMPLETE: 'render:complete',
  RENDER_ERROR: 'render:error',

  // Quality events
  QA_STARTED: 'qa:started',
  QA_PASSED: 'qa:passed',
  QA_FAILED: 'qa:failed',

  // Repair events
  REPAIR_STARTED: 'repair:started',
  REPAIR_COMPLETE: 'repair:complete',
  REPAIR_FAILED: 'repair:failed',

  // Agent lifecycle
  AGENT_STARTED: 'agent:started',
  AGENT_COMPLETE: 'agent:complete',
  AGENT_ERROR: 'agent:error',
  AGENT_RETRY: 'agent:retry'
}

export default EventBus
