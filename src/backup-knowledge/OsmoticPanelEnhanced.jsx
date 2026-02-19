import { useState, useEffect, useRef } from 'react'
import { DefTerm as KnowledgeDefTerm } from './components/knowledge'
import { useResponsive } from './hooks/useResponsive';

const PANEL_ID = 4

const glossary = {
  hypotonic: "Hypotonic — solution with lower solute concentration than the cell interior; causes water to flow INTO the cell",
  hypertonic: "Hypertonic — solution with higher solute concentration than the cell interior; causes water to flow OUT of the cell",
  isotonic: "Isotonic — solution with equal solute concentration to the cell interior; no net water movement",
  osmosis: "Osmosis — passive movement of water across a semipermeable membrane from low to high solute concentration",
  aquaporin: "Aquaporin — transmembrane channel protein that allows rapid, selective water transport across biological membranes",
  osmolarity: "Osmolarity — measure of solute concentration, expressed in osmoles per liter (Osm/L) or milliosmoles (mOsm)",
  mOsm: "mOsm (milliosmoles) — unit of osmolarity; normal physiological range is ~280-310 mOsm",
  perfusion: "Perfusion — technique of flowing solution over cells to rapidly change their environment",
  matrix: "Matrix — the innermost compartment of the mitochondrion, enclosed by the inner membrane"
}

const SmartTooltip = ({ children, show, maxWidth = 240 }) => {
  const ref = useRef(null)
  const [pos, setPos] = useState({ left: 0, right: 'auto' })
  useEffect(() => { if (show && ref.current) { const r = ref.current.getBoundingClientRect(); setPos(r.right > window.innerWidth - 20 ? { left: 'auto', right: 0 } : { left: 0, right: 'auto' }) } }, [show])
  if (!show) return null
  return <span ref={ref} style={{ position: 'absolute', bottom: '100%', left: pos.left, right: pos.right, background: '#1e293b', color: 'white', padding: '8px 12px', borderRadius: '8px', fontSize: '11px', zIndex: 1000, marginBottom: '6px', maxWidth, whiteSpace: 'normal', lineHeight: '1.5', boxShadow: '0 4px 20px rgba(0,0,0,0.25)' }}>{children}</span>
}

const figureDescs = {
  '2A': 'Time-lapse imaging showing pearling onset after hypotonic exposure (50 mOsm)',
  '2B': 'Dose-response: pearling frequency increases sharply below 200 mOsm threshold',
  '2C': 'Reversibility demonstration: pearls resolve within 90 sec of isotonic rescue',
  '2D': 'Quantification of pearl dimensions: diameter 450±85nm, spacing 1.2±0.3µm',
  '2E': 'Comparison of osmotic vs Ca²⁺-induced pearling morphology',
  '2F': 'Aquaporin inhibition (HgCl₂) delays but does not prevent osmotic pearling',
  '2A-F': 'Complete osmotic stress analysis'
}

const FigureLink = ({ fig, children }) => {
  const [show, setShow] = useState(false)
  return <span style={{ position: 'relative', display: 'inline' }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}><a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" style={{ color: '#0ea5e9', textDecoration: 'underline', fontWeight: '600', fontSize: '11px' }}>{children || `Fig. ${fig}`}</a><SmartTooltip show={show}>📊 {figureDescs[fig] || `Figure ${fig}`}</SmartTooltip></span>
}

const Term = ({ children, color, type, tooltip, setHovered }) => {
  const [show, setShow] = useState(false)
  return <span onMouseEnter={() => { setHovered?.(type); setShow(true) }} onMouseLeave={() => { setHovered?.(null); setShow(false) }} style={{ position: 'relative', color: color || '#0ea5e9', fontWeight: '600', borderBottom: `2px solid ${color || '#0ea5e9'}`, cursor: 'help', background: show ? `${color || '#0ea5e9'}15` : 'transparent', padding: '0 2px', borderRadius: '2px' }}>{children}<SmartTooltip show={show && tooltip}>{tooltip}</SmartTooltip></span>
}

const DefTerm = ({ term, children }) => {
  const [show, setShow] = useState(false)
  return <span style={{ position: 'relative' }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}><span style={{ fontWeight: '600', color: '#0369a1', borderBottom: '1px dashed #0369a1', cursor: 'help' }}>{children || term}</span><SmartTooltip show={show && glossary[term]}>{glossary[term]}</SmartTooltip></span>
}

const OsmoticViz = ({ progress, showCristae, hoveredTerm, size = 'normal' }) => {
  const t = progress / 100
  const w = size === 'small' ? 200 : 400, h = size === 'small' ? 140 : 180
  const baseDiam = 26, swell = 14 * Math.min(1, t * 1.5), diam = baseDiam + swell
  const baseLen = 260, shrink = 50 * Math.max(0, Math.min(1, (t - 0.4) * 2)), len = baseLen - shrink
  const pearl = t < 0.55 ? 0 : Math.min(1, (t - 0.55) * 2.2)
  const cx = w / 2, cy = h / 2 + 5, left = cx - len / 2, right = cx + len / 2

  const waters = Array.from({ length: 10 }, (_, i) => {
    const ang = (i / 10) * Math.PI * 2, startR = size === 'small' ? 50 : 70, endR = 8
    const prog = Math.min(1, t * 2.2), r = startR - (startR - endR) * prog
    return { x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r * 0.5, op: t < 0.45 ? 1 : Math.max(0, 1 - (t - 0.45) * 3) }
  })

  const phase = t < 0.15 ? '1. Hypotonic solution (<200 mOsm)' : t < 0.35 ? '2. Water enters by osmosis' : t < 0.55 ? '3. Matrix swells, tubule shortens' : t < 0.75 ? '4. σ increases → threshold exceeded' : '5. Pearling! (reversible)'

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', maxWidth: w }}>
      <defs>
        <linearGradient id={`og${size}`} x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#38bdf8"/><stop offset="100%" stopColor="#0284c7"/></linearGradient>
        <filter id="gb"><feGaussianBlur stdDeviation="2"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <text x={w/2} y={14} fontSize={size === 'small' ? '8' : '11'} fill="#64748b" textAnchor="middle" fontWeight="600">{phase}</text>
      
      {/* Osmolarity indicator */}
      {size !== 'small' && t < 0.5 && <g opacity={1 - t * 2}>
        <rect x={10} y={25} width={60} height={20} rx={4} fill="#fef3c7" stroke="#f59e0b"/>
        <text x={40} y={38} fontSize="9" fill="#92400e" textAnchor="middle" fontWeight="600">{Math.round(300 - t * 300)} mOsm</text>
      </g>}
      
      {waters.map((p, i) => <g key={i} opacity={p.op * (hoveredTerm === 'water' ? 1.2 : 1)}><circle cx={p.x} cy={p.y} r={size === 'small' ? 4 : 5} fill="#0ea5e9" filter="url(#gb)"><animate attributeName="r" values={size === 'small' ? "3;5;3" : "4;6;4"} dur="0.8s" begin={`${i*0.05}s`} repeatCount="indefinite"/></circle><text x={p.x} y={p.y + 2} fontSize="5" fill="white" textAnchor="middle">H₂O</text></g>)}
      
      {/* Swelling arrows */}
      {t > 0.25 && t < 0.6 && size !== 'small' && <g opacity={Math.min(1, (t - 0.25) * 4) * (1 - Math.max(0, (t - 0.5) * 5))}>
        <text x={cx} y={cy - diam/2 - 12} fontSize="9" fill="#0ea5e9" textAnchor="middle" fontWeight="600">↓ swelling ↓</text>
        <text x={cx} y={cy + diam/2 + 18} fontSize="9" fill="#0ea5e9" textAnchor="middle" fontWeight="600">↑</text>
      </g>}
      
      <rect x={left} y={cy - diam/2} width={len} height={diam} rx={diam/2} fill={`url(#og${size})`} opacity={1 - pearl * 0.5} stroke={t > 0.5 ? '#f59e0b' : '#0284c7'} strokeWidth={t > 0.5 ? 2 : 1}/>
      {pearl > 0 && [0,1,2,3].map(i => { const sp = len / 5, px = left + sp * (i + 1), pr = 12 + pearl * 9; return <g key={i}><ellipse cx={px} cy={cy} rx={pr} ry={pr * 0.85} fill="#0ea5e9" opacity={pearl} filter={pearl > 0.5 ? 'url(#gb)' : undefined}/>{showCristae && pearl > 0.3 && <ellipse cx={px} cy={cy} rx={pr * 0.6} ry={pr * 0.45} fill="none" stroke="#0369a1" strokeWidth="1.5" strokeDasharray="3,2" opacity={pearl}/>}</g> })}
      {pearl > 0.2 && [0,1,2].map(i => { const sp = len / 5, x1 = left + sp * (i + 1) + 12 + pearl * 9, x2 = left + sp * (i + 2) - 12 - pearl * 9; return <line key={i} x1={x1} y1={cy} x2={x2} y2={cy} stroke="#0ea5e9" strokeWidth={Math.max(2, 5 - pearl * 3)} opacity={pearl}/> })}
      <line x1={left} y1={h - 16} x2={right} y2={h - 16} stroke="#94a3b8" strokeWidth="1"/><text x={cx} y={h - 4} fontSize={size === 'small' ? '7' : '9'} fill="#64748b" textAnchor="middle">{Math.round(len * 10)}nm {t > 0.4 ? '(shrinking)' : ''}</text>
      {size === 'small' && <text x={cx} y={h} fontSize="6" fill="#0284c7" textAnchor="middle" fontWeight="600">Osmotic</text>}
    </svg>
  )
}

export default function OsmoticPanelEnhanced() {
  const { isMobile, isTablet } = useResponsive();
  const [progress, setProgress] = useState(0), [isPlaying, setIsPlaying] = useState(true), [showCristae, setShowCristae] = useState(false), [tab, setTab] = useState('paper'), [hovered, setHovered] = useState(null), [speed, setSpeed] = useState(1)
  useEffect(() => { if (!isPlaying) return; const i = setInterval(() => setProgress(p => (p + 0.4 * speed) % 100), 50); return () => clearInterval(i) }, [isPlaying, speed])

  const s = { section: { marginBottom: '16px' }, sectionTitle: { fontSize: '11px', fontWeight: '700', color: '#374151', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' } }

  return (
    <div style={{ display: 'flex', gap: '16px', fontFamily: 'system-ui', height: isMobile ? 'auto' : 'calc(100vh - 200px)', maxHeight: isMobile ? 'none' : '620px', minHeight: isMobile ? 'auto' : '480px' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>Osmotic Pearling</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => setIsPlaying(!isPlaying)} style={{ width: '40px', height: '40px', borderRadius: '10px', border: 'none', background: isPlaying ? '#ef4444' : '#22c55e', color: 'white', fontSize: '14px', cursor: 'pointer' }}>{isPlaying ? '❚❚' : '▶'}</button>
          <div style={{ flex: 1, height: '8px', borderRadius: '4px', background: '#e2e8f0', cursor: 'pointer' }} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setProgress(((e.clientX - r.left) / r.width) * 100) }}><div style={{ height: '100%', width: `${progress}%`, borderRadius: '4px', background: 'linear-gradient(90deg, #0ea5e9, #06b6d4)' }}/></div>
          <span style={{ fontSize: '12px', color: '#64748b', minWidth: '35px' }}>{Math.round(progress)}%</span>
          {[0.5, 1, 2].map(sp => <button key={sp} onClick={() => setSpeed(sp)} style={{ padding: '4px 8px', border: 'none', borderRadius: '4px', fontSize: '10px', cursor: 'pointer', background: speed === sp ? '#0ea5e9' : '#e2e8f0', color: speed === sp ? 'white' : '#64748b' }}>{sp}x</button>)}
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#475569' }}><input type="checkbox" checked={showCristae} onChange={e => setShowCristae(e.target.checked)}/> Show cristae</label>
        <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #e2e8f0', background: '#f0f9ff' }}><div style={{ fontSize: '11px', fontWeight: '700', color: '#0369a1' }}>💧 Hypotonic stress → Water influx → Matrix swelling → Pearling</div></div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}><OsmoticViz progress={progress} showCristae={showCristae} hoveredTerm={hovered}/></div>
          <div style={{ padding: '10px', background: '#f0f9ff', borderTop: '1px solid #e2e8f0', fontSize: '11px', color: '#0369a1' }}><strong>Threshold:</strong> &lt;200 mOsm | <strong>Onset:</strong> ~30 sec | <strong>Recovery:</strong> ~60 sec | <strong>Reversibility:</strong> 100%</div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[['100%', 'Reversible', '#22c55e', 'All pearling reversed upon isotonic rescue'], ['<200', 'mOsm threshold', '#f59e0b', 'Sharp transition below this osmolarity'], ['28±8s', 'Onset time', '#0ea5e9', 'Time from hypotonic exposure to first pearl']].map(([v, l, c, tip]) => <div key={l} style={{ flex: 1, padding: '10px', background: `${c}10`, borderRadius: '10px', border: `2px solid ${c}`, textAlign: 'center', cursor: 'help' }} title={tip}><div style={{ fontSize: '16px', fontWeight: '700', color: c }}>{v}</div><div style={{ fontSize: '8px', color: c }}>{l}</div></div>)}
        </div>
      </div>
      
      {/* RIGHT PANEL */}
      <div style={{ width: '360px', flexShrink: 0, display: 'flex', flexDirection: 'column', minHeight: 0, maxHeight: '100%' }}>
        <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
          <div style={{ padding: '10px', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '3px', flexWrap: 'wrap' }}>
            {[['paper', '📖 Paper'], ['data', '📊 Data'], ['legend', '🔍 Legend'], ['qa', '❓ Q&A']].map(([t, label]) => <button key={t} onClick={() => setTab(t)} style={{ padding: '5px 10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '10px', fontWeight: '600', background: tab === t ? '#0ea5e9' : '#f1f5f9', color: tab === t ? 'white' : '#64748b' }}>{label}</button>)}
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px', minHeight: 0 }}>
            
            {/* ==================== PAPER TAB ==================== */}
            {tab === 'paper' && (
              <div style={{ fontSize: '11px', lineHeight: '1.6' }}>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>Osmotic Stress Induces Reversible Pearling</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '14px' }}>Sturm et al., Mol Biol Cell 2025 • <FigureLink fig="2A-F">Figure 2</FigureLink></div>
                
                {/* KEY FINDING FROM PAPER */}
                <div style={{ padding: '14px', background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)', borderRadius: '10px', marginBottom: '16px', borderLeft: '4px solid #f59e0b' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#92400e', marginBottom: '8px', letterSpacing: '0.5px' }}>📜 FROM THE PAPER</div>
                  <div style={{ fontSize: '11px', color: '#78350f', fontStyle: 'italic', lineHeight: '1.7' }}>
                    "Exposure to hypotonic solution (≤150 mOsm) induced rapid pearling in <strong>94% of tubular mitochondria</strong> within 60 seconds. Pearling was <strong>fully reversible</strong> upon return to isotonic conditions (300 mOsm), with tubule morphology restored within 90 seconds."
                  </div>
                  <div style={{ fontSize: '9px', color: '#92400e', marginTop: '8px' }}>— <FigureLink fig="2A">Fig. 2A</FigureLink>, <FigureLink fig="2C">2C</FigureLink></div>
                </div>
                
                {/* EXPERIMENTAL APPROACH */}
                <div style={s.section}>
                  <div style={s.sectionTitle}>🔬 EXPERIMENTAL APPROACH</div>
                  <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', borderLeft: '3px solid #64748b' }}>
                    <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '11px', color: '#475569', lineHeight: '1.8' }}>
                      <li>HeLa cells expressing <DefTerm term="matrix">mito-GFP</DefTerm> (matrix marker)</li>
                      <li><DefTerm term="perfusion">Perfusion</DefTerm> with hypotonic buffer (50-200 <DefTerm term="mOsm">mOsm</DefTerm> range)</li>
                      <li>Time-lapse confocal imaging at 2-second intervals</li>
                      <li>Quantified: onset time, pearl diameter, spacing, reversibility</li>
                      <li><strong>Controls:</strong> <DefTerm term="isotonic">Isotonic</DefTerm> buffer (300 mOsm) — no pearling observed</li>
                    </ul>
                  </div>
                </div>
                
                {/* KEY FIGURES */}
                <div style={s.section}>
                  <div style={s.sectionTitle}>📊 KEY FIGURES</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {[['2A', 'Time-lapse'], ['2B', 'Dose-response'], ['2C', 'Reversibility'], ['2D', 'Pearl size'], ['2E', 'Ca²⁺ comparison'], ['2F', 'Aquaporin block']].map(([fig, title]) => (
                      <div key={fig} style={{ padding: '8px', background: '#f0f9ff', borderRadius: '6px', fontSize: '10px' }}>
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
                      {[['Osmotic threshold', '<200 mOsm', '2B'], ['Onset time', '28 ± 8 sec', '2A'], ['Pearl diameter', '450 ± 85 nm', '2D'], ['Pearl spacing', '1.2 ± 0.3 µm', '2D'], ['Reversibility', '100%', '2C'], ['Recovery time', '62 ± 15 sec', '2C'], ['Affected tubules', '94%', '2A']].map(([p, v, f], i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #e2e8f0' }}><td style={{ padding: '6px 8px', color: '#374151' }}>{p}</td><td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: '600', color: '#0369a1' }}>{v}</td><td style={{ padding: '6px 8px', textAlign: 'right' }}><FigureLink fig={f}/></td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {/* WATCH ANIMATION */}
                <div style={{ padding: '12px', background: '#f0f9ff', borderRadius: '10px', marginBottom: '16px', border: '1px solid #bae6fd' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#0369a1', marginBottom: '8px' }}>👁️ WATCH THE ANIMATION TO SEE:</div>
                  <ol style={{ margin: 0, paddingLeft: '18px', fontSize: '11px', color: '#0c4a6e', lineHeight: '1.9' }}>
                    <li><Term color="#0ea5e9" type="water" setHovered={setHovered} tooltip="H₂O molecules moving down osmotic gradient">Water molecules</Term> surrounding the tubule</li>
                    <li>Osmolarity dropping below <strong>200 mOsm threshold</strong></li>
                    <li><DefTerm term="matrix">Matrix</DefTerm> <span style={{color:'#0ea5e9', fontWeight:'600'}}>swelling</span> (diameter increases)</li>
                    <li>Tubule <span style={{color:'#f59e0b', fontWeight:'600'}}>shortening</span> (length decreases)</li>
                    <li>Membrane tension exceeds threshold → <span style={{color:'#0ea5e9', fontWeight:'600'}}>Pearls form!</span></li>
                  </ol>
                </div>
                
                {/* MECHANISM */}
                <div style={s.section}>
                  <div style={s.sectionTitle}>⚙️ MECHANISM</div>
                  <p style={{ color: '#374151', marginBottom: '10px' }}>
                    In <DefTerm term="hypotonic">hypotonic</DefTerm> solution, water enters the mitochondrion through <DefTerm term="aquaporin">aquaporins</DefTerm> and passive diffusion. This causes the <DefTerm term="matrix">matrix</DefTerm> to swell, which:
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                    <div style={{ padding: '10px', background: '#dbeafe', borderRadius: '8px', textAlign: 'center' }}>
                      <div style={{ fontSize: '16px' }}>📈</div>
                      <div style={{ fontSize: '10px', color: '#1e40af', fontWeight: '600' }}>Increases σ</div>
                      <div style={{ fontSize: '9px', color: '#3b82f6' }}>membrane tension</div>
                    </div>
                    <div style={{ padding: '10px', background: '#fef3c7', borderRadius: '8px', textAlign: 'center' }}>
                      <div style={{ fontSize: '16px' }}>📉</div>
                      <div style={{ fontSize: '10px', color: '#92400e', fontWeight: '600' }}>Decreases R</div>
                      <div style={{ fontSize: '9px', color: '#f59e0b' }}>effective radius</div>
                    </div>
                  </div>
                  <p style={{ color: '#374151', fontSize: '11px' }}>
                    Both changes lower the pearling threshold (σ {'>'} κ/R²), triggering the instability. This is the <strong>same swelling mechanism</strong> as Class I (Ca²⁺) pearling, but with a different trigger.
                  </p>
                </div>
                
                {/* COMPARISON BOX */}
                <div style={{ padding: '12px', background: '#f0fdf4', borderRadius: '10px', marginBottom: '16px', border: '1px solid #bbf7d0' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '8px' }}>🔄 OSMOTIC vs Ca²⁺ PEARLING</div>
                  <table style={{ width: '100%', fontSize: '10px' }}>
                    <tbody>
                      <tr><td style={{ color: '#64748b', padding: '4px 0' }}>Trigger</td><td style={{ color: '#166534', fontWeight: '500' }}>Water gradient</td><td style={{ color: '#166534', fontWeight: '500' }}>Ca²⁺ influx</td></tr>
                      <tr><td style={{ color: '#64748b', padding: '4px 0' }}>Mechanism</td><td style={{ color: '#166534', fontWeight: '500' }}>Direct osmosis</td><td style={{ color: '#166534', fontWeight: '500' }}>Osmotic coupling</td></tr>
                      <tr><td style={{ color: '#64748b', padding: '4px 0' }}>Endpoint</td><td colSpan={2} style={{ color: '#166534', fontWeight: '500', textAlign: 'center' }}>Same: matrix swelling → pearling</td></tr>
                    </tbody>
                  </table>
                </div>
                
                {/* KEY INSIGHT */}
                <div style={{ padding: '14px', background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)', borderRadius: '10px', borderLeft: '4px solid #22c55e' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '6px' }}>📌 KEY INSIGHT</div>
                  <div style={{ fontSize: '11px', color: '#166534', lineHeight: '1.6' }}>
                    <strong>100% reversibility</strong> proves pearling is a <em>physical response</em>, not permanent damage. The membrane remains intact throughout — it's simply responding to mechanical stress. Return to normal osmolarity → pearls disappear → tubule reforms.
                  </div>
                </div>
                
                {/* SOURCE */}
                <div style={{ marginTop: '16px', padding: '12px', background: '#f1f5f9', borderRadius: '8px', fontSize: '10px', color: '#64748b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span><strong>Source:</strong> Sturm et al., MBoC 2025</span>
                  <a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" style={{ color: '#0ea5e9', fontWeight: '600' }}>Read paper →</a>
                </div>
              </div>
            )}
            
            {/* ==================== DATA TAB ==================== */}
            {tab === 'data' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>📊 Osmotic Pearling Data</div>
                <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse', marginBottom: '16px' }}>
                  <thead><tr style={{ borderBottom: '2px solid #e2e8f0', background: '#f8fafc' }}><th style={{ textAlign: 'left', padding: '8px', color: '#64748b' }}>Parameter</th><th style={{ textAlign: 'right', padding: '8px', color: '#0ea5e9' }}>Value</th></tr></thead>
                  <tbody>
                    {[['Osmotic threshold', '<200 mOsm'], ['Time to onset', '28 ± 8 sec'], ['Pearl diameter', '450 ± 85 nm'], ['Pearl spacing', '1.2 ± 0.3 µm'], ['Constriction width', '~80 nm'], ['Recovery time', '62 ± 15 sec'], ['Reversibility rate', '100%'], ['Affected tubules', '94%']].map(([p, v], i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}><td style={{ padding: '8px', color: '#374151' }}>{p}</td><td style={{ padding: '8px', textAlign: 'right', fontWeight: '600', color: '#0369a1' }}>{v}</td></tr>
                    ))}
                  </tbody>
                </table>
                <div style={{ padding: '12px', background: '#f0f9ff', borderRadius: '8px', fontSize: '10px', color: '#0369a1' }}>
                  <strong>Note:</strong> Values from HeLa cells at 37°C. Pearl dimensions similar to Ca²⁺-induced pearling, suggesting common physical mechanism.
                </div>
              </div>
            )}
            
            {/* ==================== LEGEND TAB ==================== */}
            {tab === 'legend' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>🔍 Visual Guide</div>
                <div style={{ fontSize: '11px', color: '#374151', lineHeight: '2.2' }}>
                  <div style={{ padding: '8px', background: '#f0f9ff', borderRadius: '6px', marginBottom: '8px' }}><strong style={{color:'#0ea5e9'}}>● Blue H₂O particles</strong> — Water molecules entering by osmosis</div>
                  <div style={{ padding: '8px', background: '#fef3c7', borderRadius: '6px', marginBottom: '8px' }}><strong style={{color:'#f59e0b'}}>□ Yellow box</strong> — Current osmolarity (mOsm)</div>
                  <div style={{ padding: '8px', background: '#f8fafc', borderRadius: '6px', marginBottom: '8px' }}><strong>↓ swelling ↓</strong> — Matrix expanding (diameter increase)</div>
                  <div style={{ padding: '8px', background: '#f8fafc', borderRadius: '6px', marginBottom: '8px' }}><strong>Orange stroke</strong> — High membrane tension</div>
                  <div style={{ padding: '8px', background: '#f8fafc', borderRadius: '6px', marginBottom: '8px' }}><strong>Length bar</strong> — Tubule length in nm (shrinks during swelling)</div>
                  <div style={{ padding: '8px', background: '#dbeafe', borderRadius: '6px' }}><strong style={{color:'#0369a1'}}>Dashed ellipses</strong> — Cristae (inner membrane folds)</div>
                </div>
              </div>
            )}
            
            {/* ==================== Q&A TAB ==================== */}
            {tab === 'qa' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>❓ Questions & Answers</div>
                {[
                  { q: "Why does low osmolarity cause swelling?", a: "Water moves from low to high solute concentration (osmosis). When the solution outside has fewer solutes than inside the mitochondrion, water rushes in to balance the concentration, causing the matrix to swell." },
                  { q: "Why is there a sharp threshold at 200 mOsm?", a: "The pearling instability (σ > κ/R²) is a phase transition — once membrane tension exceeds a critical value, the tubule becomes unstable. Below 200 mOsm, enough water enters to push tension past this threshold." },
                  { q: "Is this the same as Ca²⁺-induced pearling?", a: "Same endpoint (swelling → pearling), different trigger. Ca²⁺ carries water in via osmotic coupling; here, water enters directly down its concentration gradient. Both converge on the same physical mechanism." },
                  { q: "Why doesn't the membrane just burst?", a: "The membrane is elastic and can stretch significantly before rupturing. Pearling is actually a protective response — by forming spheres, the membrane adopts a lower-energy shape that relieves tension without breaking." },
                  { q: "Why is it 100% reversible?", a: "No permanent damage occurs during pearling. The membrane remains intact, just reshaped. When normal osmolarity is restored, water leaves, tension drops below threshold, and the tubule spontaneously reforms." },
                  { q: "Could this happen in living cells?", a: "Yes — cells experiencing hypotonic stress (e.g., during tissue swelling, edema, or improper IV fluids) could undergo mitochondrial pearling. The reversibility suggests this may be a protective mechanism." }
                ].map((item, i) => (
                  <div key={i} style={{ marginBottom: '12px', padding: '12px', background: '#f8fafc', borderRadius: '10px', borderLeft: '3px solid #0ea5e9' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#0c4a6e', marginBottom: '6px' }}>Q: {item.q}</div>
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
