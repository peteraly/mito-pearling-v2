import { useState } from 'react'
import StageCard from './StageCard'

/**
 * PipelineDebugView - Visual debugging interface for the 5-agent pipeline
 *
 * Shows the transformation at each stage:
 * Extractor → Chunker → Architect → Assembler → Verifier
 */
export default function PipelineDebugView({
  stages,
  currentStage,
  onRetry,
  onCancel
}) {
  const [viewMode, setViewMode] = useState('pipeline') // 'pipeline' | 'split' | 'raw'

  const stageConfig = [
    { key: 'extractor', name: 'Extractor', icon: '📄', description: 'Parse document & extract data' },
    { key: 'chunker', name: 'Chunker', icon: '📖', description: 'Create story beats' },
    { key: 'architect', name: 'Architect', icon: '🎨', description: 'Design visualizations' },
    { key: 'assembler', name: 'Assembler', icon: '🔧', description: 'Build final config' },
    { key: 'verifier', name: 'Verifier', icon: '✓', description: 'Validate accuracy' }
  ]

  const currentIndex = stageConfig.findIndex(s => s.key === currentStage)

  return (
    <div style={{
      width: '100%',
      maxWidth: '1400px',
      margin: '0 auto'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px',
        padding: '16px 20px',
        background: '#0f172a',
        borderRadius: '12px',
        border: '1px solid #1e293b'
      }}>
        <div>
          <h2 style={{
            margin: 0,
            fontSize: '18px',
            fontWeight: '700',
            color: '#f1f5f9'
          }}>
            Pipeline Debug View
          </h2>
          <p style={{
            margin: '4px 0 0',
            fontSize: '13px',
            color: '#64748b'
          }}>
            Watch data transform through each agent stage
          </p>
        </div>

        {/* View mode toggle */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {['pipeline', 'split', 'raw'].map(mode => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              style={{
                padding: '8px 16px',
                background: viewMode === mode ? '#3b82f6' : '#1e293b',
                border: `1px solid ${viewMode === mode ? '#3b82f6' : '#334155'}`,
                borderRadius: '8px',
                color: viewMode === mode ? 'white' : '#94a3b8',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                textTransform: 'capitalize',
                transition: 'all 0.15s ease'
              }}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Progress bar */}
      <div style={{
        marginBottom: '24px',
        padding: '16px 20px',
        background: '#0f172a',
        borderRadius: '12px',
        border: '1px solid #1e293b'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '12px'
        }}>
          {stageConfig.map((stage, index) => (
            <div
              key={stage.key}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                flex: 1
              }}
            >
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: stages[stage.key]?.status === 'complete'
                  ? '#22c55e'
                  : stages[stage.key]?.status === 'running'
                    ? '#fbbf24'
                    : stages[stage.key]?.status === 'error'
                      ? '#ef4444'
                      : '#334155',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '18px',
                transition: 'all 0.3s ease',
                boxShadow: stages[stage.key]?.status === 'running'
                  ? '0 0 20px #fbbf2450'
                  : 'none'
              }}>
                {stage.icon}
              </div>
              <div style={{
                marginTop: '8px',
                fontSize: '11px',
                fontWeight: '600',
                color: stages[stage.key]?.status === 'complete'
                  ? '#22c55e'
                  : stages[stage.key]?.status === 'running'
                    ? '#fbbf24'
                    : '#64748b',
                textAlign: 'center'
              }}>
                {stage.name}
              </div>
            </div>
          ))}
        </div>

        {/* Progress line */}
        <div style={{
          height: '4px',
          background: '#1e293b',
          borderRadius: '2px',
          overflow: 'hidden'
        }}>
          <div style={{
            height: '100%',
            width: `${((currentIndex + 1) / stageConfig.length) * 100}%`,
            background: 'linear-gradient(90deg, #22c55e 0%, #3b82f6 50%, #8b5cf6 100%)',
            borderRadius: '2px',
            transition: 'width 0.5s ease'
          }} />
        </div>
      </div>

      {/* Stage Cards */}
      {viewMode === 'pipeline' && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '16px'
        }}>
          {stageConfig.map((stage, index) => (
            <StageCard
              key={stage.key}
              name={stage.name}
              icon={stage.icon}
              status={stages[stage.key]?.status || 'pending'}
              input={stages[stage.key]?.input}
              output={stages[stage.key]?.output}
              error={stages[stage.key]?.error}
              stageType={stage.key}
              isActive={currentStage === stage.key}
            />
          ))}
        </div>
      )}

      {/* Split view: Pipeline + Preview */}
      {viewMode === 'split' && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '24px'
        }}>
          <div>
            <h3 style={{
              margin: '0 0 16px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#94a3b8'
            }}>
              Pipeline Stages
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {stageConfig.map(stage => (
                <StageCard
                  key={stage.key}
                  name={stage.name}
                  icon={stage.icon}
                  status={stages[stage.key]?.status || 'pending'}
                  input={stages[stage.key]?.input}
                  output={stages[stage.key]?.output}
                  error={stages[stage.key]?.error}
                  stageType={stage.key}
                  isActive={currentStage === stage.key}
                />
              ))}
            </div>
          </div>

          <div>
            <h3 style={{
              margin: '0 0 16px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#94a3b8'
            }}>
              Preview
            </h3>
            <PanelPreview panels={stages.assembler?.output?.panels || stages.architect?.output?.panels} />
          </div>
        </div>
      )}

      {/* Raw JSON view */}
      {viewMode === 'raw' && (
        <div style={{
          background: '#0f172a',
          borderRadius: '12px',
          border: '1px solid #1e293b',
          padding: '20px',
          maxHeight: '70vh',
          overflow: 'auto'
        }}>
          <pre style={{
            margin: 0,
            fontSize: '11px',
            fontFamily: 'ui-monospace, monospace',
            color: '#e2e8f0',
            whiteSpace: 'pre-wrap'
          }}>
            {JSON.stringify(stages, null, 2)}
          </pre>
        </div>
      )}

      {/* Action buttons */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '12px',
        marginTop: '24px'
      }}>
        {onCancel && (
          <button
            onClick={onCancel}
            style={{
              padding: '10px 24px',
              background: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              color: '#94a3b8',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
        )}
        {onRetry && stages[currentStage]?.status === 'error' && (
          <button
            onClick={onRetry}
            style={{
              padding: '10px 24px',
              background: '#3b82f6',
              border: 'none',
              borderRadius: '8px',
              color: 'white',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Retry Stage
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * Panel preview thumbnails
 */
function PanelPreview({ panels }) {
  if (!panels || panels.length === 0) {
    return (
      <div style={{
        padding: '40px',
        background: '#0f172a',
        borderRadius: '12px',
        border: '1px solid #1e293b',
        textAlign: 'center',
        color: '#64748b'
      }}>
        <div style={{ fontSize: '32px', marginBottom: '12px' }}>🎨</div>
        <div>Panels will appear here once the Architect stage completes</div>
      </div>
    )
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '12px'
    }}>
      {panels.map((panel, index) => (
        <div
          key={panel.id || index}
          style={{
            background: '#0f172a',
            borderRadius: '12px',
            border: '1px solid #1e293b',
            padding: '16px',
            minHeight: '120px'
          }}
        >
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '12px'
          }}>
            <span style={{
              width: '24px',
              height: '24px',
              background: '#3b82f6',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              fontWeight: '700',
              color: 'white'
            }}>
              {index + 1}
            </span>
            <span style={{
              fontSize: '12px',
              fontWeight: '600',
              color: '#e2e8f0'
            }}>
              {panel.title || panel.content?.simple?.headline || `Panel ${index + 1}`}
            </span>
          </div>

          <div style={{
            fontSize: '11px',
            color: '#64748b',
            marginBottom: '8px'
          }}>
            <strong>Type:</strong> {panel.visualizationType || panel.primitives?.[0]?.type || 'unknown'}
          </div>

          <div style={{
            fontSize: '11px',
            color: '#64748b'
          }}>
            <strong>Bindings:</strong> {panel.dataBindings?.length || 0}
          </div>

          {(!panel.dataBindings || panel.dataBindings.length === 0) && (
            <div style={{
              marginTop: '8px',
              padding: '6px 8px',
              background: '#451a03',
              border: '1px solid #f59e0b40',
              borderRadius: '4px',
              fontSize: '10px',
              color: '#fbbf24'
            }}>
              ⚠️ No data bindings
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

/**
 * Transformation diff view
 */
export function TransformationDiff({ from, to, fromLabel, toLabel }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '1fr auto 1fr',
      gap: '16px',
      alignItems: 'center',
      padding: '16px',
      background: '#0f172a',
      borderRadius: '12px',
      border: '1px solid #1e293b'
    }}>
      <div>
        <div style={{
          fontSize: '11px',
          fontWeight: '600',
          color: '#f59e0b',
          marginBottom: '8px'
        }}>
          {fromLabel || 'FROM'}
        </div>
        <pre style={{
          margin: 0,
          padding: '12px',
          background: '#1e293b',
          borderRadius: '8px',
          fontSize: '10px',
          color: '#94a3b8',
          overflow: 'auto',
          maxHeight: '200px'
        }}>
          {JSON.stringify(from, null, 2)}
        </pre>
      </div>

      <div style={{
        fontSize: '24px',
        color: '#3b82f6'
      }}>
        →
      </div>

      <div>
        <div style={{
          fontSize: '11px',
          fontWeight: '600',
          color: '#22c55e',
          marginBottom: '8px'
        }}>
          {toLabel || 'TO'}
        </div>
        <pre style={{
          margin: 0,
          padding: '12px',
          background: '#1e293b',
          borderRadius: '8px',
          fontSize: '10px',
          color: '#94a3b8',
          overflow: 'auto',
          maxHeight: '200px'
        }}>
          {JSON.stringify(to, null, 2)}
        </pre>
      </div>
    </div>
  )
}
