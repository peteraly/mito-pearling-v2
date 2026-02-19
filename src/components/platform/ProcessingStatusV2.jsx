import { useState, useEffect } from 'react'
import PipelineDebugView from './PipelineDebugView'

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)

const SpinnerIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'spin 1s linear infinite' }}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  </svg>
)

const ErrorIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="15" y1="9" x2="9" y2="15"/>
    <line x1="9" y1="9" x2="15" y2="15"/>
  </svg>
)

/**
 * V2 Pipeline Steps - matches the 5-agent architecture
 */
const steps = [
  { id: 'extract', label: 'Extractor', description: 'Parsing paper + detecting scale', icon: '📄' },
  { id: 'chunk', label: 'Chunker', description: 'Creating story beats', icon: '📖' },
  { id: 'design', label: 'Architect', description: 'Mapping to visual primitives', icon: '🎨' },
  { id: 'assemble', label: 'Assembler', description: 'Adding scroll + zoom config', icon: '🔧' },
  { id: 'verify', label: 'Verifier', description: 'Validating accuracy', icon: '✓' }
]

const stepColors = {
  pending: { bg: '#f1f5f9', border: '#e2e8f0', text: '#94a3b8', icon: '#cbd5e1' },
  active: { bg: '#eff6ff', border: '#3b82f6', text: '#1e40af', icon: '#3b82f6' },
  complete: { bg: '#f0fdf4', border: '#22c55e', text: '#166534', icon: '#22c55e' },
  error: { bg: '#fef2f2', border: '#ef4444', text: '#991b1b', icon: '#ef4444' }
}

export default function ProcessingStatusV2({
  currentStep = 'extract',
  progress = 0,
  error = null,
  message = '',
  storyboard = null,
  stages = null,
  onCancel,
  onRetry
}) {
  const [elapsedTime, setElapsedTime] = useState(0)
  const [viewMode, setViewMode] = useState('simple') // 'simple' | 'debug'

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedTime(t => t + 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`
  }

  const getStepStatus = (stepId) => {
    const currentIndex = steps.findIndex(s => s.id === currentStep)
    const stepIndex = steps.findIndex(s => s.id === stepId)

    if (error && stepId === currentStep) return 'error'
    if (stepIndex < currentIndex) return 'complete'
    if (stepIndex === currentIndex) return 'active'
    return 'pending'
  }

  const beatsCount = storyboard?.beats?.length || 0

  // Map currentStep to stage key for debug view
  const stepToStageKey = {
    'extract': 'extractor',
    'chunk': 'chunker',
    'design': 'architect',
    'assemble': 'assembler',
    'verify': 'verifier'
  }

  // If debug mode and we have stages data, show the debug view
  if (viewMode === 'debug' && stages) {
    return (
      <div style={{
        width: '100%',
        padding: '24px',
        background: '#0f172a',
        minHeight: '100vh'
      }}>
        {/* View toggle */}
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          marginBottom: '16px'
        }}>
          <button
            onClick={() => setViewMode('simple')}
            style={{
              padding: '8px 16px',
              background: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              color: '#94a3b8',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            ← Simple View
          </button>
        </div>

        <PipelineDebugView
          stages={stages}
          currentStage={stepToStageKey[currentStep]}
          onRetry={onRetry}
          onCancel={onCancel}
        />
      </div>
    )
  }

  return (
    <div style={{
      maxWidth: '500px',
      margin: '0 auto',
      padding: '32px',
      fontFamily: 'system-ui, sans-serif'
    }}>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>

      {/* View toggle - only show if we have stages data */}
      {stages && (
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          marginBottom: '16px'
        }}>
          <button
            onClick={() => setViewMode('debug')}
            style={{
              padding: '8px 16px',
              background: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              color: '#94a3b8',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>🔍</span>
            Debug View
          </button>
        </div>
      )}

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{
          fontSize: '32px',
          marginBottom: '8px',
          animation: error ? 'none' : 'pulse 2s ease-in-out infinite'
        }}>
          🤖
        </div>
        <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>
          {error ? 'Pipeline Error' : 'Agent Pipeline Running'}
        </h2>
        <p style={{ fontSize: '14px', color: '#64748b' }}>
          {error ? 'Something went wrong' : `Elapsed: ${formatTime(elapsedTime)}`}
        </p>
      </div>

      {/* Step indicators */}
      <div style={{ marginBottom: '32px' }}>
        {steps.map((step, index) => {
          const status = getStepStatus(step.id)
          const colors = stepColors[status]
          const isLast = index === steps.length - 1

          // Get additional info from stages if available
          const stageKey = stepToStageKey[step.id]
          const stageData = stages?.[stageKey]
          const hasOutput = stageData?.output !== null

          return (
            <div key={step.id} style={{ display: 'flex', alignItems: 'flex-start' }}>
              {/* Step circle and line */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginRight: '16px' }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: colors.bg,
                  border: `2px solid ${colors.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: colors.icon,
                  transition: 'all 0.3s ease',
                  fontSize: status === 'pending' ? '14px' : '16px'
                }}>
                  {status === 'complete' && <CheckIcon />}
                  {status === 'active' && <SpinnerIcon />}
                  {status === 'error' && <ErrorIcon />}
                  {status === 'pending' && <span>{step.icon}</span>}
                </div>
                {!isLast && (
                  <div style={{
                    width: '2px',
                    height: '24px',
                    background: status === 'complete' ? '#22c55e' : '#e2e8f0',
                    transition: 'background 0.3s ease'
                  }} />
                )}
              </div>

              {/* Step content */}
              <div style={{ flex: 1, paddingBottom: isLast ? 0 : '16px' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '2px'
                }}>
                  <span style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: colors.text
                  }}>
                    {step.label}
                  </span>
                  {status === 'active' && (
                    <span style={{
                      fontSize: '10px',
                      background: '#3b82f6',
                      color: 'white',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontWeight: '600'
                    }}>
                      RUNNING
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                  {step.description}
                </div>

                {/* Show extracted data summary for extractor */}
                {step.id === 'extract' && hasOutput && (status === 'active' || status === 'complete') && (
                  <div style={{
                    marginTop: '8px',
                    padding: '8px 12px',
                    background: '#f8fafc',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#64748b'
                  }}>
                    📊 {stageData.output?.sections?.length || 0} sections •{' '}
                    {stageData.output?.extractedData?.numbers?.length || 0} numbers •{' '}
                    {stageData.output?.extractedData?.statistics?.pValues?.length || 0} p-values
                  </div>
                )}

                {/* Show story beats when chunker is active or complete */}
                {step.id === 'chunk' && (beatsCount > 0 || stageData?.output?.beats?.length > 0) && (status === 'active' || status === 'complete') && (
                  <div style={{
                    marginTop: '8px',
                    padding: '8px 12px',
                    background: '#f8fafc',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#64748b'
                  }}>
                    📚 {stageData?.output?.beats?.length || beatsCount} story beats identified
                  </div>
                )}

                {/* Show panel count for architect */}
                {step.id === 'design' && hasOutput && (status === 'active' || status === 'complete') && (
                  <div style={{
                    marginTop: '8px',
                    padding: '8px 12px',
                    background: '#f8fafc',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#64748b'
                  }}>
                    🎨 {stageData.output?.panels?.length || 0} panels designed
                  </div>
                )}

                {/* Show validation result for verifier */}
                {step.id === 'verify' && hasOutput && (status === 'active' || status === 'complete') && (
                  <div style={{
                    marginTop: '8px',
                    padding: '8px 12px',
                    background: stageData.output?.passed ? '#f0fdf4' : '#fef2f2',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: stageData.output?.passed ? '#166534' : '#991b1b'
                  }}>
                    {stageData.output?.passed ? '✅' : '⚠️'} Score: {stageData.output?.overallScore || 0}/100 •{' '}
                    {stageData.output?.errors?.length || 0} errors •{' '}
                    {stageData.output?.warnings?.length || 0} warnings
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Current message */}
      {message && !error && (
        <div style={{
          padding: '12px 16px',
          background: '#f0f9ff',
          border: '1px solid #bae6fd',
          borderRadius: '10px',
          marginBottom: '24px',
          fontSize: '13px',
          color: '#0369a1',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ animation: 'pulse 1.5s ease-in-out infinite' }}>💭</span>
          {message}
        </div>
      )}

      {/* Overall progress */}
      {!error && (
        <div style={{
          padding: '16px',
          background: '#f8fafc',
          borderRadius: '12px',
          marginBottom: '24px'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '12px',
            color: '#64748b',
            marginBottom: '8px'
          }}>
            <span>Overall Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div style={{
            height: '8px',
            background: '#e2e8f0',
            borderRadius: '4px',
            overflow: 'hidden'
          }}>
            <div style={{
              height: '100%',
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #22c55e 0%, #3b82f6 50%, #8b5cf6 100%)',
              borderRadius: '4px',
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div style={{
          padding: '16px',
          background: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '12px',
          marginBottom: '24px'
        }}>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#991b1b', marginBottom: '4px' }}>
            Error Details
          </div>
          <div style={{ fontSize: '12px', color: '#b91c1c' }}>
            {error}
          </div>
          {stages && (
            <button
              onClick={() => setViewMode('debug')}
              style={{
                marginTop: '12px',
                padding: '8px 12px',
                background: '#fee2e2',
                border: '1px solid #fca5a5',
                borderRadius: '6px',
                color: '#991b1b',
                fontSize: '11px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>🔍</span>
              View Debug Details
            </button>
          )}
        </div>
      )}

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          onClick={onCancel}
          style={{
            flex: 1,
            padding: '12px 20px',
            border: '2px solid #e2e8f0',
            borderRadius: '10px',
            background: 'white',
            color: '#64748b',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          Cancel
        </button>

        {error && (
          <button
            onClick={onRetry}
            style={{
              flex: 1,
              padding: '12px 20px',
              border: 'none',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              color: 'white',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
              transition: 'all 0.2s ease'
            }}
          >
            Retry
          </button>
        )}
      </div>

      {/* Agent ecosystem badge */}
      {!error && (
        <div style={{
          marginTop: '24px',
          textAlign: 'center',
          fontSize: '11px',
          color: '#94a3b8'
        }}>
          Powered by Agent Ecosystem v2 • 5 specialized AI agents
        </div>
      )}
    </div>
  )
}
