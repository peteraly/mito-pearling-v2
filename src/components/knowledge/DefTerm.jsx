// =============================================================================
// DEFTERM - Enhanced term component with "Why This Matters"
// =============================================================================

import { useState, useRef, useEffect } from 'react'
import knowledgeGraph from '../../knowledge/KnowledgeGraph'
import DeepDiveModal from './DeepDiveModal'

const DefTerm = ({ 
  term,           // Term ID (e.g., 'kappa', 'AFM')
  panelId,        // Current panel ID for context
  children,       // Display text (optional, defaults to term name)
  onHover,        // Optional hover callback
  color = '#0891b2',  // Theme color
}) => {
  const [showTooltip, setShowTooltip] = useState(false)
  const [showDeepDive, setShowDeepDive] = useState(false)
  const [tooltipPos, setTooltipPos] = useState({ left: 0, right: 'auto' })
  const ref = useRef(null)
  
  // Get context from knowledge graph
  const context = knowledgeGraph.getWhyThisMatters(term, panelId)
  
  // Position tooltip to avoid overflow
  useEffect(() => {
    if (showTooltip && ref.current) {
      const rect = ref.current.getBoundingClientRect()
      if (rect.right > window.innerWidth - 250) {
        setTooltipPos({ left: 'auto', right: 0 })
      } else {
        setTooltipPos({ left: 0, right: 'auto' })
      }
    }
  }, [showTooltip])
  
  if (!context) {
    // Fallback if term not found
    return <span style={{ fontWeight: '600', color }}>{children || term}</span>
  }
  
  return (
    <>
      <span 
        ref={ref}
        style={{ position: 'relative', display: 'inline' }}
        onMouseEnter={() => { setShowTooltip(true); onHover?.(term) }}
        onMouseLeave={() => { setShowTooltip(false); onHover?.(null) }}
      >
        <span 
          style={{ 
            fontWeight: '600', 
            color,
            borderBottom: `1px dashed ${color}`, 
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onClick={() => setShowDeepDive(true)}
        >
          {children || context.term?.name || term}
        </span>
        
        {/* Quick Tooltip */}
        {showTooltip && (
          <span 
            style={{ 
              position: 'absolute', 
              bottom: '100%', 
              left: tooltipPos.left, 
              right: tooltipPos.right,
              background: '#1e293b', 
              color: 'white', 
              padding: '10px 14px', 
              borderRadius: '8px', 
              fontSize: '11px', 
              zIndex: 1000, 
              marginBottom: '8px', 
              maxWidth: '280px',
              whiteSpace: 'normal', 
              lineHeight: '1.5', 
              boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
            }}
          >
            {/* Definition */}
            <div style={{ marginBottom: '8px' }}>
              {context.definition}
            </div>
            
            {/* Key Value Badge */}
            {context.keyValue && (
              <div style={{ 
                display: 'inline-block',
                background: `${color}30`,
                padding: '3px 8px',
                borderRadius: '4px',
                fontSize: '10px',
                fontWeight: '600',
                marginBottom: '8px',
              }}>
                {context.keyValue}
              </div>
            )}
            
            {/* Click for more */}
            <div 
              style={{ 
                marginTop: '8px',
                paddingTop: '8px',
                borderTop: '1px solid rgba(255,255,255,0.2)',
                fontSize: '10px',
                color: '#94a3b8',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span>Click for</span>
              <span style={{ color: '#22d3ee', fontWeight: '600' }}>Why This Matters →</span>
            </div>
          </span>
        )}
      </span>
      
      {/* Deep Dive Modal */}
      {showDeepDive && (
        <DeepDiveModal
          termId={term}
          panelId={panelId}
          context={context}
          color={color}
          onClose={() => setShowDeepDive(false)}
        />
      )}
    </>
  )
}

export default DefTerm
