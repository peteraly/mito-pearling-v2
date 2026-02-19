import { useState, useEffect, useRef } from 'react'
import { useResponsive } from './hooks/useResponsive'
import PaperTab from './components/PaperTab'

const glossary = {
  AFM: "AFM (Atomic Force Microscopy) — technique using a tiny probe to measure surface properties at nanometer scale",
  cantilever: "Cantilever — the tiny arm with a sharp tip that touches the sample surface",
  stiffness: "Stiffness — resistance to deformation; measured in N/m or pN/nm",
  indentation: "Indentation — pressing the probe into the sample to measure mechanical properties",
  STED: "STED (Stimulated Emission Depletion) — super-resolution microscopy technique",
  cristae: "Cristae — folds of the inner mitochondrial membrane"
}

const SmartTooltip = ({ children, show, maxWidth = 220 }) => {
  const ref = useRef(null)
  const [pos, setPos] = useState({ left: 0, right: 'auto' })
  useEffect(() => { if (show && ref.current) { const r = ref.current.getBoundingClientRect(); setPos(r.right > window.innerWidth - 20 ? { left: 'auto', right: 0 } : { left: 0, right: 'auto' }) } }, [show])
  if (!show) return null
  return <span ref={ref} style={{ position: 'absolute', bottom: '100%', left: pos.left, right: pos.right, background: '#1e293b', color: 'white', padding: '6px 10px', borderRadius: '6px', fontSize: '10px', zIndex: 1000, marginBottom: '4px', maxWidth, whiteSpace: 'normal', lineHeight: '1.4', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>{children}</span>
}

const DefTerm = ({ term, children }) => {
  const [show, setShow] = useState(false)
  return <span style={{ position: 'relative' }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}><span style={{ fontWeight: '600', color: '#0891b2', borderBottom: '1px dashed #0891b2', cursor: 'help' }}>{children || term}</span><SmartTooltip show={show && glossary[term]}>{glossary[term]}</SmartTooltip></span>
}

const AFMViz = ({ progress, size = 'normal' }) => {
  const t = progress / 100
  const w = size === 'small' ? 200 : 400, h = size === 'small' ? 140 : 180
  const cx = w / 2, cy = h / 2 + 15
  
  const approach = Math.min(1, t * 2)
  const indent = t > 0.5 ? Math.min(1, (t - 0.5) * 2.5) : 0
  const tipY = 30 + approach * 40 + indent * 15
  
  const phase = t < 0.25 ? '1. Cantilever approaches' : t < 0.5 ? '2. Tip contacts surface' : t < 0.75 ? '3. Indentation (measures stiffness)' : '4. Force-distance curve generated'

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', maxWidth: w }}>
      <defs>
        <linearGradient id={`ag${size}`} x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#22d3ee"/><stop offset="100%" stopColor="#06b6d4"/></linearGradient>
      </defs>
      <text x={w/2} y={14} fontSize={size === 'small' ? '8' : '11'} fill="#64748b" textAnchor="middle" fontWeight="600">{phase}</text>
      
      {/* Cantilever arm */}
      <rect x={cx - 40} y={15} width={80} height={8} rx={2} fill="#94a3b8"/>
      <rect x={cx - 5} y={20} width={10} height={tipY - 20} fill="#64748b"/>
      
      {/* Tip (triangle) */}
      <polygon points={`${cx - 8},${tipY} ${cx + 8},${tipY} ${cx},${tipY + 12}`} fill="#475569"/>
      
      {/* Mitochondrion */}
      <ellipse cx={cx} cy={cy + 25} rx={60} ry={20} fill={`url(#ag${size})`}/>
      
      {/* Indentation depression */}
      {indent > 0 && <ellipse cx={cx} cy={cy + 25 - indent * 3} rx={15 * indent} ry={5 * indent} fill="#0891b2" opacity={0.5}/>}
      
      {/* Force arrow */}
      {t > 0.5 && <g opacity={indent}>
        <line x1={cx + 30} y1={tipY + 20} x2={cx + 30} y2={tipY + 5} stroke="#ef4444" strokeWidth="2" markerEnd="url(#arrF)"/>
        <text x={cx + 40} y={tipY + 15} fontSize="8" fill="#ef4444">Force</text>
      </g>}
      
      {/* Force-distance curve (mini) */}
      {t > 0.6 && size !== 'small' && <g transform={`translate(${w - 90}, 30)`} opacity={Math.min(1, (t - 0.6) * 3)}>
        <rect x={0} y={0} width={70} height={50} fill="#f8fafc" stroke="#e2e8f0" rx={4}/>
        <text x={35} y={12} fontSize="7" fill="#64748b" textAnchor="middle">Force-Distance</text>
        <polyline points="10,40 20,38 30,30 40,20 50,15 60,12" fill="none" stroke="#06b6d4" strokeWidth="2"/>
        <text x={10} y={48} fontSize="6" fill="#94a3b8">d</text>
        <text x={62} y={20} fontSize="6" fill="#94a3b8">F</text>
      </g>}
      
      {/* Stiffness readout */}
      {t > 0.7 && <g>
        <text x={cx} y={h - 20} fontSize="10" fill="#06b6d4" textAnchor="middle" fontWeight="600">κ ≈ 20 kT</text>
        <text x={cx} y={h - 8} fontSize="8" fill="#64748b" textAnchor="middle">Bending rigidity measured</text>
      </g>}
      
      {size === 'small' && <text x={cx} y={h - 2} fontSize="6" fill="#06b6d4" textAnchor="middle" fontWeight="600">AFM</text>}
      <defs><marker id="arrF" markerWidth="6" markerHeight="6" refX="3" refY="6" orient="auto"><polygon points="0 6, 3 0, 6 6" fill="#ef4444"/></marker></defs>
    </svg>
  )
}

export default function AFMPanelEnhanced() {
  const { isMobile, isTablet } = useResponsive()
  const [progress, setProgress] = useState(0), [isPlaying, setIsPlaying] = useState(true), [tab, setTab] = useState('paper'), [speed, setSpeed] = useState(1)
  useEffect(() => { if (!isPlaying) return; const i = setInterval(() => setProgress(p => (p + 0.35 * speed) % 100), 50); return () => clearInterval(i) }, [isPlaying, speed])

  return (
    <div style={{ display: 'flex', gap: '16px', fontFamily: 'system-ui', height: isMobile ? 'auto' : 'calc(100vh - 200px)', maxHeight: isMobile ? 'none' : '620px', minHeight: isMobile ? 'auto' : '480px' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>Ultrastructure & Mechanical Properties</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => setIsPlaying(!isPlaying)} style={{ width: '40px', height: '40px', borderRadius: '10px', border: 'none', background: isPlaying ? '#ef4444' : '#22c55e', color: 'white', fontSize: '14px', cursor: 'pointer' }}>{isPlaying ? '❚❚' : '▶'}</button>
          <div style={{ flex: 1, height: '8px', borderRadius: '4px', background: '#e2e8f0', cursor: 'pointer' }} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setProgress(((e.clientX - r.left) / r.width) * 100) }}><div style={{ height: '100%', width: `${progress}%`, borderRadius: '4px', background: 'linear-gradient(90deg, #06b6d4, #22d3ee)' }}/></div>
          <span style={{ fontSize: '12px', color: '#64748b', minWidth: '35px' }}>{Math.round(progress)}%</span>
          {[0.5, 1, 2].map(s => <button key={s} onClick={() => setSpeed(s)} style={{ padding: '4px 8px', border: 'none', borderRadius: '4px', fontSize: '10px', cursor: 'pointer', background: speed === s ? '#06b6d4' : '#e2e8f0', color: speed === s ? 'white' : '#64748b' }}>{s}x</button>)}
        </div>
        <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #e2e8f0', background: '#ecfeff' }}><div style={{ fontSize: '11px', fontWeight: '700', color: '#0891b2' }}>🔬 Conceptual: Measuring membrane stiffness (κ ≈ 20 kT)</div></div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}><AFMViz progress={progress}/></div>
          <div style={{ padding: '10px', background: '#ecfeff', borderTop: '1px solid #e2e8f0', fontSize: '11px', color: '#0891b2' }}><strong>Key value:</strong> κ ≈ 20 kT — used in pearling equation σ {'>'} κ/R²</div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[['~20 kT', 'Bending rigidity', '#06b6d4'], ['+20.4%', 'Area increase', '#8b5cf6'], ['+70.7%', 'Cristae spacing', '#22c55e']].map(([v, l, c]) => <div key={l} style={{ flex: 1, padding: '10px', background: `${c}10`, borderRadius: '10px', border: `2px solid ${c}`, textAlign: 'center' }}><div style={{ fontSize: '16px', fontWeight: '700', color: c }}>{v}</div><div style={{ fontSize: '8px', color: c }}>{l}</div></div>)}
        </div>
      </div>
      
      {/* RIGHT PANEL */}
      <div style={{ width: '360px', flexShrink: 0, display: 'flex', flexDirection: 'column', minHeight: 0, maxHeight: '100%' }}>
        <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
          <div style={{ padding: '10px', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '3px', flexWrap: 'wrap' }}>
            {[['paper', '📖 Paper'], ['data', '📊 Data'], ['legend', '🔍 Legend'], ['qa', '❓ Q&A']].map(([t, label]) => <button key={t} onClick={() => setTab(t)} style={{ padding: '5px 10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '10px', fontWeight: '600', background: tab === t ? '#06b6d4' : '#f1f5f9', color: tab === t ? 'white' : '#64748b' }}>{label}</button>)}
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px', minHeight: 0 }}>
            
            {/* PAPER TAB - Now uses PaperTab component */}
            {tab === 'paper' && (
              <PaperTab 
                panelId={9}
                panelName="Ultrastructure"
                figureName="Figure 4A-F"
                figureNumber="4A-F"
              />
            )}
            
            {/* DATA TAB */}
            {tab === 'data' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>📊 Ultrastructure Data</div>
                <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse', marginBottom: '16px' }}>
                  <thead><tr style={{ borderBottom: '2px solid #e2e8f0', background: '#f8fafc' }}><th style={{ textAlign: 'left', padding: '8px', color: '#64748b' }}>Parameter</th><th style={{ textAlign: 'right', padding: '8px', color: '#06b6d4' }}>Value</th></tr></thead>
                  <tbody>
                    {[
                      ['Bending rigidity (κ)', '~20 kT'],
                      ['Cross-sectional area change', '+20.4%'],
                      ['Inter-cristae distance change', '+70.7%'],
                      ['FIB-SEM resolution', '8 nm isotropic'],
                      ['Pearl width', '320-480 nm'],
                      ['Peak-to-peak distance', '0.8-1.3 μm'],
                    ].map(([p, v], i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}><td style={{ padding: '8px', color: '#374151' }}>{p}</td><td style={{ padding: '8px', textAlign: 'right', fontWeight: '600', color: '#0891b2' }}>{v}</td></tr>
                    ))}
                  </tbody>
                </table>
                <div style={{ padding: '12px', background: '#faf5ff', borderRadius: '8px', fontSize: '10px', color: '#7c3aed', border: '1px solid #e9d5ff' }}>
                  <strong>Note:</strong> The κ ≈ 20 kT value comes from theoretical models and prior literature (Gonzalez-Rodriguez et al., 2015). The ultrastructural changes were measured using live-cell STED microscopy.
                </div>
              </div>
            )}
            
            {/* LEGEND TAB */}
            {tab === 'legend' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>🔍 Visual Guide</div>
                <div style={{ fontSize: '11px', color: '#374151', lineHeight: '2.2' }}>
                  <div style={{ padding: '8px', background: '#f8fafc', borderRadius: '6px', marginBottom: '8px' }}><strong style={{color:'#64748b'}}>Gray arm + triangle</strong> — Conceptual AFM cantilever & tip</div>
                  <div style={{ padding: '8px', background: '#ecfeff', borderRadius: '6px', marginBottom: '8px' }}><strong style={{color:'#06b6d4'}}>● Cyan oval</strong> — Mitochondrion cross-section</div>
                  <div style={{ padding: '8px', background: '#fef2f2', borderRadius: '6px', marginBottom: '8px' }}><strong style={{color:'#ef4444'}}>↓ Red arrow</strong> — Applied force during indentation</div>
                  <div style={{ padding: '8px', background: '#f8fafc', borderRadius: '6px', marginBottom: '8px' }}><strong>Mini graph</strong> — Force-distance curve (stiffness measurement)</div>
                  <div style={{ padding: '8px', background: '#ecfdf5', borderRadius: '6px' }}><strong style={{color:'#22c55e'}}>κ ≈ 20 kT</strong> — Bending rigidity (used in σ {'>'} κ/R²)</div>
                </div>
                <div style={{ marginTop: '16px', padding: '10px', background: '#fef3c7', borderRadius: '8px', fontSize: '10px', color: '#92400e' }}>
                  <strong>⚠️ Note:</strong> This animation is a <em>conceptual illustration</em> of how membrane stiffness relates to the pearling physics. The paper uses STED/FIB-SEM for ultrastructure imaging, not AFM.
                </div>
              </div>
            )}
            
            {/* Q&A TAB */}
            {tab === 'qa' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>❓ Questions & Answers</div>
                {[
                  { q: "Why is κ ≈ 20 kT important?", a: "The pearling equation (σ > κ/R²) requires knowing κ. This value determines how much tension is needed to trigger pearling. 20 kT is relatively soft — allowing pearling to occur under physiological conditions." },
                  { q: "What does the STED imaging show?", a: "Live-cell STED confirmed that during pearling, the cross-sectional area increases by 20.4% and inter-cristae distance increases by 70.7%. The cristae maintain their helicoidal structure even in pearls." },
                  { q: "What is FIB-SEM?", a: "Focused Ion Beam Scanning Electron Microscopy — an 8 nm resolution technique that showed condensed cristae ultrastructure in pearled mitochondria at immune synapses." },
                  { q: "Do pearls still have cristae?", a: "Yes! STED showed that pearls maintain cristae junctions and the helicoidal ramp structure of the Mic60 complex. The membrane is reshaped but not destroyed." },
                  { q: "Do all pearls contain nucleoids?", a: "No — in U2OS cells 77% of pearls contained mtDNA nucleoids, but in fibroblasts only 20% did. Pearls can form with or without nucleoids inside." }
                ].map((item, i) => (
                  <div key={i} style={{ marginBottom: '12px', padding: '12px', background: '#f8fafc', borderRadius: '10px', borderLeft: '3px solid #06b6d4' }}>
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
