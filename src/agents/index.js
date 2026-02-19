/**
 * Agent Ecosystem Index
 *
 * Exports all agents and utilities for the paper-to-visualization pipeline.
 */

// Base agent
export { BaseAgent, AgentState } from './BaseAgent.js'

// Core agents
export { ExtractorAgent } from './ExtractorAgent.js'
export { AnalyzerAgent } from './AnalyzerAgent.js'
export { VisualizerAgent } from './VisualizerAgent.js'
export { ValidatorAgent } from './ValidatorAgent.js'
export { QualityAgent } from './QualityAgent.js'
export { RepairAgent } from './RepairAgent.js'

// Orchestrator
export { OrchestratorAgent } from './OrchestratorAgent.js'

// Event system
export { eventBus, AgentEvents } from '../lib/eventBus.js'

// Runner
export { AgentRunner, RunnerState, getAgentRunner, createAgentRunnerHook } from '../lib/agentRunner.js'

/**
 * Agent ecosystem overview
 *
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │                    PAPER-TO-VIZ AGENT ECOSYSTEM                         │
 * └─────────────────────────────────────────────────────────────────────────┘
 *
 * ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
 * │  ORCHESTRATOR   │────▶│   EXTRACTOR     │────▶│   ANALYZER      │
 * │    AGENT        │     │    AGENT        │     │    AGENT        │
 * │                 │     │                 │     │                 │
 * │ • Receives input│     │ • PDF parsing   │     │ • Identify key  │
 * │ • Routes tasks  │     │ • Text chunking │     │   concepts      │
 * │ • Monitors flow │     │ • Figure detect │     │ • Classify      │
 * │ • Handles errors│     │ • Table extract │     │   content type  │
 * └─────────────────┘     └─────────────────┘     └─────────────────┘
 *         │
 *         └───────────────────────────────────────────────┐
 *                                                         │
 *                                                         ▼
 * ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
 * │   VISUALIZER    │────▶│   VALIDATOR     │────▶│    QUALITY      │
 * │    AGENT        │     │    AGENT        │     │    AGENT        │
 * │                 │     │                 │     │                 │
 * │ • Design viz    │     │ • Check accuracy│     │ • Visual QA     │
 * │ • Choose type   │     │ • Verify data   │     │ • Test interact │
 * │ • Plan interact │     │ • Test render   │     │ • Compare to    │
 * │ • Set complexity│     │ • Flag issues   │     │   paper figures │
 * └─────────────────┘     └─────────────────┘     └─────────────────┘
 *         │
 *         └───────────────────────────────────────────────┐
 *                                                         │
 *                                                         ▼
 * ┌─────────────────┐
 * │    REPAIR       │
 * │    AGENT        │
 * │                 │
 * │ • Fix JSON      │
 * │ • Fix rendering │
 * │ • Retry failed  │
 * │   generations   │
 * └─────────────────┘
 *
 * Communication via EventBus:
 * - Agents emit events for progress, completion, errors
 * - Orchestrator subscribes to all events
 * - UI can subscribe for real-time updates
 *
 * Self-healing:
 * - RepairAgent automatically fixes common errors
 * - Failed panels retry up to 3 times
 * - Graceful degradation to fallback visualizations
 */

/**
 * Quick start example:
 *
 * ```javascript
 * import { getAgentRunner } from './agents'
 *
 * const runner = getAgentRunner({
 *   panelCount: 8,
 *   enableQA: true,
 *   enableAutoRepair: true
 * })
 *
 * // Subscribe to events
 * runner.onEvent((event, data) => {
 *   console.log(event, data)
 * })
 *
 * // Run pipeline
 * const result = await runner.run({
 *   type: 'text',
 *   content: 'Your paper text here...'
 * })
 *
 * console.log(result.panels) // Generated visualizations
 * ```
 */
