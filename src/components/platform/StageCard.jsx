import { useState } from 'react'
import JsonViewer, { DataSummary } from './JsonViewer'

/**
 * StageCard - Displays a single pipeline stage with input/output
 */
export default function StageCard({
  name,
  icon,
  status,
  input,
  output,
  error,
  stageType,
  isActive = false
}) {
  const [showInput, setShowInput] = useState(false)
  const [showOutput, setShowOutput] = useState(false)

  const statusConfig = {
    pending: { color: '#64748b', bg: '#1e293b', label: 'Pending', icon: '○' },
    running: { color: '#fbbf24', bg: '#422006', label: 'Running...', icon: '◐' },
    complete: { color: '#22c55e', bg: '#052e16', label: 'Complete', icon: '●' },
    error: { color: '#ef4444', bg: '#450a0a', label: 'Error', icon: '✕' }
  }

  const config = statusConfig[status] || statusConfig.pending

  return (
    <div style={{
      background: isActive ? '#1e293b' : '#0f172a',
      border: `2px solid ${isActive ? config.color : '#1e293b'}`,
      borderRadius: '12px',
      padding: '16px',
      transition: 'all 0.3s ease',
      opacity: status === 'pending' ? 0.6 : 1
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{
            fontSize: '24px',
            filter: status === 'pending' ? 'grayscale(1)' : 'none'
          }}>
            {icon}
          </span>
          <div>
            <div style={{
              fontSize: '14px',
              fontWeight: '700',
              color: '#f1f5f9'
            }}>
              {name}
            </div>
            <div style={{
              fontSize: '11px',
              color: '#64748b'
            }}>
              Agent
            </div>
          </div>
        </div>

        {/* Status badge */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 10px',
          background: config.bg,
          borderRadius: '6px',
          border: `1px solid ${config.color}40`
        }}>
          <span style={{
            color: config.color,
            fontSize: '10px',
            animation: status === 'running' ? 'pulse 1s infinite' : 'none'
          }}>
            {config.icon}
          </span>
          <span style={{
            color: config.color,
            fontSize: '11px',
            fontWeight: '600'
          }}>
            {config.label}
          </span>
        </div>
      </div>

      {/* Error display */}
      {error && (
        <div style={{
          padding: '10px 12px',
          background: '#450a0a',
          border: '1px solid #ef4444',
          borderRadius: '8px',
          marginBottom: '12px'
        }}>
          <div style={{
            fontSize: '11px',
            fontWeight: '600',
            color: '#ef4444',
            marginBottom: '4px'
          }}>
            Error:
          </div>
          <div style={{
            fontSize: '12px',
            color: '#fca5a5',
            fontFamily: 'ui-monospace, monospace'
          }}>
            {typeof error === 'string' ? error : JSON.stringify(error)}
          </div>
        </div>
      )}

      {/* Input Section */}
      {input && (
        <div style={{ marginBottom: '12px' }}>
          <button
            onClick={() => setShowInput(!showInput)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              width: '100%',
              padding: '8px 12px',
              background: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              color: '#94a3b8',
              fontSize: '11px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <span style={{ color: '#f59e0b' }}>INPUT</span>
            <span style={{ marginLeft: 'auto', opacity: 0.5 }}>
              {showInput ? '▼' : '▶'}
            </span>
          </button>
          {showInput && (
            <div style={{
              marginTop: '8px',
              padding: '12px',
              background: '#1e293b',
              borderRadius: '8px',
              border: '1px solid #334155'
            }}>
              <InputSummary input={input} stageType={stageType} />
              <JsonViewer data={input} title="View raw input" maxHeight={200} />
            </div>
          )}
        </div>
      )}

      {/* Output Section */}
      {output && (
        <div>
          <div style={{
            padding: '8px 12px',
            background: '#052e16',
            border: '1px solid #16a34a40',
            borderRadius: '8px',
            marginBottom: '8px'
          }}>
            <div style={{
              fontSize: '11px',
              fontWeight: '600',
              color: '#22c55e',
              marginBottom: '8px'
            }}>
              OUTPUT
            </div>
            <DataSummary data={output} type={stageType} />
          </div>
          <JsonViewer data={output} title="View raw output" maxHeight={250} />
        </div>
      )}

      {/* Pending state */}
      {status === 'pending' && !output && (
        <div style={{
          padding: '20px',
          textAlign: 'center',
          color: '#64748b',
          fontSize: '12px'
        }}>
          Waiting for previous stage...
        </div>
      )}

      {/* Running animation */}
      {status === 'running' && (
        <div style={{
          padding: '20px',
          textAlign: 'center'
        }}>
          <div style={{
            display: 'inline-block',
            width: '24px',
            height: '24px',
            border: '3px solid #334155',
            borderTopColor: '#fbbf24',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
          <div style={{
            marginTop: '8px',
            color: '#fbbf24',
            fontSize: '12px'
          }}>
            Processing...
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  )
}

/**
 * Input summary based on stage type
 */
function InputSummary({ input, stageType }) {
  if (!input) return null

  const summaries = {
    extractor: () => (
      <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>
        <div>Type: <span style={{ color: '#e2e8f0' }}>{input.type || 'text'}</span></div>
        <div>Content: <span style={{ color: '#e2e8f0' }}>
          {typeof input.content === 'string'
            ? `${input.content.length} characters`
            : 'Binary data'}
        </span></div>
        {input.metadata?.title && (
          <div>Title: <span style={{ color: '#e2e8f0' }}>{input.metadata.title}</span></div>
        )}
      </div>
    ),
    chunker: () => (
      <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>
        <div>Sections: <span style={{ color: '#e2e8f0' }}>{input.sections?.length || 0}</span></div>
        <div>Figures: <span style={{ color: '#e2e8f0' }}>{input.figures?.length || 0}</span></div>
        <div>Domain: <span style={{ color: '#e2e8f0' }}>{input.metadata?.domain || 'unknown'}</span></div>
      </div>
    ),
    architect: () => (
      <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>
        <div>Story beats: <span style={{ color: '#e2e8f0' }}>{input.beats?.length || 0}</span></div>
        <div>Available figures: <span style={{ color: '#e2e8f0' }}>{input.availableFigures?.length || 0}</span></div>
        <div>Available variables: <span style={{ color: '#e2e8f0' }}>{input.availableVariables?.length || 0}</span></div>
      </div>
    ),
    assembler: () => (
      <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>
        <div>Panels: <span style={{ color: '#e2e8f0' }}>{input.panels?.length || 0}</span></div>
        <div>Shared components: <span style={{ color: '#e2e8f0' }}>{input.sharedComponents?.length || 0}</span></div>
      </div>
    ),
    verifier: () => (
      <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>
        <div>Panels to verify: <span style={{ color: '#e2e8f0' }}>{input.panels?.length || 0}</span></div>
        <div>Title: <span style={{ color: '#e2e8f0' }}>{input.title || 'Untitled'}</span></div>
      </div>
    )
  }

  const render = summaries[stageType]
  return render ? render() : null
}
