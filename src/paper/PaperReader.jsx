// =============================================================================
// PAPER READER COMPONENT
// Full paper text alongside visualization
// =============================================================================

import { useState } from 'react'
import { 
  PAPER_METADATA,
  ABSTRACT,
  getPaperContentForPanel,
  getFiguresForPanel,
} from './paperContent'
import PaperSection from './PaperSection'

const PaperReader = ({ panelId, onFigureClick }) => {
  const [showAbstract, setShowAbstract] = useState(false)
  const content = getPaperContentForPanel(panelId)
  const figures = getFiguresForPanel(panelId)
  
  return (
    <div style={{ fontSize: '12px' }}>
      {/* Paper Header */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>
          {PAPER_METADATA.title}
        </div>
        <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '8px' }}>
          {PAPER_METADATA.authors}
        </div>
        <div style={{ fontSize: '10px', color: '#64748b' }}>
          {PAPER_METADATA.journal} ({PAPER_METADATA.year}) •{' '}
          <a 
            href={PAPER_METADATA.url} 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ color: '#06b6d4' }}
          >
            DOI
          </a>
        </div>
      </div>
      
      {/* Abstract Toggle */}
      <button
        onClick={() => setShowAbstract(!showAbstract)}
        style={{
          width: '100%',
          padding: '10px',
          marginBottom: '16px',
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '11px',
          fontWeight: '600',
          color: '#64748b',
          textAlign: 'left',
        }}
      >
        {showAbstract ? '▼' : '▶'} Abstract
      </button>
      
      {showAbstract && (
        <div style={{
          padding: '14px',
          background: '#f8fafc',
          borderRadius: '8px',
          marginBottom: '16px',
          fontSize: '11px',
          lineHeight: '1.7',
          color: '#475569',
          fontStyle: 'italic',
        }}>
          {ABSTRACT}
        </div>
      )}
      
      {/* Panel-Specific Content */}
      {content.map((section, i) => (
        <div key={i}>
          {section.sections?.map((subsection, j) => (
            <PaperSection
              key={j}
              title={subsection.title}
              text={subsection.text}
              figures={subsection.figures}
              stats={subsection.stats}
              panelId={panelId}
              onFigureClick={onFigureClick}
            />
          ))}
        </div>
      ))}
      
      {/* Figure List */}
      {figures.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#1e293b', marginBottom: '10px' }}>
            📊 Figures in this section
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {figures.map((fig) => (
              <div
                key={fig.id}
                onClick={() => onFigureClick?.(fig.id)}
                style={{
                  padding: '10px',
                  background: '#f8fafc',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  border: '1px solid #e2e8f0',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: '600', color: '#7c3aed' }}>
                  Figure {fig.id}
                </div>
                <div style={{ fontSize: '10px', color: '#64748b', marginTop: '4px' }}>
                  {fig.caption}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default PaperReader
