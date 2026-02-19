import { useState, useEffect, useCallback } from 'react'
import { DefTerm as KnowledgeDefTerm } from './components/knowledge'
import { useResponsive } from './hooks/useResponsive';

// ============================================================================
// CELL TYPE DATA
// ============================================================================
const cellTypes = [
  { id: 'u2os', name: 'U2OS', fullName: 'U2OS (Osteosarcoma)', percent: 22.3, sd: 3.2, n: 11, color: '#ef4444', network: 'fragmented', type: 'cancer', connectivity: 15, clinical: 'Cancer model - high fission' },
  { id: 'yeast', name: 'Yeast', fullName: 'S. cerevisiae', percent: 20.7, sd: 4.1, n: 10, color: '#f97316', network: 'fragmented', type: 'yeast', connectivity: 18, clinical: 'Evolutionary conservation' },
  { id: 'hek293', name: 'HEK293', fullName: 'HEK293 (Kidney)', percent: 8.9, sd: 2.4, n: 11, color: '#eab308', network: 'mixed', type: 'immortalized', connectivity: 45, clinical: 'Common lab line' },
  { id: 'cos7', name: 'COS7', fullName: 'COS7 (Kidney)', percent: 6.5, sd: 1.8, n: 10, color: '#84cc16', network: 'mixed', type: 'immortalized', connectivity: 52, clinical: 'Transfection model' },
  { id: 'rpe1', name: 'RPE1', fullName: 'RPE1 (Retinal)', percent: 4.8, sd: 1.5, n: 11, color: '#22c55e', network: 'connected', type: 'primary', connectivity: 65, clinical: 'Non-transformed' },
  { id: 'jurkat', name: 'Jurkat', fullName: 'Jurkat (T-cell)', percent: 3.4, sd: 1.2, n: 10, color: '#14b8a6', network: 'connected', type: 'immune', connectivity: 72, clinical: 'Immune response model' },
  { id: 'fibroblasts', name: 'Fibroblasts', fullName: 'Primary Fibroblasts', percent: 1.4, sd: 0.6, n: 11, color: '#3b82f6', network: 'hyperfused', type: 'primary', connectivity: 92, clinical: 'Healthy baseline' },
  { id: 'neurons', name: 'Neurons', fullName: 'iPSC-derived Neurons', percent: 1.4, sd: 0.5, n: 10, color: '#8b5cf6', network: 'hyperfused', type: 'primary', connectivity: 95, clinical: 'Brain energy demands' }
]

// ============================================================================
// COMPONENTS
// ============================================================================
const FigureLink = ({ fig, title, children }) => {
  const [show, setShow] = useState(false)
  return (
    <span style={{ position: 'relative', display: 'inline' }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      <a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer"
        style={{ color: '#3b82f6', textDecoration: 'underline', cursor: 'pointer', fontWeight: '600', fontSize: '11px' }}>
        {children || `Fig. ${fig}`}
      </a>
      {show && title && (
        <div style={{ position: 'absolute', bottom: '100%', left: '50%', transform: 'translateX(-50%)', background: '#1e293b', color: 'white', padding: '6px 10px', borderRadius: '6px', fontSize: '10px', whiteSpace: 'nowrap', zIndex: 1000 }}>
          📊 {title}
        </div>
      )}
    </span>
  )
}

const Term = ({ color, onClick, type, children, setHovered }) => (
  <span 
    onClick={onClick} 
    onMouseEnter={() => setHovered && setHovered(type)}
    onMouseLeave={() => setHovered && setHovered(null)}
    style={{ 
      color: color || '#3b82f6', 
      fontWeight: '600', 
      cursor: onClick ? 'pointer' : 'default', 
      borderBottom: `2px solid ${color || '#3b82f6'}`,
      padding: '0 2px',
      borderRadius: '2px',
      transition: 'all 0.2s'
    }}
  >
    {children}
  </span>
)

// Network diagram
const NetworkDiagram = ({ type, size = 80, animated = true }) => {
  const [pulse, setPulse] = useState(0)
  
  useEffect(() => {
    if (!animated) return
    const interval = setInterval(() => setPulse(p => (p + 1) % 100), 50)
    return () => clearInterval(interval)
  }, [animated])

  const configs = {
    fragmented: { nodes: 6, connections: 2, spread: 0.85 },
    mixed: { nodes: 6, connections: 5, spread: 0.6 },
    connected: { nodes: 6, connections: 8, spread: 0.45 },
    hyperfused: { nodes: 6, connections: 12, spread: 0.25 }
  }
  const config = configs[type] || configs.mixed
  
  const nodes = Array.from({ length: config.nodes }, (_, i) => ({
    x: 50 + Math.cos(i * Math.PI * 2 / config.nodes + 0.5) * 30 * config.spread,
    y: 50 + Math.sin(i * Math.PI * 2 / config.nodes + 0.5) * 30 * config.spread,
    phase: i * 0.5
  }))
  
  const connections = []
  for (let i = 0; i < config.nodes; i++) {
    for (let j = i + 1; j < config.nodes && connections.length < config.connections; j++) {
      if ((i + j) % (4 - Math.floor(config.connections / 4)) === 0) {
        connections.push([i, j])
      }
    }
  }

  return (
    <svg viewBox="0 0 100 100" width={size} height={size}>
      {connections.map(([a, b], i) => (
        <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y}
          stroke="#22c55e" strokeWidth={type === 'hyperfused' ? 3 : 2}
          opacity={0.6 + Math.sin(pulse * 0.05 + i) * 0.2} strokeLinecap="round" />
      ))}
      {nodes.map((node, i) => {
        const scale = animated ? 1 + Math.sin(pulse * 0.08 + node.phase) * 0.15 : 1
        return (
          <ellipse key={i} cx={node.x} cy={node.y} rx={7 * scale} ry={4 * scale}
            fill="#22c55e" stroke="#15803d" strokeWidth="1" />
        )
      })}
    </svg>
  )
}

// Scatter plot
const ScatterPlot = ({ data, hoveredId, onHover, onSelect }) => {
  const width = 280, height = 180
  const padding = { top: 20, right: 20, bottom: 35, left: 45 }
  const plotWidth = width - padding.left - padding.right
  const plotHeight = height - padding.top - padding.bottom

  const xScale = (conn) => padding.left + (conn / 100) * plotWidth
  const yScale = (pct) => padding.top + plotHeight - (pct / 25) * plotHeight

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', maxWidth: width }}>
      {[0, 5, 10, 15, 20, 25].map(y => (
        <line key={y} x1={padding.left} y1={yScale(y)} x2={width - padding.right} y2={yScale(y)} stroke="#e2e8f0" strokeWidth="1" />
      ))}
      <line x1={xScale(10)} y1={yScale(24)} x2={xScale(100)} y2={yScale(0.5)} stroke="#ef4444" strokeWidth="2" strokeDasharray="6,4" opacity="0.7" />
      {data.map(cell => {
        const isHovered = hoveredId === cell.id
        return (
          <g key={cell.id} style={{ cursor: 'pointer' }}
            onMouseEnter={() => onHover(cell.id)} onMouseLeave={() => onHover(null)}
            onClick={() => onSelect(cell.id)}>
            <circle cx={xScale(cell.connectivity)} cy={yScale(cell.percent)}
              r={isHovered ? 8 : 6} fill={cell.color} stroke="white" strokeWidth="2"
              style={{ transition: 'all 0.2s', filter: isHovered ? 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' : 'none' }} />
            {isHovered && (
              <text x={xScale(cell.connectivity)} y={yScale(cell.percent) - 12}
                fontSize="10" fill="#1e293b" textAnchor="middle" fontWeight="600">{cell.name}</text>
            )}
          </g>
        )
      })}
      <line x1={padding.left} y1={height - padding.bottom} x2={width - padding.right} y2={height - padding.bottom} stroke="#94a3b8" strokeWidth="1" />
      <line x1={padding.left} y1={padding.top} x2={padding.left} y2={height - padding.bottom} stroke="#94a3b8" strokeWidth="1" />
      <text x={width / 2} y={height - 5} fontSize="10" fill="#64748b" textAnchor="middle">Connectivity % →</text>
      <text x={12} y={height / 2} fontSize="10" fill="#64748b" textAnchor="middle" transform={`rotate(-90, 12, ${height/2})`}>Pearling % →</text>
      <text x={width - padding.right - 5} y={padding.top + 15} fontSize="9" fill="#ef4444" textAnchor="end" fontWeight="600">r = -0.94</text>
    </svg>
  )
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export default function CellTypesPanelEnhanced({ mode = 'standard' }) {
  const { isMobile, isTablet } = useResponsive();
  const [selectedCell, setSelectedCell] = useState(null)
  const [hoveredTerm, setHoveredTerm] = useState(null)
  const [hoveredBar, setHoveredBar] = useState(null)
  const [infoTab, setInfoTab] = useState('paper')
  const [viewMode, setViewMode] = useState('bars')
  const [animatedBars, setAnimatedBars] = useState(false)
  const [sortBy, setSortBy] = useState('percent')
  const [focusedIndex, setFocusedIndex] = useState(0)
  const [showGuide, setShowGuide] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedBars(true), 100)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    setAnimatedBars(false)
    const timer = setTimeout(() => setAnimatedBars(true), 50)
    return () => clearTimeout(timer)
  }, [sortBy])

  useEffect(() => {
    const handleKey = (e) => {
      const sorted = getSortedCells()
      if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); setFocusedIndex(i => Math.min(sorted.length - 1, i + 1)) }
      if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); setFocusedIndex(i => Math.max(0, i - 1)) }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const cell = sorted[focusedIndex]; setSelectedCell(selectedCell === cell.id ? null : cell.id) }
      if (e.key === '1') setViewMode('bars')
      if (e.key === '2') setViewMode('scatter')
      if (e.key === '3') setViewMode('network')
      if (e.key === '?') setShowGuide(g => !g)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [focusedIndex, selectedCell])

  const getSortedCells = useCallback(() => {
    return [...cellTypes].sort((a, b) => {
      if (sortBy === 'percent') return b.percent - a.percent
      if (sortBy === 'connectivity') return b.connectivity - a.connectivity
      return a.name.localeCompare(b.name)
    })
  }, [sortBy])

  const sortedCells = getSortedCells()

  const getValue = (cell) => sortBy === 'connectivity' ? cell.connectivity : cell.percent
  const getMax = () => sortBy === 'connectivity' ? 100 : 28

  const s = {
    container: { display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '12px' : '16px', fontFamily: 'system-ui, sans-serif', height: isMobile ? 'auto' : 'calc(100vh - 200px)', maxHeight: '650px', minHeight: '500px' },
    leftCol: { flex: '1 1 auto', display: 'flex', flexDirection: 'column', gap: '10px', minWidth: 0 },
    rightCol: { width: isMobile ? '100%' : '320px', flexShrink: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
    card: { background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' },
    tabs: { display: 'flex', gap: '3px', flexWrap: 'nowrap' },
    tab: (active) => ({ padding: '4px 8px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '10px', fontWeight: '600', whiteSpace: 'nowrap', background: active ? '#3b82f6' : '#f1f5f9', color: active ? 'white' : '#64748b', transition: 'all 0.2s' }),
    scrollable: { flex: 1, overflowY: 'auto', padding: '12px' },
    sortBtn: (active) => ({ padding: '6px 12px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '10px', fontWeight: '600', whiteSpace: 'nowrap', background: active ? '#3b82f6' : '#f1f5f9', color: active ? 'white' : '#64748b', transition: 'all 0.15s' })
  }

  return (
    <div style={s.container}>
      {/* Keyboard guide */}
      {showGuide && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }} onClick={() => setShowGuide(false)}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', maxWidth: '400px' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 16px', fontSize: '16px' }}>⌨️ Keyboard Shortcuts</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 16px', fontSize: '13px' }}>
              <kbd style={{ padding: '2px 6px', background: '#f1f5f9', borderRadius: '4px' }}>↑/↓</kbd><span>Navigate</span>
              <kbd style={{ padding: '2px 6px', background: '#f1f5f9', borderRadius: '4px' }}>Enter</kbd><span>Select</span>
              <kbd style={{ padding: '2px 6px', background: '#f1f5f9', borderRadius: '4px' }}>1/2/3</kbd><span>Switch view</span>
            </div>
            <button onClick={() => setShowGuide(false)} style={{ marginTop: '16px', padding: '8px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', width: '100%' }}>Got it!</button>
          </div>
        </div>
      )}

      {/* LEFT COLUMN */}
      <div style={s.leftCol}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>Pearling by Cell Type</div>
          <div style={{ display: 'flex', gap: '4px' }}>
            <button onClick={() => setViewMode('bars')} style={s.sortBtn(viewMode === 'bars')} title="Bar chart">📊</button>
            <button onClick={() => setViewMode('scatter')} style={s.sortBtn(viewMode === 'scatter')} title="Scatter">📈</button>
            <button onClick={() => setViewMode('network')} style={s.sortBtn(viewMode === 'network')} title="Network">🔗</button>
            <button onClick={() => setShowGuide(true)} style={{ ...s.sortBtn(false), marginLeft: '8px' }} title="Help">⌨️</button>
          </div>
        </div>

        {/* SORT BUTTONS */}
        <div style={{ display: 'flex', gap: '8px', padding: '8px 12px', background: '#f8fafc', borderRadius: '10px' }}>
          <span style={{ fontSize: '11px', color: '#64748b', alignSelf: 'center' }}>Show:</span>
          <button onClick={() => setSortBy('percent')} style={{
            ...s.sortBtn(sortBy === 'percent'),
            background: sortBy === 'percent' ? '#ef4444' : '#f1f5f9',
            color: sortBy === 'percent' ? 'white' : '#64748b'
          }}>
            📊 % Pearling
          </button>
          <button onClick={() => setSortBy('connectivity')} style={{
            ...s.sortBtn(sortBy === 'connectivity'),
            background: sortBy === 'connectivity' ? '#3b82f6' : '#f1f5f9',
            color: sortBy === 'connectivity' ? 'white' : '#64748b'
          }}>
            🔗 % Connectivity
          </button>
          <button onClick={() => setSortBy('name')} style={s.sortBtn(sortBy === 'name')}>
            🔤 Name
          </button>
        </div>

        {/* MAIN VISUALIZATION */}
        <div style={{ ...s.card, flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Header */}
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #e2e8f0', background: sortBy === 'connectivity' ? '#eff6ff' : sortBy === 'percent' ? '#fef2f2' : '#f8fafc' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: sortBy === 'connectivity' ? '#1d4ed8' : sortBy === 'percent' ? '#dc2626' : '#64748b', letterSpacing: '0.5px' }}>
              {sortBy === 'connectivity' 
                ? '🔗 NETWORK CONNECTIVITY — How connected is the mitochondrial network?' 
                : sortBy === 'percent'
                ? '📊 PEARLING FREQUENCY — What % of mitochondria pearl in 10 min?'
                : '🔤 ALPHABETICAL ORDER — Showing pearling frequency'}
            </div>
          </div>

          {/* Chart Area */}
          <div style={{ flex: 1, padding: '12px', overflowY: 'auto' }}>
            {viewMode === 'bars' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {sortedCells.map((cell, i) => {
                  const isHovered = hoveredBar === cell.id || hoveredTerm === cell.id
                  const isSelected = selectedCell === cell.id
                  const isFocused = focusedIndex === i
                  const value = getValue(cell)
                  const max = getMax()
                  const barPercent = (value / max) * 100
                  
                  // FIXED: Always use dark text with text shadow for readability
                  const barColor = sortBy === 'connectivity' 
                    ? `linear-gradient(90deg, #3b82f6cc, #3b82f6)`
                    : `linear-gradient(90deg, ${cell.color}cc, ${cell.color})`
                  
                  return (
                    <div key={cell.id}
                      onClick={() => setSelectedCell(selectedCell === cell.id ? null : cell.id)}
                      onMouseEnter={() => setHoveredBar(cell.id)}
                      onMouseLeave={() => setHoveredBar(null)}
                      style={{ 
                        display: 'flex', alignItems: 'center', gap: '8px',
                        padding: '6px 8px',
                        background: isSelected ? `${cell.color}12` : isHovered ? '#f8fafc' : 'transparent',
                        borderRadius: '8px', cursor: 'pointer',
                        border: isSelected ? `2px solid ${cell.color}` : isFocused ? '2px solid #3b82f6' : '2px solid transparent',
                        transition: 'all 0.15s ease-out'
                      }}>
                      
                      {/* Cell name */}
                      <div style={{ width: '80px', fontSize: '11px', fontWeight: '600', color: isHovered ? cell.color : '#374151' }}>
                        {cell.name}
                      </div>
                      
                      {/* Bar */}
                      <div style={{ flex: 1, height: '26px', background: '#f1f5f9', borderRadius: '6px', overflow: 'hidden', position: 'relative' }}>
                        <div style={{
                          height: '100%',
                          width: animatedBars ? `${barPercent}%` : '0%',
                          background: barColor,
                          borderRadius: '6px',
                          transition: 'width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
                          transitionDelay: `${i * 0.04}s`,
                          boxShadow: isHovered ? `0 2px 8px ${sortBy === 'connectivity' ? '#3b82f6' : cell.color}40` : 'none'
                        }} />
                        
                        {/* FIXED: Value label OUTSIDE the bar on the right */}
                        <div style={{
                          position: 'absolute',
                          right: '8px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          fontSize: '11px',
                          fontWeight: '700',
                          color: '#1e293b',
                          textShadow: barPercent > 50 ? '0 0 4px white, 0 0 4px white, 0 0 4px white' : 'none',
                          display: 'flex',
                          alignItems: 'baseline',
                          gap: '3px'
                        }}>
                          <span>{value}%</span>
                          {sortBy !== 'connectivity' && (
                            <span style={{ fontSize: '9px', opacity: 0.7 }}>±{cell.sd}</span>
                          )}
                        </div>
                      </div>

                      {/* Network badge */}
                      <div style={{ 
                        padding: '2px 6px', borderRadius: '4px', fontSize: '8px', fontWeight: '600', minWidth: '55px', textAlign: 'center',
                        background: cell.network === 'fragmented' ? '#fef2f2' : cell.network === 'hyperfused' ? '#eff6ff' : '#f0fdf4',
                        color: cell.network === 'fragmented' ? '#dc2626' : cell.network === 'hyperfused' ? '#2563eb' : '#16a34a'
                      }}>
                        {cell.network}
                      </div>
                      
                      <div style={{ fontSize: '9px', color: '#94a3b8', minWidth: '28px' }}>n={cell.n}</div>
                    </div>
                  )
                })}

                {/* Insight box */}
                <div style={{ 
                  marginTop: '12px', padding: '12px', borderRadius: '8px',
                  background: sortBy === 'connectivity' ? '#eff6ff' : '#fef3c7',
                  borderLeft: `4px solid ${sortBy === 'connectivity' ? '#3b82f6' : '#f59e0b'}`
                }}>
                  <div style={{ fontSize: '11px', color: sortBy === 'connectivity' ? '#1e40af' : '#92400e' }}>
                    {sortBy === 'connectivity' ? (
                      <><strong>🔗 High connectivity = stable.</strong> Neurons (95%) have hyperfused networks that rarely pearl. Cancer cells (15%) have fragmented networks that pearl easily.</>
                    ) : (
                      <><strong>📉 Inverse correlation:</strong> r = -0.94 (p &lt; 0.001). More connected networks pearl less. Try the "% Connectivity" view!</>
                    )}
                  </div>
                </div>
              </div>
            )}

            {viewMode === 'scatter' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <ScatterPlot data={cellTypes} hoveredId={hoveredBar || hoveredTerm}
                  onHover={setHoveredBar}
                  onSelect={(id) => setSelectedCell(selectedCell === id ? null : id)} />
                <div style={{ padding: '10px', background: '#fef3c7', borderRadius: '8px', width: '100%' }}>
                  <div style={{ fontSize: '11px', color: '#92400e' }}>
                    <strong>Strong inverse correlation</strong> — Higher connectivity → Lower pearling
                  </div>
                </div>
              </div>
            )}

            {viewMode === 'network' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                {sortedCells.map((cell, i) => {
                  const isHovered = hoveredBar === cell.id
                  const isSelected = selectedCell === cell.id
                  return (
                    <div key={cell.id}
                      onClick={() => setSelectedCell(selectedCell === cell.id ? null : cell.id)}
                      onMouseEnter={() => setHoveredBar(cell.id)}
                      onMouseLeave={() => setHoveredBar(null)}
                      style={{
                        padding: '10px', background: isSelected ? `${cell.color}08` : 'white',
                        borderRadius: '10px', border: isSelected ? `2px solid ${cell.color}` : '1px solid #e2e8f0',
                        cursor: 'pointer', transition: 'all 0.2s', transform: isHovered ? 'scale(1.02)' : 'scale(1)'
                      }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <div>
                          <div style={{ fontSize: '11px', fontWeight: '700', color: cell.color }}>{cell.name}</div>
                          <div style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>{cell.percent}%</div>
                        </div>
                        <div style={{ fontSize: '10px', color: '#3b82f6', fontWeight: '600' }}>{cell.connectivity}% conn</div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <NetworkDiagram type={cell.network} size={60} animated={isHovered || isSelected} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Selected cell details */}
          {selectedCell && (
            <div style={{ padding: '12px', borderTop: '1px solid #e2e8f0', background: '#f8fafc' }}>
              {(() => {
                const cell = cellTypes.find(c => c.id === selectedCell)
                return (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <NetworkDiagram type={cell.network} size={50} animated={true} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '13px', fontWeight: '700', color: cell.color }}>{cell.fullName}</div>
                      <div style={{ fontSize: '10px', color: '#64748b' }}>{cell.connectivity}% connectivity • n={cell.n}</div>
                      <div style={{ fontSize: '10px', color: '#0369a1', marginTop: '2px' }}>💡 {cell.clinical}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '20px', fontWeight: '700', color: cell.color }}>{cell.percent}%</div>
                      <div style={{ fontSize: '9px', color: '#64748b' }}>pearling</div>
                    </div>
                  </div>
                )
              })()}
            </div>
          )}
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {[
            { value: '22.3%', label: 'MAX PEARLING', color: '#ef4444', sub: 'U2OS' },
            { value: '95%', label: 'MAX CONNECT', color: '#8b5cf6', sub: 'Neurons' },
            { value: '16×', label: 'RANGE', color: '#f59e0b', sub: 'difference' },
            { value: '-0.94', label: 'CORRELATION', color: '#3b82f6', sub: 'r value' }
          ].map((stat, i) => (
            <div key={i} style={{ flex: 1, padding: '8px', background: 'white', borderRadius: '10px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
              <div style={{ fontSize: '15px', fontWeight: '700', color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: '8px', color: '#64748b', marginTop: '2px' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div style={s.rightCol}>
        <div style={{ ...s.card, flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px 12px', borderBottom: '1px solid #e2e8f0' }}>
            <div style={s.tabs}>
              <button onClick={() => setInfoTab('paper')} style={s.tab(infoTab === 'paper')}>📖 Paper</button>
              <button onClick={() => setInfoTab('data')} style={s.tab(infoTab === 'data')}>📊 Data</button>
              <button onClick={() => setInfoTab('legend')} style={s.tab(infoTab === 'legend')}>🔍 Legend</button>
              <button onClick={() => setInfoTab('info')} style={s.tab(infoTab === 'info')}>🔬 Info</button>
              <button onClick={() => setInfoTab('qa')} style={s.tab(infoTab === 'qa')}>❓ Q&A</button>
            </div>
          </div>

          <div style={s.scrollable}>
            {/* ============ EXPANDED PAPER TAB ============ */}
            {infoTab === 'paper' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>
                  📖 Cell Type-Specific Pearling Frequency
                </div>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '12px' }}>
                  Sturm et al., MBoC 2025 — <FigureLink fig="1D" title="Pearling frequency by cell type" />
                </div>

                <div style={{ padding: '8px 10px', background: '#dbeafe', borderRadius: '8px', marginBottom: '14px', fontSize: '10px', color: '#1e40af' }}>
                  💡 <strong>Interactive:</strong> Click cell names below to highlight them in the chart. Switch views with 📊📈🔗 buttons!
                </div>

                <div style={{ fontSize: '12px', color: '#374151', lineHeight: '1.7' }}>
                  
                  {/* SECTION 1 */}
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#dc2626', letterSpacing: '0.5px', marginBottom: '6px' }}>
                    DRAMATIC VARIATION ACROSS CELL TYPES
                  </div>
                  <p style={{ margin: '0 0 14px 0' }}>
                    The probability of observing a pearling event varies <strong>16-fold</strong> between cell types. 
                    In a 10-minute recording window, pearling frequency ranges from just 
                    <Term color="#8b5cf6" type="neurons" setHovered={setHoveredTerm} onClick={() => setSelectedCell('neurons')}> 1.4% in iPSC-derived neurons</Term> to 
                    <Term color="#ef4444" type="u2os" setHovered={setHoveredTerm} onClick={() => setSelectedCell('u2os')}> 22.3% in U2OS osteosarcoma cells</Term>.
                  </p>

                  {/* SECTION 2 */}
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#0369a1', letterSpacing: '0.5px', marginTop: '18px', marginBottom: '6px' }}>
                    NETWORK CONNECTIVITY PREDICTS STABILITY
                  </div>
                  <p style={{ margin: '0 0 10px 0' }}>
                    Why such dramatic differences? The answer lies in <strong>mitochondrial network topology</strong>. 
                    Cells with <Term color="#3b82f6" type="fibroblasts" setHovered={setHoveredTerm}>hyperfused networks</Term> (where mitochondria are extensively interconnected) 
                    show much lower pearling rates than cells with <Term color="#ef4444" type="u2os" setHovered={setHoveredTerm}>fragmented networks</Term> (isolated mitochondria).
                  </p>
                  <p style={{ margin: '0 0 14px 0' }}>
                    Quantitatively, network connectivity shows a <strong>strong inverse correlation</strong> with pearling frequency:
                  </p>
                  <div style={{ fontFamily: 'Georgia, serif', fontSize: '15px', textAlign: 'center', margin: '12px 0', padding: '10px', background: '#f8fafc', borderRadius: '8px', fontWeight: '600' }}>
                    r = −0.94 &nbsp;&nbsp;(p &lt; 0.001)
                  </div>

                  {/* SECTION 3 */}
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#7c3aed', letterSpacing: '0.5px', marginTop: '18px', marginBottom: '6px' }}>
                    MECHANISM: STRESS DISTRIBUTION
                  </div>
                  <p style={{ margin: '0 0 14px 0' }}>
                    Connected networks distribute mechanical stress across the entire reticulum. When one region experiences 
                    tension, the force spreads through tubular connections to neighboring mitochondria. In contrast, 
                    <Term color="#ef4444" type="u2os" setHovered={setHoveredTerm}> fragmented networks</Term> cannot share stress — 
                    each isolated mitochondrion must bear local tension alone, making it more likely to exceed the pearling threshold (σ &gt; κ/R²).
                  </p>

                  {/* SECTION 4 */}
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#ea580c', letterSpacing: '0.5px', marginTop: '18px', marginBottom: '6px' }}>
                    CANCER vs HEALTHY CELLS
                  </div>
                  <p style={{ margin: '0 0 14px 0' }}>
                    <Term color="#ef4444" type="u2os" setHovered={setHoveredTerm}>Cancer cells (U2OS)</Term> typically have fragmented 
                    mitochondrial networks due to altered balance between fission (Drp1) and fusion (Mfn1/2) machinery. 
                    This makes them highly susceptible to pearling. In contrast, 
                    <Term color="#3b82f6" type="fibroblasts" setHovered={setHoveredTerm}> healthy primary cells</Term> like fibroblasts 
                    maintain hyperfused networks that are inherently more stable.
                  </p>

                  {/* SECTION 5 */}
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#16a34a', letterSpacing: '0.5px', marginTop: '18px', marginBottom: '6px' }}>
                    EVOLUTIONARY CONSERVATION
                  </div>
                  <p style={{ margin: '0 0 14px 0' }}>
                    Remarkably, <Term color="#f97316" type="yeast" setHovered={setHoveredTerm}>budding yeast (S. cerevisiae)</Term> shows 
                    pearling at 20.7% — nearly identical to cancer cells despite <strong>1 billion years</strong> of evolutionary divergence. 
                    The conserved morphology (320-480nm pearls, 0.8-1.3μm spacing) suggests pearling is a fundamental biophysical 
                    phenomenon, not a mammalian-specific defect.
                  </p>

                  {/* KEY FINDING */}
                  <div style={{ padding: '12px', background: '#ecfdf5', borderRadius: '8px', marginTop: '18px', borderLeft: '4px solid #22c55e' }}>
                    <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '4px' }}>📌 KEY FINDING</div>
                    <div style={{ fontSize: '11px', color: '#166534', lineHeight: '1.6' }}>
                      <strong>Network topology predicts pearling susceptibility.</strong> Measuring mitochondrial connectivity 
                      could serve as a biomarker for cellular stress vulnerability. Cancer cells' fragmented networks make 
                      them inherently less stable than healthy cells' connected networks.
                    </div>
                  </div>

                  {/* CLINICAL BOX */}
                  <div style={{ padding: '12px', background: '#fef3c7', borderRadius: '8px', marginTop: '14px', borderLeft: '4px solid #f59e0b' }}>
                    <div style={{ fontSize: '10px', fontWeight: '700', color: '#92400e', marginBottom: '4px' }}>🏥 CLINICAL RELEVANCE</div>
                    <div style={{ fontSize: '11px', color: '#92400e', lineHeight: '1.6' }}>
                      High pearling frequency could potentially serve as an early indicator of mitochondrial dysfunction 
                      or cellular transformation. Non-invasive imaging of network topology might detect pathological 
                      changes before other symptoms appear.
                    </div>
                  </div>
                </div>

                {/* Source citation */}
                <div style={{ marginTop: '16px', padding: '10px', background: '#f8fafc', borderRadius: '6px', fontSize: '10px', color: '#64748b', borderLeft: '3px solid #3b82f6' }}>
                  <strong>Source:</strong> Sturm et al., "Mitochondrial Pearling," Mol Biol Cell (2025) — 
                  <a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6', marginLeft: '4px' }}>DOI</a>
                </div>
              </div>
            )}

            {/* DATA TAB */}
            {infoTab === 'data' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '14px' }}>📊 Complete Dataset</div>
                <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                      <th style={{ textAlign: 'left', padding: '6px 4px', color: '#64748b' }}>Cell Type</th>
                      <th style={{ textAlign: 'right', padding: '6px 4px', color: '#ef4444' }}>Pearl%</th>
                      <th style={{ textAlign: 'right', padding: '6px 4px', color: '#64748b' }}>±SD</th>
                      <th style={{ textAlign: 'right', padding: '6px 4px', color: '#3b82f6' }}>Conn%</th>
                      <th style={{ textAlign: 'right', padding: '6px 4px', color: '#64748b' }}>n</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cellTypes.map(cell => (
                      <tr key={cell.id} style={{ borderBottom: '1px solid #f1f5f9' }}
                        onClick={() => setSelectedCell(cell.id)}
                        onMouseEnter={() => setHoveredBar(cell.id)}
                        onMouseLeave={() => setHoveredBar(null)}
                        className="hover:bg-slate-50 cursor-pointer">
                        <td style={{ padding: '5px 4px', fontWeight: '500' }}>{cell.name}</td>
                        <td style={{ padding: '5px 4px', textAlign: 'right', fontWeight: '600', color: cell.color }}>{cell.percent}</td>
                        <td style={{ padding: '5px 4px', textAlign: 'right', color: '#94a3b8' }}>{cell.sd}</td>
                        <td style={{ padding: '5px 4px', textAlign: 'right', color: '#3b82f6' }}>{cell.connectivity}</td>
                        <td style={{ padding: '5px 4px', textAlign: 'right', color: '#94a3b8' }}>{cell.n}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                <div style={{ marginTop: '16px', padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#374151', marginBottom: '8px' }}>Statistical Analysis</div>
                  <div style={{ fontSize: '11px', color: '#64748b', lineHeight: '1.8' }}>
                    <div>• Pearson correlation: <strong>r = −0.94</strong></div>
                    <div>• Significance: <strong>p &lt; 0.001</strong></div>
                    <div>• Total videos analyzed: <strong>84</strong></div>
                    <div>• Recording duration: <strong>10 min each</strong></div>
                    <div>• Imaging rate: <strong>2 Hz (2 vol/sec)</strong></div>
                  </div>
                </div>
              </div>
            )}

            {/* LEGEND TAB */}
            {infoTab === 'legend' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '14px' }}>🔍 Visualization Guide</div>
                
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>BAR CHART MODES</div>
                  <div style={{ fontSize: '11px', lineHeight: '1.8', color: '#374151' }}>
                    <div style={{ marginBottom: '6px' }}><span style={{ color: '#ef4444', fontWeight: '600' }}>📊 % Pearling:</span> Shows how often each cell type pearls. Red bars = high pearling = less stable.</div>
                    <div><span style={{ color: '#3b82f6', fontWeight: '600' }}>🔗 % Connectivity:</span> Shows network connectedness. Blue bars = high connectivity = more stable.</div>
                  </div>
                </div>
                
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>NETWORK TOPOLOGY TYPES</div>
                  {['fragmented', 'mixed', 'connected', 'hyperfused'].map(type => (
                    <div key={type} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                      <NetworkDiagram type={type} size={40} animated={false} />
                      <div>
                        <div style={{ fontSize: '11px', fontWeight: '600', textTransform: 'capitalize' }}>{type}</div>
                        <div style={{ fontSize: '10px', color: '#64748b' }}>
                          {type === 'fragmented' ? 'Few connections, high pearling risk' :
                           type === 'mixed' ? 'Moderate connections' :
                           type === 'connected' ? 'Many connections, more stable' :
                           'Fully interconnected, very stable'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>SCATTER PLOT</div>
                  <div style={{ fontSize: '11px', color: '#64748b', lineHeight: '1.6' }}>
                    X-axis: Network connectivity (%)<br/>
                    Y-axis: Pearling frequency (%)<br/>
                    Dashed line: Linear regression fit<br/>
                    Each dot: One cell type (hover for name)
                  </div>
                </div>
              </div>
            )}

            {/* INFO TAB */}
            {infoTab === 'info' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '14px' }}>🔬 Methods & Cell Lines</div>
                
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', marginBottom: '6px' }}>CELL LINES STUDIED</div>
                  {[
                    { cat: 'Cancer', cells: 'U2OS (osteosarcoma)', note: 'High fission, fragmented network' },
                    { cat: 'Immortalized', cells: 'HEK293, COS7', note: 'Common transfection hosts' },
                    { cat: 'Primary', cells: 'RPE1, Fibroblasts, iPSC Neurons', note: 'Non-transformed, healthy' },
                    { cat: 'Immune', cells: 'Jurkat (T-cell line)', note: 'Suspension culture model' },
                    { cat: 'Yeast', cells: 'S. cerevisiae', note: '1 billion years conserved' }
                  ].map(({ cat, cells, note }) => (
                    <div key={cat} style={{ marginBottom: '10px', paddingLeft: '8px', borderLeft: '2px solid #e2e8f0' }}>
                      <div style={{ fontSize: '10px', fontWeight: '700', color: '#374151' }}>{cat}</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>{cells}</div>
                      <div style={{ fontSize: '10px', color: '#94a3b8', fontStyle: 'italic' }}>{note}</div>
                    </div>
                  ))}
                </div>

                <div style={{ padding: '12px', background: '#f0fdf4', borderRadius: '8px', borderLeft: '3px solid #22c55e' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '6px' }}>IMAGING & QUANTIFICATION</div>
                  <div style={{ fontSize: '11px', color: '#166534', lineHeight: '1.6' }}>
                    • SOLS microscopy at 2 Hz (2 volumes/sec)<br/>
                    • 10-minute recordings per cell<br/>
                    • Automated curvature analysis<br/>
                    • Pearling = curvature &gt;2× baseline for ≥2 frames<br/>
                    • n = 10-11 videos per cell type
                  </div>
                </div>
              </div>
            )}

            {/* Q&A TAB */}
            {infoTab === 'qa' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '14px' }}>❓ Common Questions</div>
                {[
                  { q: "Why do cancer cells pearl more frequently?", a: "Cancer cells often have altered mitochondrial dynamics — specifically, increased fission (Drp1 activity) relative to fusion (Mfn1/2). This creates fragmented networks where individual mitochondria can't share mechanical stress with neighbors, making each one more susceptible to reaching the pearling threshold." },
                  { q: "Could pearling frequency be used as a cancer diagnostic?", a: "Potentially! High pearling frequency correlates with fragmented networks, which are common in cancer. Non-invasive imaging of mitochondrial network topology could theoretically detect cellular transformation. However, more research is needed to establish clinical utility." },
                  { q: "Why are neurons so resistant to pearling?", a: "Neurons have extremely high energy demands at synapses far from the cell body. They maintain hyperfused mitochondrial networks (95% connectivity) to enable rapid ATP distribution throughout axons. Evolution has strongly selected for network stability in neurons." },
                  { q: "What's remarkable about the yeast data?", a: "Budding yeast shows pearling at 20.7% — nearly identical to human cancer cells — despite 1 billion years of evolutionary divergence. The conserved pearl dimensions (320-480nm) suggest pearling emerges from fundamental membrane biophysics, not cell-type-specific proteins." },
                  { q: "How do I interpret the bar chart modes?", a: "% Pearling (red bars): Longer = more pearling = less stable. % Connectivity (blue bars): Longer = more connected = more stable. Notice how the order reverses between views — that's the inverse correlation!" }
                ].map((item, i) => (
                  <div key={i} style={{ marginBottom: '12px', padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#1e293b', marginBottom: '6px' }}>Q: {item.q}</div>
                    <div style={{ fontSize: '11px', color: '#64748b', lineHeight: '1.6' }}>A: {item.a}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
