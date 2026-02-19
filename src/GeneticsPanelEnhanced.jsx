import { useState, useEffect, useRef } from 'react'
import { useResponsive } from './hooks/useResponsive'
import PaperTab from './components/PaperTab'

const glossary = {
  knockout: "Knockout (KO) — completely removing a gene's function, usually by deleting it",
  knockdown: "Knockdown (KD) — reducing a gene's expression using siRNA or shRNA",
  siRNA: "siRNA — small interfering RNA that degrades specific mRNA, reducing protein levels",
  CRISPR: "CRISPR — gene editing tool that can delete, modify, or insert DNA sequences",
  phenotype: "Phenotype — the observable characteristics resulting from gene expression",
  MICOS: "MICOS — Mitochondrial Contact Site and Cristae Organizing System",
  cardiolipin: "Cardiolipin — a unique lipid found in the inner mitochondrial membrane"
}

const genes = {
  MIC60: { role: 'MICOS (OMM-IMM)', effect: '+27.6% pearling', color: '#dc2626', category: 'MICOS' },
  MIC19: { role: 'MICOS bridging', effect: '+22.8% pearling', color: '#dc2626', category: 'MICOS' },
  MIC12: { role: 'MICOS subunit', effect: '+15.7% pearling', color: '#dc2626', category: 'MICOS' },
  MIC10: { role: 'MICOS curvature', effect: '+13.0% pearling', color: '#dc2626', category: 'MICOS' },
  TAZ1: { role: 'Cardiolipin synth', effect: '+9.4% pearling', color: '#f59e0b', category: 'Cardiolipin' },
  CRD1: { role: 'Cardiolipin synth', effect: '+6.7% pearling', color: '#f59e0b', category: 'Cardiolipin' },
  DNM1: { role: 'Fission (yeast)', effect: '+3.3% (n.s.)', color: '#64748b', category: 'Fission' },
  FIS1: { role: 'Fission adaptor', effect: '+1.5% (n.s.)', color: '#64748b', category: 'Fission' }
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
  return <span style={{ position: 'relative' }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}><span style={{ fontWeight: '600', color: '#7c3aed', borderBottom: '1px dashed #7c3aed', cursor: 'help' }}>{children || term}</span><SmartTooltip show={show && glossary[term]}>{glossary[term]}</SmartTooltip></span>
}

const GeneticsViz = ({ progress, selectedGene, size = 'normal' }) => {
  const t = progress / 100
  const w = size === 'small' ? 200 : 400, h = size === 'small' ? 140 : 180
  const cx = w / 2, cy = h / 2 + 10
  
  const gene = genes[selectedGene] || genes.MIC60
  const isKO = t > 0.3
  const showEffect = t > 0.6
  
  const phase = t < 0.2 ? '1. Normal gene expression' : t < 0.4 ? '2. Apply knockout' : t < 0.6 ? '3. Protein absent' : t < 0.85 ? '4. Observe phenotype' : '5. Pearling increased!'

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', maxWidth: w }}>
      <defs>
        <linearGradient id={`gg${size}`} x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor={gene.color} stopOpacity="0.8"/><stop offset="100%" stopColor={gene.color}/></linearGradient>
      </defs>
      <text x={w/2} y={14} fontSize={size === 'small' ? '8' : '11'} fill="#64748b" textAnchor="middle" fontWeight="600">{phase}</text>
      
      {/* Gene → Protein → Function flow */}
      <g transform={`translate(${size === 'small' ? 20 : 40}, ${cy - 30})`}>
        {/* Gene box */}
        <rect x={0} y={0} width={size === 'small' ? 40 : 60} height={25} rx={4} fill={isKO ? '#ef4444' : '#e2e8f0'} stroke={isKO ? '#dc2626' : '#94a3b8'} strokeWidth={isKO ? 2 : 1}/>
        <text x={size === 'small' ? 20 : 30} y={16} fontSize={size === 'small' ? '7' : '9'} fill={isKO ? 'white' : '#374151'} textAnchor="middle" fontWeight="600">{selectedGene}</text>
        {isKO && <line x1={5} y1={5} x2={(size === 'small' ? 35 : 55)} y2={20} stroke="#dc2626" strokeWidth="3"/>}
        
        {/* Arrow 1 */}
        <path d={`M ${size === 'small' ? 45 : 65} 12 L ${size === 'small' ? 55 : 80} 12`} stroke="#94a3b8" strokeWidth="2" markerEnd="url(#arrGen)"/>
        
        {/* Protein box */}
        <rect x={size === 'small' ? 60 : 85} y={0} width={size === 'small' ? 40 : 60} height={25} rx={4} fill={isKO ? '#fecaca' : gene.color} opacity={isKO ? 0.3 : 1}/>
        <text x={size === 'small' ? 80 : 115} y={16} fontSize={size === 'small' ? '7' : '9'} fill={isKO ? '#94a3b8' : 'white'} textAnchor="middle" fontWeight="600">{isKO ? '(absent)' : 'Protein'}</text>
        
        {/* Arrow 2 */}
        <path d={`M ${size === 'small' ? 105 : 150} 12 L ${size === 'small' ? 115 : 165} 12`} stroke="#94a3b8" strokeWidth="2" markerEnd="url(#arrGen)"/>
        
        {/* Function box */}
        <rect x={size === 'small' ? 120 : 170} y={0} width={size === 'small' ? 50 : 70} height={25} rx={4} fill={showEffect ? '#fef3c7' : '#f1f5f9'} stroke={showEffect ? '#f59e0b' : '#e2e8f0'}/>
        <text x={size === 'small' ? 145 : 205} y={16} fontSize={size === 'small' ? '6' : '8'} fill={showEffect ? '#92400e' : '#64748b'} textAnchor="middle" fontWeight="600">{showEffect ? gene.effect : gene.role}</text>
      </g>
      
      {/* Result visualization - pearled mito */}
      <g transform={`translate(${cx - 60}, ${cy + 15})`}>
        <text x={60} y={-5} fontSize="9" fill="#64748b" textAnchor="middle">{showEffect ? 'Result: More pearling!' : 'Normal tubule:'}</text>
        {!showEffect ? (
          <rect x={10} y={5} width={100} height={16} rx={8} fill="#06b6d4" opacity={0.8}/>
        ) : (
          <g>
            {/* Pearled mitochondria */}
            <ellipse cx={25} cy={13} rx={12} ry={8} fill="#06b6d4"/>
            <rect x={35} y={11} width={10} height={4} fill="#06b6d4" opacity={0.5}/>
            <ellipse cx={55} cy={13} rx={12} ry={8} fill="#06b6d4"/>
            <rect x={65} y={11} width={10} height={4} fill="#06b6d4" opacity={0.5}/>
            <ellipse cx={85} cy={13} rx={12} ry={8} fill="#06b6d4"/>
          </g>
        )}
      </g>
      
      {size === 'small' && <text x={cx} y={h - 2} fontSize="6" fill="#8b5cf6" textAnchor="middle" fontWeight="600">Genetics</text>}
      <defs><marker id="arrGen" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="#94a3b8"/></marker></defs>
    </svg>
  )
}

export default function GeneticsPanelEnhanced() {
  const { isMobile, isTablet } = useResponsive()
  const [progress, setProgress] = useState(0), [isPlaying, setIsPlaying] = useState(true), [tab, setTab] = useState('paper'), [speed, setSpeed] = useState(1), [selectedGene, setSelectedGene] = useState('MIC60')
  useEffect(() => { if (!isPlaying) return; const i = setInterval(() => setProgress(p => (p + 0.4 * speed) % 100), 50); return () => clearInterval(i) }, [isPlaying, speed])

  return (
    <div style={{ display: 'flex', gap: '16px', fontFamily: 'system-ui', height: isMobile ? 'auto' : 'calc(100vh - 200px)', maxHeight: isMobile ? 'none' : '620px', minHeight: isMobile ? 'auto' : '480px' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>Genetic Screen (Yeast)</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => setIsPlaying(!isPlaying)} style={{ width: '40px', height: '40px', borderRadius: '10px', border: 'none', background: isPlaying ? '#ef4444' : '#22c55e', color: 'white', fontSize: '14px', cursor: 'pointer' }}>{isPlaying ? '❚❚' : '▶'}</button>
          <div style={{ flex: 1, height: '8px', borderRadius: '4px', background: '#e2e8f0', cursor: 'pointer' }} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setProgress(((e.clientX - r.left) / r.width) * 100) }}><div style={{ height: '100%', width: `${progress}%`, borderRadius: '4px', background: 'linear-gradient(90deg, #8b5cf6, #a78bfa)' }}/></div>
          <span style={{ fontSize: '12px', color: '#64748b', minWidth: '35px' }}>{Math.round(progress)}%</span>
          {[0.5, 1, 2].map(s => <button key={s} onClick={() => setSpeed(s)} style={{ padding: '4px 8px', border: 'none', borderRadius: '4px', fontSize: '10px', cursor: 'pointer', background: speed === s ? '#8b5cf6' : '#e2e8f0', color: speed === s ? 'white' : '#64748b' }}>{s}x</button>)}
        </div>
        
        {/* Gene selector - grouped by category */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '9px', color: '#64748b', alignSelf: 'center' }}>MICOS:</span>
          {['MIC60', 'MIC19', 'MIC12', 'MIC10'].map(g => <button key={g} onClick={() => setSelectedGene(g)} style={{ padding: '4px 8px', border: 'none', borderRadius: '6px', fontSize: '9px', cursor: 'pointer', background: selectedGene === g ? '#dc2626' : '#fecaca', color: selectedGene === g ? 'white' : '#dc2626', fontWeight: '600' }}>{g}</button>)}
          <span style={{ fontSize: '9px', color: '#64748b', alignSelf: 'center', marginLeft: '8px' }}>Lipid:</span>
          {['TAZ1', 'CRD1'].map(g => <button key={g} onClick={() => setSelectedGene(g)} style={{ padding: '4px 8px', border: 'none', borderRadius: '6px', fontSize: '9px', cursor: 'pointer', background: selectedGene === g ? '#f59e0b' : '#fef3c7', color: selectedGene === g ? 'white' : '#92400e', fontWeight: '600' }}>{g}</button>)}
          <span style={{ fontSize: '9px', color: '#64748b', alignSelf: 'center', marginLeft: '8px' }}>Fission:</span>
          {['DNM1', 'FIS1'].map(g => <button key={g} onClick={() => setSelectedGene(g)} style={{ padding: '4px 8px', border: 'none', borderRadius: '6px', fontSize: '9px', cursor: 'pointer', background: selectedGene === g ? '#64748b' : '#e2e8f0', color: selectedGene === g ? 'white' : '#64748b', fontWeight: '600' }}>{g}</button>)}
        </div>
        
        <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #e2e8f0', background: '#faf5ff' }}><div style={{ fontSize: '11px', fontWeight: '700', color: '#7c3aed' }}>🧬 Gene knockout → Protein absent → Increased pearling</div></div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}><GeneticsViz progress={progress} selectedGene={selectedGene}/></div>
          <div style={{ padding: '10px', background: '#faf5ff', borderTop: '1px solid #e2e8f0', fontSize: '11px', color: '#7c3aed' }}><strong>{selectedGene}:</strong> {genes[selectedGene]?.role} → <span style={{ color: genes[selectedGene]?.color, fontWeight: '700' }}>{genes[selectedGene]?.effect}</span></div>
        </div>
        
        {/* Summary stats */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {[
            ['MICOS KO', '+13-28%', '#dc2626'],
            ['Cardiolipin', '+7-9%', '#f59e0b'],
            ['Fission', 'No effect', '#64748b']
          ].map(([v, l, c]) => (
            <div key={v} style={{ flex: 1, padding: '10px', background: `${c}10`, borderRadius: '10px', border: `2px solid ${c}`, textAlign: 'center' }}>
              <div style={{ fontSize: '12px', fontWeight: '700', color: c }}>{v}</div>
              <div style={{ fontSize: '10px', color: c }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
      
      {/* RIGHT PANEL */}
      <div style={{ width: '360px', flexShrink: 0, display: 'flex', flexDirection: 'column', minHeight: 0, maxHeight: '100%' }}>
        <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
          <div style={{ padding: '10px', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '3px', flexWrap: 'wrap' }}>
            {[['paper', '📖 Paper'], ['data', '📊 Data'], ['legend', '🔍 Legend'], ['qa', '❓ Q&A']].map(([t, label]) => (
              <button key={t} onClick={() => setTab(t)} style={{ padding: '5px 10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '10px', fontWeight: '600', background: tab === t ? '#8b5cf6' : '#f1f5f9', color: tab === t ? 'white' : '#64748b' }}>{label}</button>
            ))}
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px', minHeight: 0 }}>
            
            {/* PAPER TAB - Now uses PaperTab component */}
            {tab === 'paper' && (
              <PaperTab 
                panelId={8}
                panelName="Genetic Screen"
                figureName="Figure 4G"
                figureNumber="4G"
              />
            )}
            
            {/* DATA TAB */}
            {tab === 'data' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>📊 Yeast Knockout Screen</div>
                <table style={{ width: '100%', fontSize: '10px', borderCollapse: 'collapse', marginBottom: '16px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0', background: '#f8fafc' }}>
                      <th style={{ textAlign: 'left', padding: '8px', color: '#64748b' }}>Gene</th>
                      <th style={{ textAlign: 'left', padding: '8px', color: '#64748b' }}>Category</th>
                      <th style={{ textAlign: 'right', padding: '8px', color: '#64748b' }}>Δ Pearling</th>
                      <th style={{ textAlign: 'right', padding: '8px', color: '#64748b' }}>p-value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['MIC60', 'MICOS', '+27.6%', '<0.0001', '#dc2626'],
                      ['MIC19', 'MICOS', '+22.8%', '<0.0001', '#dc2626'],
                      ['MIC12', 'MICOS', '+15.7%', '<0.0001', '#dc2626'],
                      ['MIC10', 'MICOS', '+13.0%', '<0.0001', '#dc2626'],
                      ['TAZ1', 'Cardiolipin', '+9.4%', '<0.001', '#f59e0b'],
                      ['CRD1', 'Cardiolipin', '+6.7%', '0.12', '#f59e0b'],
                      ['DNM1', 'Fission', '+3.3%', 'n.s.', '#64748b'],
                      ['FIS1', 'Fission', '+1.5%', 'n.s.', '#64748b'],
                    ].map(([gene, cat, change, pval, color], i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '6px 8px', fontWeight: '600', color }}>{gene}</td>
                        <td style={{ padding: '6px 8px', color: '#64748b' }}>{cat}</td>
                        <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: '600', color }}>{change}</td>
                        <td style={{ padding: '6px 8px', textAlign: 'right', color: '#64748b', fontSize: '9px' }}>{pval}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div style={{ padding: '12px', background: '#ecfdf5', borderRadius: '8px', fontSize: '10px', color: '#166534', border: '1px solid #bbf7d0' }}>
                  <strong>Interpretation:</strong> MICOS complex knockouts have the largest effect, suggesting cristae structure is critical for maintaining tubular morphology and resisting pearling.
                </div>
              </div>
            )}
            
            {/* LEGEND TAB */}
            {tab === 'legend' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>🔍 Visual Guide</div>
                <div style={{ fontSize: '11px', color: '#374151', lineHeight: '2.2' }}>
                  <div style={{ padding: '8px', background: '#fecaca', borderRadius: '6px', marginBottom: '8px' }}><strong style={{color:'#dc2626'}}>● MICOS genes (red)</strong> — Cristae organizing system. KO increases pearling 13-28%</div>
                  <div style={{ padding: '8px', background: '#fef3c7', borderRadius: '6px', marginBottom: '8px' }}><strong style={{color:'#f59e0b'}}>● Cardiolipin genes (amber)</strong> — Lipid synthesis. KO increases pearling 7-9%</div>
                  <div style={{ padding: '8px', background: '#e2e8f0', borderRadius: '6px', marginBottom: '8px' }}><strong style={{color:'#64748b'}}>● Fission genes (gray)</strong> — DNM1/FIS1. No significant effect on pearling</div>
                  <div style={{ padding: '8px', background: '#fef2f2', borderRadius: '6px' }}><strong style={{color:'#ef4444'}}>✕ Red X</strong> — Gene knockout (complete loss of function)</div>
                </div>
                <div style={{ marginTop: '16px', padding: '10px', background: '#f0f9ff', borderRadius: '8px', fontSize: '10px', color: '#0369a1' }}>
                  <strong>Note:</strong> These experiments were done in budding yeast (S. cerevisiae), which allows systematic genetic screening. The MICOS and cardiolipin pathways are conserved in mammalian cells.
                </div>
              </div>
            )}
            
            {/* Q&A TAB */}
            {tab === 'qa' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>❓ Questions & Answers</div>
                {[
                  { q: "Why does MICOS knockout increase pearling?", a: "The MICOS complex organizes cristae junctions and connects inner/outer membranes. Without it, the membrane loses its high bending rigidity (κ decreases), making it easier for tension to exceed the pearling threshold." },
                  { q: "What is cardiolipin's role?", a: "Cardiolipin is a unique lipid that supports cristae invaginations. TAZ1 and CRD1 are needed for its synthesis. Without cardiolipin, the inner membrane structure is compromised." },
                  { q: "Why don't fission genes affect pearling?", a: "This is key evidence that pearling is NOT caused by the fission machinery (Drp1/DNM1). In fact, other studies show DRP1 knockout INCREASES pearling, likely because hyperfused networks transmit tension farther." },
                  { q: "Why use yeast?", a: "Yeast allows systematic gene deletion screens across the genome. The core mitochondrial biology (MICOS, cardiolipin, fission) is conserved from yeast to humans." },
                  { q: "What about cholesterol?", a: "The paper also tested cholesterol depletion with atorvastatin — this BLOCKED pearling, suggesting some membrane rigidity is needed to hold tension. It's a balance!" }
                ].map((item, i) => (
                  <div key={i} style={{ marginBottom: '12px', padding: '12px', background: '#f8fafc', borderRadius: '10px', borderLeft: '3px solid #8b5cf6' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#5b21b6', marginBottom: '6px' }}>Q: {item.q}</div>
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
