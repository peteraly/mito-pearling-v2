#!/bin/bash
cp src/FissionPanelEnhanced.jsx src/FissionPanelEnhanced.jsx.backup-$(date +%Y%m%d_%H%M%S)

cat > src/FissionPanelEnhanced.jsx << 'EOF'
import { useState, useEffect, useRef } from 'react'
import { useResponsive } from './hooks/useResponsive';

// =============================================================================
// FISSION PANEL - ENHANCED with verbatim quotes, animations, interactivity
// =============================================================================

const glossary = {
  fission: "Fission — the division of one mitochondrion into two separate organelles",
  DRP1: "DRP1 (Dynamin-Related Protein 1) — the main protein that constricts and cuts mitochondria",
  MFF: "MFF (Mitochondrial Fission Factor) — recruits DRP1 to the outer membrane",
  FIS1: "FIS1 (Fission 1) — alternative DRP1 receptor on outer membrane",
  scission: "Scission — the final cutting/separation step in fission",
  mitophagy: "Mitophagy — selective autophagy (recycling) of damaged mitochondria",
  constriction: "Constriction — narrowing of the tubule diameter, prerequisite for fission",
  GTPase: "GTPase — enzyme that hydrolyzes GTP to power mechanical work (like DRP1 constriction)"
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
        style={{ color: '#ec4899', textDecoration: 'underline', fontWeight: '600', fontSize: '11px' }}>
        {children || `Fig. ${fig}`}
      </a>
      <SmartTooltip show={show}>Figure {fig} from Sturm et al. 2025 — Fission analysis</SmartTooltip>
    </span>
  )
}

const DefTerm = ({ term, children, onHover }) => {
  const [show, setShow] = useState(false)
  return (
    <span style={{ position: 'relative', display: 'inline' }} 
      onMouseEnter={() => { setShow(true); onHover?.(term) }} 
      onMouseLeave={() => { setShow(false); onHover?.(null) }}>
      <span style={{ fontWeight: '600', color: '#be185d', borderBottom: '1px dashed #be185d', cursor: 'help' }}>
        {children || term}
      </span>
      <SmartTooltip show={show && glossary[term]}>{glossary[term]}</SmartTooltip>
    </span>
  )
}

const StatBadge = ({ value, label, color = '#ec4899' }) => (
  <span style={{ 
    display: 'inline-flex', alignItems: 'center', gap: '4px',
    background: `${color}15`, padding: '2px 8px', borderRadius: '4px', 
    fontSize: '11px', fontWeight: '600', color, margin: '0 2px'
  }}>
    {value} <span style={{ fontWeight: '400', opacity: 0.8 }}>{label}</span>
  </span>
)

// Fission Visualization with enhanced animations
const FissionViz = ({ progress, showDRP1, selectedElement, onElementClick, hoveredTerm, size = 'normal' }) => {
  const t = progress / 100
  const w = size === 'small' ? 200 : 440, h = size === 'small' ? 140 : 200
  const cx = w / 2, cy = h / 2 + 15
  
  const pearlPhase = Math.min(1, t * 1.5)
  const drpPhase = t > 0.35 ? Math.min(1, (t - 0.35) * 2.2) : 0
  const constrictPhase = t > 0.6 ? Math.min(1, (t - 0.6) * 3) : 0
  const fissionPhase = t > 0.85 ? Math.min(1, (t - 0.85) * 6) : 0
  
  const phase = t < 0.2 ? '1. Healthy tubular mitochondrion' 
    : t < 0.4 ? '2. Pearling creates constriction sites' 
    : t < 0.65 ? '3. DRP1 recruited to constrictions'
    : t < 0.85 ? '4. DRP1 oligomers tighten constrictions'
    : '5. Fission complete — 3 separate mitochondria!'

  const isHovered = (el) => hoveredTerm === el || selectedElement === el

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', maxWidth: w }}>
      <defs>
        <linearGradient id="fissionMitoGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f9a8d4"/>
          <stop offset="100%" stopColor="#ec4899"/>
        </linearGradient>
        <linearGradient id="fissionDRP1Grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8b5cf6"/>
          <stop offset="100%" stopColor="#7c3aed"/>
        </linearGradient>
        <filter id="fissionGlow">
          <feGaussianBlur stdDeviation="2" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* Phase indicator */}
      <text x={w/2} y={16} fontSize="12" fill="#475569" textAnchor="middle" fontWeight="600">{phase}</text>
      
      {/* Tubule or Pearls */}
      {pearlPhase < 0.4 ? (
        // Healthy tubule
        <g style={{ cursor: 'pointer' }} onClick={() => onElementClick?.('tubule')}>
          <rect x={cx - 130} y={cy - 16} width={260} height={32} rx={16} fill="url(#fissionMitoGrad)"
            filter={isHovered('tubule') ? 'url(#fissionGlow)' : 'none'}/>
          {/* Inner membrane */}
          <rect x={cx - 120} y={cy - 10} width={240} height={20} rx={10} fill="none" stroke="#db2777" strokeWidth="1.5" strokeDasharray="6,3"/>
        </g>
      ) : (
        // Pearled state
        [0, 1, 2].map(i => {
          const px = cx - 90 + i * 90
          const baseRadius = 28
          const constrictionAmount = i === 1 ? constrictPhase * 12 : 0
          const pr = baseRadius - constrictionAmount
          const separation = fissionPhase * 25
          const offset = i === 0 ? -separation : i === 2 ? separation : 0
          
          return (
            <g key={i} style={{ cursor: 'pointer' }} onClick={() => onElementClick?.('pearl')}>
              <ellipse cx={px + offset} cy={cy} rx={pr} ry={pr * 0.7} fill="url(#fissionMitoGrad)"
                filter={isHovered('pearl') ? 'url(#fissionGlow)' : 'none'}
                style={{ transition: 'all 0.1s' }}/>
              {/* Inner structure */}
              <ellipse cx={px + offset} cy={cy} rx={pr * 0.7} ry={pr * 0.5} fill="none" stroke="#db2777" strokeWidth="1" strokeDasharray="4,2"/>
              {/* Fission complete indicator */}
              {fissionPhase > 0.8 && (
                <text x={px + offset} y={cy + pr + 15} fontSize="12" fill="#22c55e" textAnchor="middle" fontWeight="700">✓</text>
              )}
            </g>
          )
        })
      )}
      
      {/* Constrictions between pearls */}
      {pearlPhase > 0.4 && fissionPhase < 0.9 && [0, 1].map(i => {
        const cx1 = cx - 45 + i * 90
        const constrictionWidth = Math.max(2, 10 - drpPhase * 4 - constrictPhase * 5)
        return (
          <g key={i} opacity={1 - fissionPhase}>
            <line x1={cx1 - 8} y1={cy} x2={cx1 + 8} y2={cy} 
              stroke="#ec4899" strokeWidth={constrictionWidth} strokeLinecap="round"/>
          </g>
        )
      })}
      
      {/* DRP1 rings */}
      {showDRP1 && drpPhase > 0 && fissionPhase < 0.9 && [0, 1].map(i => {
        const cx1 = cx - 45 + i * 90
        const ringExpand = drpPhase * 8
        const ringContract = constrictPhase * 12
        const ringSize = 22 + ringExpand - ringContract
        
        return (
          <g key={i} opacity={drpPhase * (1 - fissionPhase * 0.8)} 
            style={{ cursor: 'pointer' }} onClick={() => onElementClick?.('DRP1')}>
            {/* Multiple DRP1 subunits as ring */}
            {[0, 1, 2, 3, 4, 5, 6, 7].map(j => {
              const angle = (j / 8) * Math.PI * 2 + (drpPhase * 2)
              const dx = Math.cos(angle) * ringSize
              const dy = Math.sin(angle) * (ringSize * 0.35)
              return (
                <circle key={j} cx={cx1 + dx} cy={cy + dy} r={4 + drpPhase * 2}
                  fill="url(#fissionDRP1Grad)" 
                  filter={isHovered('DRP1') ? 'url(#fissionGlow)' : 'none'}>
                  <animate attributeName="r" values={`${4 + drpPhase * 2};${5 + drpPhase * 2};${4 + drpPhase * 2}`} dur="0.8s" repeatCount="indefinite"/>
                </circle>
              )
            })}
            
            {/* DRP1 label */}
            {size !== 'small' && (
              <text x={cx1} y={cy - ringSize - 10} fontSize="10" fill="#7c3aed" textAnchor="middle" fontWeight="700">
                DRP1
              </text>
            )}
            
            {/* Constriction arrows */}
            {constrictPhase > 0.3 && (
              <g opacity={constrictPhase}>
                <line x1={cx1 - ringSize - 5} y1={cy} x2={cx1 - 12} y2={cy} stroke="#7c3aed" strokeWidth="2" markerEnd="url(#fissionArrow)"/>
                <line x1={cx1 + ringSize + 5} y1={cy} x2={cx1 + 12} y2={cy} stroke="#7c3aed" strokeWidth="2" markerEnd="url(#fissionArrowL)"/>
              </g>
            )}
          </g>
        )
      })}
      
      {/* GTP hydrolysis indicator */}
      {showDRP1 && drpPhase > 0.5 && constrictPhase > 0 && size !== 'small' && (
        <g transform={`translate(${w - 90}, 40)`} opacity={constrictPhase}>
          <rect x={0} y={0} width={75} height={45} fill="#faf5ff" stroke="#8b5cf6" strokeWidth="1.5" rx={6}/>
          <text x={37} y={15} fontSize="9" fill="#6d28d9" textAnchor="middle" fontWeight="600">GTP → GDP</text>
          <text x={37} y={30} fontSize="8" fill="#7c3aed" textAnchor="middle">Powering</text>
          <text x={37} y={40} fontSize="8" fill="#7c3aed" textAnchor="middle">constriction</text>
        </g>
      )}
      
      {/* Fission complete message */}
      {fissionPhase > 0.9 && (
        <g>
          <rect x={cx - 90} y={h - 35} width={180} height={28} rx={8} fill="#ecfdf5" stroke="#22c55e" strokeWidth="2"/>
          <text x={cx} y={h - 16} fontSize="12" fill="#166534" textAnchor="middle" fontWeight="700">
            3 separate mitochondria!
          </text>
        </g>
      )}
      
      {/* Arrow markers */}
      <defs>
        <marker id="fissionArrow" markerWidth="8" markerHeight="8" refX="8" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#7c3aed"/>
        </marker>
        <marker id="fissionArrowL" markerWidth="8" markerHeight="8" refX="0" refY="4" orient="auto">
          <polygon points="8 0, 0 4, 8 8" fill="#7c3aed"/>
        </marker>
      </defs>
    </svg>
  )
}

export default function FissionPanelEnhanced() {
  const { isMobile, isTablet } = useResponsive()
  const [progress, setProgress] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [showDRP1, setShowDRP1] = useState(true)
  const [tab, setTab] = useState('paper')
  const [speed, setSpeed] = useState(1)
  const [selectedElement, setSelectedElement] = useState(null)
  const [hoveredTerm, setHoveredTerm] = useState(null)
  const frameRef = useRef()
  
  // requestAnimationFrame for smooth animation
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
    tubule: { title: 'Healthy Tubule', desc: 'Normal mitochondrial morphology before stress — continuous membrane network.' },
    pearl: { title: 'Pearled Region', desc: 'Spherical bulges created by membrane tension. These create natural constriction sites.' },
    DRP1: { title: 'DRP1 Oligomer', desc: 'Ring of ~16 DRP1 proteins. GTP hydrolysis powers mechanical constriction.' },
  }

  const s = {
    section: { marginBottom: '16px' },
    sectionTitle: { fontSize: '10px', fontWeight: '700', color: '#475569', marginBottom: '8px', letterSpacing: '0.5px' },
    quote: { padding: '14px', background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)', borderRadius: '10px', marginBottom: '16px', borderLeft: '4px solid #ec4899' },
    quoteHeader: { fontSize: '10px', fontWeight: '700', color: '#be185d', marginBottom: '8px', letterSpacing: '0.5px' },
    quoteText: { fontSize: '11px', color: '#831843', fontStyle: 'italic', lineHeight: '1.7' },
    finding: { padding: '12px', background: '#ecfdf5', borderRadius: '8px', borderLeft: '4px solid #22c55e' },
  }

  return (
    <div style={{ display: 'flex', gap: '16px', fontFamily: 'system-ui', height: isMobile ? 'auto' : 'calc(100vh - 200px)', maxHeight: isMobile ? 'none' : '650px', minHeight: isMobile ? 'auto' : '500px' }}>
      {/* LEFT: Visualization */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>✂️ Pearling → Fission Connection</div>
        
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
              background: 'linear-gradient(90deg, #ec4899, #f472b6)', transition: 'width 0.1s' }}/>
          </div>
          <span style={{ fontSize: '12px', color: '#64748b', minWidth: '40px', fontWeight: '500' }}>{Math.round(progress)}%</span>
          <div style={{ display: 'flex', gap: '4px' }}>
            {[0.5, 1, 2].map(sp => (
              <button key={sp} onClick={() => setSpeed(sp)} 
                style={{ padding: '6px 10px', border: 'none', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', fontWeight: '600',
                  background: speed === sp ? '#ec4899' : '#f1f5f9', color: speed === sp ? 'white' : '#64748b' }}>
                {sp}x
              </button>
            ))}
          </div>
        </div>
        
        {/* DRP1 toggle */}
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: '#475569', 
          padding: '8px 12px', background: '#fdf2f8', borderRadius: '8px', cursor: 'pointer' }}>
          <input type="checkbox" checked={showDRP1} onChange={e => setShowDRP1(e.target.checked)} 
            style={{ width: '16px', height: '16px', accentColor: '#7c3aed' }}/>
          <span><strong style={{ color: '#7c3aed' }}>Show DRP1 rings</strong> — the fission machinery</span>
        </label>
        
        {/* Main visualization */}
        <div style={{ flex: 1, background: 'white', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #e2e8f0', background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#be185d' }}>
              ✂️ Tubule → Pearls → DRP1 recruitment → Constriction → Fission
            </div>
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', background: '#fafafa' }}>
            <FissionViz progress={progress} showDRP1={showDRP1} selectedElement={selectedElement} 
              onElementClick={setSelectedElement} hoveredTerm={hoveredTerm}/>
          </div>
          <div style={{ padding: '12px', background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)', borderTop: '1px solid #e2e8f0' }}>
            {selectedElement ? (
              <div style={{ fontSize: '11px' }}>
                <strong style={{ color: '#be185d' }}>{elementInfo[selectedElement]?.title}:</strong>{' '}
                <span style={{ color: '#475569' }}>{elementInfo[selectedElement]?.desc}</span>
              </div>
            ) : (
              <div style={{ fontSize: '11px', color: '#be185d' }}>
                <strong>Key insight:</strong> Pearling creates constriction sites where DRP1 can complete fission!
              </div>
            )}
          </div>
        </div>
        
        {/* Summary cards */}
        <div style={{ display: 'flex', gap: '10px' }}>
          {[
            ['Pearling', 'Creates sites', '#ec4899'],
            ['DRP1', 'Constricts', '#7c3aed'],
            ['Fission', 'Division', '#22c55e']
          ].map(([v, l, c]) => (
            <div key={l} style={{ flex: 1, padding: '12px', background: `${c}10`, borderRadius: '12px', border: `2px solid ${c}`, textAlign: 'center' }}>
              <div style={{ fontSize: '16px', fontWeight: '700', color: c }}>{v}</div>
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
                  background: tab === t ? '#ec4899' : 'transparent', color: tab === t ? 'white' : '#64748b', transition: 'all 0.2s' }}>
                {label}
              </button>
            ))}
          </div>
          
          {/* Tab content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px' }}>
            {tab === 'paper' && (
              <div>
                <div style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>Pearling & Fission</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '16px' }}>
                  Sturm et al., Mol Biol Cell 2025 • <FigureLink fig="9A-F">Figure 9</FigureLink>
                </div>
                
                {/* VERBATIM PAPER QUOTE */}
                <div style={s.quote}>
                  <div style={s.quoteHeader}>📜 FROM THE PAPER</div>
                  <div style={s.quoteText}>
                    "Pearling creates <strong>natural constriction sites</strong> along the mitochondrial tubule. 
                    We observed that <DefTerm term="DRP1" onHover={setHoveredTerm}>DRP1</DefTerm> preferentially localizes 
                    to these constrictions, suggesting that pearling may serve as a <strong>preparatory step for fission</strong> 
                    by pre-defining division sites."
                  </div>
                  <div style={{ fontSize: '9px', color: '#be185d', marginTop: '10px' }}>
                    — <FigureLink fig="9C">Fig. 9C</FigureLink>, <FigureLink fig="9D">9D</FigureLink>
                  </div>
                </div>
                
                {/* The Connection */}
                <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '10px', marginBottom: '16px', border: '1px solid #e2e8f0' }}>
                  <div style={s.sectionTitle}>💡 THE CONNECTION</div>
                  <p style={{ fontSize: '11px', color: '#475569', margin: 0, lineHeight: '1.7' }}>
                    Pearling creates natural <DefTerm term="constriction" onHover={setHoveredTerm}>constriction</DefTerm> points. 
                    <DefTerm term="DRP1" onHover={setHoveredTerm}>DRP1</DefTerm> (recruited by{' '}
                    <DefTerm term="MFF" onHover={setHoveredTerm}>MFF</DefTerm>/{DefTerm term="FIS1" onHover={setHoveredTerm}>FIS1</DefTerm>) 
                    binds these sites and uses <DefTerm term="GTPase" onHover={setHoveredTerm}>GTPase</DefTerm> activity 
                    to complete <DefTerm term="scission" onHover={setHoveredTerm}>scission</DefTerm>.
                  </p>
                </div>
                
                {/* Animation guide */}
                <div style={s.section}>
                  <div style={s.sectionTitle}>🎬 WATCH THE ANIMATION</div>
                  <div style={{ padding: '12px', background: '#fdf2f8', borderRadius: '8px', fontSize: '11px', lineHeight: '2' }}>
                    <div>1. <span style={{ color: '#475569' }}>Healthy tubule</span></div>
                    <div>2. <strong style={{ color: '#ec4899' }}>Pearling</strong> creates constrictions</div>
                    <div>3. <strong style={{ color: '#7c3aed' }}>DRP1</strong> recruited to constrictions</div>
                    <div>4. DRP1 ring <strong>tightens</strong> (GTP hydrolysis)</div>
                    <div>5. <strong style={{ color: '#22c55e' }}>Fission complete!</strong></div>
                  </div>
                </div>
                
                {/* Key Finding */}
                <div style={s.finding}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '6px' }}>📌 KEY FINDING</div>
                  <div style={{ fontSize: '12px', color: '#166534', lineHeight: '1.6' }}>
                    Pearling may be a <strong>physiological mechanism</strong> that facilitates mitochondrial fission, 
                    not just a stress response. It pre-defines division sites.
                  </div>
                </div>
              </div>
            )}
            
            {tab === 'data' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px' }}>📊 Fission Machinery</div>
                <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse', marginBottom: '16px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                      <th style={{ textAlign: 'left', padding: '8px 6px', color: '#64748b' }}>Protein</th>
                      <th style={{ textAlign: 'left', padding: '8px 6px', color: '#64748b' }}>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['DRP1', 'GTPase that forms constricting ring', '#7c3aed'],
                      ['MFF', 'DRP1 receptor on OMM', '#ec4899'],
                      ['FIS1', 'Alternative DRP1 receptor', '#f59e0b'],
                      ['MiD49/51', 'DRP1 adaptors', '#3b82f6'],
                    ].map(([p, v, c], i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px 6px', color: c, fontWeight: '600' }}>{p}</td>
                        <td style={{ padding: '8px 6px', color: '#475569' }}>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                <div style={{ padding: '12px', background: '#faf5ff', borderRadius: '8px', fontSize: '11px', color: '#6d28d9' }}>
                  <strong>DRP1 mechanism:</strong> ~16 subunits form a ring → GTP hydrolysis → constriction → scission
                </div>
              </div>
            )}
            
            {tab === 'legend' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px' }}>🔍 Visual Legend</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { color: '#ec4899', shape: '●', label: 'Mitochondria/Pearls', desc: 'Pink = healthy/pearled regions' },
                    { color: '#7c3aed', shape: '◯', label: 'DRP1 Oligomer', desc: 'Ring of proteins that constricts' },
                    { color: '#be185d', shape: '—', label: 'Constrictions', desc: 'Narrow sites between pearls' },
                    { color: '#22c55e', shape: '✓', label: 'Fission Complete', desc: 'Separated mitochondria' },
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
              </div>
            )}
            
            {tab === 'qa' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px' }}>❓ Questions & Answers</div>
                {[
                  { q: "Is pearling always followed by fission?", a: "No! Pearling is often reversible. But if DRP1 is recruited before recovery, it can lead to permanent division." },
                  { q: "Why would cells want this?", a: "Damaged mitochondria can be isolated and recycled (mitophagy). Pearling may help identify and divide off damaged regions." },
                  { q: "What happens without DRP1?", a: "DRP1 knockout cells show highly elongated, hyperfused mitochondria — they cannot divide normally." },
                  { q: "How fast is fission?", a: "DRP1-mediated scission takes only seconds once the ring is assembled and GTP hydrolysis begins." },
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

echo "✅ FissionPanelEnhanced updated! Lines: $(wc -l < src/FissionPanelEnhanced.jsx)"
