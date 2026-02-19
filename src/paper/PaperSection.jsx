// =============================================================================
// PAPER SECTION COMPONENT
// Renders full paper text with proper formatting
// =============================================================================

import { useState } from 'react'
import { DefTerm } from '../components/knowledge'

const StatHighlight = ({ value, label }) => (
  <span style={{
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    background: '#06b6d410',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    margin: '0 2px',
  }}>
    <strong style={{ color: '#06b6d4' }}>{value}</strong>
    <span style={{ color: '#64748b' }}>{label}</span>
  </span>
)

const FigureRef = ({ fig, onClick }) => (
  <span
    onClick={() => onClick?.(fig)}
    style={{
      color: '#7c3aed',
      fontWeight: '600',
      cursor: 'pointer',
      borderBottom: '1px dashed #7c3aed',
    }}
  >
    Fig. {fig}
  </span>
)

const PaperSection = ({ 
  title, 
  text, 
  figures = [], 
  stats = [],
  panelId,
  isExpanded = true,
  onFigureClick,
}) => {
  const [expanded, setExpanded] = useState(isExpanded)
  
  // Process text to add formatting
  const processText = (rawText) => {
    if (!rawText) return null
    
    // Split into paragraphs
    const paragraphs = rawText.trim().split('\n\n')
    
    return paragraphs.map((para, i) => (
      <p key={i} style={{ 
        fontSize: '12px', 
        lineHeight: '1.8', 
        color: '#374151',
        marginBottom: '12px',
        textAlign: 'justify',
      }}>
        {para.trim()}
      </p>
    ))
  }
  
  return (
    <div style={{ marginBottom: '20px' }}>
      {/* Section Title */}
      <div 
        onClick={() => setExpanded(!expanded)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer',
          marginBottom: '10px',
        }}
      >
        <span style={{ 
          fontSize: '10px', 
          color: '#64748b',
          transition: 'transform 0.2s',
          transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
        }}>
          ▶
        </span>
        <h4 style={{ 
          fontSize: '13px', 
          fontWeight: '700', 
          color: '#1e293b',
          margin: 0,
        }}>
          {title}
        </h4>
      </div>
      
      {/* Section Content */}
      {expanded && (
        <div style={{ paddingLeft: '18px' }}>
          {/* Main Text */}
          {processText(text)}
          
          {/* Stats Grid */}
          {stats.length > 0 && (
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              marginTop: '12px',
              marginBottom: '12px',
            }}>
              {stats.map((stat, i) => (
                <StatHighlight key={i} value={stat.value} label={stat.label} />
              ))}
            </div>
          )}
          
          {/* Figure References */}
          {figures.length > 0 && (
            <div style={{
              display: 'flex',
              gap: '12px',
              marginTop: '10px',
              fontSize: '11px',
              color: '#64748b',
            }}>
              <span>Figures:</span>
              {figures.map((fig, i) => (
                <FigureRef key={i} fig={fig} onClick={onFigureClick} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default PaperSection
