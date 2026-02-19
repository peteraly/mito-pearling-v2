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
