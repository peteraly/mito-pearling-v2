import { useState, useEffect, useRef } from 'react'
import PaperTab from './components/PaperTab'
import { useResponsive } from './hooks/useResponsive';

const glossary = {
  fission: "Fission — the division of one mitochondrion into two separate organelles",
  DRP1: "DRP1 (Dynamin-Related Protein 1) — the main protein that constricts and cuts mitochondria",
  MFF: "MFF (Mitochondrial Fission Factor) — recruits DRP1 to the outer membrane",
  scission: "Scission — the final cutting/separation step in fission",
  mitophagy: "Mitophagy — selective autophagy (recycling) of damaged mitochondria"
}

const SmartTooltip = ({ children, show, maxWidth = 220 }) => {
  const ref = useRef(null)
  const [pos, setPos] = useState({ left: 0, right: 'auto' })
  useEffect(() => { if (show && ref.current) { const r = ref.current.getBoundingClientRect(); setPos(r.right > window.innerWidth - 20 ? { left: 'auto', right: 0 } : { left: 0, right: 'auto' }) } }, [show])
  if (!show) return null
  return <span ref={ref} style={{ position: 'absolute', bottom: '100%', left: pos.left, right: pos.right, background: '#1e293b', color: 'white', padding: '6px 10px', borderRadius: '6px', fontSize: '10px', zIndex: 1000, marginBottom: '4px', maxWidth, whiteSpace: 'normal', lineHeight: '1.4', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>{children}</span>
}

const FigureLink = ({ fig, children }) => {
  const [show, setShow] = useState(false)
  return <span style={{ position: 'relative' }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}><a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" style={{ color: '#ec4899', textDecoration: 'underline', fontWeight: '600', fontSize: '11px' }}>{children || `Fig. ${fig}`}</a><SmartTooltip show={show}>Figure {fig} - Fission analysis</SmartTooltip></span>
}

const DefTerm = ({ term, children }) => {
  const [show, setShow] = useState(false)
  return <span style={{ position: 'relative' }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}><span style={{ fontWeight: '600', color: '#be185d', borderBottom: '1px dashed #be185d', cursor: 'help' }}>{children || term}</span><SmartTooltip show={show && glossary[term]}>{glossary[term]}</SmartTooltip></span>
}

const FissionViz = ({ progress, showDRP1, size = 'normal' }) => {
  const t = progress / 100
  const w = size === 'small' ? 200 : 400, h = size === 'small' ? 140 : 180
  const cx = w / 2, cy = h / 2 + 10
  
  const pearlPhase = Math.min(1, t * 1.5)
  const drpPhase = t > 0.4 ? Math.min(1, (t - 0.4) * 2) : 0
  const fissionPhase = t > 0.8 ? Math.min(1, (t - 0.8) * 5) : 0
  
  const phase = t < 0.25 ? '1. Healthy tubule' : t < 0.5 ? '2. Pearling occurs' : t < 0.75 ? '3. DRP1 recruited to constrictions' : t < 0.9 ? '4. Constriction tightens' : '5. Fission complete!'

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', maxWidth: w }}>
      <defs>
        <linearGradient id={`fg${size}`} x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#f9a8d4"/><stop offset="100%" stopColor="#ec4899"/></linearGradient>
      </defs>
      <text x={w/2} y={14} fontSize={size === 'small' ? '8' : '11'} fill="#64748b" textAnchor="middle" fontWeight="600">{phase}</text>
      
      {/* Tubule/Pearls */}
      {pearlPhase < 0.5 ? (
        <rect x={cx - 100} y={cy - 12} width={200} height={24} rx={12} fill={`url(#fg${size})`}/>
      ) : (
        [0,1,2].map(i => {
          const px = cx - 60 + i * 60
          const pr = 18 - fissionPhase * (i === 1 ? 8 : 0)
          const separation = fissionPhase * 15
          const offset = i === 0 ? -separation : i === 2 ? separation : 0
          return <ellipse key={i} cx={px + offset} cy={cy} rx={pr} ry={pr * 0.8} fill={`url(#fg${size})`}/>
        })
      )}
      
      {/* Constrictions */}
      {pearlPhase > 0.5 && fissionPhase < 1 && [0,1].map(i => {
        const cx1 = cx - 30 + i * 60
        const constriction = 6 - drpPhase * 4 - fissionPhase * 2
        return <line key={i} x1={cx1 - 5} y1={cy} x2={cx1 + 5} y2={cy} stroke="#ec4899" strokeWidth={Math.max(1, constriction)} strokeLinecap="round" opacity={1 - fissionPhase}/>
      })}
      
      {/* DRP1 rings */}
      {showDRP1 && drpPhase > 0 && fissionPhase < 1 && [0,1].map(i => {
        const cx1 = cx - 30 + i * 60
        const ringSize = 20 + drpPhase * 5 - fissionPhase * 10
        return <g key={i} opacity={drpPhase * (1 - fissionPhase)}>
          <ellipse cx={cx1} cy={cy} rx={ringSize} ry={8} fill="none" stroke="#7c3aed" strokeWidth="3" strokeDasharray="4,2">
            <animate attributeName="stroke-dashoffset" values="0;8" dur="0.5s" repeatCount="indefinite"/>
          </ellipse>
          {size !== 'small' && <text x={cx1} y={cy - ringSize - 5} fontSize="8" fill="#7c3aed" textAnchor="middle" fontWeight="600">DRP1</text>}
        </g>
      })}
      
      {/* Fission complete indicator */}
      {fissionPhase > 0.8 && <g>
        <text x={cx - 60} y={cy + 35} fontSize="8" fill="#22c55e" textAnchor="middle">✓</text>
        <text x={cx} y={cy + 35} fontSize="8" fill="#22c55e" textAnchor="middle">✓</text>
        <text x={cx + 60} y={cy + 35} fontSize="8" fill="#22c55e" textAnchor="middle">✓</text>
        {size !== 'small' && <text x={cx} y={h - 20} fontSize="10" fill="#22c55e" textAnchor="middle" fontWeight="600">3 separate mitochondria!</text>}
      </g>}
      
      {size === 'small' && <text x={cx} y={h - 2} fontSize="6" fill="#ec4899" textAnchor="middle" fontWeight="600">Fission</text>}
    </svg>
  )
}

export default function FissionPanelEnhanced() {
  const { isMobile, isTablet } = useResponsive();
  const [progress, setProgress] = useState(0), [isPlaying, setIsPlaying] = useState(true), [showDRP1, setShowDRP1] = useState(true), [tab, setTab] = useState('paper'), [speed, setSpeed] = useState(1)
  useEffect(() => { if (!isPlaying) return; const i = setInterval(() => setProgress(p => (p + 0.35 * speed) % 100), 50); return () => clearInterval(i) }, [isPlaying, speed])

  return (
    <div style={{ display: 'flex', gap: '16px', fontFamily: 'system-ui', height: isMobile ? 'auto' : 'calc(100vh - 200px)', maxHeight: isMobile ? 'none' : '620px', minHeight: isMobile ? 'auto' : '480px' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>Pearling → Fission Connection</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => setIsPlaying(!isPlaying)} style={{ width: '40px', height: '40px', borderRadius: '10px', border: 'none', background: isPlaying ? '#ef4444' : '#22c55e', color: 'white', fontSize: '14px', cursor: 'pointer' }}>{isPlaying ? '❚❚' : '▶'}</button>
          <div style={{ flex: 1, height: '8px', borderRadius: '4px', background: '#e2e8f0', cursor: 'pointer' }} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setProgress(((e.clientX - r.left) / r.width) * 100) }}><div style={{ height: '100%', width: `${progress}%`, borderRadius: '4px', background: 'linear-gradient(90deg, #ec4899, #f472b6)' }}/></div>
          <span style={{ fontSize: '12px', color: '#64748b', minWidth: '35px' }}>{Math.round(progress)}%</span>
          {[0.5, 1, 2].map(s => <button key={s} onClick={() => setSpeed(s)} style={{ padding: '4px 8px', border: 'none', borderRadius: '4px', fontSize: '10px', cursor: 'pointer', background: speed === s ? '#ec4899' : '#e2e8f0', color: speed === s ? 'white' : '#64748b' }}>{s}x</button>)}
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#475569' }}><input type="checkbox" checked={showDRP1} onChange={e => setShowDRP1(e.target.checked)}/> Show DRP1 rings</label>
        <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #e2e8f0', background: '#fdf2f8' }}><div style={{ fontSize: '11px', fontWeight: '700', color: '#be185d' }}>✂️ Tubule → Pearls → DRP1 recruitment → Fission</div></div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}><FissionViz progress={progress} showDRP1={showDRP1}/></div>
          <div style={{ padding: '10px', background: '#fdf2f8', borderTop: '1px solid #e2e8f0', fontSize: '11px', color: '#be185d' }}><strong>Key insight:</strong> Pearling creates constriction sites where DRP1 can complete fission!</div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[['Pearling', 'Pre-fission?', '#ec4899'], ['DRP1', 'Constricts', '#7c3aed'], ['Fission', 'Division', '#22c55e']].map(([v, l, c]) => <div key={l} style={{ flex: 1, padding: '10px', background: `${c}10`, borderRadius: '10px', border: `2px solid ${c}`, textAlign: 'center' }}><div style={{ fontSize: '16px', fontWeight: '700', color: c }}>{v}</div><div style={{ fontSize: '8px', color: c }}>{l}</div></div>)}
        </div>
      </div>
      <div style={{ width: '340px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '3px' }}>
            {[['paper', '📖'], ['data', '📊'], ['legend', '🔍'], ['info', '🔬'], ['qa', '❓']].map(([t, e]) => <button key={t} onClick={() => setTab(t)} style={{ padding: '4px 8px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '10px', fontWeight: '600', background: tab === t ? '#ec4899' : '#f1f5f9', color: tab === t ? 'white' : '#64748b' }}>{e} {t.charAt(0).toUpperCase() + t.slice(1)}</button>)}
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
            {tab === 'paper' && (
              <PaperTab 
                panelId={11}
                panelName="Mechanical Force"
                figureName="Figure 6"
                figureNumber="6"
              />
            )}
            {tab === 'data' && <div><div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>📊 Fission Machinery</div><table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}><tbody>{[['DRP1', 'Constriction GTPase'], ['MFF', 'DRP1 receptor'], ['FIS1', 'Alternative receptor'], ['MiD49/51', 'DRP1 adaptors']].map(([p, v], i) => <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}><td style={{ padding: '5px 4px', color: '#be185d', fontWeight: '600' }}>{p}</td><td style={{ padding: '5px 4px', color: '#64748b' }}>{v}</td></tr>)}</tbody></table></div>}
            {tab === 'legend' && <div><div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>🔍 Legend</div><div style={{ fontSize: '11px', lineHeight: '2' }}><div><strong style={{color:'#ec4899'}}>Pink shapes:</strong> Mitochondria/pearls</div><div><strong style={{color:'#7c3aed'}}>Purple rings:</strong> DRP1 oligomers</div><div><strong style={{color:'#22c55e'}}>Green ✓:</strong> Fission complete</div></div></div>}
            {tab === 'info' && <div><div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>🔬 Terms</div><div style={{ fontSize: '11px', lineHeight: '1.8' }}>• <DefTerm term="fission">Fission</DefTerm><br/>• <DefTerm term="DRP1">DRP1</DefTerm><br/>• <DefTerm term="MFF">MFF</DefTerm><br/>• <DefTerm term="scission">Scission</DefTerm><br/>• <DefTerm term="mitophagy">Mitophagy</DefTerm></div></div>}
            {tab === 'qa' && <div><div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>❓ Q&A</div>{[{q: "Is pearling always followed by fission?", a: "No! Pearling is often reversible. But if DRP1 is recruited, it can lead to permanent division."}, {q: "Why would cells want this?", a: "Damaged mitochondria can be isolated and recycled (mitophagy). Pearling may help identify damaged regions."}].map((x, i) => <div key={i} style={{ marginBottom: '10px', padding: '10px', background: '#f8fafc', borderRadius: '8px' }}><div style={{ fontSize: '11px', fontWeight: '700', marginBottom: '4px' }}>Q: {x.q}</div><div style={{ fontSize: '10px', color: '#64748b' }}>A: {x.a}</div></div>)}</div>}
          </div>
        </div>
      </div>
    </div>
  )
}
