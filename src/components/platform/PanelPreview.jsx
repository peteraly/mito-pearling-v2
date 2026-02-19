import { useState } from 'react'

const RefreshIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10"/>
    <polyline points="1 20 1 14 7 14"/>
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
  </svg>
)

const ExpandIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 3 21 3 21 9"/>
    <polyline points="9 21 3 21 3 15"/>
    <line x1="21" y1="3" x2="14" y2="10"/>
    <line x1="3" y1="21" x2="10" y2="14"/>
  </svg>
)

// Panel thumbnail card
const PanelCard = ({ panel, index, isSelected, onClick, onRegenerate, complexity }) => {
  const [isHovered, setIsHovered] = useState(false)

  // Get the content for current complexity level
  const content = panel.content?.[complexity] || panel.content?.standard || {}

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        position: 'relative',
        background: isSelected ? '#eff6ff' : 'white',
        border: `2px solid ${isSelected ? '#3b82f6' : isHovered ? '#cbd5e1' : '#e2e8f0'}`,
        borderRadius: '12px',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        transform: isHovered ? 'translateY(-2px)' : 'none',
        boxShadow: isHovered ? '0 4px 12px rgba(0,0,0,0.08)' : 'none'
      }}
    >
      {/* Panel number badge */}
      <div style={{
        position: 'absolute',
        top: '8px',
        left: '8px',
        width: '24px',
        height: '24px',
        background: isSelected ? '#3b82f6' : '#f1f5f9',
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '11px',
        fontWeight: '700',
        color: isSelected ? 'white' : '#64748b',
        zIndex: 1
      }}>
        {index + 1}
      </div>

      {/* Thumbnail preview area */}
      <div style={{
        height: '100px',
        background: `linear-gradient(135deg, ${panel.color || '#f1f5f9'}20 0%, ${panel.color || '#f1f5f9'}40 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '32px'
      }}>
        {content.emoji || panel.icon || '📊'}
      </div>

      {/* Panel info */}
      <div style={{ padding: '12px' }}>
        <div style={{
          fontSize: '13px',
          fontWeight: '600',
          color: '#1e293b',
          marginBottom: '4px',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          {panel.title || `Panel ${index + 1}`}
        </div>
        <div style={{
          fontSize: '11px',
          color: '#64748b',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          {panel.paperFigure || panel.subtitle || 'Interactive visualization'}
        </div>
      </div>

      {/* Hover actions */}
      {isHovered && (
        <div style={{
          position: 'absolute',
          top: '8px',
          right: '8px',
          display: 'flex',
          gap: '4px'
        }}>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onRegenerate(index)
            }}
            style={{
              width: '28px',
              height: '28px',
              background: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#64748b'
            }}
            title="Regenerate panel"
          >
            <RefreshIcon />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onClick()
            }}
            style={{
              width: '28px',
              height: '28px',
              background: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#64748b'
            }}
            title="Expand panel"
          >
            <ExpandIcon />
          </button>
        </div>
      )}
    </div>
  )
}

export default function PanelPreview({
  panels = [],
  selectedPanel = null,
  onSelectPanel,
  onRegeneratePanel,
  complexity = 'standard',
  onComplexityChange
}) {
  const complexityOptions = [
    { id: 'simple', label: 'Simple', description: 'Analogies & key numbers' },
    { id: 'standard', label: 'Standard', description: 'Mechanisms & findings' },
    { id: 'expert', label: 'Expert', description: 'Technical details & stats' }
  ]

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '20px',
      fontFamily: 'system-ui, sans-serif'
    }}>
      {/* Header with complexity toggle */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>
            Generated Panels
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b' }}>
            {panels.length} panels • Click to expand
          </p>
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
              onClick={() => onComplexityChange(opt.id)}
              title={opt.description}
              style={{
                padding: '6px 12px',
                border: 'none',
                borderRadius: '6px',
                background: complexity === opt.id ? 'white' : 'transparent',
                boxShadow: complexity === opt.id ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                color: complexity === opt.id ? '#1e293b' : '#64748b',
                fontSize: '12px',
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

      {/* Panel grid */}
      {panels.length > 0 ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
          gap: '12px'
        }}>
          {panels.map((panel, index) => (
            <PanelCard
              key={panel.panelId || index}
              panel={panel}
              index={index}
              isSelected={selectedPanel === index}
              onClick={() => onSelectPanel(index)}
              onRegenerate={onRegeneratePanel}
              complexity={complexity}
            />
          ))}
        </div>
      ) : (
        <div style={{
          padding: '48px',
          background: '#f8fafc',
          borderRadius: '12px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '12px' }}>📊</div>
          <div style={{ fontSize: '14px', color: '#64748b' }}>
            No panels generated yet
          </div>
        </div>
      )}

      {/* Selected panel expanded view */}
      {selectedPanel !== null && panels[selectedPanel] && (
        <div style={{
          background: 'white',
          border: '2px solid #3b82f6',
          borderRadius: '16px',
          overflow: 'hidden'
        }}>
          {/* Expanded header */}
          <div style={{
            padding: '16px 20px',
            background: '#eff6ff',
            borderBottom: '1px solid #dbeafe',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <div style={{ fontSize: '16px', fontWeight: '700', color: '#1e40af' }}>
                {panels[selectedPanel].title}
              </div>
              <div style={{ fontSize: '12px', color: '#3b82f6', marginTop: '2px' }}>
                {panels[selectedPanel].paperFigure}
              </div>
            </div>
            <button
              onClick={() => onSelectPanel(null)}
              style={{
                padding: '8px 16px',
                border: 'none',
                borderRadius: '8px',
                background: '#3b82f6',
                color: 'white',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>

          {/* Content based on complexity */}
          <div style={{ padding: '20px' }}>
            {(() => {
              const panel = panels[selectedPanel]
              const content = panel.content?.[complexity] || {}

              return (
                <div>
                  {/* Simple mode */}
                  {complexity === 'simple' && (
                    <div style={{
                      padding: '20px',
                      background: `linear-gradient(135deg, ${panel.color || '#f1f5f9'}10 0%, ${panel.color || '#f1f5f9'}30 100%)`,
                      borderRadius: '12px'
                    }}>
                      <div style={{ fontSize: '32px', marginBottom: '12px' }}>{content.emoji}</div>
                      <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', marginBottom: '8px' }}>
                        {content.headline}
                      </div>
                      <p style={{ fontSize: '14px', color: '#475569', lineHeight: '1.6', margin: '0 0 16px' }}>
                        {content.analogy}
                      </p>
                      {content.keyNumber && (
                        <div style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '12px 16px',
                          background: 'white',
                          borderRadius: '10px'
                        }}>
                          <span style={{ fontSize: '24px', fontWeight: '800', color: panel.color || '#3b82f6' }}>
                            {content.keyNumber.value}
                          </span>
                          <span style={{ fontSize: '12px', color: '#64748b' }}>
                            {content.keyNumber.label}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Standard mode */}
                  {complexity === 'standard' && (
                    <div>
                      <div style={{ marginBottom: '16px' }}>
                        <h4 style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: '700', color: '#64748b' }}>
                          MECHANISM
                        </h4>
                        <p style={{ margin: 0, fontSize: '14px', color: '#374151', lineHeight: '1.6' }}>
                          {content.mechanism}
                        </p>
                      </div>
                      {content.findings && (
                        <div>
                          <h4 style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: '700', color: '#64748b' }}>
                            KEY FINDINGS
                          </h4>
                          <ul style={{ margin: 0, padding: '0 0 0 16px', fontSize: '13px', color: '#374151', lineHeight: '1.8' }}>
                            {content.findings.map((f, i) => <li key={i}>{f}</li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Expert mode */}
                  {complexity === 'expert' && (
                    <div style={{
                      padding: '16px',
                      background: '#fefce8',
                      borderRadius: '12px',
                      border: '1px solid #fde047'
                    }}>
                      <h4 style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: '700', color: '#854d0e' }}>
                        TECHNICAL DETAIL
                      </h4>
                      <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#713f12', lineHeight: '1.6' }}>
                        {content.technicalDetail}
                      </p>
                      {content.statistics && (
                        <div style={{ fontSize: '12px', marginBottom: '12px' }}>
                          <span style={{ fontWeight: '700', color: '#854d0e' }}>Statistics: </span>
                          <span style={{ color: '#92400e' }}>{content.statistics}</span>
                        </div>
                      )}
                      {content.caveats && (
                        <div style={{ padding: '10px', background: 'white', borderRadius: '8px', marginBottom: '8px' }}>
                          <span style={{ fontSize: '10px', fontWeight: '700', color: '#dc2626' }}>CAVEATS: </span>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>{content.caveats}</span>
                        </div>
                      )}
                      {content.citation && (
                        <div style={{ fontSize: '11px', color: '#64748b' }}>
                          📖 {content.citation}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })()}
          </div>
        </div>
      )}
    </div>
  )
}
