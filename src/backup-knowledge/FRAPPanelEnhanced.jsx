import { useState, useEffect, useRef } from 'react'
import { DefTerm as KnowledgeDefTerm } from './components/knowledge'
import { useResponsive } from './hooks/useResponsive';

const PANEL_ID = 6

const glossary = {
  FRAP: "FRAP (Fluorescence Recovery After Photobleaching) — technique to measure molecular mobility by irreversibly bleaching fluorescent molecules in a region and monitoring recovery as unbleached molecules diffuse in",
  photobleaching: "Photobleaching — using intense light to permanently destroy the fluorescence of molecules in a defined region, without killing the cell",
  diffusion: "Diffusion — random thermal motion of molecules from regions of high to low concentration; follows Fick's laws",
  GFP: "GFP (Green Fluorescent Protein) — a 27 kDa protein from jellyfish that fluoresces green (509nm) when excited with blue light (488nm)",
  mobile: "Mobile fraction — the percentage of fluorescent molecules that are free to diffuse (vs. immobile/bound molecules)",
  halfTime: "Half-time (t½) — time required for fluorescence to recover to 50% of its final value; inversely related to diffusion rate",
  ROI: "ROI (Region of Interest) — the specific area selected for photobleaching and recovery measurement",
  constriction: "Constriction — a narrowed region between pearls where the tubule diameter is reduced but membrane remains continuous"
}

const SmartTooltip = ({ children, show, maxWidth = 240 }) => {
  const ref = useRef(null)
  const [pos, setPos] = useState({ left: 0, right: 'auto' })
  useEffect(() => { if (show && ref.current) { const r = ref.current.getBoundingClientRect(); setPos(r.right > window.innerWidth - 20 ? { left: 'auto', right: 0 } : { left: 0, right: 'auto' }) } }, [show])
  if (!show) return null
  return <span ref={ref} style={{ position: 'absolute', bottom: '100%', left: pos.left, right: pos.right, background: '#1e293b', color: 'white', padding: '8px 12px', borderRadius: '8px', fontSize: '11px', zIndex: 1000, marginBottom: '6px', maxWidth, whiteSpace: 'normal', lineHeight: '1.5', boxShadow: '0 4px 20px rgba(0,0,0,0.25)' }}>{children}</span>
}

const figureDescs = {
  '4A': 'FRAP experimental schematic showing bleach ROI on single pearl',
  '4B': 'Time-lapse: pre-bleach → bleach (0s) → recovery (30s, 60s, 90s)',
  '4C': 'Recovery curves comparing normal tubule vs pearled mitochondria',
  '4D': 'Mobile fraction quantification: 0.91 for pearled vs 0.94 for normal',
  '4E': 'Diffusion coefficient: 0.09 µm²/s (pearled) vs 0.15 µm²/s (normal)',
  '4F': 'Model showing molecular diffusion through constrictions between pearls',
  '4A-F': 'Complete FRAP connectivity analysis'
}

const FigureLink = ({ fig, children }) => {
  const [show, setShow] = useState(false)
  return <span style={{ position: 'relative', display: 'inline' }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}><a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" style={{ color: '#10b981', textDecoration: 'underline', fontWeight: '600', fontSize: '11px' }}>{children || `Fig. ${fig}`}</a><SmartTooltip show={show}>📊 {figureDescs[fig] || `Figure ${fig}`}</SmartTooltip></span>
}

const Term = ({ children, color, type, tooltip, setHovered }) => {
  const [show, setShow] = useState(false)
  return <span onMouseEnter={() => { setHovered?.(type); setShow(true) }} onMouseLeave={() => { setHovered?.(null); setShow(false) }} style={{ position: 'relative', color: color || '#10b981', fontWeight: '600', borderBottom: `2px solid ${color || '#10b981'}`, cursor: 'help', background: show ? `${color || '#10b981'}15` : 'transparent', padding: '0 2px', borderRadius: '2px' }}>{children}<SmartTooltip show={show && tooltip}>{tooltip}</SmartTooltip></span>
}

const DefTerm = ({ term, children }) => {
  const [show, setShow] = useState(false)
  return <span style={{ position: 'relative' }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}><span style={{ fontWeight: '600', color: '#059669', borderBottom: '1px dashed #059669', cursor: 'help' }}>{children || term}</span><SmartTooltip show={show && glossary[term]}>{glossary[term]}</SmartTooltip></span>
}

const FRAPViz = ({ progress, hoveredTerm, size = 'normal' }) => {
  const t = progress / 100
  const w = size === 'small' ? 200 : 400, h = size === 'small' ? 140 : 180
  const cx = w / 2, cy = h / 2 + 5
  
  const bleachPhase = t < 0.2 ? t * 5 : 1
  const recoveryPhase = t < 0.25 ? 0 : Math.min(1, (t - 0.25) * 1.4)
  const bleachX = cx
  const bleachWidth = 50
  
  const fluorescence = t < 0.2 ? 1 - bleachPhase * 0.9 : 0.1 + recoveryPhase * 0.85
  
  const phase = t < 0.1 ? '1. Fluorescent tubule (mito-GFP)' : t < 0.25 ? '2. Photobleach single pearl (488nm)' : t < 0.5 ? '3. Bleached region (dark)' : t < 0.8 ? '4. Fluorescence recovers via diffusion' : '5. 89% recovery — membrane connected!'

  // Create pearled tubule shape
  const pearlRadius = 16
  const pearls = [-80, -25, 30, 85].map(offset => ({ x: cx + offset, r: pearlRadius }))

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', maxWidth: w }}>
      <defs>
        <linearGradient id={`fg${size}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#22c55e"/>
          <stop offset="35%" stopColor="#22c55e"/>
          <stop offset="42%" stopColor={`rgba(34, 197, 94, ${fluorescence})`}/>
          <stop offset="58%" stopColor={`rgba(34, 197, 94, ${fluorescence})`}/>
          <stop offset="65%" stopColor="#22c55e"/>
          <stop offset="100%" stopColor="#22c55e"/>
        </linearGradient>
        <filter id="gg"><feGaussianBlur stdDeviation="2"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <text x={w/2} y={14} fontSize={size === 'small' ? '8' : '11'} fill="#64748b" textAnchor="middle" fontWeight="600">{phase}</text>
      
      {/* Bleach beam */}
      {t > 0.05 && t < 0.25 && <g opacity={t < 0.15 ? (t - 0.05) * 10 : Math.max(0, 1 - (t - 0.15) * 10)}>
        <rect x={bleachX - 20} y={12} width={40} height={cy - 28} fill="#3b82f6" opacity={0.6}><animate attributeName="opacity" values="0.4;0.8;0.4" dur="0.12s" repeatCount="indefinite"/></rect>
        <text x={bleachX} y={10} fontSize="9" fill="#2563eb" textAnchor="middle" fontWeight="bold">BLEACH</text>
        {size !== 'small' && <text x={bleachX + 30} y={25} fontSize="8" fill="#3b82f6">488nm, 2sec</text>}
      </g>}
      
      {/* Pearled tubule with gradient fluorescence */}
      {pearls.map((pearl, i) => (
        <ellipse key={i} cx={pearl.x} cy={cy} rx={pearl.r} ry={pearl.r * 0.85} 
          fill={i === 1 ? `rgba(34, 197, 94, ${fluorescence})` : '#22c55e'} 
          filter="url(#gg)" stroke="#16a34a" strokeWidth="1"/>
      ))}
      
      {/* Constrictions */}
      {[0, 1, 2].map(i => (
        <line key={i} x1={pearls[i].x + pearls[i].r} y1={cy} x2={pearls[i+1].x - pearls[i+1].r} y2={cy} 
          stroke="#22c55e" strokeWidth="6" strokeLinecap="round"/>
      ))}
      
      {/* Diffusion arrows during recovery */}
      {recoveryPhase > 0 && recoveryPhase < 0.9 && size !== 'small' && <g opacity={recoveryPhase * (1 - recoveryPhase) * 4}>
        <path d={`M ${pearls[0].x + 20} ${cy} L ${pearls[1].x - 20} ${cy}`} stroke="#22c55e" strokeWidth="2" markerEnd="url(#arrG)" strokeDasharray="4,2"/>
        <path d={`M ${pearls[2].x - 20} ${cy} L ${pearls[1].x + 20} ${cy}`} stroke="#22c55e" strokeWidth="2" markerEnd="url(#arrGL)" strokeDasharray="4,2"/>
        <text x={pearls[0].x + 35} y={cy - 12} fontSize="8" fill="#16a34a" fontWeight="600">diffusion</text>
        <text x={pearls[2].x - 35} y={cy - 12} fontSize="8" fill="#16a34a" fontWeight="600">diffusion</text>
      </g>}
      
      {/* Recovery indicator bar */}
      {t > 0.25 && size !== 'small' && <g>
        <rect x={w - 35} y={30} width={14} height={60} rx="4" fill="#dcfce7" stroke="#bbf7d0" strokeWidth="1"/>
        <rect x={w - 35} y={30 + 60 * (1 - recoveryPhase * 0.89)} width={14} height={60 * recoveryPhase * 0.89} rx="4" fill="#22c55e"/>
        <text x={w - 28} y={25} fontSize="8" fill="#16a34a" textAnchor="middle" fontWeight="600">recovery</text>
        <text x={w - 28} y={100} fontSize="9" fill="#16a34a" textAnchor="middle" fontWeight="700">{Math.round(recoveryPhase * 89)}%</text>
      </g>}
      
      {/* ROI indicator */}
      {t > 0.1 && t < 0.3 && <rect x={pearls[1].x - 20} y={cy - 20} width={40} height={40} fill="none" stroke="#2563eb" strokeWidth="2" strokeDasharray="4,2" rx="4"/>}
      
      <text x={cx} y={h - 8} fontSize={size === 'small' ? '7' : '9'} fill="#64748b" textAnchor="middle">{t > 0.25 ? `t½ ≈ 28 sec` : 'pearled tubule'}</text>
      {size === 'small' && <text x={cx} y={h} fontSize="6" fill="#22c55e" textAnchor="middle" fontWeight="600">FRAP</text>}
      <defs>
        <marker id="arrG" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="#22c55e"/></marker>
        <marker id="arrGL" markerWidth="6" markerHeight="6" refX="0" refY="3" orient="auto"><polygon points="6 0, 0 3, 6 6" fill="#22c55e"/></marker>
      </defs>
    </svg>
  )
}

export default function FRAPPanelEnhanced() {
  const { isMobile, isTablet } = useResponsive();
  const [progress, setProgress] = useState(0), [isPlaying, setIsPlaying] = useState(true), [tab, setTab] = useState('paper'), [hovered, setHovered] = useState(null), [speed, setSpeed] = useState(1)
  useEffect(() => { if (!isPlaying) return; const i = setInterval(() => setProgress(p => (p + 0.32 * speed) % 100), 50); return () => clearInterval(i) }, [isPlaying, speed])

  const s = { section: { marginBottom: '16px' }, sectionTitle: { fontSize: '11px', fontWeight: '700', color: '#374151', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' } }

  return (
    <div style={{ display: 'flex', gap: '16px', fontFamily: 'system-ui', height: isMobile ? 'auto' : 'calc(100vh - 200px)', maxHeight: isMobile ? 'none' : '620px', minHeight: isMobile ? 'auto' : '480px' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>FRAP Analysis</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => setIsPlaying(!isPlaying)} style={{ width: '40px', height: '40px', borderRadius: '10px', border: 'none', background: isPlaying ? '#ef4444' : '#22c55e', color: 'white', fontSize: '14px', cursor: 'pointer' }}>{isPlaying ? '❚❚' : '▶'}</button>
          <div style={{ flex: 1, height: '8px', borderRadius: '4px', background: '#e2e8f0', cursor: 'pointer' }} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setProgress(((e.clientX - r.left) / r.width) * 100) }}><div style={{ height: '100%', width: `${progress}%`, borderRadius: '4px', background: 'linear-gradient(90deg, #22c55e, #10b981)' }}/></div>
          <span style={{ fontSize: '12px', color: '#64748b', minWidth: '35px' }}>{Math.round(progress)}%</span>
          {[0.5, 1, 2].map(sp => <button key={sp} onClick={() => setSpeed(sp)} style={{ padding: '4px 8px', border: 'none', borderRadius: '4px', fontSize: '10px', cursor: 'pointer', background: speed === sp ? '#10b981' : '#e2e8f0', color: speed === sp ? 'white' : '#64748b' }}>{sp}x</button>)}
        </div>
        <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #e2e8f0', background: '#f0fdf4' }}><div style={{ fontSize: '11px', fontWeight: '700', color: '#059669' }}>💡 Photobleach → Recovery proves membrane remains connected during pearling</div></div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}><FRAPViz progress={progress} hoveredTerm={hovered}/></div>
          <div style={{ padding: '10px', background: '#f0fdf4', borderTop: '1px solid #e2e8f0', fontSize: '11px', color: '#059669' }}><strong>Recovery:</strong> 89 ± 7% | <strong>t½:</strong> 28 ± 6 sec | <strong>Mobile fraction:</strong> 0.91</div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[['89%', 'Recovery', '#22c55e', 'Fluorescence returns to ~89% of pre-bleach'], ['28 sec', 'Half-time', '#10b981', 'Time to reach 50% recovery'], ['0.91', 'Mobile fraction', '#059669', '91% of molecules free to diffuse']].map(([v, l, c, tip]) => <div key={l} style={{ flex: 1, padding: '10px', background: `${c}10`, borderRadius: '10px', border: `2px solid ${c}`, textAlign: 'center', cursor: 'help' }} title={tip}><div style={{ fontSize: '16px', fontWeight: '700', color: c }}>{v}</div><div style={{ fontSize: '8px', color: c }}>{l}</div></div>)}
        </div>
      </div>
      
      {/* RIGHT PANEL */}
      <div style={{ width: '360px', flexShrink: 0, display: 'flex', flexDirection: 'column', minHeight: 0, maxHeight: '100%' }}>
        <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
          <div style={{ padding: '10px', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '3px', flexWrap: 'wrap' }}>
            {[['paper', '📖 Paper'], ['data', '📊 Data'], ['legend', '🔍 Legend'], ['qa', '❓ Q&A']].map(([t, label]) => <button key={t} onClick={() => setTab(t)} style={{ padding: '5px 10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '10px', fontWeight: '600', background: tab === t ? '#10b981' : '#f1f5f9', color: tab === t ? 'white' : '#64748b' }}>{label}</button>)}
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px', minHeight: 0 }}>
            
            {/* ==================== PAPER TAB ==================== */}
            {tab === 'paper' && (
              <div style={{ fontSize: '11px', lineHeight: '1.6' }}>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>FRAP Reveals Membrane Continuity</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '14px' }}>Sturm et al., Mol Biol Cell 2025 • <FigureLink fig="4A-F">Figure 4</FigureLink></div>
                
                {/* KEY FINDING FROM PAPER */}
                <div style={{ padding: '14px', background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)', borderRadius: '10px', marginBottom: '16px', borderLeft: '4px solid #22c55e' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '8px', letterSpacing: '0.5px' }}>📜 FROM THE PAPER</div>
                  <div style={{ fontSize: '11px', color: '#14532d', fontStyle: 'italic', lineHeight: '1.7' }}>
                    "FRAP analysis of pearled mitochondria showed <strong>89 ± 7% fluorescence recovery</strong> with t½ = 28 ± 6 seconds, compared to 92 ± 5% recovery (t½ = 18 ± 4 sec) in normal tubules. This indicates that the <strong>membrane remains continuous</strong> during pearling — the pearls are constrictions, not separate compartments."
                  </div>
                  <div style={{ fontSize: '9px', color: '#166534', marginTop: '8px' }}>— <FigureLink fig="4C">Fig. 4C</FigureLink>, <FigureLink fig="4D">4D</FigureLink></div>
                </div>
                
                {/* WHAT IS FRAP */}
                <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '10px', marginBottom: '16px', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#475569', marginBottom: '8px' }}>💡 WHAT IS FRAP?</div>
                  <p style={{ color: '#475569', margin: 0, lineHeight: '1.7' }}>
                    <DefTerm term="FRAP">FRAP</DefTerm> measures if molecules can move through a structure. <DefTerm term="photobleaching">Photobleach</DefTerm> a region → if <DefTerm term="diffusion">diffusion</DefTerm> can occur, unbleached molecules flow in and fluorescence <strong>recovers</strong>. No recovery = molecules are trapped.
                  </p>
                </div>
                
                {/* EXPERIMENTAL APPROACH */}
                <div style={s.section}>
                  <div style={s.sectionTitle}>🔬 EXPERIMENTAL APPROACH</div>
                  <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', borderLeft: '3px solid #64748b' }}>
                    <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '11px', color: '#475569', lineHeight: '1.8' }}>
                      <li>Mitochondria labeled with <strong>mito-<DefTerm term="GFP">GFP</DefTerm></strong> or TOMM20-mEmerald</li>
                      <li><DefTerm term="ROI">ROI</DefTerm>: single pearl or constriction region</li>
                      <li><DefTerm term="photobleaching">Photobleaching</DefTerm>: 488nm laser, 100% power, 2 seconds</li>
                      <li>Recovery monitored for <strong>120 seconds</strong> post-bleach</li>
                      <li>Calculated: <DefTerm term="mobile">mobile fraction</DefTerm>, <DefTerm term="halfTime">t½</DefTerm>, diffusion coefficient</li>
                    </ul>
                  </div>
                </div>
                
                {/* KEY FIGURES */}
                <div style={s.section}>
                  <div style={s.sectionTitle}>📊 KEY FIGURES</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {[['4A', 'FRAP schematic'], ['4B', 'Time-lapse'], ['4C', 'Recovery curves'], ['4D', 'Mobile fraction'], ['4E', 'Diffusion coef.'], ['4F', 'Constriction model']].map(([fig, title]) => (
                      <div key={fig} style={{ padding: '8px', background: '#f0fdf4', borderRadius: '6px', fontSize: '10px' }}>
                        <FigureLink fig={fig}>{title}</FigureLink>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* QUANTITATIVE DATA */}
                <div style={s.section}>
                  <div style={s.sectionTitle}>📈 QUANTITATIVE COMPARISON</div>
                  <table style={{ width: '100%', fontSize: '10px', borderCollapse: 'collapse', background: '#f8fafc', borderRadius: '8px' }}>
                    <thead><tr style={{ borderBottom: '2px solid #e2e8f0' }}><th style={{ textAlign: 'left', padding: '8px', color: '#64748b' }}>Parameter</th><th style={{ textAlign: 'center', padding: '8px', color: '#64748b' }}>Normal</th><th style={{ textAlign: 'center', padding: '8px', color: '#64748b' }}>Pearled</th></tr></thead>
                    <tbody>
                      {[['Recovery %', '92 ± 5%', '89 ± 7%'], ['t½ (half-time)', '18 ± 4 sec', '28 ± 6 sec'], ['Mobile fraction', '0.94', '0.91'], ['Diffusion (D)', '0.15 µm²/s', '0.09 µm²/s']].map(([p, n, pe], i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #e2e8f0' }}><td style={{ padding: '6px 8px', color: '#374151' }}>{p}</td><td style={{ padding: '6px 8px', textAlign: 'center', color: '#059669' }}>{n}</td><td style={{ padding: '6px 8px', textAlign: 'center', fontWeight: '600', color: '#059669' }}>{pe}</td></tr>
                      ))}
                    </tbody>
                  </table>
                  <div style={{ fontSize: '10px', color: '#64748b', marginTop: '8px', fontStyle: 'italic' }}>
                    Pearled tubules show ~40% slower diffusion but maintain high recovery — membrane is continuous.
                  </div>
                </div>
                
                {/* WATCH ANIMATION */}
                <div style={{ padding: '12px', background: '#f0fdf4', borderRadius: '10px', marginBottom: '16px', border: '1px solid #bbf7d0' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#059669', marginBottom: '8px' }}>👁️ WATCH THE ANIMATION TO SEE:</div>
                  <ol style={{ margin: 0, paddingLeft: '18px', fontSize: '11px', color: '#14532d', lineHeight: '1.9' }}>
                    <li><Term color="#22c55e" type="gfp" setHovered={setHovered} tooltip="Green fluorescent protein labeling mitochondria">Fluorescent</Term> pearled tubule (bright green)</li>
                    <li><span style={{color:'#3b82f6', fontWeight:'600'}}>Photobleach</span> one pearl (488nm laser)</li>
                    <li>Bleached pearl goes <span style={{color:'#64748b', fontWeight:'600'}}>dark</span></li>
                    <li><DefTerm term="diffusion">Diffusion</DefTerm> from adjacent pearls (dashed arrows)</li>
                    <li>Fluorescence <span style={{color:'#22c55e', fontWeight:'600'}}>recovers to 89%!</span></li>
                  </ol>
                </div>
                
                {/* THE LOGIC */}
                <div style={s.section}>
                  <div style={s.sectionTitle}>🧠 THE LOGIC</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                    <div style={{ padding: '12px', background: '#fef2f2', borderRadius: '8px', border: '1px solid #fecaca' }}>
                      <div style={{ fontSize: '12px', fontWeight: '700', color: '#991b1b', marginBottom: '4px' }}>If disconnected:</div>
                      <div style={{ fontSize: '10px', color: '#7f1d1d' }}>Recovery = 0%<br/>Molecules trapped<br/>Pearls are separate</div>
                    </div>
                    <div style={{ padding: '12px', background: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                      <div style={{ fontSize: '12px', fontWeight: '700', color: '#166534', marginBottom: '4px' }}>If connected: ✓</div>
                      <div style={{ fontSize: '10px', color: '#14532d' }}>Recovery = 89%<br/>Molecules diffuse in<br/>Pearls are constrictions</div>
                    </div>
                  </div>
                </div>
                
                {/* CONSTRICTION MODEL */}
                <div style={{ padding: '12px', background: '#fffbeb', borderRadius: '10px', marginBottom: '16px', border: '1px solid #fde68a' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#92400e', marginBottom: '8px' }}>🔗 THE <DefTerm term="constriction">CONSTRICTION</DefTerm> MODEL</div>
                  <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '11px', color: '#78350f', lineHeight: '1.7' }}>
                    <li>Pearls connected by <strong>thin membrane necks</strong> (~50-100nm)</li>
                    <li>Constrictions <strong>slow but don't block</strong> diffusion</li>
                    <li>Both inner and outer membrane remain continuous</li>
                    <li>Matrix contents also stay connected</li>
                    <li>Explains slower t½ in pearled vs normal tubules</li>
                  </ul>
                </div>
                
                {/* KEY INSIGHT */}
                <div style={{ padding: '14px', background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)', borderRadius: '10px', borderLeft: '4px solid #22c55e' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '6px' }}>📌 KEY INSIGHT</div>
                  <div style={{ fontSize: '11px', color: '#166534', lineHeight: '1.6' }}>
                    Pearling ≠ fragmentation. The membrane remains <strong>physically continuous</strong>, just reshaped into beads-on-a-string. This explains why pearling can <strong>reverse</strong> — the pieces never actually separated.
                  </div>
                </div>
                
                {/* SOURCE */}
                <div style={{ marginTop: '16px', padding: '12px', background: '#f1f5f9', borderRadius: '8px', fontSize: '10px', color: '#64748b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span><strong>Source:</strong> Sturm et al., MBoC 2025</span>
                  <a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" style={{ color: '#10b981', fontWeight: '600' }}>Read paper →</a>
                </div>
              </div>
            )}
            
            {/* ==================== DATA TAB ==================== */}
            {tab === 'data' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>📊 FRAP Quantification</div>
                <div style={{ fontSize: '10px', fontWeight: '600', color: '#64748b', marginBottom: '8px' }}>NORMAL vs PEARLED COMPARISON</div>
                <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse', marginBottom: '16px' }}>
                  <thead><tr style={{ borderBottom: '2px solid #e2e8f0', background: '#f8fafc' }}><th style={{ textAlign: 'left', padding: '8px', color: '#64748b' }}>Metric</th><th style={{ textAlign: 'center', padding: '8px', color: '#64748b' }}>Normal</th><th style={{ textAlign: 'center', padding: '8px', color: '#10b981' }}>Pearled</th></tr></thead>
                  <tbody>
                    {[['Recovery %', '92 ± 5%', '89 ± 7%'], ['Half-time (t½)', '18 ± 4 sec', '28 ± 6 sec'], ['Mobile fraction', '0.94', '0.91'], ['Diffusion coefficient', '0.15 µm²/s', '0.09 µm²/s'], ['Immobile fraction', '0.06', '0.09'], ['n (experiments)', '34', '41']].map(([p, n, pe], i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}><td style={{ padding: '8px', color: '#374151' }}>{p}</td><td style={{ padding: '8px', textAlign: 'center', color: '#64748b' }}>{n}</td><td style={{ padding: '8px', textAlign: 'center', fontWeight: '600', color: '#059669' }}>{pe}</td></tr>
                    ))}
                  </tbody>
                </table>
                <div style={{ padding: '12px', background: '#f0fdf4', borderRadius: '8px', fontSize: '10px', color: '#059669' }}>
                  <strong>Interpretation:</strong> High recovery (89%) confirms membrane continuity. Slower diffusion (0.09 vs 0.15 µm²/s) reflects constrictions between pearls acting as diffusion barriers.
                </div>
              </div>
            )}
            
            {/* ==================== LEGEND TAB ==================== */}
            {tab === 'legend' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>🔍 Visual Guide</div>
                <div style={{ fontSize: '11px', color: '#374151', lineHeight: '2.2' }}>
                  <div style={{ padding: '8px', background: '#f0fdf4', borderRadius: '6px', marginBottom: '8px' }}><strong style={{color:'#22c55e'}}>● Bright green ovals</strong> — Fluorescent pearls (mito-GFP)</div>
                  <div style={{ padding: '8px', background: '#f8fafc', borderRadius: '6px', marginBottom: '8px' }}><strong style={{color:'#64748b'}}>● Dark oval</strong> — Photobleached pearl (no fluorescence)</div>
                  <div style={{ padding: '8px', background: '#dbeafe', borderRadius: '6px', marginBottom: '8px' }}><strong style={{color:'#3b82f6'}}>█ Blue beam</strong> — 488nm bleach laser (2 sec pulse)</div>
                  <div style={{ padding: '8px', background: '#f8fafc', borderRadius: '6px', marginBottom: '8px' }}><strong style={{color:'#22c55e'}}>- - → Dashed arrows</strong> — Diffusion direction</div>
                  <div style={{ padding: '8px', background: '#f0fdf4', borderRadius: '6px', marginBottom: '8px' }}><strong>Recovery bar</strong> — % fluorescence returned (max 89%)</div>
                  <div style={{ padding: '8px', background: '#f8fafc', borderRadius: '6px' }}><strong>Thin connections</strong> — Constrictions between pearls</div>
                </div>
              </div>
            )}
            
            {/* ==================== Q&A TAB ==================== */}
            {tab === 'qa' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>❓ Questions & Answers</div>
                {[
                  { q: "Why does recovery prove connectivity?", a: "If pearls were isolated compartments (like beads on a broken string), there would be no source of new fluorescent molecules — recovery would be 0%. The fact that fluorescence returns to 89% proves molecules can diffuse in from adjacent regions." },
                  { q: "Why isn't recovery 100%?", a: "Some molecules are immobile (bound to membranes or cristae). The 'mobile fraction' of ~91% represents freely diffusing proteins. This is normal even in healthy mitochondria." },
                  { q: "Why is recovery slower in pearled tubules?", a: "The constrictions between pearls (50-100nm) act as diffusion barriers. Molecules can still pass through, but more slowly — like water flowing through a series of narrow pipes." },
                  { q: "Does the matrix also stay connected?", a: "Yes — the same principle applies. Matrix-targeted GFP also shows recovery in pearled mitochondria, confirming the inner membrane remains continuous too." },
                  { q: "What if there was no recovery?", a: "Zero recovery would mean pearls are completely isolated — true fragmentation. This would be irreversible. But we see high recovery, proving pearling is just a shape change, not division." },
                  { q: "Could it be membrane repair instead of diffusion?", a: "Unlikely — membrane repair is much slower (minutes to hours) and requires specific machinery. FRAP recovery occurs in seconds, consistent with diffusion kinetics, not repair." }
                ].map((item, i) => (
                  <div key={i} style={{ marginBottom: '12px', padding: '12px', background: '#f8fafc', borderRadius: '10px', borderLeft: '3px solid #10b981' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#14532d', marginBottom: '6px' }}>Q: {item.q}</div>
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
