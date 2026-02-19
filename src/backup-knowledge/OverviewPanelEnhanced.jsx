import { useState, useEffect, useCallback } from 'react'
import { DefTerm as KnowledgeDefTerm } from './components/knowledge'
import { useResponsive } from './hooks/useResponsive';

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

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export default function OverviewPanelEnhanced({ mode = 'standard' }) {
  const { isMobile, isTablet } = useResponsive();
  const [animProgress, setAnimProgress] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [showCristae, setShowCristae] = useState(true)
  const [infoTab, setInfoTab] = useState('paper')
  const [hoveredTerm, setHoveredTerm] = useState(null)
  const [speed, setSpeed] = useState(1)
  const [pearlingClass, setPearlingClass] = useState('class1') // class1 = Ca²⁺, class2 = motor
  const [showCalciumFlash, setShowCalciumFlash] = useState(false)
  const [hoveredPearl, setHoveredPearl] = useState(null)

  // Animation with recovery (0-100 = pearling, 100-200 = recovery)
  useEffect(() => {
    if (!isPlaying) return
    const interval = setInterval(() => {
      setAnimProgress(p => {
        const next = p + (0.5 * speed)
        // Trigger Ca²⁺ flash at start of pearling (Class I only)
        if (pearlingClass === 'class1' && p < 25 && next >= 25) {
          setShowCalciumFlash(true)
          setTimeout(() => setShowCalciumFlash(false), 500)
        }
        return next >= 200 ? 0 : next
      })
    }, 50)
    return () => clearInterval(interval)
  }, [isPlaying, speed, pearlingClass])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e) => {
      if (e.code === 'Space') { e.preventDefault(); setIsPlaying(p => !p) }
      if (e.code === 'ArrowRight') setAnimProgress(p => Math.min(200, p + 5))
      if (e.code === 'ArrowLeft') setAnimProgress(p => Math.max(0, p - 5))
      if (e.code === 'Digit1') setSpeed(0.5)
      if (e.code === 'Digit2') setSpeed(1)
      if (e.code === 'Digit3') setSpeed(2)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  // Calculate states
  const effectiveProgress = animProgress <= 100 ? animProgress : 200 - animProgress // 0→100→0
  const phase = effectiveProgress < 33 ? 'tubule' : effectiveProgress < 66 ? 'constricting' : 'pearled'
  const isRecovering = animProgress > 100
  const t = effectiveProgress / 100

  // Tension calculation (for gauge)
  const tension = Math.min(1, t * 1.5) // Peaks during pearling
  const threshold = 0.6 // κ/R² threshold line
  const tensionExceedsThreshold = tension > threshold

  // Membrane potential (drops during pearling, recovers after)
  const membranePotential = isRecovering 
    ? -120 - (40 * (1 - t)) // Recovering: -120 → -160
    : -180 + (60 * t) // Pearling: -180 → -120

  // Colors with smooth easing
  const getColor = () => {
    if (phase === 'tubule') return '#22c55e'
    if (phase === 'constricting') return `rgb(${34 + 211 * ((effectiveProgress - 33) / 33)}, ${197 - 40 * ((effectiveProgress - 33) / 33)}, ${94 - 80 * ((effectiveProgress - 33) / 33)})`
    return '#f59e0b'
  }

  // Progress bar gradient
  const getProgressGradient = () => {
    const pct = animProgress <= 100 ? animProgress : 200 - animProgress
    if (pct < 33) return `linear-gradient(90deg, #22c55e ${pct * 3}%, #e2e8f0 ${pct * 3}%)`
    if (pct < 66) return `linear-gradient(90deg, #22c55e 33%, #eab308 ${pct}%, #e2e8f0 ${pct}%)`
    return `linear-gradient(90deg, #22c55e 33%, #eab308 66%, #ec4899 ${pct}%, #e2e8f0 ${pct}%)`
  }

  const s = {
    container: { display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '12px' : '16px', fontFamily: 'system-ui, sans-serif', height: isMobile ? 'auto' : 'calc(100vh - 200px)', maxHeight: isMobile ? 'none' : '620px', minHeight: isMobile ? 'auto' : '480px' },
    leftCol: { flex: '1 1 auto', display: 'flex', flexDirection: 'column', gap: '10px', minWidth: 0 },
    rightCol: { width: isMobile ? '100%' : '320px', flexShrink: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
    card: { background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' },
    tabs: { display: 'flex', gap: '4px', flexWrap: 'wrap' },
    tab: (active) => ({ padding: '6px 12px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: '600', background: active ? '#3b82f6' : '#f1f5f9', color: active ? 'white' : '#64748b', transition: 'all 0.2s' }),
    scrollable: { flex: 1, overflowY: 'auto', padding: '12px' },
    statBox: (color, highlight) => ({ flex: 1, padding: '10px 12px', background: highlight ? '#fef3c7' : 'white', borderRadius: '10px', border: `2px solid ${highlight ? '#fbbf24' : '#e2e8f0'}`, textAlign: 'center', transition: 'all 0.3s' }),
    miniBtn: (active) => ({ padding: '4px 10px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: '600', background: active ? '#3b82f6' : '#f1f5f9', color: active ? 'white' : '#64748b' })
  }

  return (
    <div style={s.container}>
      {/* LEFT COLUMN */}
      <div style={s.leftCol}>
        {/* Title + Class Toggle */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>The Pearling Transformation</div>
          <div style={{ display: 'flex', gap: '4px' }}>
            <button onClick={() => setPearlingClass('class1')} style={s.miniBtn(pearlingClass === 'class1')}>
              Class I (Ca²⁺)
            </button>
            <button onClick={() => setPearlingClass('class2')} style={s.miniBtn(pearlingClass === 'class2')}>
              Class II (Motor)
            </button>
          </div>
        </div>

        {/* Controls Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button onClick={() => setIsPlaying(!isPlaying)} style={{ width: '42px', height: '42px', borderRadius: '10px', border: 'none', background: '#3b82f6', color: 'white', fontSize: '14px', cursor: 'pointer' }}>
            {isPlaying ? '❚❚' : '▶'}
          </button>
          <div style={{ flex: 1, height: '10px', borderRadius: '5px', background: getProgressGradient(), cursor: 'pointer', position: 'relative' }}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              const pct = ((e.clientX - rect.left) / rect.width) * 200
              setAnimProgress(Math.max(0, Math.min(200, pct)))
            }}
          >
            {/* Scrubber handle */}
            <div style={{ position: 'absolute', left: `${(animProgress / 200) * 100}%`, top: '-3px', width: '16px', height: '16px', borderRadius: '50%', background: '#3b82f6', border: '2px solid white', transform: 'translateX(-50%)', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} />
          </div>
          <span style={{ fontSize: '12px', color: '#64748b', minWidth: '35px' }}>{Math.round(effectiveProgress)}%</span>
          
          {/* Speed buttons */}
          <div style={{ display: 'flex', gap: '2px', marginLeft: '8px' }}>
            {[0.5, 1, 2].map(s => (
              <button key={s} onClick={() => setSpeed(s)} style={{ padding: '4px 8px', border: 'none', borderRadius: '4px', fontSize: '10px', cursor: 'pointer', background: speed === s ? '#3b82f6' : '#e2e8f0', color: speed === s ? 'white' : '#64748b' }}>
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* Checkboxes */}
        <div style={{ display: 'flex', gap: '16px', fontSize: '12px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: '#475569' }}>
            <input type="checkbox" checked={showCristae} onChange={(e) => setShowCristae(e.target.checked)} />
            Show cristae
          </label>
          <span style={{ color: '#94a3b8', fontSize: '10px' }}>
            ⌨️ Space=play, ←→=scrub, 1/2/3=speed
          </span>
        </div>

        {/* MAIN VISUALIZATION */}
        <div style={{ ...s.card, flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', background: showCalciumFlash ? 'rgba(34, 197, 94, 0.15)' : '#f8fafc', transition: 'background 0.3s' }}>
          
          {/* Ca²⁺ Flash Overlay */}
          {showCalciumFlash && (
            <div style={{ position: 'absolute', top: '10px', left: '50%', transform: 'translateX(-50%)', background: '#22c55e', color: 'white', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', zIndex: 10, animation: 'pulse 0.5s ease-out' }}>
              ⚡ Ca²⁺ Influx!
            </div>
          )}

          {/* Tension Gauge (top right) */}
          <div style={{ position: 'absolute', top: '12px', right: '12px', width: '100px', padding: '8px', background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ fontSize: '9px', fontWeight: '700', color: '#64748b', marginBottom: '4px' }}>TENSION σ</div>
            <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '4px', position: 'relative', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${tension * 100}%`, background: tensionExceedsThreshold ? '#ef4444' : '#3b82f6', borderRadius: '4px', transition: 'all 0.3s' }} />
              {/* Threshold line */}
              <div style={{ position: 'absolute', left: `${threshold * 100}%`, top: 0, bottom: 0, width: '2px', background: '#1e293b' }} />
            </div>
            <div style={{ fontSize: '8px', color: tensionExceedsThreshold ? '#ef4444' : '#64748b', marginTop: '2px' }}>
              {tensionExceedsThreshold ? '⚠️ σ > κ/R²' : 'σ < κ/R²'}
            </div>
          </div>

          {/* Δψ Indicator (top left) */}
          <div style={{ position: 'absolute', top: '12px', left: '12px', padding: '8px', background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ fontSize: '9px', fontWeight: '700', color: '#64748b', marginBottom: '2px' }}>Δψ</div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: membranePotential < -150 ? '#22c55e' : '#f59e0b' }}>
              {Math.round(membranePotential)}mV
            </div>
          </div>

          {/* Recovery indicator */}
          {isRecovering && (
            <div style={{ position: 'absolute', top: '12px', left: '50%', transform: 'translateX(-50%)', background: '#8b5cf6', color: 'white', padding: '4px 12px', borderRadius: '12px', fontSize: '10px', fontWeight: '600' }}>
              ↺ Recovering...
            </div>
          )}

          {/* SVG Visualization */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <svg viewBox="0 0 500 200" style={{ width: '100%', maxWidth: '480px' }}>
              <defs>
                {/* Gradient for 3D effect */}
                <radialGradient id="pearlGradient" cx="30%" cy="30%">
                  <stop offset="0%" stopColor={phase === 'tubule' ? '#4ade80' : '#fcd34d'} />
                  <stop offset="100%" stopColor={getColor()} />
                </radialGradient>
                {/* Shadow filter */}
                <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.15"/>
                </filter>
                {/* Glow for pearled state */}
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>

              {/* Pearls */}
              {[0, 1, 2, 3, 4].map((i) => {
                const x = 70 + i * 85
                const pearlSize = t < 0.33 ? 0 : Math.min(1, (t - 0.33) * 3)
                const width = 32 + pearlSize * 22
                const height = 26 + pearlSize * 22
                const isHovered = hoveredPearl === i
                
                // Class II: elongation effect
                const elongation = pearlingClass === 'class2' ? pearlSize * 15 : 0
                
                return (
                  <g key={i} 
                    onMouseEnter={() => setHoveredPearl(i)} 
                    onMouseLeave={() => setHoveredPearl(null)}
                    style={{ cursor: 'pointer' }}
                  >
                    {/* Pearl body with gradient and shadow */}
                    <ellipse
                      cx={x}
                      cy={100}
                      rx={width + elongation}
                      ry={height}
                      fill="url(#pearlGradient)"
                      filter={phase === 'pearled' ? 'url(#glow)' : 'url(#shadow)'}
                      stroke={isHovered || hoveredTerm === 'width' ? '#fbbf24' : 'transparent'}
                      strokeWidth={isHovered ? 3 : 0}
                      style={{ transition: 'all 0.3s ease-out' }}
                    />
                    
                    {/* Cristae */}
                    {showCristae && (
                      <>
                        <ellipse cx={x} cy={100} rx={(width + elongation) * 0.65} ry={height * 0.55} fill="none" stroke={phase === 'tubule' ? '#15803d' : '#b45309'} strokeWidth="2" strokeDasharray="5,3" opacity="0.6" />
                        <ellipse cx={x} cy={100} rx={(width + elongation) * 0.35} ry={height * 0.3} fill="none" stroke={phase === 'tubule' ? '#15803d' : '#b45309'} strokeWidth="1.5" strokeDasharray="3,2" opacity="0.4" />
                      </>
                    )}
                    
                    {/* Matrix flow arrows (show connectivity) */}
                    {phase === 'pearled' && i < 4 && (
                      <path
                        d={`M ${x + width + 5} 100 L ${x + 40} 100`}
                        stroke="#22c55e"
                        strokeWidth="2"
                        markerEnd="url(#arrowhead)"
                        opacity="0.5"
                        strokeDasharray="4,2"
                      >
                        <animate attributeName="stroke-dashoffset" from="6" to="0" dur="1s" repeatCount="indefinite" />
                      </path>
                    )}
                    
                    {/* Tooltip on hover */}
                    {isHovered && (
                      <text x={x} y={165} fill="#64748b" fontSize="10" textAnchor="middle" fontWeight="600">
                        {Math.round(320 + pearlSize * 160)}nm
                      </text>
                    )}
                    
                    {/* Connecting tethers */}
                    {i < 4 && t >= 0.33 && (
                      <line
                        x1={x + width + elongation}
                        y1={100}
                        x2={x + 85 - width - elongation - 22 * pearlSize}
                        y2={100}
                        stroke={getColor()}
                        strokeWidth={Math.max(3, 10 - pearlSize * 7)}
                        strokeLinecap="round"
                        style={{ transition: 'all 0.3s ease-out' }}
                      />
                    )}
                  </g>
                )
              })}

              {/* Arrow marker */}
              <defs>
                <marker id="arrowhead" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                  <polygon points="0 0, 6 3, 0 6" fill="#22c55e" opacity="0.5" />
                </marker>
              </defs>

              {/* Dimension labels */}
              {effectiveProgress > 50 && (
                <>
                  <text x="70" y="175" fill={hoveredTerm === 'width' ? '#fbbf24' : '#64748b'} fontSize="11" textAnchor="middle" fontWeight="600">320-480nm</text>
                  <line x1="112" y1="55" x2="198" y2="55" stroke={hoveredTerm === 'spacing' ? '#fbbf24' : '#94a3b8'} strokeWidth="1.5" />
                  <text x="155" y="48" fill={hoveredTerm === 'spacing' ? '#fbbf24' : '#64748b'} fontSize="11" textAnchor="middle" fontWeight="600">0.8-1.3μm</text>
                </>
              )}
            </svg>
          </div>

          {/* Phase indicator */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', padding: '10px', borderTop: '1px solid #e2e8f0', fontSize: '12px' }}>
            <span style={{ color: phase === 'tubule' ? '#22c55e' : '#94a3b8', fontWeight: phase === 'tubule' ? '700' : '400' }}>● Tubule</span>
            <span style={{ color: phase === 'constricting' ? '#f59e0b' : '#94a3b8', fontWeight: phase === 'constricting' ? '700' : '400' }}>◐ Constricting</span>
            <span style={{ color: phase === 'pearled' ? '#ef4444' : '#94a3b8', fontWeight: phase === 'pearled' ? '700' : '400' }}>○ Pearled</span>
            {isRecovering && <span style={{ color: '#8b5cf6', fontWeight: '700' }}>↺ Recovery</span>}
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <div style={s.statBox('#22c55e', hoveredTerm === 'width')}>
            <div style={{ fontSize: '18px', fontWeight: '700', color: '#22c55e' }}>320-480nm</div>
            <div style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Pearl Width</div>
          </div>
          <div style={s.statBox('#3b82f6', hoveredTerm === 'spacing')}>
            <div style={{ fontSize: '18px', fontWeight: '700', color: '#3b82f6' }}>0.8-1.3μm</div>
            <div style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Spacing</div>
          </div>
          <div style={s.statBox('#f59e0b', hoveredTerm === 'duration')}>
            <div style={{ fontSize: '18px', fontWeight: '700', color: '#f59e0b' }}>2-120s</div>
            <div style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Duration</div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN - Text Panel */}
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
            {/* PAPER TAB */}
            {infoTab === 'paper' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>📖 The Rayleigh-Plateau Instability</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '12px' }}>Sturm et al., MBoC 2025 — <FigureLink fig="1A-G" title="Morphology & dynamics" /></div>

                <div style={{ padding: '8px 10px', background: '#fef3c7', borderRadius: '8px', marginBottom: '14px', fontSize: '11px', color: '#92400e' }}>
                  💡 <strong>Tip:</strong> Hover colored terms to highlight them. Try the Class I/II toggle!
                </div>

                <div style={{ fontSize: '12px', color: '#374151', lineHeight: '1.65' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#0369a1', letterSpacing: '0.5px', marginBottom: '6px' }}>MORPHOLOGY</div>
                  <p style={{ margin: '0 0 12px 0' }}>
                    Mitochondria transition from cylindrical tubules to "beads-on-a-string" morphology. 
                    <Term color="#22c55e" type="width" setHovered={setHoveredTerm}> Pearl width</Term> is conserved at 320–480 nm, 
                    with <Term color="#3b82f6" type="spacing" setHovered={setHoveredTerm}>spacing</Term> of 0.8–1.3 μm.
                  </p>

                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#ea580c', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '6px' }}>TEMPORAL DYNAMICS</div>
                  <p style={{ margin: '0 0 12px 0' }}>
                    Full transitions occur in as little as <Term color="#f59e0b" type="duration" setHovered={setHoveredTerm}>2 seconds</Term>. 
                    Events last 5s to 2min, then <strong>recover spontaneously</strong>.
                  </p>

                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#7c3aed', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '6px' }}>INSTABILITY MECHANISM</div>
                  <p style={{ margin: '0 0 8px 0' }}>
                    Pearling occurs when <Term color="#8b5cf6" type="tension" setHovered={setHoveredTerm}>membrane tension</Term> (σ) 
                    exceeds the threshold. Watch the tension gauge!
                  </p>
                  <div style={{ fontFamily: 'Georgia, serif', fontSize: '16px', textAlign: 'center', margin: '12px 0', padding: '12px', background: '#f8fafc', borderRadius: '8px', fontWeight: '600' }}>
                    σ &gt; κ/R²
                  </div>

                  <div style={{ padding: '12px', background: '#ecfdf5', borderRadius: '8px', marginTop: '16px', borderLeft: '4px solid #22c55e' }}>
                    <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '4px' }}>📌 KEY FINDING</div>
                    <div style={{ fontSize: '11px', color: '#166534', lineHeight: '1.5' }}>
                      <strong>Pearling is reversible!</strong> The animation shows the full cycle: tubule → pearl → recovery.
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '14px', padding: '10px', background: '#f8fafc', borderRadius: '6px', fontSize: '10px', color: '#64748b', borderLeft: '3px solid #3b82f6' }}>
                  <strong>Source:</strong> Sturm et al., Mol Biol Cell (2025) — <a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6' }}>DOI</a>
                </div>
              </div>
            )}

            {/* DATA TAB */}
            {infoTab === 'data' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '14px' }}>📊 Quantitative Measurements</div>
                {[
                  ['Pearl width', '320–480 nm'],
                  ['Peak-to-peak spacing', '0.8–1.3 μm'],
                  ['Min transition time', '2 seconds'],
                  ['Duration range', '5s – 2min'],
                  ['Recovery time (Class I)', '12.3 ± 2.1s'],
                  ['Recovery time (Class II)', '8.1 ± 1.4s'],
                  ['Missed by confocal', '27%'],
                  ['Sample size', 'n=13-25 per cell type']
                ].map(([label, value], i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: '12px' }}>
                    <span style={{ color: '#64748b' }}>{label}</span>
                    <span style={{ fontWeight: '600', color: '#1e293b' }}>{value}</span>
                  </div>
                ))}
              </div>
            )}

            {/* LEGEND TAB */}
            {infoTab === 'legend' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '14px' }}>🔍 Visualization Legend</div>
                
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>GAUGES</div>
                  <div style={{ fontSize: '12px', lineHeight: '1.8' }}>
                    <div><strong>Tension σ:</strong> Red when exceeds κ/R² threshold</div>
                    <div><strong>Δψ:</strong> Membrane potential (-180mV → -120mV)</div>
                  </div>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>CLASSES</div>
                  <div style={{ fontSize: '12px', lineHeight: '1.8' }}>
                    <div><strong>Class I:</strong> Ca²⁺-driven, tubule shrinks</div>
                    <div><strong>Class II:</strong> Motor-driven, tubule elongates</div>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>PHASES</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span style={{ color: '#22c55e', fontSize: '16px' }}>●</span> Tubule (0-33%)</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span style={{ color: '#f59e0b', fontSize: '16px' }}>◐</span> Constricting (33-66%)</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span style={{ color: '#ef4444', fontSize: '16px' }}>○</span> Pearled (66-100%)</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span style={{ color: '#8b5cf6', fontSize: '16px' }}>↺</span> Recovery (100-0%)</div>
                  </div>
                </div>
              </div>
            )}

            {/* INFO TAB */}
            {infoTab === 'info' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '14px' }}>🔬 Technical Details</div>
                
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', marginBottom: '6px' }}>KEYBOARD SHORTCUTS</div>
                  <div style={{ fontSize: '12px', lineHeight: '1.8', color: '#374151' }}>
                    <strong>Space:</strong> Play/Pause<br/>
                    <strong>←/→:</strong> Scrub animation<br/>
                    <strong>1/2/3:</strong> Set speed (0.5x/1x/2x)
                  </div>
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', marginBottom: '6px' }}>IMAGING METHOD</div>
                  <div style={{ fontSize: '12px', lineHeight: '1.6', color: '#374151' }}>
                    SOLS microscopy at 2 Hz. Images whole-cell mitochondrial networks in 3D with minimal phototoxicity.
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', marginBottom: '6px' }}>MARKERS</div>
                  <div style={{ fontSize: '12px', lineHeight: '1.6', color: '#374151' }}>
                    COX8a-mEmerald, COX8a-StayGold (IMM), Mito-R-GECO1 (Ca²⁺).
                  </div>
                </div>
              </div>
            )}

            {/* Q&A TAB */}
            {infoTab === 'qa' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '14px' }}>❓ Questions & Answers</div>
                {[
                  { q: "What's the Ca²⁺ flash?", a: "Class I pearling is triggered by calcium influx. The green flash shows when Ca²⁺ enters the mitochondrial matrix via MCU." },
                  { q: "Why does Class II elongate?", a: "Motor proteins (kinesin/dynein) pull on the membrane, stretching the tubule before it pearls." },
                  { q: "What does the tension gauge show?", a: "When σ (membrane tension) exceeds κ/R² (bending threshold), pearling becomes energetically favorable." },
                  { q: "Do pearls stay connected?", a: "Yes! The green arrows show matrix flow continues through thin tethers. FRAP confirms >70% connectivity." }
                ].map((item, i) => (
                  <div key={i} style={{ marginBottom: '12px', padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                    <div style={{ fontSize: '12px', fontWeight: '700', color: '#1e293b', marginBottom: '6px' }}>Q: {item.q}</div>
                    <div style={{ fontSize: '11px', color: '#64748b', lineHeight: '1.5' }}>A: {item.a}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Global styles for animations */}
      <style>{`
        @keyframes pulse {
          0% { transform: translateX(-50%) scale(1); opacity: 1; }
          100% { transform: translateX(-50%) scale(1.1); opacity: 0; }
        }
      `}</style>
    </div>
  )
}
