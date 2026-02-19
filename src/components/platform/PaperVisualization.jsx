import { useState } from 'react'
import DynamicPanel from './DynamicPanel'

const ShareIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="5" r="3"/>
    <circle cx="6" cy="12" r="3"/>
    <circle cx="18" cy="19" r="3"/>
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
  </svg>
)

const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
)

const GridIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/>
    <rect x="14" y="3" width="7" height="7"/>
    <rect x="14" y="14" width="7" height="7"/>
    <rect x="3" y="14" width="7" height="7"/>
  </svg>
)

const ListIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6"/>
    <line x1="8" y1="12" x2="21" y2="12"/>
    <line x1="8" y1="18" x2="21" y2="18"/>
    <line x1="3" y1="6" x2="3.01" y2="6"/>
    <line x1="3" y1="12" x2="3.01" y2="12"/>
    <line x1="3" y1="18" x2="3.01" y2="18"/>
  </svg>
)

/**
 * PaperVisualization - Full visualization container
 */
export default function PaperVisualization({
  title = 'Paper Visualization',
  panels = [],
  extractedData = null,
  onRegeneratePanel,
  onReset
}) {
  const [activePanel, setActivePanel] = useState(0)
  const [complexity, setComplexity] = useState('standard')
  const [viewMode, setViewMode] = useState('single') // 'single', 'grid'

  const complexityOptions = [
    { id: 'simple', label: 'Simple', color: '#22c55e' },
    { id: 'standard', label: 'Standard', color: '#3b82f6' },
    { id: 'expert', label: 'Expert', color: '#8b5cf6' }
  ]

  const handleExport = () => {
    const exportData = {
      title: extractedData?.title || title,
      generatedAt: new Date().toISOString(),
      panels: panels,
      extractedData
    }
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `visualization-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: extractedData?.title || title,
          text: 'Check out this interactive paper visualization',
          url: window.location.href
        })
      } catch (err) {
        console.log('Share cancelled')
      }
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert('Link copied to clipboard!')
    }
  }

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      fontFamily: 'system-ui, sans-serif',
      background: '#f8fafc'
    }}>
      {/* Sidebar */}
      <aside style={{
        width: '280px',
        background: 'white',
        borderRight: '1px solid #e2e8f0',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px',
          borderBottom: '1px solid #e2e8f0'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '16px'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px'
            }}>
              📄
            </div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b' }}>
                {extractedData?.title?.substring(0, 30) || 'Visualization'}
                {(extractedData?.title?.length || 0) > 30 ? '...' : ''}
              </div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>
                {panels.length} panels generated
              </div>
            </div>
          </div>

          {/* Complexity toggle */}
          <div style={{
            display: 'flex',
            gap: '4px',
            background: '#f1f5f9',
            padding: '3px',
            borderRadius: '8px'
          }}>
            {complexityOptions.map(opt => (
              <button
                key={opt.id}
                onClick={() => setComplexity(opt.id)}
                style={{
                  flex: 1,
                  padding: '6px',
                  border: 'none',
                  borderRadius: '6px',
                  background: complexity === opt.id ? 'white' : 'transparent',
                  boxShadow: complexity === opt.id ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                  color: complexity === opt.id ? opt.color : '#64748b',
                  fontSize: '11px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Panel list */}
        <nav style={{
          flex: 1,
          overflowY: 'auto',
          padding: '12px'
        }}>
          {panels.map((panel, index) => (
            <button
              key={panel.panelId || index}
              onClick={() => {
                setActivePanel(index)
                setViewMode('single')
              }}
              style={{
                width: '100%',
                padding: '12px',
                marginBottom: '4px',
                border: activePanel === index ? `2px solid #3b82f6` : '2px solid transparent',
                borderRadius: '10px',
                background: activePanel === index ? '#eff6ff' : 'transparent',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '18px' }}>
                  {panel.icon || panel.content?.[complexity]?.emoji || '📊'}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: activePanel === index ? '#1e40af' : '#374151',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {panel.title}
                  </div>
                  <div style={{
                    fontSize: '10px',
                    color: '#94a3b8',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {panel.paperFigure || panel.visualizationType}
                  </div>
                </div>
                {panel.error && (
                  <span style={{ color: '#ef4444' }}>⚠️</span>
                )}
              </div>
            </button>
          ))}
        </nav>

        {/* Actions */}
        <div style={{
          padding: '12px',
          borderTop: '1px solid #e2e8f0',
          display: 'flex',
          gap: '8px'
        }}>
          <button
            onClick={handleExport}
            style={{
              flex: 1,
              padding: '10px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              background: 'white',
              color: '#64748b',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <DownloadIcon /> Export
          </button>
          <button
            onClick={handleShare}
            style={{
              flex: 1,
              padding: '10px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              background: 'white',
              color: '#64748b',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <ShareIcon /> Share
          </button>
        </div>

        {/* New visualization button */}
        <div style={{ padding: '12px', paddingTop: 0 }}>
          <button
            onClick={onReset}
            style={{
              width: '100%',
              padding: '12px',
              border: 'none',
              borderRadius: '8px',
              background: '#f1f5f9',
              color: '#64748b',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            ← New Visualization
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Toolbar */}
        <header style={{
          padding: '12px 24px',
          background: 'white',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>
              Panel {activePanel + 1} of {panels.length}
            </div>

            {/* Navigation */}
            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                onClick={() => setActivePanel(Math.max(0, activePanel - 1))}
                disabled={activePanel === 0}
                style={{
                  padding: '6px 12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  background: 'white',
                  color: activePanel === 0 ? '#cbd5e1' : '#64748b',
                  fontSize: '12px',
                  cursor: activePanel === 0 ? 'not-allowed' : 'pointer'
                }}
              >
                ← Prev
              </button>
              <button
                onClick={() => setActivePanel(Math.min(panels.length - 1, activePanel + 1))}
                disabled={activePanel === panels.length - 1}
                style={{
                  padding: '6px 12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  background: 'white',
                  color: activePanel === panels.length - 1 ? '#cbd5e1' : '#64748b',
                  fontSize: '12px',
                  cursor: activePanel === panels.length - 1 ? 'not-allowed' : 'pointer'
                }}
              >
                Next →
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {/* View mode toggle */}
            <div style={{
              display: 'flex',
              gap: '2px',
              background: '#f1f5f9',
              padding: '2px',
              borderRadius: '6px'
            }}>
              <button
                onClick={() => setViewMode('single')}
                style={{
                  padding: '6px 10px',
                  border: 'none',
                  borderRadius: '4px',
                  background: viewMode === 'single' ? 'white' : 'transparent',
                  color: viewMode === 'single' ? '#1e293b' : '#94a3b8',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <ListIcon />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                style={{
                  padding: '6px 10px',
                  border: 'none',
                  borderRadius: '4px',
                  background: viewMode === 'grid' ? 'white' : 'transparent',
                  color: viewMode === 'grid' ? '#1e293b' : '#94a3b8',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <GridIcon />
              </button>
            </div>

            {/* Regenerate button */}
            {onRegeneratePanel && (
              <button
                onClick={() => onRegeneratePanel(activePanel)}
                style={{
                  padding: '6px 12px',
                  border: 'none',
                  borderRadius: '6px',
                  background: '#3b82f6',
                  color: 'white',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                🔄 Regenerate
              </button>
            )}
          </div>
        </header>

        {/* Panel content */}
        <div style={{
          flex: 1,
          overflow: 'auto',
          padding: '24px'
        }}>
          {viewMode === 'single' ? (
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
              <DynamicPanel
                panel={panels[activePanel]}
                complexity={complexity}
                isExpanded={true}
              />
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
              gap: '16px'
            }}>
              {panels.map((panel, index) => (
                <div
                  key={panel.panelId || index}
                  onClick={() => {
                    setActivePanel(index)
                    setViewMode('single')
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <DynamicPanel
                    panel={panel}
                    complexity={complexity}
                    isExpanded={false}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
