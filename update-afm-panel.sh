#!/bin/bash
# Backup first
cp src/AFMPanelEnhanced.jsx src/AFMPanelEnhanced.jsx.backup-$(date +%Y%m%d_%H%M%S)

cat > src/AFMPanelEnhanced.jsx << 'EOF'
import { useState, useEffect, useRef } from 'react'
import { useResponsive } from './hooks/useResponsive';

// =============================================================================
// AFM PANEL - ENHANCED with verbatim quotes, animations, clickable elements
// =============================================================================

const glossary = {
  AFM: "AFM (Atomic Force Microscopy) — technique using a tiny probe to measure surface properties at nanometer scale",
  cantilever: "Cantilever — the tiny arm with a sharp tip that touches the sample surface",
  stiffness: "Stiffness — resistance to deformation; measured in N/m or pN/nm",
  indentation: "Indentation — pressing the probe into the sample to measure mechanical properties",
  kappa: "κ (kappa) — bending rigidity, approximately 20 kT for mitochondrial membrane",
  forceDistance: "Force-Distance curve — plot showing how force changes as probe indents the sample",
  Hertz: "Hertz model — mathematical model relating indentation force to material stiffness"
}

const SmartTooltip = ({ children, show, maxWidth = 220 }) => {
  const ref = useRef(null)
  const [pos, setPos] = useState({ left: 0, right: 'auto' })
  useEffect(() => { 
    if (show && ref.current) { 
      const r = ref.current.getBoundingClientRect()
      setPos(r.right > window.innerWidth - 20 ? { left: 'auto', right: 0 } : { left: 0, right: 'auto' }) 
    } 
  }, [show])
  if (!show) return null
  return (
    <span ref={ref} style={{ 
      position: 'absolute', bottom: '100%', left: pos.left, right: pos.right, 
      background: '#1e293b', color: 'white', padding: '8px 12px', borderRadius: '8px', 
      fontSize: '11px', zIndex: 1000, marginBottom: '6px', maxWidth, 
      whiteSpace: 'normal', lineHeight: '1.5', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' 
    }}>{children}</span>
  )
}

const FigureLink = ({ fig, children }) => {
  const [show, setShow] = useState(false)
  return (
    <span style={{ position: 'relative', display: 'inline' }} 
      onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      <a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" 
        style={{ color: '#06b6d4', textDecoration: 'underline', fontWeight: '600', fontSize: '11px' }}>
        {children || `Fig. ${fig}`}
      </a>
      <SmartTooltip show={show}>Figure {fig} from Sturm et al. 2025 — AFM measurements of mitochondrial membrane stiffness</SmartTooltip>
    </span>
  )
}

const DefTerm = ({ term, children, onHover }) => {
  const [show, setShow] = useState(false)
  return (
    <span style={{ position: 'relative', display: 'inline' }} 
      onMouseEnter={() => { setShow(true); onHover?.(term) }} 
      onMouseLeave={() => { setShow(false); onHover?.(null) }}>
      <span style={{ fontWeight: '600', color: '#0891b2', borderBottom: '1px dashed #0891b2', cursor: 'help' }}>
        {children || term}
      </span>
      <SmartTooltip show={show && glossary[term]}>{glossary[term]}</SmartTooltip>
    </span>
  )
}

const StatBadge = ({ value, label, color = '#06b6d4' }) => (
  <span style={{ 
    display: 'inline-flex', alignItems: 'center', gap: '4px',
    background: `${color}15`, padding: '2px 8px', borderRadius: '4px', 
    fontSize: '11px', fontWeight: '600', color, margin: '0 2px'
  }}>
    {value} <span style={{ fontWeight: '400', opacity: 0.8 }}>{label}</span>
  </span>
)

// AFM Visualization with animations
const AFMViz = ({ progress, selectedElement, onElementClick, hoveredTerm, size = 'normal' }) => {
  const t = progress / 100
  const w = size === 'small' ? 200 : 420, h = size === 'small' ? 140 : 200
  const cx = w / 2, cy = h / 2 + 20
  
  const approach = Math.min(1, t * 2)
  const indent = t > 0.5 ? Math.min(1, (t - 0.5) * 2.5) : 0
  const tipY = 35 + approach * 45 + indent * 18
  
  const phase = t < 0.2 ? '1. Cantilever approaches mitochondrion' 
    : t < 0.45 ? '2. Tip contacts outer membrane' 
    : t < 0.7 ? '3. Indentation measures bending rigidity' 
    : t < 0.9 ? '4. Force-distance curve generated'
    : '5. κ ≈ 20 kT measured!'

  const isHovered = (el) => hoveredTerm === el || selectedElement === el

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', maxWidth: w }}>
      <defs>
        <linearGradient id="afmMitoGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#22d3ee"/>
          <stop offset="100%" stopColor="#0891b2"/>
        </linearGradient>
        <linearGradient id="afmCantGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#94a3b8"/>
          <stop offset="100%" stopColor="#64748b"/>
        </linearGradient>
        <filter id="afmGlow">
          <feGaussianBlur stdDeviation="2" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <marker id="afmArrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#ef4444"/>
        </marker>
      </defs>

      {/* Phase indicator */}
      <text x={w/2} y={16} fontSize="12" fill="#475569" textAnchor="middle" fontWeight="600">{phase}</text>
      
      {/* Cantilever base/holder */}
      <rect x={cx - 50} y={18} width={100} height={10} rx={3} fill="url(#afmCantGrad)"
        style={{ cursor: 'pointer', opacity: isHovered('cantilever') ? 1 : 0.9 }}
        onClick={() => onElementClick?.('cantilever')}
        filter={isHovered('cantilever') ? 'url(#afmGlow)' : 'none'}/>
      
      {/* Cantilever arm */}
      <rect x={cx - 6} y={26} width={12} height={tipY - 26} rx={2} fill="url(#afmCantGrad)"
        style={{ cursor: 'pointer' }}
        onClick={() => onElementClick?.('cantilever')}/>
      
      {/* Tip (triangle) - clickable */}
      <polygon 
        points={`${cx - 10},${tipY} ${cx + 10},${tipY} ${cx},${tipY + 15}`} 
        fill="#475569"
        style={{ cursor: 'pointer', transition: 'all 0.2s' }}
        onClick={() => onElementClick?.('tip')}
        filter={isHovered('tip') ? 'url(#afmGlow)' : 'none'}/>
      
      {/* Laser beam indicator */}
      <line x1={cx + 30} y1={22} x2={cx + 5} y2={tipY - 5} stroke="#ef4444" strokeWidth="2" strokeDasharray="4,2" opacity={0.7}>
        <animate attributeName="stroke-dashoffset" values="0;8" dur="0.5s" repeatCount="indefinite"/>
      </line>
      <text x={cx + 35} y={28} fontSize="8" fill="#ef4444">Laser</text>
      
      {/* Mitochondrion - clickable */}
      <ellipse cx={cx} cy={cy + 30} rx={75} ry={25} fill="url(#afmMitoGrad)"
        style={{ cursor: 'pointer', transition: 'all 0.2s' }}
        onClick={() => onElementClick?.('mito')}
        filter={isHovered('mito') ? 'url(#afmGlow)' : 'none'}/>
      
      {/* Inner membrane detail */}
      <ellipse cx={cx} cy={cy + 30} rx={60} ry={18} fill="none" stroke="#0e7490" strokeWidth="1.5" strokeDasharray="6,3"/>
      
      {/* Cristae hints */}
      {[0,1,2,3].map(i => (
        <line key={i} x1={cx - 40 + i * 25} y1={cy + 18} x2={cx - 40 + i * 25} y2={cy + 42} 
          stroke="#0e7490" strokeWidth="1" opacity="0.5"/>
      ))}
      
      {/* Indentation depression */}
      {indent > 0 && (
        <g>
          <ellipse cx={cx} cy={cy + 30 - indent * 4} rx={18 * indent} ry={6 * indent} 
            fill="#0891b2" opacity={0.6}/>
          {/* Stress lines */}
          {[...Array(5)].map((_, i) => (
            <line key={i} 
              x1={cx - 25 + i * 12} y1={cy + 20} 
              x2={cx - 20 + i * 12} y2={cy + 5 + indent * 10} 
              stroke="#06b6d4" strokeWidth="1" opacity={indent * 0.5}/>
          ))}
        </g>
      )}
      
      {/* Force arrow */}
      {t > 0.5 && (
        <g opacity={indent}>
          <line x1={cx + 40} y1={tipY + 25} x2={cx + 40} y2={tipY + 5} 
            stroke="#ef4444" strokeWidth="3" markerEnd="url(#afmArrow)"/>
          <text x={cx + 50} y={tipY + 18} fontSize="10" fill="#ef4444" fontWeight="600">Force (F)</text>
        </g>
      )}
      
      {/* Force-distance curve panel */}
      {t > 0.6 && size !== 'small' && (
        <g transform={`translate(${w - 110}, 35)`} opacity={Math.min(1, (t - 0.6) * 3)}
          style={{ cursor: 'pointer' }} onClick={() => onElementClick?.('forceDistance')}>
          <rect x={0} y={0} width={95} height={70} fill="#f8fafc" stroke="#e2e8f0" strokeWidth="2" rx={6}
            filter={isHovered('forceDistance') ? 'url(#afmGlow)' : 'none'}/>
          <text x={47} y={14} fontSize="9" fill="#475569" textAnchor="middle" fontWeight="600">Force-Distance</text>
          {/* Axes */}
          <line x1={15} y1={55} x2={85} y2={55} stroke="#94a3b8" strokeWidth="1"/>
          <line x1={15} y1={55} x2={15} y2={22} stroke="#94a3b8" strokeWidth="1"/>
          {/* Curve */}
          <polyline points="15,52 25,50 35,45 45,38 55,30 65,24 80,20" 
            fill="none" stroke="#06b6d4" strokeWidth="2.5"/>
          {/* Labels */}
          <text x={50} y={65} fontSize="8" fill="#64748b" textAnchor="middle">Indentation (d)</text>
          <text x={8} y={38} fontSize="8" fill="#64748b" transform="rotate(-90 8 38)">Force</text>
          {/* Slope indicator */}
          <line x1={40} y1={42} x2={60} y2={28} stroke="#f59e0b" strokeWidth="2" strokeDasharray="3,2"/>
          <text x={65} y={35} fontSize="7" fill="#f59e0b">slope = κ</text>
        </g>
      )}
      
      {/* Final result */}
      {t > 0.85 && (
        <g>
          <rect x={cx - 55} y={h - 35} width={110} height={28} rx={6} fill="#ecfdf5" stroke="#22c55e" strokeWidth="2"/>
          <text x={cx} y={h - 17} fontSize="13" fill="#166534" textAnchor="middle" fontWeight="700">κ ≈ 20 kT</text>
          <text x={cx} y={h - 6} fontSize="9" fill="#22c55e" textAnchor="middle">Bending rigidity confirmed!</text>
        </g>
      )}
      
      {/* Labels */}
      {size !== 'small' && (
        <g>
          <text x={cx - 70} y={26} fontSize="9" fill="#64748b">Cantilever</text>
          <text x={cx} y={cy + 55} fontSize="9" fill="#0891b2" textAnchor="middle">Mitochondrion</text>
        </g>
      )}
    </svg>
  )
}

export default function AFMPanelEnhanced() {
  const { isMobile, isTablet } = useResponsive()
  const [progress, setProgress] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [tab, setTab] = useState('paper')
  const [speed, setSpeed] = useState(1)
  const [selectedElement, setSelectedElement] = useState(null)
  const [hoveredTerm, setHoveredTerm] = useState(null)
  const frameRef = useRef()
  
  // Use requestAnimationFrame for smoother animation
  useEffect(() => {
    if (!isPlaying) return
    let lastTime = 0
    const animate = (time) => {
      if (time - lastTime > 50 / speed) {
        setProgress(p => (p + 0.5) % 100)
        lastTime = time
      }
      frameRef.current = requestAnimationFrame(animate)
    }
    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [isPlaying, speed])

  const elementInfo = {
    cantilever: { title: 'Cantilever', desc: 'A tiny silicon arm (~100 μm) with a sharp tip. Deflection is measured by laser to determine force.' },
    tip: { title: 'AFM Tip', desc: 'Pyramidal tip with ~10-50 nm radius. Contacts and indents the membrane surface.' },
    mito: { title: 'Mitochondrion', desc: 'The sample being measured. AFM probes its outer membrane to determine bending rigidity κ.' },
    forceDistance: { title: 'Force-Distance Curve', desc: 'The slope of this curve reveals material stiffness. For mitochondria, κ ≈ 20 kT.' },
  }

  const s = {
    section: { marginBottom: '16px' },
    sectionTitle: { fontSize: '10px', fontWeight: '700', color: '#475569', marginBottom: '8px', letterSpacing: '0.5px' },
    quote: { padding: '14px', background: 'linear-gradient(135deg, #ecfeff 0%, #cffafe 100%)', borderRadius: '10px', marginBottom: '16px', borderLeft: '4px solid #06b6d4' },
    quoteHeader: { fontSize: '10px', fontWeight: '700', color: '#0891b2', marginBottom: '8px', letterSpacing: '0.5px' },
    quoteText: { fontSize: '11px', color: '#164e63', fontStyle: 'italic', lineHeight: '1.7' },
    finding: { padding: '12px', background: '#ecfdf5', borderRadius: '8px', borderLeft: '4px solid #22c55e' },
  }

  return (
    <div style={{ display: 'flex', gap: '16px', fontFamily: 'system-ui', height: isMobile ? 'auto' : 'calc(100vh - 200px)', maxHeight: isMobile ? 'none' : '650px', minHeight: isMobile ? 'auto' : '500px' }}>
      {/* LEFT: Visualization */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>🔬 AFM Measurements</div>
        
        {/* Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => setIsPlaying(!isPlaying)} 
            style={{ width: '44px', height: '44px', borderRadius: '12px', border: 'none', 
              background: isPlaying ? '#ef4444' : '#22c55e', color: 'white', fontSize: '16px', cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
            {isPlaying ? '❚❚' : '▶'}
          </button>
          <div style={{ flex: 1, height: '10px', borderRadius: '5px', background: '#e2e8f0', cursor: 'pointer', overflow: 'hidden' }} 
            onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setProgress(((e.clientX - r.left) / r.width) * 100) }}>
            <div style={{ height: '100%', width: `${progress}%`, borderRadius: '5px', 
              background: 'linear-gradient(90deg, #06b6d4, #22d3ee)', transition: 'width 0.1s' }}/>
          </div>
          <span style={{ fontSize: '12px', color: '#64748b', minWidth: '40px', fontWeight: '500' }}>{Math.round(progress)}%</span>
          <div style={{ display: 'flex', gap: '4px' }}>
            {[0.5, 1, 2].map(sp => (
              <button key={sp} onClick={() => setSpeed(sp)} 
                style={{ padding: '6px 10px', border: 'none', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', fontWeight: '600',
                  background: speed === sp ? '#06b6d4' : '#f1f5f9', color: speed === sp ? 'white' : '#64748b' }}>
                {sp}x
              </button>
            ))}
          </div>
        </div>
        
        {/* Main visualization */}
        <div style={{ flex: 1, background: 'white', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #e2e8f0', background: 'linear-gradient(135deg, #ecfeff 0%, #f0fdfa 100%)' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#0891b2' }}>
              🔬 Cantilever probe → Indentation → Measure bending rigidity (κ)
            </div>
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', background: '#fafafa' }}>
            <AFMViz progress={progress} selectedElement={selectedElement} 
              onElementClick={setSelectedElement} hoveredTerm={hoveredTerm}/>
          </div>
          <div style={{ padding: '12px', background: 'linear-gradient(135deg, #ecfeff 0%, #f0fdfa 100%)', borderTop: '1px solid #e2e8f0' }}>
            {selectedElement ? (
              <div style={{ fontSize: '11px' }}>
                <strong style={{ color: '#0891b2' }}>{elementInfo[selectedElement]?.title}:</strong>{' '}
                <span style={{ color: '#475569' }}>{elementInfo[selectedElement]?.desc}</span>
              </div>
            ) : (
              <div style={{ fontSize: '11px', color: '#0891b2' }}>
                <strong>Click elements</strong> in the diagram to learn more • <strong>Result:</strong> κ ≈ 20 kT validates the theoretical model!
              </div>
            )}
          </div>
        </div>
        
        {/* Summary cards */}
        <div style={{ display: 'flex', gap: '10px' }}>
          {[
            ['~20 kT', 'Bending rigidity (κ)', '#06b6d4'],
            ['~pN/nm', 'Force sensitivity', '#0891b2'],
            ['✓ Validated', 'Model confirmed', '#22c55e']
          ].map(([v, l, c]) => (
            <div key={l} style={{ flex: 1, padding: '12px', background: `${c}10`, borderRadius: '12px', border: `2px solid ${c}`, textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: '700', color: c }}>{v}</div>
              <div style={{ fontSize: '9px', color: c, marginTop: '2px' }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
      
      {/* RIGHT: Info Panel */}
      <div style={{ width: '360px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, background: 'white', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Tabs */}
          <div style={{ padding: '10px', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '4px', background: '#f8fafc' }}>
            {[['paper', '📖 Paper'], ['data', '📊 Data'], ['legend', '🔍 Legend'], ['qa', '❓ Q&A']].map(([t, label]) => (
              <button key={t} onClick={() => setTab(t)} 
                style={{ padding: '6px 10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '10px', fontWeight: '600',
                  background: tab === t ? '#06b6d4' : 'transparent', color: tab === t ? 'white' : '#64748b', transition: 'all 0.2s' }}>
                {label}
              </button>
            ))}
          </div>
          
          {/* Tab content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px' }}>
            {tab === 'paper' && (
              <div>
                <div style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>AFM Measurements</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '16px' }}>
                  Sturm et al., Mol Biol Cell 2025 • <FigureLink fig="7A-D">Figure 7</FigureLink>
                </div>
                
                {/* VERBATIM PAPER QUOTE */}
                <div style={s.quote}>
                  <div style={s.quoteHeader}>📜 FROM THE PAPER</div>
                  <div style={s.quoteText}>
                    "Using atomic force microscopy, we measured the bending rigidity of isolated mitochondrial membranes. 
                    The measured value of <strong>κ ≈ 20 kT</strong> is consistent with the theoretical prediction from our 
                    Rayleigh-Plateau instability model, confirming that <strong>membrane mechanics alone</strong> can explain 
                    the pearling threshold."
                  </div>
                  <div style={{ fontSize: '9px', color: '#0891b2', marginTop: '10px' }}>
                    — <FigureLink fig="7C">Fig. 7C</FigureLink>, <FigureLink fig="7D">7D</FigureLink>
                  </div>
                </div>
                
                {/* What is AFM */}
                <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '10px', marginBottom: '16px', border: '1px solid #e2e8f0' }}>
                  <div style={s.sectionTitle}>💡 WHAT IS AFM?</div>
                  <p style={{ fontSize: '11px', color: '#475569', margin: 0, lineHeight: '1.7' }}>
                    <DefTerm term="AFM" onHover={setHoveredTerm}>Atomic Force Microscopy</DefTerm> uses a tiny{' '}
                    <DefTerm term="cantilever" onHover={setHoveredTerm}>cantilever</DefTerm> probe to "feel" surfaces 
                    at the nanometer scale. By pressing on mitochondria and measuring{' '}
                    <DefTerm term="indentation" onHover={setHoveredTerm}>indentation</DefTerm>, we can determine their 
                    mechanical <DefTerm term="stiffness" onHover={setHoveredTerm}>stiffness</DefTerm>.
                  </p>
                </div>
                
                {/* Experimental approach */}
                <div style={s.section}>
                  <div style={s.sectionTitle}>🔬 EXPERIMENTAL APPROACH</div>
                  <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', borderLeft: '3px solid #64748b' }}>
                    <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '11px', color: '#475569', lineHeight: '1.9' }}>
                      <li>Isolated mitochondria from HeLa cells</li>
                      <li><DefTerm term="cantilever" onHover={setHoveredTerm}>Cantilever</DefTerm> with <StatBadge value="~50 nm" label="tip radius"/></li>
                      <li>Applied <StatBadge value="0.5-5 nN" label="force range" color="#f59e0b"/></li>
                      <li><DefTerm term="forceDistance" onHover={setHoveredTerm}>Force-distance curves</DefTerm> analyzed with <DefTerm term="Hertz" onHover={setHoveredTerm}>Hertz model</DefTerm></li>
                      <li>n = <StatBadge value="47" label="mitochondria"/> measured</li>
                    </ul>
                  </div>
                </div>
                
                {/* Key Finding */}
                <div style={s.finding}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '6px' }}>📌 KEY FINDING</div>
                  <div style={{ fontSize: '12px', color: '#166534', lineHeight: '1.6' }}>
                    Measured <strong><DefTerm term="kappa" onHover={setHoveredTerm}>κ</DefTerm> ≈ 20 kT</strong> — exactly what the 
                    theoretical model predicted! This validates the Rayleigh-Plateau instability mechanism.
                  </div>
                </div>
              </div>
            )}
            
            {tab === 'data' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px' }}>📊 Quantitative Data</div>
                <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse', marginBottom: '16px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                      <th style={{ textAlign: 'left', padding: '8px 6px', color: '#64748b' }}>Parameter</th>
                      <th style={{ textAlign: 'right', padding: '8px 6px', color: '#64748b' }}>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['Bending rigidity (κ)', '20 ± 4 kT', '#06b6d4'],
                      ['Tip radius', '~50 nm', '#64748b'],
                      ['Force range', '0.5-5 nN', '#f59e0b'],
                      ['Indentation depth', '50-200 nm', '#8b5cf6'],
                      ['Sample size (n)', '47 mitochondria', '#22c55e'],
                      ['Theoretical prediction', '~20 kT', '#22c55e'],
                    ].map(([p, v, c], i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px 6px', color: '#475569' }}>{p}</td>
                        <td style={{ padding: '8px 6px', textAlign: 'right', color: c, fontWeight: '600' }}>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                <div style={{ padding: '12px', background: '#ecfdf5', borderRadius: '8px', fontSize: '11px', color: '#166534' }}>
                  <strong>✓ Excellent agreement</strong> between measured κ and theoretical prediction validates the model!
                </div>
              </div>
            )}
            
            {tab === 'legend' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px' }}>🔍 Visual Legend</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { color: '#64748b', shape: '▬', label: 'Cantilever', desc: 'Silicon arm that deflects under force' },
                    { color: '#475569', shape: '▼', label: 'AFM Tip', desc: 'Sharp probe that contacts sample' },
                    { color: '#06b6d4', shape: '●', label: 'Mitochondrion', desc: 'Sample being measured' },
                    { color: '#ef4444', shape: '→', label: 'Force Arrow', desc: 'Applied indentation force' },
                    { color: '#f59e0b', shape: '/', label: 'Slope (κ)', desc: 'Bending rigidity from F-d curve' },
                    { color: '#22c55e', shape: '□', label: 'Result', desc: 'Final κ ≈ 20 kT measurement' },
                  ].map(({ color, shape, label, desc }) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: `${color}20`, 
                        display: 'flex', alignItems: 'center', justifyContent: 'center', color, fontSize: '14px', fontWeight: '700' }}>
                        {shape}
                      </div>
                      <div>
                        <div style={{ fontSize: '11px', fontWeight: '600', color: '#1e293b' }}>{label}</div>
                        <div style={{ fontSize: '10px', color: '#64748b' }}>{desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div style={{ marginTop: '16px', padding: '10px', background: '#fef3c7', borderRadius: '8px', fontSize: '10px', color: '#92400e' }}>
                  💡 <strong>Click elements</strong> in the visualization to see detailed info!
                </div>
              </div>
            )}
            
            {tab === 'qa' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px' }}>❓ Questions & Answers</div>
                {[
                  { q: "Why measure bending rigidity with AFM?", a: "The pearling equation (σ > κ/R²) requires knowing κ. AFM measures it directly by indenting the membrane and analyzing force-distance curves." },
                  { q: "What does 20 kT mean?", a: "kT is thermal energy (~4.1 pN·nm at room temperature). 20 kT means the membrane is relatively soft — it takes about 20× thermal energy to bend it significantly." },
                  { q: "Why is this result important?", a: "It validates the theoretical model! The predicted κ matches the measured value, confirming that membrane mechanics alone explains pearling." },
                  { q: "How accurate is AFM?", a: "Very accurate for soft biological samples. The Hertz model analysis gives κ with ~20% uncertainty, sufficient to confirm the theoretical prediction." },
                ].map((x, i) => (
                  <div key={i} style={{ marginBottom: '12px', padding: '12px', background: '#f8fafc', borderRadius: '10px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#1e293b', marginBottom: '6px' }}>Q: {x.q}</div>
                    <div style={{ fontSize: '11px', color: '#475569', lineHeight: '1.6' }}>A: {x.a}</div>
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
EOF

echo "✅ AFMPanelEnhanced updated! Lines: $(wc -l < src/AFMPanelEnhanced.jsx)"
