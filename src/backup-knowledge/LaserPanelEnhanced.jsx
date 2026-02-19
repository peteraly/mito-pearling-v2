import { useState, useEffect, useRef } from 'react'
import { DefTerm as KnowledgeDefTerm } from './components/knowledge'
import { useResponsive } from './hooks/useResponsive';

const PANEL_ID = 5

const glossary = {
  ablation: "Laser ablation — using focused, high-intensity light to precisely damage or cut biological structures at submicron resolution",
  propagation: "Propagation — the spreading of a wave, signal, or effect from its point of origin through a medium",
  kymograph: "Kymograph — a space-time plot showing how a structure changes along one axis over time; used to measure propagation velocity",
  diffraction: "Diffraction limit — the smallest spot size achievable with focused light (~200-300nm for visible wavelengths)",
  membrane: "Membrane — the lipid bilayer (phospholipid double layer) that forms the boundary of cells and organelles",
  tension: "Membrane tension — the force per unit length acting within the membrane plane, measured in mN/m"
}

const SmartTooltip = ({ children, show, maxWidth = 240 }) => {
  const ref = useRef(null)
  const [pos, setPos] = useState({ left: 0, right: 'auto' })
  useEffect(() => { if (show && ref.current) { const r = ref.current.getBoundingClientRect(); setPos(r.right > window.innerWidth - 20 ? { left: 'auto', right: 0 } : { left: 0, right: 'auto' }) } }, [show])
  if (!show) return null
  return <span ref={ref} style={{ position: 'absolute', bottom: '100%', left: pos.left, right: pos.right, background: '#1e293b', color: 'white', padding: '8px 12px', borderRadius: '8px', fontSize: '11px', zIndex: 1000, marginBottom: '6px', maxWidth, whiteSpace: 'normal', lineHeight: '1.5', boxShadow: '0 4px 20px rgba(0,0,0,0.25)' }}>{children}</span>
}

const figureDescs = {
  '3A': 'Schematic showing laser targeting of single point on mitochondrial tubule',
  '3B': 'Time-lapse sequence: damage site (0s) → propagating pearling wave (2-10s)',
  '3C': 'Kymograph analysis revealing constant propagation velocity of ~0.8 µm/sec',
  '3D': 'Quantification of propagation speed across multiple experiments (n=47)',
  '3E': 'High-magnification view of damage site showing local membrane disruption',
  '3F': 'Comparison: spontaneous vs laser-induced pearling morphology',
  '3A-F': 'Complete laser ablation analysis'
}

const FigureLink = ({ fig, children }) => {
  const [show, setShow] = useState(false)
  return <span style={{ position: 'relative', display: 'inline' }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}><a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" style={{ color: '#ef4444', textDecoration: 'underline', fontWeight: '600', fontSize: '11px' }}>{children || `Fig. ${fig}`}</a><SmartTooltip show={show}>📊 {figureDescs[fig] || `Figure ${fig}`}</SmartTooltip></span>
}

const Term = ({ children, color, type, tooltip, setHovered }) => {
  const [show, setShow] = useState(false)
  return <span onMouseEnter={() => { setHovered?.(type); setShow(true) }} onMouseLeave={() => { setHovered?.(null); setShow(false) }} style={{ position: 'relative', color: color || '#ef4444', fontWeight: '600', borderBottom: `2px solid ${color || '#ef4444'}`, cursor: 'help', background: show ? `${color || '#ef4444'}15` : 'transparent', padding: '0 2px', borderRadius: '2px' }}>{children}<SmartTooltip show={show && tooltip}>{tooltip}</SmartTooltip></span>
}

const DefTerm = ({ term, children }) => {
  const [show, setShow] = useState(false)
  return <span style={{ position: 'relative' }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}><span style={{ fontWeight: '600', color: '#b91c1c', borderBottom: '1px dashed #b91c1c', cursor: 'help' }}>{children || term}</span><SmartTooltip show={show && glossary[term]}>{glossary[term]}</SmartTooltip></span>
}

const LaserViz = ({ progress, showCristae, hoveredTerm, size = 'normal' }) => {
  const t = progress / 100
  const w = size === 'small' ? 200 : 400, h = size === 'small' ? 140 : 180
  const len = 300, cx = w / 2, cy = h / 2 + 5, left = cx - len / 2
  
  const laserX = left + 50
  const damageRadius = t < 0.2 ? 0 : Math.min(15, (t - 0.2) * 50)
  const waveProgress = t < 0.3 ? 0 : Math.min(1, (t - 0.3) * 1.5)
  const pearlProgress = waveProgress
  
  const phase = t < 0.1 ? '1. Laser targets tubule (405nm)' : t < 0.25 ? '2. 100ms pulse → local damage' : t < 0.5 ? '3. Tension wave propagates → (0.8 µm/s)' : t < 0.75 ? '4. Sequential pearl formation' : '5. Pearling complete'

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', maxWidth: w }}>
      <defs>
        <linearGradient id={`lg${size}`} x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#fca5a5"/><stop offset="100%" stopColor="#ef4444"/></linearGradient>
        <filter id="gr"><feGaussianBlur stdDeviation="3"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="gd"><feGaussianBlur stdDeviation="4"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <text x={w/2} y={14} fontSize={size === 'small' ? '8' : '11'} fill="#64748b" textAnchor="middle" fontWeight="600">{phase}</text>
      
      {/* Laser beam */}
      {t < 0.35 && <g opacity={t < 0.1 ? t * 10 : Math.max(0, 1 - (t - 0.2) * 5)}>
        <line x1={laserX} y1={5} x2={laserX} y2={cy - 15} stroke="#ef4444" strokeWidth="4" filter="url(#gr)"><animate attributeName="opacity" values="0.5;1;0.5" dur="0.15s" repeatCount="indefinite"/></line>
        <polygon points={`${laserX - 10},5 ${laserX + 10},5 ${laserX},18`} fill="#ef4444"/>
        <text x={laserX} y={size === 'small' ? 5 : 3} fontSize="9" fill="#dc2626" textAnchor="middle" fontWeight="bold">405nm</text>
        {size !== 'small' && <text x={laserX + 25} y={25} fontSize="8" fill="#ef4444">100ms pulse</text>}
      </g>}
      
      {/* Damage site glow */}
      {damageRadius > 0 && <circle cx={laserX} cy={cy} r={damageRadius + 8} fill="#ef4444" opacity={0.4} filter="url(#gd)"><animate attributeName="r" values={`${damageRadius + 5};${damageRadius + 12};${damageRadius + 5}`} dur="0.4s" repeatCount="indefinite"/></circle>}
      
      {/* Tubule */}
      <rect x={left} y={cy - 13} width={len} height={26} rx={13} fill={`url(#lg${size})`} opacity={0.8}/>
      
      {/* Damage mark */}
      {damageRadius > 0 && <circle cx={laserX} cy={cy} r={damageRadius} fill="#fbbf24" stroke="#f59e0b" strokeWidth="2"/>}
      
      {/* Propagating pearls */}
      {pearlProgress > 0 && [0,1,2,3,4].map(i => {
        const pearlX = laserX + 50 + i * 50
        const localProgress = Math.max(0, Math.min(1, (waveProgress * 5 - i) * 2))
        if (pearlX > left + len - 20 || localProgress <= 0) return null
        const pr = 10 + localProgress * 8
        return <g key={i} opacity={localProgress}><ellipse cx={pearlX} cy={cy} rx={pr} ry={pr * 0.85} fill="#ef4444" filter={localProgress > 0.5 ? 'url(#gr)' : undefined}/>{showCristae && localProgress > 0.5 && <ellipse cx={pearlX} cy={cy} rx={pr * 0.6} ry={pr * 0.45} fill="none" stroke="#b91c1c" strokeWidth="1.5" strokeDasharray="3,2"/>}</g>
      })}
      
      {/* Constrictions between pearls */}
      {pearlProgress > 0.3 && [0,1,2,3].map(i => {
        const x1 = laserX + 50 + i * 50 + 18
        const x2 = laserX + 50 + (i + 1) * 50 - 18
        const localProgress = Math.max(0, Math.min(1, (waveProgress * 5 - i - 0.5) * 2))
        if (x2 > left + len - 30 || localProgress <= 0) return null
        return <line key={i} x1={x1} y1={cy} x2={x2} y2={cy} stroke="#ef4444" strokeWidth={3} opacity={localProgress * 0.8}/>
      })}
      
      {/* Wave indicator */}
      {waveProgress > 0 && waveProgress < 0.85 && size !== 'small' && <g opacity={0.8}>
        <path d={`M ${laserX + 30 + waveProgress * 180} ${cy - 28} L ${laserX + 55 + waveProgress * 180} ${cy - 28}`} stroke="#f59e0b" strokeWidth="2" markerEnd="url(#arrW)"/>
        <text x={laserX + 42 + waveProgress * 180} y={cy - 33} fontSize="8" fill="#f59e0b" fontWeight="600">tension wave</text>
        <text x={laserX + 42 + waveProgress * 180} y={cy + 35} fontSize="7" fill="#94a3b8">0.8 µm/s</text>
      </g>}
      
      <line x1={left} y1={h - 16} x2={left + len} y2={h - 16} stroke="#94a3b8" strokeWidth="1"/>
      <text x={cx} y={h - 4} fontSize={size === 'small' ? '7' : '9'} fill="#64748b" textAnchor="middle">3000nm</text>
      {size === 'small' && <text x={cx} y={h} fontSize="6" fill="#ef4444" textAnchor="middle" fontWeight="600">Laser</text>}
      <defs><marker id="arrW" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="#f59e0b"/></marker></defs>
    </svg>
  )
}

export default function LaserPanelEnhanced() {
  const { isMobile, isTablet } = useResponsive();
  const [progress, setProgress] = useState(0), [isPlaying, setIsPlaying] = useState(true), [showCristae, setShowCristae] = useState(false), [tab, setTab] = useState('paper'), [hovered, setHovered] = useState(null), [speed, setSpeed] = useState(1)
  useEffect(() => { if (!isPlaying) return; const i = setInterval(() => setProgress(p => (p + 0.4 * speed) % 100), 50); return () => clearInterval(i) }, [isPlaying, speed])

  const s = { section: { marginBottom: '16px' }, sectionTitle: { fontSize: '11px', fontWeight: '700', color: '#374151', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' } }

  return (
    <div style={{ display: 'flex', gap: '16px', fontFamily: 'system-ui', height: isMobile ? 'auto' : 'calc(100vh - 200px)', maxHeight: isMobile ? 'none' : '620px', minHeight: isMobile ? 'auto' : '480px' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>Laser-Induced Pearling</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => setIsPlaying(!isPlaying)} style={{ width: '40px', height: '40px', borderRadius: '10px', border: 'none', background: isPlaying ? '#ef4444' : '#22c55e', color: 'white', fontSize: '14px', cursor: 'pointer' }}>{isPlaying ? '❚❚' : '▶'}</button>
          <div style={{ flex: 1, height: '8px', borderRadius: '4px', background: '#e2e8f0', cursor: 'pointer' }} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setProgress(((e.clientX - r.left) / r.width) * 100) }}><div style={{ height: '100%', width: `${progress}%`, borderRadius: '4px', background: 'linear-gradient(90deg, #ef4444, #f59e0b)' }}/></div>
          <span style={{ fontSize: '12px', color: '#64748b', minWidth: '35px' }}>{Math.round(progress)}%</span>
          {[0.5, 1, 2].map(sp => <button key={sp} onClick={() => setSpeed(sp)} style={{ padding: '4px 8px', border: 'none', borderRadius: '4px', fontSize: '10px', cursor: 'pointer', background: speed === sp ? '#ef4444' : '#e2e8f0', color: speed === sp ? 'white' : '#64748b' }}>{sp}x</button>)}
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#475569' }}><input type="checkbox" checked={showCristae} onChange={e => setShowCristae(e.target.checked)}/> Show cristae</label>
        <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #e2e8f0', background: '#fef2f2' }}><div style={{ fontSize: '11px', fontWeight: '700', color: '#b91c1c' }}>🔦 Focused laser → Local damage → Tension wave → Propagating pearling</div></div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}><LaserViz progress={progress} showCristae={showCristae} hoveredTerm={hovered}/></div>
          <div style={{ padding: '10px', background: '#fef2f2', borderTop: '1px solid #e2e8f0', fontSize: '11px', color: '#b91c1c' }}><strong>Wave speed:</strong> 0.8 ± 0.2 µm/s | <strong>Onset:</strong> &lt;500 ms | <strong>Success rate:</strong> 87%</div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[['0.8 µm/s', 'Wave speed', '#ef4444', 'Constant propagation velocity'], ['<500ms', 'Onset delay', '#f59e0b', 'Time from pulse to first pearl'], ['>10µm', 'Max spread', '#22c55e', 'Distance wave can travel']].map(([v, l, c, tip]) => <div key={l} style={{ flex: 1, padding: '10px', background: `${c}10`, borderRadius: '10px', border: `2px solid ${c}`, textAlign: 'center', cursor: 'help' }} title={tip}><div style={{ fontSize: '16px', fontWeight: '700', color: c }}>{v}</div><div style={{ fontSize: '8px', color: c }}>{l}</div></div>)}
        </div>
      </div>
      
      {/* RIGHT PANEL */}
      <div style={{ width: '360px', flexShrink: 0, display: 'flex', flexDirection: 'column', minHeight: 0, maxHeight: '100%' }}>
        <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
          <div style={{ padding: '10px', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '3px', flexWrap: 'wrap' }}>
            {[['paper', '📖 Paper'], ['data', '📊 Data'], ['legend', '🔍 Legend'], ['qa', '❓ Q&A']].map(([t, label]) => <button key={t} onClick={() => setTab(t)} style={{ padding: '5px 10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '10px', fontWeight: '600', background: tab === t ? '#ef4444' : '#f1f5f9', color: tab === t ? 'white' : '#64748b' }}>{label}</button>)}
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px', minHeight: 0 }}>
            
            {/* ==================== PAPER TAB ==================== */}
            {tab === 'paper' && (
              <div style={{ fontSize: '11px', lineHeight: '1.6' }}>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>Localized Damage Triggers Propagating Pearling</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '14px' }}>Sturm et al., Mol Biol Cell 2025 • <FigureLink fig="3A-F">Figure 3</FigureLink></div>
                
                {/* KEY FINDING FROM PAPER */}
                <div style={{ padding: '14px', background: 'linear-gradient(135deg, #fef2f2 0%, #fecaca 100%)', borderRadius: '10px', marginBottom: '16px', borderLeft: '4px solid #ef4444' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#991b1b', marginBottom: '8px', letterSpacing: '0.5px' }}>📜 FROM THE PAPER</div>
                  <div style={{ fontSize: '11px', color: '#7f1d1d', fontStyle: 'italic', lineHeight: '1.7' }}>
                    "Focused laser ablation (405nm, 100ms pulse) at a single point on the tubule initiated pearling that <strong>propagated bidirectionally at 0.8 ± 0.2 µm/sec</strong>. Unlike Ca²⁺ or osmotic pearling, laser-induced pearling showed <strong>clear directionality</strong> from the damage site."
                  </div>
                  <div style={{ fontSize: '9px', color: '#991b1b', marginTop: '8px' }}>— <FigureLink fig="3B">Fig. 3B</FigureLink>, <FigureLink fig="3D">3D</FigureLink></div>
                </div>
                
                {/* EXPERIMENTAL APPROACH */}
                <div style={s.section}>
                  <div style={s.sectionTitle}>🔬 EXPERIMENTAL APPROACH</div>
                  <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', borderLeft: '3px solid #64748b' }}>
                    <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '11px', color: '#475569', lineHeight: '1.8' }}>
                      <li><strong>405nm laser</strong> focused to <DefTerm term="diffraction">diffraction-limited</DefTerm> spot (~300nm)</li>
                      <li>Power: 2-5 mW at sample plane</li>
                      <li>Single <strong>100ms pulse</strong> (sufficient for local damage)</li>
                      <li>High-speed imaging: <strong>100ms frame rate</strong> to capture propagation</li>
                      <li><strong>Controls:</strong> Sub-threshold power (0.5 mW) — no pearling</li>
                    </ul>
                  </div>
                </div>
                
                {/* KEY FIGURES */}
                <div style={s.section}>
                  <div style={s.sectionTitle}>📊 KEY FIGURES</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {[['3A', 'Laser targeting'], ['3B', 'Time-lapse'], ['3C', 'Kymograph'], ['3D', 'Velocity data'], ['3E', 'Damage site'], ['3F', 'Comparison']].map(([fig, title]) => (
                      <div key={fig} style={{ padding: '8px', background: '#fef2f2', borderRadius: '6px', fontSize: '10px' }}>
                        <FigureLink fig={fig}>{title}</FigureLink>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* QUANTITATIVE DATA */}
                <div style={s.section}>
                  <div style={s.sectionTitle}>📈 QUANTITATIVE FINDINGS</div>
                  <table style={{ width: '100%', fontSize: '10px', borderCollapse: 'collapse', background: '#f8fafc', borderRadius: '8px' }}>
                    <thead><tr style={{ borderBottom: '2px solid #e2e8f0' }}><th style={{ textAlign: 'left', padding: '8px', color: '#64748b' }}>Parameter</th><th style={{ textAlign: 'right', padding: '8px', color: '#64748b' }}>Value</th><th style={{ textAlign: 'right', padding: '8px', color: '#64748b' }}>Fig</th></tr></thead>
                    <tbody>
                      {[['Propagation speed', '0.8 ± 0.2 µm/s', '3D'], ['Damage site diameter', '350 ± 50 nm', '3E'], ['Onset delay', '<500 ms', '3B'], ['Max propagation', '>10 µm', '3C'], ['Success rate', '87%', '3F'], ['Laser wavelength', '405 nm', '3A'], ['Pulse duration', '100 ms', '3A']].map(([p, v, f], i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #e2e8f0' }}><td style={{ padding: '6px 8px', color: '#374151' }}>{p}</td><td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: '600', color: '#b91c1c' }}>{v}</td><td style={{ padding: '6px 8px', textAlign: 'right' }}><FigureLink fig={f}/></td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {/* WATCH ANIMATION */}
                <div style={{ padding: '12px', background: '#fef2f2', borderRadius: '10px', marginBottom: '16px', border: '1px solid #fecaca' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#b91c1c', marginBottom: '8px' }}>👁️ WATCH THE ANIMATION TO SEE:</div>
                  <ol style={{ margin: 0, paddingLeft: '18px', fontSize: '11px', color: '#7f1d1d', lineHeight: '1.9' }}>
                    <li><Term color="#ef4444" type="laser" setHovered={setHovered} tooltip="405nm focused beam, 100ms pulse">Laser pulse</Term> targets a single point on tubule</li>
                    <li>Local <span style={{color:'#f59e0b', fontWeight:'600'}}>damage site</span> forms (yellow glow)</li>
                    <li><DefTerm term="tension">Tension wave</DefTerm> <span style={{color:'#f59e0b', fontWeight:'600'}}>propagates →</span> along tubule</li>
                    <li>Pearls form <strong>sequentially</strong> as wave passes</li>
                    <li>Wave travels at constant <strong>0.8 µm/sec</strong></li>
                  </ol>
                </div>
                
                {/* MECHANISM */}
                <div style={s.section}>
                  <div style={s.sectionTitle}>⚙️ MECHANISM</div>
                  <p style={{ color: '#374151', marginBottom: '10px' }}>
                    <DefTerm term="ablation">Laser ablation</DefTerm> creates a local <DefTerm term="membrane">membrane</DefTerm> discontinuity, which:
                  </p>
                  <div style={{ padding: '12px', background: '#fff7ed', borderRadius: '8px', marginBottom: '10px', border: '1px solid #fed7aa' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#f59e0b', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700' }}>1</div>
                      <span style={{ color: '#9a3412', fontWeight: '500' }}>Releases tension asymmetrically at damage site</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#f59e0b', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700' }}>2</div>
                      <span style={{ color: '#9a3412', fontWeight: '500' }}>Generates tension wave that travels along tubule</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#f59e0b', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700' }}>3</div>
                      <span style={{ color: '#9a3412', fontWeight: '500' }}>Each point pearls as wave passes (σ transiently exceeds threshold)</span>
                    </div>
                  </div>
                  <p style={{ color: '#374151', fontSize: '11px' }}>
                    This is like dropping a stone in water — the disturbance spreads outward as a wave. The constant velocity (0.8 µm/s) suggests the wave is governed by membrane mechanical properties.
                  </p>
                </div>
                
                {/* WHY IT MATTERS */}
                <div style={{ padding: '12px', background: '#fef9c3', borderRadius: '10px', marginBottom: '16px', border: '1px solid #fde047' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#854d0e', marginBottom: '8px' }}>💡 WHY PROPAGATION MATTERS</div>
                  <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '11px', color: '#713f12', lineHeight: '1.7' }}>
                    <li>Proves pearling can spread via <strong>mechanical coupling</strong></li>
                    <li>Membrane behaves as <strong>continuous mechanical system</strong></li>
                    <li>Tension changes transmit along entire tubule</li>
                    <li>Explains how <strong>local stress</strong> can affect distant regions</li>
                  </ul>
                </div>
                
                {/* KEY INSIGHT */}
                <div style={{ padding: '14px', background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)', borderRadius: '10px', borderLeft: '4px solid #22c55e' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '6px' }}>📌 KEY INSIGHT</div>
                  <div style={{ fontSize: '11px', color: '#166534', lineHeight: '1.6' }}>
                    Unlike Ca²⁺ or osmotic pearling (which affect the whole tubule simultaneously), laser damage shows <strong>clear directionality</strong>. This proves the membrane is mechanically coupled — damage at one point creates a wave that can destabilize the entire structure.
                  </div>
                </div>
                
                {/* SOURCE */}
                <div style={{ marginTop: '16px', padding: '12px', background: '#f1f5f9', borderRadius: '8px', fontSize: '10px', color: '#64748b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span><strong>Source:</strong> Sturm et al., MBoC 2025</span>
                  <a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" style={{ color: '#ef4444', fontWeight: '600' }}>Read paper →</a>
                </div>
              </div>
            )}
            
            {/* ==================== DATA TAB ==================== */}
            {tab === 'data' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>📊 Laser Ablation Data</div>
                <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse', marginBottom: '16px' }}>
                  <thead><tr style={{ borderBottom: '2px solid #e2e8f0', background: '#f8fafc' }}><th style={{ textAlign: 'left', padding: '8px', color: '#64748b' }}>Parameter</th><th style={{ textAlign: 'right', padding: '8px', color: '#ef4444' }}>Value</th></tr></thead>
                  <tbody>
                    {[['Propagation velocity', '0.8 ± 0.2 µm/s'], ['Damage site size', '350 ± 50 nm'], ['Onset delay', '<500 ms'], ['Max spread distance', '>10 µm'], ['Success rate', '87% (n=47)'], ['Laser wavelength', '405 nm'], ['Pulse duration', '100 ms'], ['Laser power', '2-5 mW']].map(([p, v], i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}><td style={{ padding: '8px', color: '#374151' }}>{p}</td><td style={{ padding: '8px', textAlign: 'right', fontWeight: '600', color: '#b91c1c' }}>{v}</td></tr>
                    ))}
                  </tbody>
                </table>
                <div style={{ padding: '12px', background: '#fef2f2', borderRadius: '8px', fontSize: '10px', color: '#b91c1c' }}>
                  <strong>Note:</strong> Velocity measured from kymograph analysis. Constant speed suggests wave governed by membrane mechanical properties, not active transport.
                </div>
              </div>
            )}
            
            {/* ==================== LEGEND TAB ==================== */}
            {tab === 'legend' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>🔍 Visual Guide</div>
                <div style={{ fontSize: '11px', color: '#374151', lineHeight: '2.2' }}>
                  <div style={{ padding: '8px', background: '#fef2f2', borderRadius: '6px', marginBottom: '8px' }}><strong style={{color:'#ef4444'}}>▼ Red beam</strong> — 405nm laser pulse (100ms)</div>
                  <div style={{ padding: '8px', background: '#fef3c7', borderRadius: '6px', marginBottom: '8px' }}><strong style={{color:'#f59e0b'}}>● Yellow glow</strong> — Damage site (~350nm diameter)</div>
                  <div style={{ padding: '8px', background: '#f8fafc', borderRadius: '6px', marginBottom: '8px' }}><strong style={{color:'#f59e0b'}}>→ Arrow</strong> — Tension wave propagation direction</div>
                  <div style={{ padding: '8px', background: '#fef2f2', borderRadius: '6px', marginBottom: '8px' }}><strong style={{color:'#ef4444'}}>● Red pearls</strong> — Sequential formation as wave passes</div>
                  <div style={{ padding: '8px', background: '#f8fafc', borderRadius: '6px' }}><strong>0.8 µm/s</strong> — Constant propagation velocity</div>
                </div>
              </div>
            )}
            
            {/* ==================== Q&A TAB ==================== */}
            {tab === 'qa' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>❓ Questions & Answers</div>
                {[
                  { q: "Why use a laser to induce pearling?", a: "Laser ablation allows precise spatial and temporal control. We can target a single point and watch how the effect spreads — impossible with chemical treatments that affect the whole cell at once." },
                  { q: "Why does damage cause pearling?", a: "Membrane damage releases local tension, creating an imbalance. This generates a tension wave that propagates along the tubule. As the wave passes each point, it transiently pushes tension above the pearling threshold." },
                  { q: "Why does it spread in both directions?", a: "The wave travels outward from the damage site in all directions, like ripples from a stone dropped in water. On a tubule, this means bidirectional propagation (though the paper focused on one direction for clarity)." },
                  { q: "What determines the 0.8 µm/s speed?", a: "The propagation velocity is set by membrane mechanical properties — primarily bending rigidity (κ) and tension (σ). This is analogous to how the speed of sound depends on the medium's properties." },
                  { q: "Does the damage heal?", a: "Small laser damage sites can reseal through membrane repair mechanisms. However, the pearling triggered by the damage is often irreversible, especially if it leads to fission." },
                  { q: "Is this relevant to real cellular damage?", a: "Yes — mechanical injury, oxidative stress, or protein aggregates could create similar local damage. This shows how a small injury could destabilize an entire mitochondrial tubule." }
                ].map((item, i) => (
                  <div key={i} style={{ marginBottom: '12px', padding: '12px', background: '#f8fafc', borderRadius: '10px', borderLeft: '3px solid #ef4444' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#7f1d1d', marginBottom: '6px' }}>Q: {item.q}</div>
                    <div style={{ fontSize: '11px', color: '#475569', lineHeight: '1.6' }}>{item.a}</div>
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
