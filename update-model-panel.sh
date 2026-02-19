#!/bin/bash
cp src/ModelPanelEnhanced.jsx src/ModelPanelEnhanced.jsx.backup-$(date +%Y%m%d_%H%M%S)

cat > src/ModelPanelEnhanced.jsx << 'EOF'
import { useState, useEffect, useRef } from 'react'
import { useResponsive } from './hooks/useResponsive';

// =============================================================================
// MODEL PANEL - ENHANCED with verbatim quotes, animations, interactivity
// =============================================================================

const glossary = {
  sigma: "σ (sigma) — membrane surface tension, measured in mN/m. Higher tension = more stretched membrane",
  kappa: "κ (kappa) — bending rigidity, approximately 20 kT for mitochondrial membrane. Resistance to bending",
  radius: "R — tubule radius, typically 100-200 nm. Smaller radius = easier to pearl",
  rayleigh: "Rayleigh-Plateau instability — the physics that causes cylinders under tension to break into droplets (like water from a faucet)",
  threshold: "Threshold — the critical tension value (κ/R²) above which pearling becomes energetically favorable",
  kT: "kT — thermal energy unit at room temperature (~4.1 pN·nm). Biological energies are often measured in kT"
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
        style={{ color: '#7c3aed', textDecoration: 'underline', fontWeight: '600', fontSize: '11px' }}>
        {children || `Fig. ${fig}`}
      </a>
      <SmartTooltip show={show}>Figure {fig} from Sturm et al. 2025 — Theoretical model</SmartTooltip>
    </span>
  )
}

const DefTerm = ({ term, children, onHover }) => {
  const [show, setShow] = useState(false)
  return (
    <span style={{ position: 'relative', display: 'inline' }} 
      onMouseEnter={() => { setShow(true); onHover?.(term) }} 
      onMouseLeave={() => { setShow(false); onHover?.(null) }}>
      <span style={{ fontWeight: '600', color: '#6d28d9', borderBottom: '1px dashed #6d28d9', cursor: 'help' }}>
        {children || term}
      </span>
      <SmartTooltip show={show && glossary[term]}>{glossary[term]}</SmartTooltip>
    </span>
  )
}

// Model Visualization with wave animations
const ModelViz = ({ progress, tension, radius, hoveredTerm, size = 'normal' }) => {
  const t = progress / 100
  const w = size === 'small' ? 200 : 440, h = size === 'small' ? 140 : 210
  const cx = w / 2, cy = h / 2 + 20
  
  const kappa = 20
  const threshold = kappa / (radius * radius) * 10000
  const aboveThreshold = tension > threshold
  
  const tubeLen = 220
  const instabilityGrowth = aboveThreshold ? Math.min(1, t * 1.8) : 0
  const pearlFormation = aboveThreshold && t > 0.4 ? Math.min(1, (t - 0.4) * 2) : 0
  
  const phase = !aboveThreshold ? 'Below threshold — stable tubule' 
    : instabilityGrowth < 0.3 ? 'Above threshold — instability begins'
    : instabilityGrowth < 0.7 ? 'Wavelength instability growing'
    : pearlFormation < 0.5 ? 'Constrictions forming'
    : 'Pearling complete!'

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', maxWidth: w }}>
      <defs>
        <linearGradient id="modelStableGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#a78bfa"/>
          <stop offset="100%" stopColor="#7c3aed"/>
        </linearGradient>
        <linearGradient id="modelUnstableGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24"/>
          <stop offset="100%" stopColor="#f59e0b"/>
        </linearGradient>
        <filter id="modelGlow">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* Phase indicator */}
      <text x={w/2} y={16} fontSize="12" fill={aboveThreshold ? '#ea580c' : '#475569'} textAnchor="middle" fontWeight="600">{phase}</text>
      
      {/* Equation display */}
      {size !== 'small' && (
        <g transform="translate(20, 32)">
          <text fontSize="18" fill="#7c3aed" fontFamily="Georgia, serif" fontWeight="700">σ {'>'} κ/R²</text>
          <text y={20} fontSize="11" fill="#64748b">σ = {tension.toFixed(1)}, κ = {kappa}, R = {radius}nm</text>
          <text y={36} fontSize="12" fill={aboveThreshold ? '#ea580c' : '#22c55e'} fontWeight="700">
            {tension.toFixed(1)} {aboveThreshold ? '>' : '≤'} {threshold.toFixed(1)}
          </text>
          <text y={50} fontSize="10" fill={aboveThreshold ? '#ea580c' : '#22c55e'}>
            {aboveThreshold ? '⚠️ ABOVE THRESHOLD' : '✓ Below threshold'}
          </text>
        </g>
      )}
      
      {/* Tubule or pearls */}
      {pearlFormation < 0.3 ? (
        // Tubule with instability waves
        <g>
          {/* Base tubule */}
          <rect x={cx - tubeLen/2} y={cy - 14} width={tubeLen} height={28} rx={14} 
            fill={aboveThreshold ? 'url(#modelUnstableGrad)' : 'url(#modelStableGrad)'}
            filter={aboveThreshold ? 'url(#modelGlow)' : 'none'}/>
          
          {/* Instability waves */}
          {aboveThreshold && (
            <g opacity={instabilityGrowth}>
              {[0, 1, 2, 3, 4, 5].map(i => {
                const waveX = cx - tubeLen/2 + 20 + i * 35
                const waveAmp = 4 + instabilityGrowth * 8 + Math.sin(t * 15 + i * 1.5) * 3
                return (
                  <g key={i}>
                    <ellipse cx={waveX} cy={cy - 14 - waveAmp/2} rx={12} ry={waveAmp/2} fill="#fbbf24" opacity="0.6"/>
                    <ellipse cx={waveX} cy={cy + 14 + waveAmp/2} rx={12} ry={waveAmp/2} fill="#fbbf24" opacity="0.6"/>
                  </g>
                )
              })}
            </g>
          )}
          
          {/* Inner membrane hint */}
          <rect x={cx - tubeLen/2 + 8} y={cy - 8} width={tubeLen - 16} height={16} rx={8} 
            fill="none" stroke={aboveThreshold ? '#ea580c' : '#6d28d9'} strokeWidth="1.5" strokeDasharray="6,3" opacity="0.5"/>
        </g>
      ) : (
        // Pearl formation
        <g>
          {[0, 1, 2, 3, 4].map(i => {
            const px = cx - tubeLen/2 + 25 + i * 45
            const baseR = 18
            const growR = baseR + pearlFormation * 8
            return (
              <g key={i}>
                <ellipse cx={px} cy={cy} rx={growR} ry={growR * 0.75} fill="url(#modelUnstableGrad)"
                  filter="url(#modelGlow)">
                  <animate attributeName="ry" values={`${growR * 0.75};${growR * 0.8};${growR * 0.75}`} dur="1s" repeatCount="indefinite"/>
                </ellipse>
                {/* Constrictions */}
                {i < 4 && pearlFormation > 0.3 && (
                  <line x1={px + growR + 2} y1={cy} x2={px + 45 - growR - 2} y2={cy} 
                    stroke="#f59e0b" strokeWidth={Math.max(2, 8 - pearlFormation * 6)} strokeLinecap="round"/>
                )}
              </g>
            )
          })}
        </g>
      )}
      
      {/* Tension gauge */}
      {size !== 'small' && (
        <g transform={`translate(${w - 100}, 50)`}>
          <rect x={0} y={0} width={80} height={100} fill="#f8fafc" stroke="#e2e8f0" strokeWidth="2" rx={8}/>
          <text x={40} y={16} fontSize="10" fill="#475569" textAnchor="middle" fontWeight="600">Tension</text>
          
          {/* Gauge bar */}
          <rect x={15} y={25} width={20} height={60} fill="#e2e8f0" rx={4}/>
          <rect x={15} y={85 - (tension / 100) * 60} width={20} height={(tension / 100) * 60} 
            fill={aboveThreshold ? '#f59e0b' : '#7c3aed'} rx={4}/>
          
          {/* Threshold line */}
          <line x1={10} y1={85 - (threshold / 100) * 60} x2={40} y2={85 - (threshold / 100) * 60} 
            stroke="#ef4444" strokeWidth="2" strokeDasharray="4,2"/>
          <text x={45} y={85 - (threshold / 100) * 60 + 4} fontSize="8" fill="#ef4444">threshold</text>
          
          {/* Current value */}
          <text x={40} y={96} fontSize="9" fill="#475569" textAnchor="middle">σ = {tension}</text>
        </g>
      )}
      
      {/* Radius indicator */}
      <g transform={`translate(${cx - 30}, ${h - 25})`}>
        <line x1={0} y1={0} x2={60} y2={0} stroke="#7c3aed" strokeWidth="2" markerStart="url(#modelArrowL)" markerEnd="url(#modelArrow)"/>
        <text x={30} y={15} fontSize="10" fill="#7c3aed" textAnchor="middle" fontWeight="600">R = {radius}nm</text>
      </g>
      
      <defs>
        <marker id="modelArrow" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto">
          <polygon points="0 0, 6 3, 0 6" fill="#7c3aed"/>
        </marker>
        <marker id="modelArrowL" markerWidth="6" markerHeight="6" refX="0" refY="3" orient="auto">
          <polygon points="6 0, 0 3, 6 6" fill="#7c3aed"/>
        </marker>
      </defs>
    </svg>
  )
}

export default function ModelPanelEnhanced() {
  const { isMobile, isTablet } = useResponsive()
  const [progress, setProgress] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [tab, setTab] = useState('paper')
  const [speed, setSpeed] = useState(1)
  const [tension, setTension] = useState(30)
  const [radius, setRadius] = useState(150)
  const [hoveredTerm, setHoveredTerm] = useState(null)
  const frameRef = useRef()
  
  const threshold = 20 / (radius * radius) * 10000
  const aboveThreshold = tension > threshold
  
  // requestAnimationFrame for smooth animation
  useEffect(() => {
    if (!isPlaying) return
    let lastTime = 0
    const animate = (time) => {
      if (time - lastTime > 50 / speed) {
        setProgress(p => (p + 0.6) % 100)
        lastTime = time
      }
      frameRef.current = requestAnimationFrame(animate)
    }
    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [isPlaying, speed])

  const s = {
    section: { marginBottom: '16px' },
    sectionTitle: { fontSize: '10px', fontWeight: '700', color: '#475569', marginBottom: '8px', letterSpacing: '0.5px' },
    quote: { padding: '14px', background: 'linear-gradient(135deg, #faf5ff 0%, #ede9fe 100%)', borderRadius: '10px', marginBottom: '16px', borderLeft: '4px solid #7c3aed' },
    quoteHeader: { fontSize: '10px', fontWeight: '700', color: '#6d28d9', marginBottom: '8px', letterSpacing: '0.5px' },
    quoteText: { fontSize: '11px', color: '#4c1d95', fontStyle: 'italic', lineHeight: '1.7' },
    finding: { padding: '12px', background: '#ecfdf5', borderRadius: '8px', borderLeft: '4px solid #22c55e' },
  }

  return (
    <div style={{ display: 'flex', gap: '16px', fontFamily: 'system-ui', height: isMobile ? 'auto' : 'calc(100vh - 200px)', maxHeight: isMobile ? 'none' : '650px', minHeight: isMobile ? 'auto' : '500px' }}>
      {/* LEFT: Visualization */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>📐 Theoretical Model</div>
        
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
              background: 'linear-gradient(90deg, #7c3aed, #a78bfa)', transition: 'width 0.1s' }}/>
          </div>
          <span style={{ fontSize: '12px', color: '#64748b', minWidth: '40px', fontWeight: '500' }}>{Math.round(progress)}%</span>
        </div>
        
        {/* Parameter sliders */}
        <div style={{ display: 'flex', gap: '16px', padding: '12px', background: aboveThreshold ? '#fef3c7' : '#faf5ff', borderRadius: '12px', border: `2px solid ${aboveThreshold ? '#f59e0b' : '#c4b5fd'}` }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '11px', color: aboveThreshold ? '#92400e' : '#7c3aed', fontWeight: '600' }}>Tension (σ)</span>
              <span style={{ fontSize: '12px', color: aboveThreshold ? '#ea580c' : '#7c3aed', fontWeight: '700' }}>{tension}</span>
            </div>
            <input type="range" min="10" max="100" value={tension} onChange={e => setTension(Number(e.target.value))} 
              style={{ width: '100%', accentColor: aboveThreshold ? '#f59e0b' : '#7c3aed' }}/>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '11px', color: '#7c3aed', fontWeight: '600' }}>Radius (R)</span>
              <span style={{ fontSize: '12px', color: '#7c3aed', fontWeight: '700' }}>{radius}nm</span>
            </div>
            <input type="range" min="80" max="250" value={radius} onChange={e => setRadius(Number(e.target.value))} 
              style={{ width: '100%', accentColor: '#7c3aed' }}/>
          </div>
        </div>
        
        {/* Main visualization */}
        <div style={{ flex: 1, background: 'white', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #e2e8f0', 
            background: aboveThreshold ? 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' : 'linear-gradient(135deg, #faf5ff 0%, #ede9fe 100%)' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: aboveThreshold ? '#92400e' : '#7c3aed' }}>
              📐 {aboveThreshold ? '⚠️ ABOVE THRESHOLD — Pearling!' : '✓ Below threshold — Stable tubule'}
            </div>
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', background: '#fafafa' }}>
            <ModelViz progress={progress} tension={tension} radius={radius} hoveredTerm={hoveredTerm}/>
          </div>
          <div style={{ padding: '12px', background: 'linear-gradient(135deg, #faf5ff 0%, #ede9fe 100%)', borderTop: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', color: '#7c3aed' }}>
              <strong>Equation:</strong> σ {'>'} κ/R² → Threshold = {threshold.toFixed(1)} | Current σ = {tension}
            </div>
          </div>
        </div>
        
        {/* Summary cards */}
        <div style={{ display: 'flex', gap: '10px' }}>
          {[
            ['σ > κ/R²', 'Threshold eq.', '#7c3aed'],
            ['~20 kT', 'κ (rigidity)', '#8b5cf6'],
            ['100-200nm', 'R (radius)', '#a78bfa']
          ].map(([v, l, c]) => (
            <div key={l} style={{ flex: 1, padding: '12px', background: `${c}10`, borderRadius: '12px', border: `2px solid ${c}`, textAlign: 'center' }}>
              <div style={{ fontSize: '15px', fontWeight: '700', color: c, fontFamily: l === 'Threshold eq.' ? 'Georgia, serif' : 'inherit' }}>{v}</div>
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
                  background: tab === t ? '#7c3aed' : 'transparent', color: tab === t ? 'white' : '#64748b', transition: 'all 0.2s' }}>
                {label}
              </button>
            ))}
          </div>
          
          {/* Tab content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px' }}>
            {tab === 'paper' && (
              <div>
                <div style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>The Pearling Equation</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '16px' }}>
                  Sturm et al., Mol Biol Cell 2025 • <FigureLink fig="8A-E">Figure 8</FigureLink>
                </div>
                
                {/* Big equation display */}
                <div style={{ padding: '16px', background: 'linear-gradient(135deg, #faf5ff 0%, #ede9fe 100%)', borderRadius: '12px', marginBottom: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '28px', fontFamily: 'Georgia, serif', color: '#7c3aed', fontWeight: '700' }}>σ {'>'} κ/R²</div>
                  <div style={{ fontSize: '11px', color: '#6d28d9', marginTop: '8px' }}>tension {'>'} rigidity ÷ radius²</div>
                </div>
                
                {/* VERBATIM PAPER QUOTE */}
                <div style={s.quote}>
                  <div style={s.quoteHeader}>📜 FROM THE PAPER</div>
                  <div style={s.quoteText}>
                    "The onset of mitochondrial pearling can be understood through the{' '}
                    <DefTerm term="rayleigh" onHover={setHoveredTerm}>Rayleigh-Plateau instability</DefTerm>. 
                    When membrane <DefTerm term="sigma" onHover={setHoveredTerm}>tension (σ)</DefTerm> exceeds the critical value 
                    <strong> κ/R²</strong>, the tubular morphology becomes unstable and spontaneously transforms into a 
                    beaded, 'pearled' configuration."
                  </div>
                  <div style={{ fontSize: '9px', color: '#6d28d9', marginTop: '10px' }}>
                    — <FigureLink fig="8A">Fig. 8A</FigureLink>, <FigureLink fig="8B">8B</FigureLink>
                  </div>
                </div>
                
                {/* The Physics */}
                <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '10px', marginBottom: '16px', border: '1px solid #e2e8f0' }}>
                  <div style={s.sectionTitle}>💡 THE PHYSICS</div>
                  <p style={{ fontSize: '11px', color: '#475569', margin: 0, lineHeight: '1.7' }}>
                    This is the same physics that makes water from a faucet break into droplets! 
                    Under high tension, a cylinder is <strong>less stable</strong> than a string of spheres.
                    Pearling minimizes surface energy.
                  </p>
                </div>
                
                {/* Parameters explained */}
                <div style={s.section}>
                  <div style={s.sectionTitle}>📊 PARAMETERS</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ padding: '10px', background: '#faf5ff', borderRadius: '8px', borderLeft: '3px solid #7c3aed' }}>
                      <div style={{ fontSize: '11px' }}>
                        <strong style={{ color: '#6d28d9' }}><DefTerm term="sigma" onHover={setHoveredTerm}>σ (sigma)</DefTerm>:</strong>{' '}
                        <span style={{ color: '#475569' }}>Membrane tension. Higher = more stretched.</span>
                      </div>
                    </div>
                    <div style={{ padding: '10px', background: '#faf5ff', borderRadius: '8px', borderLeft: '3px solid #8b5cf6' }}>
                      <div style={{ fontSize: '11px' }}>
                        <strong style={{ color: '#6d28d9' }}><DefTerm term="kappa" onHover={setHoveredTerm}>κ (kappa)</DefTerm>:</strong>{' '}
                        <span style={{ color: '#475569' }}>Bending rigidity (~20{' '}
                        <DefTerm term="kT" onHover={setHoveredTerm}>kT</DefTerm>). Resists bending.</span>
                      </div>
                    </div>
                    <div style={{ padding: '10px', background: '#faf5ff', borderRadius: '8px', borderLeft: '3px solid #a78bfa' }}>
                      <div style={{ fontSize: '11px' }}>
                        <strong style={{ color: '#6d28d9' }}><DefTerm term="radius" onHover={setHoveredTerm}>R</DefTerm>:</strong>{' '}
                        <span style={{ color: '#475569' }}>Tubule radius. Smaller R = easier to pearl (R² in denominator!).</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Key Finding */}
                <div style={s.finding}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '6px' }}>📌 TRY IT!</div>
                  <div style={{ fontSize: '12px', color: '#166534', lineHeight: '1.6' }}>
                    Use the sliders: <strong>↑ tension</strong> OR <strong>↓ radius</strong> → cross threshold → pearling!
                  </div>
                </div>
              </div>
            )}
            
            {tab === 'data' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px' }}>📊 Current Parameters</div>
                <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse', marginBottom: '16px' }}>
                  <tbody>
                    {[
                      ['Current σ (tension)', tension.toFixed(1), tension > threshold ? '#ea580c' : '#7c3aed'],
                      ['Current R (radius)', `${radius} nm`, '#7c3aed'],
                      ['κ (rigidity)', '20 kT', '#8b5cf6'],
                      ['Threshold (κ/R²)', threshold.toFixed(1), '#ef4444'],
                      ['Status', aboveThreshold ? '⚠️ PEARLING' : '✓ Stable', aboveThreshold ? '#ea580c' : '#22c55e'],
                    ].map(([p, v, c], i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '10px 6px', color: '#475569' }}>{p}</td>
                        <td style={{ padding: '10px 6px', textAlign: 'right', color: c, fontWeight: '700', fontSize: '13px' }}>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                <div style={{ padding: '12px', background: '#fef3c7', borderRadius: '8px', fontSize: '11px', color: '#92400e' }}>
                  <strong>💡 Key insight:</strong> R is <strong>squared</strong> in the denominator. 
                  Halving the radius makes threshold 4× higher!
                </div>
              </div>
            )}
            
            {tab === 'legend' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px' }}>🔍 Visual Legend</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { color: '#7c3aed', label: 'Purple tubule', desc: 'Below threshold — stable' },
                    { color: '#f59e0b', label: 'Orange tubule', desc: 'Above threshold — unstable' },
                    { color: '#fbbf24', label: 'Yellow bulges', desc: 'Instability waves growing' },
                    { color: '#ef4444', label: 'Red dashed line', desc: 'Threshold value (κ/R²)' },
                    { color: '#22c55e', label: 'Green text', desc: 'Stable (below threshold)' },
                    { color: '#ea580c', label: 'Orange text', desc: 'Unstable (above threshold)' },
                  ].map(({ color, label, desc }) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: `${color}20`, 
                        display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ width: '14px', height: '14px', borderRadius: '4px', background: color }}/>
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
                  { q: "Why does smaller radius make pearling easier?", a: "R is squared in the denominator (κ/R²). Smaller R → much larger threshold → current tension more likely to exceed it." },
                  { q: "Is this the same as water droplets?", a: "Yes! The Rayleigh-Plateau instability is universal. High tension on a cylinder → energetically favorable to break into spheres." },
                  { q: "What sets the membrane tension in cells?", a: "Many factors: osmotic pressure, cytoskeletal forces, membrane-protein interactions, and active processes like ion pumping." },
                  { q: "Why 20 kT for κ?", a: "This is typical for lipid bilayers. It's measured by AFM, micropipette aspiration, and fluctuation analysis. Quite soft compared to cell wall!" },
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

echo "✅ ModelPanelEnhanced updated! Lines: $(wc -l < src/ModelPanelEnhanced.jsx)"
