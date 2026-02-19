/**
 * AgentStatus - UI component showing agent activity in real-time
 *
 * Features:
 * - Visual pipeline diagram
 * - Agent status indicators
 * - Progress tracking
 * - Event log
 * - Error display
 */

import { useState, useEffect, useMemo } from 'react'

// Agent definitions with metadata
const AGENTS = [
  { id: 'extractor', name: 'Extractor', icon: '📄', description: 'Parses documents' },
  { id: 'analyzer', name: 'Analyzer', icon: '🔍', description: 'Identifies concepts' },
  { id: 'visualizer', name: 'Visualizer', icon: '🎨', description: 'Designs visualizations' },
  { id: 'validator', name: 'Validator', icon: '✓', description: 'Checks accuracy' },
  { id: 'quality', name: 'Quality', icon: '⭐', description: 'Tests output' },
  { id: 'repair', name: 'Repair', icon: '🔧', description: 'Fixes errors' }
]

// Phase metadata
const PHASES = {
  idle: { label: 'Ready', color: 'gray' },
  extraction: { label: 'Extracting', color: 'blue', agent: 'extractor' },
  analysis: { label: 'Analyzing', color: 'purple', agent: 'analyzer' },
  planning: { label: 'Planning', color: 'indigo', agent: 'analyzer' },
  visualization: { label: 'Generating', color: 'amber', agent: 'visualizer' },
  validation: { label: 'Validating', color: 'cyan', agent: 'validator' },
  quality: { label: 'QA Testing', color: 'emerald', agent: 'quality' },
  complete: { label: 'Complete', color: 'green' },
  error: { label: 'Error', color: 'red' }
}

/**
 * Agent card component
 */
function AgentCard({ agent, status, isActive }) {
  const stateColors = {
    idle: 'bg-gray-700 border-gray-600',
    running: 'bg-blue-900/50 border-blue-500 ring-2 ring-blue-500/50',
    complete: 'bg-green-900/30 border-green-500/50',
    error: 'bg-red-900/30 border-red-500/50',
    retrying: 'bg-amber-900/30 border-amber-500/50'
  }

  const stateIcons = {
    idle: '⏸',
    running: '⚡',
    complete: '✓',
    error: '✗',
    retrying: '↻'
  }

  const currentState = status?.state || 'idle'

  return (
    <div
      className={`
        relative p-3 rounded-xl border transition-all duration-300
        ${stateColors[currentState]}
        ${isActive ? 'scale-105 shadow-lg' : 'scale-100'}
      `}
    >
      {/* Status indicator */}
      <div className="absolute -top-1 -right-1">
        {currentState === 'running' && (
          <span className="flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
          </span>
        )}
        {currentState === 'complete' && (
          <span className="inline-flex h-3 w-3 rounded-full bg-green-500"></span>
        )}
        {currentState === 'error' && (
          <span className="inline-flex h-3 w-3 rounded-full bg-red-500"></span>
        )}
      </div>

      {/* Agent info */}
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg">{agent.icon}</span>
        <span className="text-sm font-semibold text-white">{agent.name}</span>
        <span className="text-xs ml-auto">{stateIcons[currentState]}</span>
      </div>

      <p className="text-xs text-gray-400 truncate">{agent.description}</p>

      {/* Progress */}
      {status?.progress > 0 && status?.progress < 100 && (
        <div className="mt-2 h-1 bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 transition-all duration-300"
            style={{ width: `${status.progress}%` }}
          />
        </div>
      )}
    </div>
  )
}

/**
 * Pipeline visualization
 */
function PipelineVisualization({ phase, progress, agentStatus }) {
  const phaseInfo = PHASES[phase] || PHASES.idle

  return (
    <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
      {/* Phase header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <span className={`
            inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold
            bg-${phaseInfo.color}-500/20 text-${phaseInfo.color}-400
          `}>
            {phase === 'running' && (
              <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
            )}
            {phaseInfo.label}
          </span>
        </div>
        <span className="text-2xl font-bold text-white">{Math.round(progress)}%</span>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-gray-700 rounded-full overflow-hidden mb-4">
        <div
          className={`h-full bg-${phaseInfo.color}-500 transition-all duration-500`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Agent grid */}
      <div className="grid grid-cols-3 gap-3">
        {AGENTS.map(agent => (
          <AgentCard
            key={agent.id}
            agent={agent}
            status={agentStatus[agent.id]}
            isActive={phaseInfo.agent === agent.id}
          />
        ))}
      </div>
    </div>
  )
}

/**
 * Event log component
 */
function EventLog({ events, maxEvents = 20 }) {
  const recentEvents = useMemo(() =>
    events.slice(-maxEvents).reverse(),
    [events, maxEvents]
  )

  const eventColors = {
    'pipeline:started': 'text-blue-400',
    'pipeline:phase': 'text-purple-400',
    'pipeline:complete': 'text-green-400',
    'pipeline:error': 'text-red-400',
    'panel:generated': 'text-emerald-400',
    'warning': 'text-amber-400'
  }

  return (
    <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
      <h3 className="text-sm font-semibold text-gray-300 mb-3">Activity Log</h3>
      <div className="space-y-1 max-h-48 overflow-y-auto text-xs font-mono">
        {recentEvents.length === 0 ? (
          <p className="text-gray-500 italic">No events yet</p>
        ) : (
          recentEvents.map((evt, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span className="text-gray-600 shrink-0">
                {new Date(evt.time).toLocaleTimeString()}
              </span>
              <span className={eventColors[evt.event] || 'text-gray-400'}>
                {evt.event}
              </span>
              {evt.data?.message && (
                <span className="text-gray-500 truncate">
                  {evt.data.message}
                </span>
              )}
              {evt.data?.panelId && (
                <span className="text-gray-500">
                  Panel {evt.data.panelId}
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

/**
 * Panel progress display
 */
function PanelProgress({ panels, totalPanels }) {
  return (
    <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-300">Panels Generated</h3>
        <span className="text-lg font-bold text-white">
          {panels.length}/{totalPanels}
        </span>
      </div>

      <div className="flex flex-wrap gap-1">
        {Array.from({ length: totalPanels }, (_, i) => {
          const panel = panels.find(p => p.panelId === i + 1)
          return (
            <div
              key={i}
              className={`
                w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold
                transition-all duration-300
                ${panel
                  ? 'bg-green-500/30 text-green-400 border border-green-500/50'
                  : 'bg-gray-700/50 text-gray-500 border border-gray-600'}
              `}
              title={panel?.title || `Panel ${i + 1}`}
            >
              {panel ? '✓' : i + 1}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Error display
 */
function ErrorDisplay({ error, onRetry }) {
  if (!error) return null

  return (
    <div className="bg-red-900/20 rounded-xl p-4 border border-red-500/30">
      <div className="flex items-start gap-3">
        <span className="text-2xl">⚠️</span>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-red-400 mb-1">Error Occurred</h3>
          <p className="text-xs text-red-300">{error}</p>
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-3 py-1 bg-red-500/20 text-red-400 rounded-lg text-xs font-semibold hover:bg-red-500/30 transition-colors"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * Main AgentStatus component
 */
export default function AgentStatus({
  state = 'idle',
  phase = 'idle',
  progress = 0,
  panels = [],
  totalPanels = 8,
  agentStatus = {},
  events = [],
  error = null,
  onRetry = null,
  showLog = true,
  compact = false
}) {
  if (compact) {
    // Compact mode - just show progress bar and status
    return (
      <div className="bg-gray-800 rounded-xl p-3 border border-gray-700">
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-semibold text-white">
                {PHASES[phase]?.label || 'Ready'}
              </span>
              <span className="text-sm text-gray-400">{Math.round(progress)}%</span>
            </div>
            <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          {state === 'running' && (
            <span className="flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-2.5 w-2.5 rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
            </span>
          )}
          {state === 'complete' && (
            <span className="text-green-500">✓</span>
          )}
          {state === 'error' && (
            <span className="text-red-500">✗</span>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Error display */}
      <ErrorDisplay error={error} onRetry={onRetry} />

      {/* Pipeline visualization */}
      <PipelineVisualization
        phase={phase}
        progress={progress}
        agentStatus={agentStatus}
      />

      {/* Panel progress */}
      {(state === 'running' || panels.length > 0) && (
        <PanelProgress panels={panels} totalPanels={totalPanels} />
      )}

      {/* Event log */}
      {showLog && events.length > 0 && (
        <EventLog events={events} />
      )}
    </div>
  )
}
