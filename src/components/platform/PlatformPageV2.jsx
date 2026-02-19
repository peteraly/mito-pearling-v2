import { useState, useCallback } from 'react'
import PaperUpload from './PaperUpload'
import ProcessingStatusV2 from './ProcessingStatusV2'
import PaperVisualization from './PaperVisualization'
import { useGenerationV2 } from '../../lib/useGenerationV2'

/**
 * PlatformPageV2 - Main entry point using the v2 agent pipeline
 *
 * Uses the 5-agent ecosystem:
 * Extractor → Chunker → Architect → Assembler → Verifier
 */
export default function PlatformPageV2({ onSwitchToDemo }) {
  const {
    state,
    progress,
    currentStep,
    error,
    message,
    stages,
    extractedData,
    storyboard,
    finalConfig,
    panels,
    isIdle,
    isProcessing,
    isComplete,
    isError,
    generate,
    regeneratePanel,
    cancel,
    reset
  } = useGenerationV2({ model: 'claude-sonnet' })

  const [lastUploadData, setLastUploadData] = useState(null)

  /**
   * Handle upload submission
   */
  const handleUpload = useCallback(async (uploadData) => {
    setLastUploadData(uploadData)
    await generate(uploadData)
  }, [generate])

  /**
   * Handle demo button click
   */
  const handleDemo = useCallback(() => {
    if (onSwitchToDemo) {
      onSwitchToDemo()
    }
  }, [onSwitchToDemo])

  /**
   * Handle retry after error
   */
  const handleRetry = useCallback(() => {
    if (lastUploadData) {
      generate(lastUploadData)
    }
  }, [lastUploadData, generate])

  /**
   * Handle reset to upload screen
   */
  const handleReset = useCallback(() => {
    reset()
    setLastUploadData(null)
  }, [reset])

  // Show visualization when complete
  if (isComplete && panels.length > 0) {
    return (
      <PaperVisualization
        title={extractedData?.metadata?.title || finalConfig?.title || 'Paper Visualization'}
        panels={panels}
        extractedData={extractedData}
        finalConfig={finalConfig}
        onRegeneratePanel={regeneratePanel}
        onReset={handleReset}
      />
    )
  }

  // Show processing status when running
  if (isProcessing || isError) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#f8fafc',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
      }}>
        <ProcessingStatusV2
          currentStep={currentStep}
          progress={progress}
          error={error}
          message={message}
          storyboard={storyboard}
          stages={stages}
          onCancel={cancel}
          onRetry={handleRetry}
        />
      </div>
    )
  }

  // Show upload interface when idle
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <header style={{
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
          }}>
            🤖
          </div>
          <div>
            <div style={{
              fontSize: '17px',
              fontWeight: '700',
              color: '#1e293b'
            }}>
              Paper Visualizer
            </div>
            <div style={{
              fontSize: '11px',
              color: '#64748b',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span style={{
                width: '6px',
                height: '6px',
                background: '#22c55e',
                borderRadius: '50%',
                display: 'inline-block'
              }} />
              Agent Ecosystem v2
            </div>
          </div>
        </div>

        {onSwitchToDemo && (
          <button
            onClick={onSwitchToDemo}
            style={{
              padding: '8px 16px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              background: 'white',
              color: '#64748b',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease'
            }}
          >
            🔬 View Mito Demo
          </button>
        )}
      </header>

      {/* Main content */}
      <main style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
      }}>
        <div style={{
          width: '100%',
          maxWidth: '640px',
          background: 'white',
          borderRadius: '24px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          overflow: 'hidden'
        }}>
          <PaperUpload
            onUpload={handleUpload}
            onDemo={handleDemo}
          />
        </div>
      </main>

      {/* Footer with pipeline info */}
      <footer style={{
        padding: '16px 24px',
        textAlign: 'center'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '24px',
          marginBottom: '8px'
        }}>
          {['Extractor', 'Chunker', 'Architect', 'Assembler', 'Verifier'].map((agent, i) => (
            <div key={agent} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              color: '#94a3b8'
            }}>
              {i > 0 && <span style={{ marginRight: '4px' }}>→</span>}
              <span style={{
                width: '16px',
                height: '16px',
                background: '#f1f5f9',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px'
              }}>
                {['📄', '📖', '🎨', '🔧', '✓'][i]}
              </span>
              {agent}
            </div>
          ))}
        </div>
        <div style={{ fontSize: '11px', color: '#cbd5e1' }}>
          5 specialized agents • Model-agnostic • Self-healing pipeline
        </div>
      </footer>
    </div>
  )
}
