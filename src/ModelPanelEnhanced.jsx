import { useState, useEffect, useRef } from 'react'
import PaperTab from './components/PaperTab'
import { useResponsive } from './hooks/useResponsive'
import { PhysicsDisclaimer } from './components/ProvenanceProvider'

const glossary = {
  sigma: "σ (sigma) — membrane surface tension, measured in mN/m",
  kappa: "κ (kappa) — bending rigidity, approximately 20 kT for mitochondrial membrane",
  radius: "R — tubule radius, typically 100-200 nm",
  rayleigh: "Rayleigh-Plateau instability — the physics principle that causes cylinders to break into droplets when tension is too high"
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
  return <span style={{ position: 'relative' }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}><a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" style={{ color: '#7c3aed', textDecoration: 'underline', fontWeight: '600', fontSize: '11px' }}>{children || `Fig. ${fig}`}</a><SmartTooltip show={show}>Figure {fig} - Theoretical model</SmartTooltip></span>
}

const DefTerm = ({ term, children }) => {
  const [show, setShow] = useState(false)
  return <span style={{ position: 'relative' }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}><span style={{ fontWeight: '600', color: '#6d28d9', borderBottom: '1px dashed #6d28d9', cursor: 'help' }}>{children || term}</span><SmartTooltip show={show && glossary[term]}>{glossary[term]}</SmartTooltip></span>
}

const ModelViz = ({ progress, tension, radius, size = 'normal' }) => {
  const t = progress / 100
  const w = size === 'small' ? 200 : 400, h = size === 'small' ? 140 : 180
  const cx = w / 2, cy = h / 2 + 10
  
  // Calculate threshold: σ > κ/R²
  const kappa = 20 // kT
  const threshold = kappa / (radius * radius) * 10000 // Scaled for visualization
  const aboveThreshold = tension > threshold
  
  const tubeLen = 200
  const pearl = aboveThreshold ? Math.min(1, t * 2) : 0
  
  const phase = !aboveThreshold ? 'Below threshold — stable tubule' : pearl < 0.5 ? 'Above threshold — instability grows' : 'Pearling occurs!'

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', maxWidth: w }}>
      <defs>
        <linearGradient id={`mg${size}`} x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor={aboveThreshold ? '#f59e0b' : '#a78bfa'}/><stop offset="100%" stopColor={aboveThreshold ? '#ea580c' : '#7c3aed'}/></linearGradient>
      </defs>
      <text x={w/2} y={14} fontSize={size === 'small' ? '8' : '11'} fill={aboveThreshold ? '#ea580c' : '#64748b'} textAnchor="middle" fontWeight="600">{phase}</text>
      
      {/* Equation display */}
      {size !== 'small' && <g transform={`translate(20, 30)`}>
        <text fontSize="14" fill="#7c3aed" fontFamily="Georgia, serif" fontWeight="600">σ {'>'} κ/R²</text>
        <text y={18} fontSize="10" fill="#64748b">σ = {tension.toFixed(1)}, κ = {kappa}, R = {radius}</text>
        <text y={32} fontSize="10" fill={aboveThreshold ? '#ea580c' : '#22c55e'} fontWeight="600">{tension.toFixed(1)} {aboveThreshold ? '>' : '≤'} {threshold.toFixed(1)}</text>
      </g>}
      
      {/* Tubule or pearls */}
      {pearl < 0.3 ? (
        <rect x={cx - tubeLen/2} y={cy - radius/8} width={tubeLen} height={radius/4} rx={radius/8} fill={`url(#mg${size})`} opacity={1 - pearl}/>
      ) : (
        [0,1,2,3].map(i => {
          const px = cx - tubeLen/2 + 25 + i * 50
          const pr = 15 + pearl * 8
          return <ellipse key={i} cx={px} cy={cy} rx={pr} ry={pr * 0.8} fill={`url(#mg${size})`} opacity={pearl}/>
        })
      )}
      
      {/* Instability waves */}
      {aboveThreshold && pearl < 0.5 && <g opacity={(1 - pearl * 2) * 0.5}>
        {[0,1,2,3,4].map(i => <circle key={i} cx={cx - tubeLen/2 + 20 + i * 40} cy={cy} r={3 + Math.sin(t * 20 + i) * 2} fill="#f59e0b"/>)}
      </g>}
      
      {/* Threshold line visualization */}
      {size !== 'small' && <g transform={`translate(${w - 100}, 50)`}>
        <rect x={0} y={0} width={60} height={80} fill="#f8fafc" stroke="#e2e8f0" rx={4}/>
        <text x={30} y={12} fontSize="8" fill="#64748b" textAnchor="middle">Tension</text>
        <line x1={10} y1={70 - threshold * 0.8} x2={50} y2={70 - threshold * 0.8} stroke="#ef4444" strokeWidth="2" strokeDasharray="4,2"/>
        <text x={55} y={70 - threshold * 0.8 + 3} fontSize="6" fill="#ef4444">threshold</text>
        <rect x={25} y={70 - tension * 0.8} width={10} height={tension * 0.8} fill={aboveThreshold ? '#f59e0b' : '#7c3aed'}/>
      </g>}
      
      <text x={cx} y={h - 8} fontSize={size === 'small' ? '7' : '9'} fill="#64748b" textAnchor="middle">R = {radius}nm</text>
      {size === 'small' && <text x={cx} y={h - 2} fontSize="6" fill="#7c3aed" textAnchor="middle" fontWeight="600">Model</text>}
    </svg>
  )
}

export default function ModelPanelEnhanced() {
  const { isMobile, isTablet } = useResponsive();
  const [progress, setProgress] = useState(0), [isPlaying, setIsPlaying] = useState(true), [tab, setTab] = useState('paper'), [speed, setSpeed] = useState(1)
  const [tension, setTension] = useState(30), [radius, setRadius] = useState(150)
  useEffect(() => { if (!isPlaying) return; const i = setInterval(() => setProgress(p => (p + 0.4 * speed) % 100), 50); return () => clearInterval(i) }, [isPlaying, speed])

  const threshold = 20 / (radius * radius) * 10000

  return (
    <div style={{ display: 'flex', gap: '16px', fontFamily: 'system-ui', height: isMobile ? 'auto' : 'calc(100vh - 200px)', maxHeight: isMobile ? 'none' : '620px', minHeight: isMobile ? 'auto' : '480px' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>Theoretical Model</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => setIsPlaying(!isPlaying)} style={{ width: '40px', height: '40px', borderRadius: '10px', border: 'none', background: isPlaying ? '#ef4444' : '#22c55e', color: 'white', fontSize: '14px', cursor: 'pointer' }}>{isPlaying ? '❚❚' : '▶'}</button>
          <div style={{ flex: 1, height: '8px', borderRadius: '4px', background: '#e2e8f0', cursor: 'pointer' }} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setProgress(((e.clientX - r.left) / r.width) * 100) }}><div style={{ height: '100%', width: `${progress}%`, borderRadius: '4px', background: 'linear-gradient(90deg, #7c3aed, #a78bfa)' }}/></div>
          <span style={{ fontSize: '12px', color: '#64748b', minWidth: '35px' }}>{Math.round(progress)}%</span>
        </div>
        
        {/* Parameter sliders */}
        <div style={{ display: 'flex', gap: '16px', padding: '10px', background: '#faf5ff', borderRadius: '8px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '10px', color: '#7c3aed', marginBottom: '4px' }}>Tension (σ): {tension}</div>
            <input type="range" min="10" max="100" value={tension} onChange={e => setTension(Number(e.target.value))} style={{ width: '100%' }}/>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '10px', color: '#7c3aed', marginBottom: '4px' }}>Radius (R): {radius}nm</div>
            <input type="range" min="80" max="250" value={radius} onChange={e => setRadius(Number(e.target.value))} style={{ width: '100%' }}/>
          </div>
        </div>
        
        <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #e2e8f0', background: tension > threshold ? '#fef3c7' : '#faf5ff' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: tension > threshold ? '#92400e' : '#7c3aed' }}>
              📐 {tension > threshold ? '⚠️ ABOVE THRESHOLD — Pearling!' : '✓ Below threshold — Stable'}
            </div>
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}><ModelViz progress={progress} tension={tension} radius={radius}/></div>
          <div style={{ padding: '10px', background: '#faf5ff', borderTop: '1px solid #e2e8f0', fontSize: '11px', color: '#7c3aed' }}><strong>Equation:</strong> σ {'>'} κ/R² → When tension exceeds rigidity/radius², pearling begins</div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[['σ > κ/R²', 'Threshold', '#7c3aed'], ['~20 kT', 'κ (rigidity)', '#8b5cf6'], ['100-200nm', 'R (radius)', '#a78bfa']].map(([v, l, c]) => <div key={l} style={{ flex: 1, padding: '10px', background: `${c}10`, borderRadius: '10px', border: `2px solid ${c}`, textAlign: 'center' }}><div style={{ fontSize: '14px', fontWeight: '700', color: c, fontFamily: l === 'Threshold' ? 'Georgia, serif' : 'inherit' }}>{v}</div><div style={{ fontSize: '8px', color: c }}>{l}</div></div>)}
        </div>

        {/* Physics Disclaimer */}
        <PhysicsDisclaimer />
      </div>
      <div style={{ width: '340px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '3px' }}>
            {[['paper', '📖'], ['data', '📊'], ['legend', '🔍'], ['info', '🔬'], ['qa', '❓']].map(([t, e]) => <button key={t} onClick={() => setTab(t)} style={{ padding: '4px 8px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '10px', fontWeight: '600', background: tab === t ? '#7c3aed' : '#f1f5f9', color: tab === t ? 'white' : '#64748b' }}>{e} {t.charAt(0).toUpperCase() + t.slice(1)}</button>)}
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
            {tab === 'paper' && (
              <PaperTab 
                panelId={10}
                panelName="Biophysical Model"
                figureName="Figure 7"
                figureNumber="7"
              />
            )}
            {tab === 'data' && <div><div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>📊 Parameters</div><table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}><tbody>{[['Current σ', tension.toFixed(1)], ['Current R', `${radius} nm`], ['Threshold', threshold.toFixed(1)], ['Status', tension > threshold ? 'PEARLING' : 'Stable']].map(([p, v], i) => <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}><td style={{ padding: '5px 4px', color: '#64748b' }}>{p}</td><td style={{ padding: '5px 4px', textAlign: 'right', color: '#6d28d9', fontWeight: '500' }}>{v}</td></tr>)}</tbody></table></div>}
            {tab === 'legend' && <div><div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>🔍 Legend</div><div style={{ fontSize: '11px', lineHeight: '2' }}><div><strong style={{color:'#7c3aed'}}>Purple tubule:</strong> Below threshold</div><div><strong style={{color:'#f59e0b'}}>Orange tubule:</strong> Above threshold</div><div><strong style={{color:'#ef4444'}}>Red dashed line:</strong> Threshold value</div><div><strong>Bar chart:</strong> Current tension vs threshold</div></div></div>}
            {tab === 'info' && <div><div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>🔬 Terms</div><div style={{ fontSize: '11px', lineHeight: '1.8' }}>• <DefTerm term="sigma">σ (sigma)</DefTerm><br/>• <DefTerm term="kappa">κ (kappa)</DefTerm><br/>• <DefTerm term="radius">R (radius)</DefTerm><br/>• <DefTerm term="rayleigh">Rayleigh-Plateau</DefTerm></div></div>}
            {tab === 'qa' && <div><div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>❓ Q&A</div>{[{q: "Why does smaller radius make pearling easier?", a: "R is squared in the denominator. Smaller R → much larger κ/R² → lower threshold."}, {q: "Is this the same as water droplets?", a: "Yes! Same physics. High tension on a cylinder → breaks into spheres (lower energy state)."}].map((x, i) => <div key={i} style={{ marginBottom: '10px', padding: '10px', background: '#f8fafc', borderRadius: '8px' }}><div style={{ fontSize: '11px', fontWeight: '700', marginBottom: '4px' }}>Q: {x.q}</div><div style={{ fontSize: '10px', color: '#64748b' }}>A: {x.a}</div></div>)}</div>}
          </div>
        </div>
      </div>
    </div>
  )
}
