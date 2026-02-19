import { useState, useCallback } from 'react'
import PaperUpload from './PaperUpload'
import ProcessingStatus from './ProcessingStatus'
import PaperVisualization from './PaperVisualization'
import { useGeneration } from '../../lib/useGeneration'

/**
 * PlatformPage - Main entry point for paper-to-visualization platform
 * Combines upload, processing status, and visualization views
 */
export default function PlatformPage({ onSwitchToDemo }) {
  const {
    state,
    progress,
    currentStep,
    error,
    message,
    extractedData,
    panels,
    panelsGenerated,
    totalPanels,
    isIdle,
    isProcessing,
    isComplete,
    isError,
    generate,
    regeneratePanel,
    cancel,
    reset
  } = useGeneration()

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
        title={extractedData?.title || 'Paper Visualization'}
        panels={panels}
        extractedData={extractedData}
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
        <ProcessingStatus
          currentStep={currentStep}
          progress={progress}
          error={error}
          panelsGenerated={panelsGenerated}
          totalPanels={totalPanels}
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
            width: '36px',
            height: '36px',
            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
          }}>
            🔬
          </div>
          <div>
            <div style={{
              fontSize: '16px',
              fontWeight: '700',
              color: '#1e293b'
            }}>
              Paper Visualizer
            </div>
            <div style={{
              fontSize: '11px',
              color: '#64748b'
            }}>
              Powered by Claude AI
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

      {/* Footer */}
      <footer style={{
        padding: '16px 24px',
        textAlign: 'center',
        fontSize: '12px',
        color: '#94a3b8'
      }}>
        Built with React + Vite • Claude AI for generation
      </footer>
    </div>
  )
}
