import { useState, useEffect } from 'react'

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

const steps = [
  { id: 'upload', label: 'Upload', description: 'Receiving your document' },
  { id: 'extract', label: 'Extract', description: 'Parsing paper structure' },
  { id: 'generate', label: 'Generate', description: 'Creating visualizations' },
  { id: 'render', label: 'Render', description: 'Building interactive panels' }
]

const stepColors = {
  pending: { bg: '#f1f5f9', border: '#e2e8f0', text: '#94a3b8', icon: '#cbd5e1' },
  active: { bg: '#eff6ff', border: '#3b82f6', text: '#1e40af', icon: '#3b82f6' },
  complete: { bg: '#f0fdf4', border: '#22c55e', text: '#166534', icon: '#22c55e' },
  error: { bg: '#fef2f2', border: '#ef4444', text: '#991b1b', icon: '#ef4444' }
}

export default function ProcessingStatus({
  currentStep = 'upload',
  progress = 0,
  error = null,
  panelsGenerated = 0,
  totalPanels = 8,
  onCancel,
  onRetry
}) {
  const [elapsedTime, setElapsedTime] = useState(0)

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

  return (
    <div style={{
      maxWidth: '500px',
      margin: '0 auto',
      padding: '32px',
      fontFamily: 'system-ui, sans-serif'
    }}>
      {/* CSS for spinner animation */}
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

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>
          {error ? 'Processing Error' : 'Generating Your Visualization'}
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

          return (
            <div key={step.id} style={{ display: 'flex', alignItems: 'flex-start' }}>
              {/* Step circle and line */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginRight: '16px' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: colors.bg,
                  border: `2px solid ${colors.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: colors.icon,
                  transition: 'all 0.3s ease'
                }}>
                  {status === 'complete' && <CheckIcon />}
                  {status === 'active' && <SpinnerIcon />}
                  {status === 'error' && <ErrorIcon />}
                  {status === 'pending' && <span style={{ fontSize: '12px', fontWeight: '600' }}>{index + 1}</span>}
                </div>
                {!isLast && (
                  <div style={{
                    width: '2px',
                    height: '32px',
                    background: status === 'complete' ? '#22c55e' : '#e2e8f0',
                    transition: 'background 0.3s ease'
                  }} />
                )}
              </div>

              {/* Step content */}
              <div style={{ flex: 1, paddingBottom: isLast ? 0 : '24px' }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: colors.text,
                  marginBottom: '2px'
                }}>
                  {step.label}
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                  {step.description}
                </div>

                {/* Progress bar for generate step */}
                {step.id === 'generate' && status === 'active' && (
                  <div style={{ marginTop: '12px' }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '11px',
                      color: '#64748b',
                      marginBottom: '6px'
                    }}>
                      <span>Generating panels...</span>
                      <span>{panelsGenerated} / {totalPanels}</span>
                    </div>
                    <div style={{
                      height: '6px',
                      background: '#e2e8f0',
                      borderRadius: '3px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${(panelsGenerated / totalPanels) * 100}%`,
                        background: 'linear-gradient(90deg, #3b82f6 0%, #8b5cf6 100%)',
                        borderRadius: '3px',
                        transition: 'width 0.3s ease'
                      }} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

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

      {/* Tip */}
      {!error && (
        <div style={{
          marginTop: '24px',
          padding: '12px',
          background: '#fefce8',
          border: '1px solid #fde047',
          borderRadius: '10px',
          fontSize: '12px',
          color: '#854d0e',
          display: 'flex',
          gap: '8px',
          alignItems: 'flex-start'
        }}>
          <span>💡</span>
          <span>
            Panels are generated in parallel batches. You'll see results appear progressively.
          </span>
        </div>
      )}
    </div>
  )
}
