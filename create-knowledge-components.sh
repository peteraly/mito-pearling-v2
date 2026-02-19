#!/bin/bash

mkdir -p ~/mito-pearling-viz/src/components/knowledge

# =============================================================================
# Component 1: Enhanced DefTerm
# =============================================================================
cat > ~/mito-pearling-viz/src/components/knowledge/DefTerm.jsx << 'EOF'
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
EOF

# =============================================================================
# Component 2: DeepDiveModal
# =============================================================================
cat > ~/mito-pearling-viz/src/components/knowledge/DeepDiveModal.jsx << 'EOF'
// =============================================================================
// DEEP DIVE MODAL - Full "Why This Matters" view
// =============================================================================

import { useState } from 'react'
import ConnectionGraph from './ConnectionGraph'
import { TermCategories } from '../../knowledge/knowledgeData'

const DeepDiveModal = ({ termId, panelId, context, color = '#0891b2', onClose }) => {
  const [activeTab, setActiveTab] = useState('context')
  
  if (!context) return null
  
  const categoryIcons = {
    [TermCategories.MEASUREMENT]: '📏',
    [TermCategories.METHOD]: '🔬',
    [TermCategories.PROTEIN]: '🧬',
    [TermCategories.STRUCTURE]: '🏗️',
    [TermCategories.PROCESS]: '⚡',
    [TermCategories.PATHWAY]: '🛤️',
    [TermCategories.PHYSICS]: '📐',
    [TermCategories.CELL]: '🔴',
  }
  
  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
      }}
      onClick={onClose}
    >
      <div 
        style={{
          background: 'white',
          borderRadius: '16px',
          width: '90%',
          maxWidth: '600px',
          maxHeight: '85vh',
          overflow: 'hidden',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #e2e8f0',
          background: `linear-gradient(135deg, ${color}10 0%, ${color}05 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '24px' }}>
                {categoryIcons[context.category] || '📚'}
              </span>
              <h2 style={{ margin: 0, fontSize: '20px', color: '#1e293b' }}>
                {context.term?.name || termId}
              </h2>
            </div>
            <div style={{ 
              fontSize: '12px', 
              color: '#64748b', 
              marginTop: '4px',
              textTransform: 'capitalize',
            }}>
              {context.category?.replace('_', ' ')}
              {context.keyValue && (
                <span style={{ 
                  marginLeft: '10px',
                  background: `${color}20`,
                  padding: '2px 8px',
                  borderRadius: '4px',
                  color,
                  fontWeight: '600',
                }}>
                  {context.keyValue}
                </span>
              )}
            </div>
          </div>
          <button 
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#94a3b8',
              padding: '4px',
            }}
          >
            ×
          </button>
        </div>
        
        {/* Tabs */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid #e2e8f0',
          padding: '0 24px',
        }}>
          {[
            ['context', '💡 Why It Matters'],
            ['connections', '🔗 Related Panels'],
            ['graph', '🗺️ Connection Map'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              style={{
                padding: '12px 16px',
                border: 'none',
                background: 'none',
                fontSize: '12px',
                fontWeight: '600',
                color: activeTab === id ? color : '#64748b',
                borderBottom: activeTab === id ? `2px solid ${color}` : '2px solid transparent',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {label}
            </button>
          ))}
        </div>
        
        {/* Content */}
        <div style={{ 
          padding: '24px', 
          overflowY: 'auto', 
          maxHeight: 'calc(85vh - 180px)',
        }}>
          {/* Tab: Context */}
          {activeTab === 'context' && (
            <div>
              {/* Definition */}
              <section style={{ marginBottom: '20px' }}>
                <h3 style={{ 
                  fontSize: '12px', 
                  fontWeight: '700', 
                  color: '#64748b',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>
                  📖 Definition
                </h3>
                <p style={{ 
                  fontSize: '14px', 
                  lineHeight: '1.7', 
                  color: '#374151',
                  margin: 0,
                }}>
                  {context.definition}
                </p>
              </section>
              
              {/* Why This Matters */}
              <section style={{ 
                marginBottom: '20px',
                padding: '16px',
                background: `${color}08`,
                borderRadius: '12px',
                borderLeft: `4px solid ${color}`,
              }}>
                <h3 style={{ 
                  fontSize: '12px', 
                  fontWeight: '700', 
                  color,
                  marginBottom: '10px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>
                  💡 Why This Matters
                </h3>
                <p style={{ 
                  fontSize: '13px', 
                  lineHeight: '1.7', 
                  color: '#475569',
                  margin: 0,
                }}>
                  {context.context}
                </p>
              </section>
              
              {/* Equation Role */}
              {context.equationRole && context.equationRole.length > 0 && (
                <section style={{ 
                  marginBottom: '20px',
                  padding: '16px',
                  background: '#faf5ff',
                  borderRadius: '12px',
                }}>
                  <h3 style={{ 
                    fontSize: '12px', 
                    fontWeight: '700', 
                    color: '#7c3aed',
                    marginBottom: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}>
                    📐 Role in Equation
                  </h3>
                  {context.equationRole.map((eq, i) => (
                    <div key={i} style={{ marginBottom: i < context.equationRole.length - 1 ? '12px' : 0 }}>
                      <div style={{
                        fontSize: '18px',
                        fontFamily: 'Georgia, serif',
                        color: '#7c3aed',
                        marginBottom: '6px',
                      }}>
                        {eq.formula}
                      </div>
                      <p style={{ 
                        fontSize: '12px', 
                        color: '#6d28d9',
                        margin: 0,
                      }}>
                        {eq.description}
                      </p>
                    </div>
                  ))}
                </section>
              )}
            </div>
          )}
          
          {/* Tab: Connections */}
          {activeTab === 'connections' && (
            <div>
              {context.connections.length === 0 ? (
                <p style={{ color: '#64748b', textAlign: 'center', padding: '20px' }}>
                  No other panels discuss this term.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {context.connections.map((conn, i) => (
                    <div 
                      key={i}
                      style={{
                        padding: '16px',
                        background: '#f8fafc',
                        borderRadius: '10px',
                        border: '1px solid #e2e8f0',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = color}
                      onMouseLeave={e => e.currentTarget.style.borderColor = '#e2e8f0'}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '8px',
                          background: `${color}20`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color,
                          fontWeight: '700',
                          fontSize: '14px',
                        }}>
                          {conn.panelId}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ 
                            fontWeight: '600', 
                            color: '#1e293b',
                            fontSize: '14px',
                          }}>
                            {conn.panelName}
                          </div>
                          <div style={{ 
                            fontSize: '12px', 
                            color: '#64748b',
                            marginTop: '2px',
                          }}>
                            {conn.relationship}
                          </div>
                        </div>
                        <div style={{
                          width: '40px',
                          height: '6px',
                          background: '#e2e8f0',
                          borderRadius: '3px',
                          overflow: 'hidden',
                        }}>
                          <div style={{
                            width: `${conn.relevance * 100}%`,
                            height: '100%',
                            background: color,
                            borderRadius: '3px',
                          }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {/* Tab: Graph */}
          {activeTab === 'graph' && (
            <div style={{ height: '300px' }}>
              <ConnectionGraph 
                termId={termId} 
                panelId={panelId}
                color={color}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DeepDiveModal
EOF

# =============================================================================
# Component 3: ConnectionGraph
# =============================================================================
cat > ~/mito-pearling-viz/src/components/knowledge/ConnectionGraph.jsx << 'EOF'
// =============================================================================
// CONNECTION GRAPH - Visual map of term connections
// =============================================================================

import { useMemo } from 'react'
import knowledgeGraph from '../../knowledge/KnowledgeGraph'

const ConnectionGraph = ({ termId, panelId, color = '#0891b2' }) => {
  const data = useMemo(() => {
    return knowledgeGraph.getConnectionGraphData(termId, panelId)
  }, [termId, panelId])
  
  if (!data) return null
  
  const { nodes, edges } = data
  const width = 500
  const height = 280
  const centerX = width / 2
  const centerY = height / 2
  
  // Position nodes in a radial layout
  const positionedNodes = nodes.map((node, i) => {
    if (node.type === 'center') {
      return { ...node, x: centerX, y: centerY }
    }
    
    // Find non-center nodes
    const otherNodes = nodes.filter(n => n.type !== 'center')
    const index = otherNodes.findIndex(n => n.id === node.id)
    const total = otherNodes.length
    
    // Distribute around center
    const angle = (index / total) * Math.PI * 2 - Math.PI / 2
    const radius = node.type === 'equation' ? 80 : 110
    
    return {
      ...node,
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius,
    }
  })
  
  // Get node by ID
  const getNode = (id) => positionedNodes.find(n => n.id === id)
  
  // Node colors by type
  const nodeColors = {
    center: color,
    panel: '#64748b',
    equation: '#7c3aed',
  }
  
  return (
    <svg 
      viewBox={`0 0 ${width} ${height}`} 
      style={{ width: '100%', height: '100%' }}
    >
      <defs>
        {/* Glow filter */}
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        
        {/* Arrow marker */}
        <marker 
          id="arrowhead" 
          markerWidth="10" 
          markerHeight="7" 
          refX="10" 
          refY="3.5" 
          orient="auto"
        >
          <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8" />
        </marker>
      </defs>
      
      {/* Edges */}
      {edges.map((edge, i) => {
        const from = getNode(edge.from)
        const to = getNode(edge.to)
        if (!from || !to) return null
        
        // Calculate edge path (slightly curved)
        const midX = (from.x + to.x) / 2
        const midY = (from.y + to.y) / 2
        const dx = to.x - from.x
        const dy = to.y - from.y
        const offset = 15
        const ctrlX = midX - dy * 0.1
        const ctrlY = midY + dx * 0.1
        
        return (
          <g key={i}>
            <path
              d={`M ${from.x} ${from.y} Q ${ctrlX} ${ctrlY} ${to.x} ${to.y}`}
              fill="none"
              stroke="#cbd5e1"
              strokeWidth={1 + edge.strength}
              opacity={0.6}
            />
            {/* Edge label */}
            <text
              x={ctrlX}
              y={ctrlY - 5}
              fontSize="8"
              fill="#94a3b8"
              textAnchor="middle"
            >
              {edge.label}
            </text>
          </g>
        )
      })}
      
      {/* Nodes */}
      {positionedNodes.map((node, i) => {
        const isCenter = node.type === 'center'
        const radius = isCenter ? 35 : 28
        const nodeColor = nodeColors[node.type] || '#64748b'
        
        return (
          <g key={i} style={{ cursor: 'pointer' }}>
            {/* Node circle */}
            <circle
              cx={node.x}
              cy={node.y}
              r={radius}
              fill={isCenter ? nodeColor : `${nodeColor}15`}
              stroke={nodeColor}
              strokeWidth={isCenter ? 0 : 2}
              filter={isCenter ? 'url(#glow)' : 'none'}
            />
            
            {/* Node label */}
            <text
              x={node.x}
              y={node.y}
              dy={isCenter ? 4 : 4}
              fontSize={isCenter ? 11 : 9}
              fontWeight={isCenter ? '700' : '600'}
              fill={isCenter ? 'white' : nodeColor}
              textAnchor="middle"
            >
              {node.label.length > 12 
                ? node.label.substring(0, 10) + '...' 
                : node.label}
            </text>
            
            {/* Panel number badge */}
            {node.type === 'panel' && (
              <g>
                <circle
                  cx={node.x + radius - 5}
                  cy={node.y - radius + 5}
                  r={10}
                  fill={nodeColor}
                />
                <text
                  x={node.x + radius - 5}
                  y={node.y - radius + 5}
                  dy={3}
                  fontSize="8"
                  fontWeight="700"
                  fill="white"
                  textAnchor="middle"
                >
                  {node.id.replace('panel_', '')}
                </text>
              </g>
            )}
          </g>
        )
      })}
      
      {/* Legend */}
      <g transform={`translate(10, ${height - 40})`}>
        <text fontSize="9" fill="#94a3b8" fontWeight="600">LEGEND:</text>
        {[
          { color: color, label: 'Term' },
          { color: '#64748b', label: 'Panel' },
          { color: '#7c3aed', label: 'Equation' },
        ].map((item, i) => (
          <g key={i} transform={`translate(${60 + i * 70}, 0)`}>
            <circle cx={0} cy={-3} r={5} fill={item.color} />
            <text x={10} y={0} fontSize="8" fill="#64748b">{item.label}</text>
          </g>
        ))}
      </g>
    </svg>
  )
}

export default ConnectionGraph
EOF

# =============================================================================
# Index file
# =============================================================================
cat > ~/mito-pearling-viz/src/components/knowledge/index.js << 'EOF'
export { default as DefTerm } from './DefTerm'
export { default as DeepDiveModal } from './DeepDiveModal'
export { default as ConnectionGraph } from './ConnectionGraph'
EOF

echo "✅ Created knowledge components:"
echo "   - DefTerm.jsx (enhanced term with deep-dive)"
echo "   - DeepDiveModal.jsx (full context modal)"
echo "   - ConnectionGraph.jsx (visual connection map)"
echo "   - index.js (exports)"
