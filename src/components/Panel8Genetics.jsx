import { useState, useEffect, useRef } from 'react'
import geneticsData from '../data/panel8-genetics.json'

// Category colors
const categoryColors = {
  MICOS: { bg: '#faf5ff', border: '#8b5cf6', text: '#7c3aed', bar: '#8b5cf6' },
  lipid: { bg: '#fffbeb', border: '#f59e0b', text: '#b45309', bar: '#f59e0b' },
  fission: { bg: '#f1f5f9', border: '#64748b', text: '#475569', bar: '#94a3b8' }
}

// Significance stars
const getSignificanceStars = (pValue) => {
  if (pValue === null) return ''
  if (pValue <= 0.0001) return '****'
  if (pValue <= 0.001) return '***'
  if (pValue <= 0.01) return '**'
  if (pValue <= 0.05) return '*'
  return ''
}

// Gene bar component
const GeneBar = ({ gene, maxDelta, onHover, isHovered }) => {
  const colors = categoryColors[gene.category]
  const barWidth = (gene.delta / maxDelta) * 100
  const stars = getSignificanceStars(gene.pValue)

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 12px',
        background: isHovered ? colors.bg : 'transparent',
        borderRadius: '8px',
        cursor: 'pointer',
        transition: 'all 0.2s ease'
      }}
      onMouseEnter={() => onHover(gene.gene)}
      onMouseLeave={() => onHover(null)}
    >
      <div style={{
        width: '60px',
        fontWeight: '600',
        fontSize: '12px',
        color: colors.text,
        fontFamily: 'monospace'
      }}>
        {gene.gene}
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{
          flex: 1,
          height: '20px',
          background: '#f1f5f9',
          borderRadius: '4px',
          overflow: 'hidden',
          position: 'relative'
        }}>
          <div style={{
            width: `${barWidth}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${colors.bar}dd, ${colors.bar})`,
            borderRadius: '4px',
            transition: 'width 0.5s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: '6px'
          }}>
            {barWidth > 30 && (
              <span style={{ color: 'white', fontSize: '10px', fontWeight: '600' }}>
                +{gene.delta.toFixed(1)}%
              </span>
            )}
          </div>
          {barWidth <= 30 && (
            <span style={{
              position: 'absolute',
              left: `${barWidth + 2}%`,
              top: '50%',
              transform: 'translateY(-50%)',
              fontSize: '10px',
              fontWeight: '600',
              color: colors.text
            }}>
              +{gene.delta.toFixed(1)}%
            </span>
          )}
        </div>
        <div style={{
          width: '40px',
          fontSize: '11px',
          color: stars ? '#dc2626' : '#94a3b8',
          fontWeight: '600',
          textAlign: 'center'
        }}>
          {stars || 'n.s.'}
        </div>
      </div>
      {isHovered && (
        <div className="animate-snip" style={{ fontSize: '14px' }}>✂️</div>
      )}
    </div>
  )
}

// Main component
export default function Panel8Genetics({ mode = 'standard' }) {
  const [hoveredGene, setHoveredGene] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const data = geneticsData
  const content = data.content[mode]

  const maxDelta = Math.max(...data.knockouts.map(k => k.delta))

  const filteredKnockouts = selectedCategory === 'all'
    ? data.knockouts
    : data.knockouts.filter(k => k.category === selectedCategory)

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
      fontFamily: 'system-ui, sans-serif',
      height: '100%',
      minHeight: '500px'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#1e293b' }}>
            {mode === 'simple' && content.emoji} {data.title}
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b' }}>
            {data.paperFigure}
          </p>
        </div>

        {/* Category filter */}
        <div style={{ display: 'flex', gap: '6px' }}>
          {['all', 'MICOS', 'lipid', 'fission'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '6px 12px',
                border: 'none',
                borderRadius: '8px',
                fontSize: '11px',
                fontWeight: '600',
                cursor: 'pointer',
                background: selectedCategory === cat
                  ? (cat === 'all' ? '#3b82f6' : categoryColors[cat]?.bar || '#3b82f6')
                  : '#f1f5f9',
                color: selectedCategory === cat ? 'white' : '#64748b',
                transition: 'all 0.2s ease'
              }}
            >
              {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Simple mode content */}
      {mode === 'simple' && (
        <div style={{
          padding: '20px',
          background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
          borderRadius: '16px',
          border: '2px solid #e9d5ff'
        }}>
          <div style={{ fontSize: '18px', fontWeight: '700', color: '#7c3aed', marginBottom: '8px' }}>
            {content.headline}
          </div>
          <p style={{ fontSize: '14px', color: '#6b21a8', lineHeight: '1.6', margin: 0 }}>
            {content.analogy}
          </p>
          <div style={{
            marginTop: '16px',
            padding: '12px 16px',
            background: 'white',
            borderRadius: '12px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <span style={{ fontSize: '28px', fontWeight: '800', color: '#8b5cf6' }}>
              {content.keyNumber.value}
            </span>
            <span style={{ fontSize: '12px', color: '#64748b' }}>
              {content.keyNumber.label}
            </span>
          </div>
        </div>
      )}

      {/* Gene bar chart */}
      <div style={{
        flex: 1,
        background: 'white',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        overflow: 'hidden'
      }}>
        <div style={{
          padding: '12px 16px',
          borderBottom: '1px solid #e2e8f0',
          background: '#f8fafc',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#64748b' }}>
            Gene Knockout → Δ Pearling
          </span>
          <span style={{ fontSize: '10px', color: '#94a3b8' }}>
            *p&lt;0.05 **p&lt;0.01 ***p&lt;0.001 ****p&lt;0.0001
          </span>
        </div>
        <div style={{ padding: '8px' }}>
          {filteredKnockouts.map(gene => (
            <GeneBar
              key={gene.gene}
              gene={gene}
              maxDelta={maxDelta}
              onHover={setHoveredGene}
              isHovered={hoveredGene === gene.gene}
            />
          ))}
        </div>
      </div>

      {/* Standard mode - mechanism & findings */}
      {mode === 'standard' && (
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{
            flex: 1,
            padding: '16px',
            background: '#f8fafc',
            borderRadius: '12px',
            border: '1px solid #e2e8f0'
          }}>
            <h4 style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: '700', color: '#64748b' }}>
              MECHANISM
            </h4>
            <p style={{ margin: 0, fontSize: '13px', color: '#374151', lineHeight: '1.6' }}>
              {content.mechanism}
            </p>
          </div>
          <div style={{
            flex: 1,
            padding: '16px',
            background: '#f8fafc',
            borderRadius: '12px',
            border: '1px solid #e2e8f0'
          }}>
            <h4 style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: '700', color: '#64748b' }}>
              KEY FINDINGS
            </h4>
            <ul style={{ margin: 0, padding: '0 0 0 16px', fontSize: '12px', color: '#374151', lineHeight: '1.8' }}>
              {content.findings.map((f, i) => <li key={i}>{f}</li>)}
            </ul>
          </div>
        </div>
      )}

      {/* Expert mode - full details */}
      {mode === 'expert' && (
        <div style={{
          padding: '16px',
          background: '#fefce8',
          borderRadius: '12px',
          border: '1px solid #fde047'
        }}>
          <h4 style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: '700', color: '#854d0e' }}>
            TECHNICAL DETAIL
          </h4>
          <p style={{ margin: '0 0 12px', fontSize: '12px', color: '#713f12', lineHeight: '1.6' }}>
            {content.technicalDetail}
          </p>
          <div style={{ display: 'flex', gap: '16px', fontSize: '11px' }}>
            <div>
              <span style={{ fontWeight: '700', color: '#854d0e' }}>Statistics: </span>
              <span style={{ color: '#92400e' }}>{content.statistics}</span>
            </div>
          </div>
          <div style={{ marginTop: '12px', padding: '10px', background: 'white', borderRadius: '8px' }}>
            <span style={{ fontSize: '10px', fontWeight: '700', color: '#dc2626' }}>CAVEATS: </span>
            <span style={{ fontSize: '10px', color: '#64748b' }}>{content.caveats}</span>
          </div>
          <div style={{ marginTop: '8px', fontSize: '10px', color: '#64748b' }}>
            📖 {content.citation}
          </div>
        </div>
      )}

      {/* Category summary boxes */}
      <div style={{ display: 'flex', gap: '8px' }}>
        {[
          { cat: 'MICOS', label: 'MICOS KO', value: '+13-18%' },
          { cat: 'lipid', label: 'Cardiolipin', value: '+7-9%' },
          { cat: 'fission', label: 'Fission', value: 'No effect' }
        ].map(({ cat, label, value }) => {
          const colors = categoryColors[cat]
          return (
            <div
              key={cat}
              style={{
                flex: 1,
                padding: '12px',
                background: colors.bg,
                borderRadius: '12px',
                border: `2px solid ${colors.border}`,
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'transform 0.2s ease'
              }}
              onClick={() => setSelectedCategory(cat)}
            >
              <div style={{ fontSize: '14px', fontWeight: '700', color: colors.text }}>{label}</div>
              <div style={{ fontSize: '12px', color: colors.text, opacity: 0.8 }}>{value}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
