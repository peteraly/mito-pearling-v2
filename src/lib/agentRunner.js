/**
 * AgentRunner - Runs agents autonomously and manages the pipeline
 *
 * Features:
 * - Autonomous pipeline execution
 * - Progress tracking and reporting
 * - Self-healing error handling
 * - Event streaming for UI updates
 * - Graceful cancellation
 */

import { eventBus, AgentEvents } from './eventBus.js'
import { OrchestratorAgent } from '../agents/OrchestratorAgent.js'

/**
 * Runner states
 */
export const RunnerState = {
  IDLE: 'idle',
  RUNNING: 'running',
  PAUSED: 'paused',
  COMPLETE: 'complete',
  ERROR: 'error',
  CANCELLED: 'cancelled'
}

/**
 * AgentRunner class for autonomous pipeline execution
 */
export class AgentRunner {
  constructor(options = {}) {
    this.options = {
      panelCount: 8,
      enableQA: true,
      enableAutoRepair: true,
      parallelBatchSize: 3,
      maxPanelRetries: 3,
      verbose: false,
      ...options
    }

    // Initialize orchestrator
    this.orchestrator = new OrchestratorAgent({
      config: this.options
    })

    // State
    this.state = RunnerState.IDLE
    this.currentRun = null
    this.history = []
    this.listeners = new Map()

    // Setup event forwarding
    this.setupEventForwarding()
  }

  /**
   * Setup event forwarding for UI updates
   */
  setupEventForwarding() {
    // Forward all relevant events
    const eventsToForward = [
      AgentEvents.PIPELINE_STARTED,
      AgentEvents.PIPELINE_COMPLETE,
      AgentEvents.PIPELINE_ERROR,
      AgentEvents.PIPELINE_CANCELLED,
      AgentEvents.EXTRACTION_STARTED,
      AgentEvents.EXTRACTION_PROGRESS,
      AgentEvents.EXTRACTION_COMPLETE,
      AgentEvents.ANALYSIS_STARTED,
      AgentEvents.ANALYSIS_COMPLETE,
      AgentEvents.VISUALIZATION_STARTED,
      AgentEvents.VISUALIZATION_COMPLETE,
      AgentEvents.VALIDATION_STARTED,
      AgentEvents.VALIDATION_PASSED,
      AgentEvents.VALIDATION_FAILED,
      AgentEvents.QA_STARTED,
      AgentEvents.QA_PASSED,
      AgentEvents.QA_FAILED,
      AgentEvents.REPAIR_STARTED,
      AgentEvents.REPAIR_COMPLETE,
      AgentEvents.REPAIR_FAILED,
      AgentEvents.AGENT_STARTED,
      AgentEvents.AGENT_COMPLETE,
      AgentEvents.AGENT_ERROR,
      AgentEvents.AGENT_RETRY,
      'pipeline:phase',
      'pipeline:batch',
      'panel:generated'
    ]

    eventsToForward.forEach(event => {
      eventBus.on(event, (data) => {
        this.notifyListeners(event, data)
      })
    })
  }

  /**
   * Add event listener
   * @param {Function} callback - Called with (event, data)
   * @returns {Function} Unsubscribe function
   */
  onEvent(callback) {
    const id = Date.now() + Math.random()
    this.listeners.set(id, callback)
    return () => this.listeners.delete(id)
  }

  /**
   * Notify all listeners
   */
  notifyListeners(event, data) {
    this.listeners.forEach(callback => {
      try {
        callback(event, data)
      } catch (e) {
        console.error('[AgentRunner] Listener error:', e)
      }
    })
  }

  /**
   * Run the full pipeline
   * @param {Object} input - { type, content }
   * @returns {Promise<Object>} Pipeline result
   */
  async run(input) {
    if (this.state === RunnerState.RUNNING) {
      throw new Error('Pipeline already running')
    }

    this.state = RunnerState.RUNNING
    this.currentRun = {
      id: `run_${Date.now()}`,
      input,
      startTime: Date.now(),
      events: []
    }

    try {
      const result = await this.orchestrator.run({
        ...input,
        panelCount: this.options.panelCount
      })

      this.state = RunnerState.COMPLETE
      this.currentRun.endTime = Date.now()
      this.currentRun.result = result

      // Save to history
      this.history.push({ ...this.currentRun })

      return result

    } catch (error) {
      this.state = RunnerState.ERROR
      this.currentRun.endTime = Date.now()
      this.currentRun.error = error.message

      // Save to history
      this.history.push({ ...this.currentRun })

      throw error
    }
  }

  /**
   * Cancel current run
   */
  cancel() {
    if (this.state === RunnerState.RUNNING) {
      this.orchestrator.cancel()
      this.state = RunnerState.CANCELLED

      if (this.currentRun) {
        this.currentRun.endTime = Date.now()
        this.currentRun.cancelled = true
        this.history.push({ ...this.currentRun })
      }
    }
  }

  /**
   * Reset runner to initial state
   */
  reset() {
    this.state = RunnerState.IDLE
    this.currentRun = null
    this.orchestrator.reset()
  }

  /**
   * Get current status
   */
  getStatus() {
    return {
      state: this.state,
      orchestratorStatus: this.orchestrator.getStatus(),
      currentRun: this.currentRun ? {
        id: this.currentRun.id,
        startTime: this.currentRun.startTime,
        duration: Date.now() - this.currentRun.startTime
      } : null,
      historyCount: this.history.length
    }
  }

  /**
   * Get run history
   */
  getHistory() {
    return [...this.history]
  }

  /**
   * Configure options
   */
  configure(options) {
    this.options = { ...this.options, ...options }
    this.orchestrator = new OrchestratorAgent({
      config: this.options
    })
  }
}

/**
 * Singleton instance for application-wide use
 */
let runnerInstance = null

export function getAgentRunner(options) {
  if (!runnerInstance) {
    runnerInstance = new AgentRunner(options)
  } else if (options) {
    runnerInstance.configure(options)
  }
  return runnerInstance
}

/**
 * React hook for using the agent runner
 */
export function createAgentRunnerHook() {
  const { useState, useEffect, useCallback, useRef } = require('react')

  return function useAgentRunner(options = {}) {
    const [state, setState] = useState(RunnerState.IDLE)
    const [progress, setProgress] = useState(0)
    const [currentPhase, setCurrentPhase] = useState(null)
    const [panels, setPanels] = useState([])
    const [error, setError] = useState(null)
    const [events, setEvents] = useState([])
    const [agentStatus, setAgentStatus] = useState({})

    const runnerRef = useRef(null)
    const unsubscribeRef = useRef(null)

    // Initialize runner
    useEffect(() => {
      runnerRef.current = getAgentRunner(options)

      // Subscribe to events
      unsubscribeRef.current = runnerRef.current.onEvent((event, data) => {
        // Update state based on events
        handleEvent(event, data)

        // Add to events log
        setEvents(prev => [...prev.slice(-100), { event, data, time: Date.now() }])
      })

      return () => {
        if (unsubscribeRef.current) {
          unsubscribeRef.current()
        }
      }
    }, [])

    // Handle events
    const handleEvent = useCallback((event, data) => {
      switch (event) {
        case AgentEvents.PIPELINE_STARTED:
          setState(RunnerState.RUNNING)
          setProgress(0)
          setPanels([])
          setError(null)
          break

        case 'pipeline:phase':
          setCurrentPhase(data.phase)
          setProgress(data.progress)
          break

        case 'panel:generated':
          setPanels(prev => {
            // Avoid duplicates
            const existing = prev.find(p => p.panelId === data.panelId)
            if (existing) return prev
            return [...prev, data]
          })
          break

        case AgentEvents.PIPELINE_COMPLETE:
          setState(RunnerState.COMPLETE)
          setProgress(100)
          break

        case AgentEvents.PIPELINE_ERROR:
          setState(RunnerState.ERROR)
          setError(data.error)
          break

        case AgentEvents.PIPELINE_CANCELLED:
          setState(RunnerState.CANCELLED)
          break

        case AgentEvents.AGENT_STARTED:
        case AgentEvents.AGENT_COMPLETE:
        case AgentEvents.AGENT_ERROR:
          setAgentStatus(prev => ({
            ...prev,
            [data.agent]: {
              state: event.includes('STARTED') ? 'running' :
                     event.includes('COMPLETE') ? 'complete' :
                     event.includes('ERROR') ? 'error' : 'idle',
              lastUpdate: Date.now(),
              ...data
            }
          }))
          break
      }
    }, [])

    // Actions
    const run = useCallback(async (input) => {
      if (!runnerRef.current) return

      try {
        const result = await runnerRef.current.run(input)
        return result
      } catch (err) {
        setError(err.message)
        throw err
      }
    }, [])

    const cancel = useCallback(() => {
      if (runnerRef.current) {
        runnerRef.current.cancel()
      }
    }, [])

    const reset = useCallback(() => {
      if (runnerRef.current) {
        runnerRef.current.reset()
      }
      setState(RunnerState.IDLE)
      setProgress(0)
      setCurrentPhase(null)
      setPanels([])
      setError(null)
      setEvents([])
      setAgentStatus({})
    }, [])

    return {
      state,
      progress,
      currentPhase,
      panels,
      error,
      events,
      agentStatus,
      isRunning: state === RunnerState.RUNNING,
      isComplete: state === RunnerState.COMPLETE,
      isError: state === RunnerState.ERROR,
      run,
      cancel,
      reset
    }
  }
}

export default AgentRunner
