// =============================================================================
// UNIVERSAL PAPER TAB COMPONENT
// Displays full paper content for each panel
// =============================================================================

import { useState } from 'react'
import { 
  PAPER_METADATA,
  ABSTRACT,
  getPanelContent,
} from '../paper/paperContent'

const StatBadge = ({ value, label, color = '#06b6d4' }) => (
  <span style={{
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    background: `${color}15`,
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    margin: '2px',
  }}>
    <strong style={{ color }}>{value}</strong>
    <span style={{ color: '#64748b' }}>{label}</span>
  </span>
)

const FigureLink = ({ fig, onClick }) => (
  <span
    onClick={() => onClick?.(fig)}
    style={{
      color: '#7c3aed',
      fontWeight: '600',
      cursor: 'pointer',
      textDecoration: 'underline',
      textDecorationStyle: 'dashed',
    }}
  >
    Fig. {fig}
  </span>
)

const VerbatimQuote = ({ children, source }) => (
  <div style={{
    padding: '14px',
    background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
    borderRadius: '10px',
    marginBottom: '16px',
    borderLeft: '4px solid #22c55e',
  }}>
    <div style={{ 
      fontSize: '10px', 
      fontWeight: '700', 
      color: '#166534', 
      marginBottom: '8px',
      letterSpacing: '0.5px',
    }}>
      📜 FROM THE PAPER
    </div>
    <div style={{
      fontSize: '11px',
      color: '#14532d',
      fontStyle: 'italic',
      lineHeight: '1.7',
    }}>
      {children}
    </div>
    {source && (
      <div style={{ fontSize: '9px', color: '#166534', marginTop: '8px' }}>
        — {source}
      </div>
    )}
  </div>
)

const KeyFinding = ({ children }) => (
  <div style={{
    padding: '14px',
    background: 'linear-gradient(135deg, #ecfeff 0%, #cffafe 100%)',
    borderRadius: '10px',
    borderLeft: '4px solid #06b6d4',
    marginTop: '12px',
  }}>
    <div style={{ 
      fontSize: '10px', 
      fontWeight: '700', 
      color: '#0e7490', 
      marginBottom: '6px' 
    }}>
      📌 KEY FINDING
    </div>
    <div style={{ fontSize: '12px', color: '#164e63', lineHeight: '1.6' }}>
      {children}
    </div>
  </div>
)

const DataTable = ({ data, columns }) => (
  <div style={{ overflowX: 'auto', marginBottom: '16px' }}>
    <table style={{ 
      width: '100%', 
      fontSize: '10px', 
      borderCollapse: 'collapse',
      background: '#f8fafc',
      borderRadius: '8px',
    }}>
      <thead>
        <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
          {columns.map((col, i) => (
            <th key={i} style={{ 
              textAlign: 'left', 
              padding: '8px', 
              color: '#64748b',
              fontWeight: '600',
            }}>
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, i) => (
          <tr key={i} style={{ borderBottom: '1px solid #e2e8f0' }}>
            {columns.map((col, j) => (
              <td key={j} style={{ 
                padding: '6px 8px', 
                color: j === 0 ? '#374151' : '#0369a1',
                fontWeight: j > 0 ? '600' : '400',
              }}>
                {row[col.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

const PaperTab = ({ 
  panelId,
  panelName,
  figureName = "Figure",
  figureNumber,
  onFigureClick,
}) => {
  const [expandedSections, setExpandedSections] = useState({})
  const [showFullText, setShowFullText] = useState(false)
  
  const content = getPanelContent(panelId)
  
  const toggleSection = (idx) => {
    setExpandedSections(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }))
  }
  
  // Get first quote from content
  const getMainQuote = () => {
    if (!content?.sections?.length) return null
    const firstSection = content.sections[0]
    const text = firstSection?.text?.trim() || ''
    // Get first 2-3 sentences
    const sentences = text.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ')
    return sentences.length > 50 ? sentences : null
  }
  
  const mainQuote = getMainQuote()

  if (!content) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
        <div style={{ fontSize: '24px', marginBottom: '8px' }}>📄</div>
        <div style={{ fontSize: '12px' }}>Paper content loading...</div>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div style={{ fontSize: '16px', fontWeight: '700', marginBottom: '4px' }}>
        📖 {content.panelName || panelName}
      </div>
      <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '16px' }}>
        Sturm et al., MBoC 2025 • <FigureLink fig={content.figureName || figureNumber} onClick={onFigureClick} />
      </div>
      
      {/* Verbatim Quote */}
      {mainQuote && (
        <VerbatimQuote source={content.figureName || figureName}>
          "{mainQuote}"
        </VerbatimQuote>
      )}
      
      {/* Key Findings (if available) */}
      {content.keyFindings?.length > 0 && (
        <div style={{
          padding: '12px',
          background: '#fef3c7',
          borderRadius: '10px',
          marginBottom: '16px',
          border: '1px solid #fcd34d',
        }}>
          <div style={{ fontSize: '10px', fontWeight: '700', color: '#92400e', marginBottom: '8px' }}>
            ⭐ KEY FINDINGS
          </div>
          <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '11px', color: '#78350f' }}>
            {content.keyFindings.map((finding, i) => (
              <li key={i} style={{ marginBottom: '4px' }}>{finding}</li>
            ))}
          </ul>
        </div>
      )}
      
      {/* Toggle Full Paper Text */}
      <button
        onClick={() => setShowFullText(!showFullText)}
        style={{
          width: '100%',
          padding: '10px 14px',
          marginBottom: '16px',
          background: showFullText ? '#06b6d4' : '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '11px',
          fontWeight: '600',
          color: showFullText ? 'white' : '#64748b',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span>📖 {showFullText ? 'Hide' : 'Read'} Full Paper Text ({content.sections?.length || 0} sections)</span>
        <span>{showFullText ? '▲' : '▼'}</span>
      </button>
      
      {/* Full Paper Content */}
      {showFullText && content.sections?.map((section, idx) => {
        const isExpanded = expandedSections[idx] !== false
        
        return (
          <div key={idx} style={{ marginBottom: '16px' }}>
            {/* Section Title */}
            <div 
              onClick={() => toggleSection(idx)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                padding: '10px 12px',
                background: isExpanded ? '#f0f9ff' : '#f8fafc',
                borderRadius: '8px',
                border: `1px solid ${isExpanded ? '#bae6fd' : '#e2e8f0'}`,
                marginBottom: isExpanded ? '12px' : '0',
              }}
            >
              <span style={{ 
                fontSize: '12px', 
                color: '#64748b',
                transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s',
              }}>
                ▶
              </span>
              <span style={{ 
                fontSize: '12px', 
                fontWeight: '700', 
                color: isExpanded ? '#0369a1' : '#1e293b',
              }}>
                {section.title}
              </span>
            </div>
            
            {/* Section Content */}
            {isExpanded && (
              <div style={{ 
                paddingLeft: '12px',
                paddingRight: '8px',
                borderLeft: '3px solid #e0f2fe',
              }}>
                {/* Text paragraphs */}
                {section.text?.trim().split('\n\n').map((para, pIdx) => (
                  <p key={pIdx} style={{
                    fontSize: '11px',
                    lineHeight: '1.85',
                    color: '#374151',
                    marginBottom: '12px',
                    textAlign: 'justify',
                  }}>
                    {para.trim()}
                  </p>
                ))}
              </div>
            )}
          </div>
        )
      })}
      
      {/* Quantitative Data Table */}
      {showFullText && content.quantitativeData?.length > 0 && (
        <div style={{ marginTop: '16px' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>
            📊 QUANTITATIVE DATA
          </div>
          <DataTable 
            data={content.quantitativeData}
            columns={[
              { header: 'Parameter', key: 'parameter' },
              { header: 'Value', key: 'value' },
              { header: 'Note', key: 'note' },
            ]}
          />
        </div>
      )}
      
      {/* Chemical Agents Table */}
      {showFullText && content.chemicalAgentsTable?.length > 0 && (
        <div style={{ marginTop: '16px' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>
            🧪 CHEMICAL AGENTS (Table 1)
          </div>
          <DataTable 
            data={content.chemicalAgentsTable}
            columns={[
              { header: 'Agent', key: 'inducer' },
              { header: 'Conc.', key: 'concentration' },
              { header: 'Onset', key: 'onset' },
              { header: 'Target', key: 'target' },
            ]}
          />
        </div>
      )}
      
      {/* Genetic Screen Data */}
      {showFullText && content.geneticScreenData?.length > 0 && (
        <div style={{ marginTop: '16px' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>
            🧬 GENETIC SCREEN (Yeast)
          </div>
          <DataTable 
            data={content.geneticScreenData}
            columns={[
              { header: 'Gene', key: 'gene' },
              { header: 'Category', key: 'category' },
              { header: 'Δ Pearling', key: 'pearlingChange' },
              { header: 'p-value', key: 'pValue' },
            ]}
          />
        </div>
      )}
      
      {/* Inhibitor Effects */}
      {showFullText && content.inhibitorEffects?.length > 0 && (
        <div style={{ marginTop: '16px' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>
            💊 INHIBITOR EFFECTS
          </div>
          <DataTable 
            data={content.inhibitorEffects}
            columns={[
              { header: 'Inhibitor', key: 'inhibitor' },
              { header: 'Target', key: 'target' },
              { header: 'Inhibition', key: 'inhibition' },
              { header: 'Recovery', key: 'recovery' },
            ]}
          />
        </div>
      )}
      
      {/* Cell Types List */}
      {content.cellTypes?.length > 0 && (
        <div style={{ marginTop: '16px' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>
            🔬 CELL TYPES STUDIED
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {content.cellTypes.map((cell, i) => (
              <span key={i} style={{
                padding: '4px 10px',
                background: '#f0fdf4',
                borderRadius: '12px',
                fontSize: '10px',
                color: '#166534',
                border: '1px solid #bbf7d0',
              }}>
                {cell}
              </span>
            ))}
          </div>
        </div>
      )}
      
      {/* Equation (for Model panel) */}
      {content.equation && (
        <div style={{
          marginTop: '16px',
          padding: '16px',
          background: 'linear-gradient(135deg, #fdf4ff 0%, #fae8ff 100%)',
          borderRadius: '10px',
          border: '1px solid #e9d5ff',
        }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#7c3aed', marginBottom: '10px' }}>
            📐 THE PEARLING EQUATION
          </div>
          <div style={{ 
            fontSize: '24px', 
            fontWeight: '700', 
            color: '#581c87', 
            textAlign: 'center',
            fontFamily: 'Georgia, serif',
            marginBottom: '12px',
          }}>
            {content.equation.formula}
          </div>
          <div style={{ fontSize: '10px', color: '#6b21a8', marginBottom: '8px' }}>
            {content.equation.description}
          </div>
          <div style={{ fontSize: '10px', color: '#7c3aed' }}>
            {Object.entries(content.equation.variables).map(([key, val]) => (
              <div key={key} style={{ marginBottom: '2px' }}>
                <strong>{key}</strong> = {val}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Source Link */}
      <div style={{ 
        marginTop: '20px', 
        padding: '12px', 
        background: '#f1f5f9', 
        borderRadius: '8px', 
        fontSize: '10px', 
        color: '#64748b',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span><strong>Source:</strong> {PAPER_METADATA.journal} {PAPER_METADATA.volume}</span>
        <a 
          href={`https://doi.org/${PAPER_METADATA.doi}`}
          target="_blank" 
          rel="noopener noreferrer" 
          style={{ color: '#0ea5e9', fontWeight: '600' }}
        >
          Read paper →
        </a>
      </div>
    </div>
  )
}

export { VerbatimQuote, KeyFinding, StatBadge, FigureLink, DataTable }
export default PaperTab
