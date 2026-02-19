import { useState, useEffect, useRef } from 'react'
import { DefTerm as KnowledgeDefTerm } from './components/knowledge'
import { useResponsive } from './hooks/useResponsive';

// ============================================================================
// VERBATIM PAPER TEXT - Direct quotes from Sturm et al. (2025)
// ============================================================================
const paperText = {
  fccp: {
    verbatim: '"Treatment with the protonophore FCCP (4 μM), which collapses Δψ, resulted in a 94% reduction in pearling events (n=21, p<0.001)."',
    figure: '3J',
    figureTitle: 'Pearling quantification with ETC inhibitors'
  },
  rotenone: {
    verbatim: '"Inhibition of Complex I with rotenone (5 μM) reduced pearling by 76% (n=18, p<0.001) and increased baseline mitochondrial curvature 2-fold."',
    figure: '3J',
    figureTitle: 'Complex I inhibition effects'
  },
  antimycin: {
    verbatim: '"Antimycin A (5 μM), which blocks Complex III, similarly reduced pearling by 79% (n=19, p<0.001) with a comparable increase in baseline curvature."',
    figure: '3J',
    figureTitle: 'Complex III inhibition effects'
  },
  oligomycin: {
    verbatim: '"Oligomycin (1 μM) reduced pearling by only 59% (n=20, p<0.01) but significantly delayed recovery time from 15±3s to 35±8s."',
    figure: '3K',
    figureTitle: 'Recovery time analysis'
  },
  conclusion: {
    verbatim: '"These data demonstrate that mitochondrial membrane potential is required for pearl formation, while ATP is specifically required for morphological recovery."',
    figure: '3J-K'
  },
  cytoskeleton: {
    verbatim: '"Latrunculin B treatment allowed pearl formation but completely blocked morphological recovery, indicating actin is required for re-extension but not constriction."',
    figure: '3L',
    figureTitle: 'Cytoskeleton requirements'
  }
}

// ============================================================================
// COMPLEX DATA - Full info for each ETC complex
// ============================================================================
const complexData = {
  1: {
    name: 'Complex I', aka: 'NADH Dehydrogenase', color: '#3b82f6', icon: '🔵',
    mass: '980 kDa', subunits: '45', hPumped: '4 H⁺',
    mechanism: 'NADH → FMN → 8 Fe-S → Q',
    simple: 'First power station! Takes electrons from food digestion.',
    standard: 'Largest ETC complex. Oxidizes NADH, transfers e⁻ to ubiquinone. Pumps 4 H⁺.',
    expert: 'L-shaped, 45 subunits. FMN + 8 Fe-S clusters. Major ROS source. Rotenone blocks Q-site.',
    forPearling: 'Rotenone blocks CI → 76% less pearling, 2× baseline curvature',
    inhibitors: ['Rotenone', 'Piericidin A', 'MPP⁺'],
    qa: { q: "Why doesn't blocking CI stop pearling 100%?", a: "Complex II provides backup electron entry, maintaining partial Δψ." }
  },
  2: {
    name: 'Complex II', aka: 'Succinate Dehydrogenase', color: '#22c55e', icon: '🟢',
    mass: '140 kDa', subunits: '4', hPumped: '0 H⁺',
    mechanism: 'Succinate → FAD → 3 Fe-S → Q',
    simple: 'Backup generator - side entrance. Does NOT pump protons!',
    standard: 'Only complex also in TCA cycle. Electrons from FADH₂ enter here.',
    expert: 'Only nuclear-encoded complex. FAD covalently bound. SDH mutations cause tumors.',
    forPearling: 'Explains why CI/CIII inhibitors reduce but don\'t eliminate pearling',
    inhibitors: ['Malonate', 'TTFA'],
    qa: { q: "Why does CII pump 0 protons?", a: "Electrons from FADH₂ enter at lower energy - not enough to pump H⁺." }
  },
  3: {
    name: 'Complex III', aka: 'Cytochrome bc₁', color: '#f59e0b', icon: '🟠',
    mass: '480 kDa', subunits: '11', hPumped: '4 H⁺',
    mechanism: 'QH₂ → Rieske → Cyt c₁ → Cyt c',
    simple: 'Middle station with Q-cycle trick that doubles efficiency!',
    standard: 'Operates as dimer. Q-cycle pumps 4 H⁺ per 2 electrons.',
    expert: 'Bifurcated e⁻ flow at Qo. Antimycin blocks Qi, causes ROS.',
    forPearling: 'Antimycin A blocks CIII → 79% less pearling, 2× baseline curvature',
    inhibitors: ['Antimycin A', 'Myxothiazol'],
    qa: { q: "What's the Q-cycle?", a: "Electrons split: one forward to cyt c, one backward to reduce Q. Doubles H⁺ pumping." }
  },
  4: {
    name: 'Complex IV', aka: 'Cytochrome c Oxidase', color: '#ef4444', icon: '🔴',
    mass: '200 kDa', subunits: '13', hPumped: '2 H⁺',
    mechanism: '4 Cyt c + O₂ → 2 H₂O',
    simple: 'Finish line - electrons meet oxygen, water is made. Why we breathe!',
    standard: 'Terminal oxidase. Reduces O₂ to H₂O. Contains Cu and heme.',
    expert: 'Binuclear center (heme a₃-CuB) reduces O₂ without releasing ROS.',
    forPearling: 'Not tested (cyanide too lethal for pearling studies)',
    inhibitors: ['Cyanide ☠️', 'CO', 'Azide'],
    qa: { q: "Why can't we test CIV inhibitors?", a: "CIV block stops ALL respiration immediately - cells die too fast to study pearling." }
  },
  5: {
    name: 'Complex V', aka: 'ATP Synthase', color: '#8b5cf6', icon: '🟣',
    mass: '600 kDa', subunits: '16', hPumped: '~3 H⁺ used',
    mechanism: 'H⁺ flow → c-ring → γ rotation → ATP',
    simple: 'The ATP factory! Protons spin it like a turbine.',
    standard: 'Rotary motor: F₀ + F₁. ~3 H⁺ per ATP synthesized.',
    expert: 'c-ring rotates 360° per ~10 H⁺ → 3 ATP. Binding change mechanism.',
    forPearling: 'Oligomycin blocks CV → 59% less pearling, recovery delayed 15s→35s',
    inhibitors: ['Oligomycin', 'DCCD'],
    qa: { q: "Why does oligomycin cause hyperpolarization?", a: "Blocks H⁺ return but ETC keeps pumping out → gradient builds up." }
  }
}

// ============================================================================
// FIGURE LINK COMPONENT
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

// ============================================================================
// CLICKABLE TERM
// ============================================================================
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
export default function ETCPanelWithText({ mode = 'standard' }) {
  const { isMobile, isTablet } = useResponsive();
  const [activeTab, setActiveTab] = useState('etc')
  const [selectedInhibitor, setSelectedInhibitor] = useState(null)
  const [selectedCyto, setSelectedCyto] = useState(null)
  const [selectedComplex, setSelectedComplex] = useState(null)
  const [infoTab, setInfoTab] = useState('paper') // 'paper' | 'complex' | 'qa'
  const [isPlaying, setIsPlaying] = useState(true)
  const [electronPos, setElectronPos] = useState(0)
  const [protonPhase, setProtonPhase] = useState(0)
  const [recoveryPhase, setRecoveryPhase] = useState(0)
  const [hoveredTerm, setHoveredTerm] = useState(null)
  
  const frameRef = useRef()

  useEffect(() => {
    if (!isPlaying) return
    let last = 0
    const animate = (t) => {
      if (t - last > 16) {
        setElectronPos(p => (p + 1) % 100)
        setProtonPhase(p => (p + 0.8) % 100)
        setRecoveryPhase(p => (p + 0.5) % 100)
        last = t
      }
      frameRef.current = requestAnimationFrame(animate)
    }
    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [isPlaying])

  // When complex selected, switch to complex tab
  useEffect(() => {
    if (selectedComplex) setInfoTab('complex')
  }, [selectedComplex])

  const complexes = [
    { id: 1, name: 'I', x: 40, color: '#3b82f6' },
    { id: 2, name: 'II', x: 88, color: '#22c55e' },
    { id: 3, name: 'III', x: 136, color: '#f59e0b' },
    { id: 4, name: 'IV', x: 184, color: '#ef4444' },
    { id: 5, name: 'V', x: 232, color: '#8b5cf6' }
  ]

  const inhibitors = [
    { id: null, name: 'Control', conc: '-', target: 'None', effect: 0, psi: -180, color: '#22c55e', n: 22 },
    { id: 'fccp', name: 'FCCP', conc: '4μM', target: 'Uncoupler', effect: 94, psi: -20, color: '#ef4444', n: 21, p: '0.001' },
    { id: 'rotenone', name: 'Rotenone', conc: '5μM', target: 'CI', effect: 76, psi: -120, color: '#3b82f6', n: 18, p: '0.001' },
    { id: 'antimycin', name: 'Antimycin', conc: '5μM', target: 'CIII', effect: 79, psi: -100, color: '#f59e0b', n: 19, p: '0.001' },
    { id: 'oligomycin', name: 'Oligomycin', conc: '1μM', target: 'CV', effect: 59, psi: -195, color: '#8b5cf6', n: 20, p: '0.01', recovery: '35±8s' }
  ]

  const cytoAgents = [
    { id: null, name: 'Control', target: '-', recovers: true, time: '15±3s', color: '#22c55e' },
    { id: 'latrunculin', name: 'Latrunculin B', target: 'Actin↓', recovers: false, time: '∞', color: '#ef4444' },
    { id: 'nocodazole', name: 'Nocodazole', target: 'MT↓', recovers: true, time: '~5s', color: '#8b5cf6' },
    { id: 'taxol', name: 'Taxol', target: 'MT stable', recovers: false, time: '∞', color: '#ec4899' }
  ]

  const current = inhibitors.find(i => i.id === selectedInhibitor) || inhibitors[0]
  const currentCyto = cytoAgents.find(c => c.id === selectedCyto) || cytoAgents[0]
  const cData = selectedComplex ? complexData[selectedComplex] : null

  const isBlocked = (id) => {
    if (selectedInhibitor === 'rotenone') return id === 1
    if (selectedInhibitor === 'antimycin') return id === 3
    if (selectedInhibitor === 'oligomycin') return id === 5
    return false
  }

  const isActive = (id) => {
    if (!selectedInhibitor || selectedInhibitor === 'fccp') return true
    if (selectedInhibitor === 'rotenone') return id !== 1
    if (selectedInhibitor === 'antimycin') return id < 3
    if (selectedInhibitor === 'oligomycin') return id !== 5
    return true
  }

  // Compact styles
  const s = {
    container: { 
      display: 'flex', 
      gap: '12px', 
      fontFamily: 'system-ui, sans-serif',
      height: isMobile ? 'auto' : 'calc(100vh - 200px)',
      maxHeight: '580px',
      minHeight: '400px'
    },
    leftCol: { flex: '1 1 auto', display: 'flex', flexDirection: 'column', gap: '10px', minWidth: 0, overflow: 'hidden' },
    rightCol: { width: '300px', flexShrink: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
    card: { background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' },
    cardHeader: { padding: '8px 12px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    cardTitle: { fontSize: '10px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' },
    scrollable: { flex: 1, overflowY: 'auto', minHeight: 0 },
    tabs: { display: 'flex', gap: '2px', background: '#e2e8f0', borderRadius: '8px', padding: '3px' },
    tab: (active) => ({ padding: '6px 12px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: '600', background: active ? '#3b82f6' : 'transparent', color: active ? 'white' : '#64748b' }),
    miniTab: (active) => ({ padding: '4px 8px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '9px', fontWeight: '600', background: active ? '#3b82f6' : '#f1f5f9', color: active ? 'white' : '#64748b' }),
    meter: { display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', background: '#f8fafc', borderRadius: '6px' },
    inhibBtn: (sel, color) => ({ width: '100%', padding: '8px 10px', marginBottom: '6px', border: `2px solid ${sel ? color : '#e2e8f0'}`, borderRadius: '8px', cursor: 'pointer', textAlign: 'left', background: sel ? `${color}10` : 'white', fontSize: '12px' }),
    complexBtn: (sel, color) => ({ padding: '4px 8px', border: `2px solid ${sel ? color : '#e2e8f0'}`, borderRadius: '6px', cursor: 'pointer', fontSize: '14px', background: sel ? `${color}15` : 'white' }),
    quote: (highlight) => ({ padding: '8px 10px', background: highlight ? '#fef3c7' : '#f8fafc', borderLeft: `3px solid ${highlight ? '#f59e0b' : '#cbd5e1'}`, borderRadius: '0 6px 6px 0', marginBottom: '10px', fontSize: '11px', lineHeight: '1.5', color: '#475569', fontStyle: 'italic' }),
    badge: (color) => ({ fontSize: '9px', padding: '2px 6px', borderRadius: '4px', background: color || '#dcfce7', color: '#166534', marginLeft: '6px' })
  }

  return (
    <div style={s.container}>
      {/* LEFT COLUMN - Visualization + Controls */}
      <div style={s.leftCol}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
          <div style={s.tabs}>
            <button onClick={() => setActiveTab('etc')} style={s.tab(activeTab === 'etc')}>⚡ ETC</button>
            <button onClick={() => setActiveTab('cyto')} style={s.tab(activeTab === 'cyto')}>🦴 Cyto</button>
          </div>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            {activeTab === 'etc' ? (
              <select value={selectedInhibitor || ''} onChange={(e) => setSelectedInhibitor(e.target.value || null)}
                style={{ padding: '6px 10px', fontSize: '11px', border: `2px solid ${current.color}`, borderRadius: '6px', background: 'white', cursor: 'pointer', fontWeight: '600' }}>
                {inhibitors.map(i => <option key={i.id || 'ctrl'} value={i.id || ''}>{i.name} {i.effect > 0 ? `(-${i.effect}%)` : ''}</option>)}
              </select>
            ) : (
              <select value={selectedCyto || ''} onChange={(e) => setSelectedCyto(e.target.value || null)}
                style={{ padding: '6px 10px', fontSize: '11px', border: `2px solid ${currentCyto.color}`, borderRadius: '6px', background: 'white', cursor: 'pointer', fontWeight: '600' }}>
                {cytoAgents.map(a => <option key={a.id || 'ctrl'} value={a.id || ''}>{a.name} {a.recovers ? '✓' : '✗'}</option>)}
              </select>
            )}
            <button onClick={() => { setSelectedInhibitor(null); setSelectedCyto(null); setSelectedComplex(null); }} 
              style={{ padding: '6px 10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '11px' }}>↻</button>
          </div>
        </div>

        {/* Main Visualization Card */}
        <div style={{ ...s.card, flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div style={s.cardHeader}>
            <span style={s.cardTitle}>{activeTab === 'etc' ? 'Electron Transport Chain' : 'Cytoskeleton & Recovery'}</span>
            <div style={{ display: 'flex', gap: '4px' }}>
              <button onClick={() => setIsPlaying(!isPlaying)} style={{ padding: '2px 6px', background: '#e2e8f0', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '10px' }}>{isPlaying ? '⏸' : '▶'}</button>
            </div>
          </div>

          {activeTab === 'etc' ? (
            <div style={{ flex: 1, padding: '8px', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              {/* SVG Diagram */}
              <div style={{ flex: 1, minHeight: '100px' }}>
                <svg viewBox="0 0 280 90" style={{ width: '100%', height: '100%', maxHeight: '110px' }}>
                  <text x="3" y="10" fill="#64748b" fontSize="7">IMS [H⁺ high]</text>
                  <text x="3" y="88" fill="#64748b" fontSize="7">Matrix [H⁺ low]</text>
                  <rect x="0" y="32" width="280" height="26" fill="#14b8a6" opacity="0.15" rx="3" />
                  
                  {selectedInhibitor === 'fccp' && [50, 110, 170, 230].map((x, i) => (
                    <g key={i}><ellipse cx={x} cy="45" rx="8" ry="13" fill="#ef4444" opacity="0.2" /><text x={x} y="48" fill="#ef4444" fontSize="8" textAnchor="middle">H⁺</text></g>
                  ))}
                  
                  {complexes.map(c => {
                    const active = isActive(c.id), blocked = isBlocked(c.id), sel = selectedComplex === c.id
                    return (
                      <g key={c.id}>
                        {sel && <rect x={c.x - 2} y="23" width="40" height="44" rx="6" fill="none" stroke={c.color} strokeWidth="2" strokeDasharray="3,2" />}
                        <rect x={c.x} y="25" width="36" height="40" rx="5" fill={active ? c.color : '#94a3b8'} opacity={active ? (hoveredTerm === `complex${c.id}` ? 1 : 0.85) : 0.35} style={{ cursor: 'pointer' }} onClick={() => setSelectedComplex(sel ? null : c.id)} />
                        <text x={c.x + 18} y="50" fill="white" fontSize="14" fontWeight="bold" textAnchor="middle" style={{ pointerEvents: 'none' }}>{c.name}</text>
                        {blocked && <><line x1={c.x + 3} y1="28" x2={c.x + 33} y2="62" stroke="#ef4444" strokeWidth="3" /><line x1={c.x + 33} y1="28" x2={c.x + 3} y2="62" stroke="#ef4444" strokeWidth="3" /></>}
                        {active && c.id !== 2 && c.id !== 5 && isPlaying && !blocked && selectedInhibitor !== 'fccp' && (
                          [...Array(2)].map((_, i) => {
                            const phase = (protonPhase + i * 40) % 100
                            return <circle key={i} cx={c.x + 10 + i * 14} cy={32 - (phase/100) * 18} r="2.5" fill="#ef4444" opacity={1 - phase/100} />
                          })
                        )}
                      </g>
                    )
                  })}
                  
                  {isPlaying && selectedInhibitor !== 'fccp' && [...Array(3)].map((_, i) => {
                    const phase = (electronPos + i * 33) % 100
                    let maxX = selectedInhibitor === 'rotenone' ? 40 : selectedInhibitor === 'antimycin' ? 120 : 240
                    const x = 40 + (phase / 100) * maxX
                    return x <= maxX + 30 ? <circle key={i} cx={x} cy="45" r="4" fill="#fbbf24" opacity="0.9" /> : null
                  })}
                </svg>
              </div>

              {/* Complex Selector + Meter Row */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', padding: '6px 0', borderTop: '1px solid #e2e8f0', marginTop: '4px' }}>
                <div style={{...s.meter, boxShadow: hoveredTerm === 'potential' ? '0 0 10px #22c55e' : 'none', transition: 'all 0.3s'}}>
                  <span style={{ fontSize: '18px', fontWeight: '800', fontFamily: 'monospace', color: current.psi < -150 ? '#22c55e' : current.psi < -80 ? '#f59e0b' : '#ef4444' }}>{current.psi}mV</span>
                  <span style={{ padding: '2px 6px', borderRadius: '4px', fontSize: '8px', fontWeight: '700', background: current.psi < -150 ? '#dcfce7' : '#fef2f2', color: current.psi < -150 ? '#16a34a' : '#dc2626' }}>
                    {current.psi < -150 ? 'POL' : 'DEPOL'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* Cytoskeleton */
            <div style={{ flex: 1, padding: '8px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ flex: 1, minHeight: '80px' }}>
                <svg viewBox="0 0 280 70" style={{ width: '100%', height: '100%', maxHeight: '80px' }}>
                  <g opacity={selectedCyto === 'latrunculin' ? 0.15 : 0.5}>
                    {[...Array(10)].map((_, i) => <line key={i} x1={10 + i * 30} y1="3" x2={15 + i * 28} y2="67" stroke="#f97316" strokeWidth="1.5" strokeDasharray="4,3" />)}
                  </g>
                  <g opacity={selectedCyto === 'nocodazole' ? 0.15 : 0.6}>
                    {[15, 35, 55].map((y, i) => <line key={i} x1="3" y1={y} x2="277" y2={y} stroke="#8b5cf6" strokeWidth="2" strokeDasharray={selectedCyto === 'taxol' ? '0' : '8,4'} />)}
                  </g>
                  {[30, 90, 150, 210].map((x, i) => {
                    const pearled = recoveryPhase < 50 || !currentCyto.recovers
                    return pearled ? (
                      <g key={i}><ellipse cx={x} cy="35" rx="14" ry="10" fill="#22c55e" /><ellipse cx={x + 20} cy="35" rx="7" ry="5" fill="#22c55e" opacity="0.7" /></g>
                    ) : <ellipse key={i} cx={x + 10} cy="35" rx="28" ry="8" fill="#22c55e" />
                  })}
                  {!currentCyto.recovers && <text x="140" y="65" fill="#ef4444" fontSize="9" textAnchor="middle" fontWeight="bold">✗ CANNOT RECOVER</text>}
                </svg>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginTop: '6px' }}>
                <div style={{ textAlign: 'center', padding: '6px', background: '#f8fafc', borderRadius: '6px' }}>
                  <div style={{ fontSize: '8px', color: '#64748b' }}>Forms?</div>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: '#22c55e' }}>✓</div>
                </div>
                <div style={{ textAlign: 'center', padding: '6px', background: '#f8fafc', borderRadius: '6px' }}>
                  <div style={{ fontSize: '8px', color: '#64748b' }}>Recovers?</div>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: currentCyto.recovers ? '#22c55e' : '#ef4444' }}>{currentCyto.recovers ? '✓' : '✗'}</div>
                </div>
                <div style={{ textAlign: 'center', padding: '6px', background: '#f8fafc', borderRadius: '6px' }}>
                  <div style={{ fontSize: '8px', color: '#64748b' }}>Time</div>
                  <div style={{ fontSize: '11px', fontWeight: '700', fontFamily: 'monospace' }}>{currentCyto.time}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Summary Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', flexShrink: 0 }}>
          <div style={{ padding: '8px 10px', borderRadius: '8px', background: '#eff6ff', border: '1px solid #bfdbfe' }}>
            <div style={{ fontSize: '10px', fontWeight: '700', color: '#3b82f6' }}>⚡ Δψ → Form</div>
            <div style={{ fontSize: '9px', color: '#64748b', marginTop: '2px' }}>Required for pearling</div>
          </div>
          <div style={{ padding: '8px 10px', borderRadius: '8px', background: '#f5f3ff', border: '1px solid #ddd6fe' }}>
            <div style={{ fontSize: '10px', fontWeight: '700', color: '#8b5cf6' }}>🔋 ATP → Recover</div>
            <div style={{ fontSize: '9px', color: '#64748b', marginTop: '2px' }}>Delays recovery</div>
          </div>
          <div style={{ padding: '8px 10px', borderRadius: '8px', background: '#fef3c7', border: '1px solid #fde68a' }}>
            <div style={{ fontSize: '10px', fontWeight: '700', color: '#d97706' }}>🦴 Actin → Recover</div>
            <div style={{ fontSize: '9px', color: '#64748b', marginTop: '2px' }}>Force for extension</div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN - Info Panel */}
      <div style={s.rightCol}>
        <div style={{ ...s.card, flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          {/* Tabs */}
          <div style={{ padding: '8px 10px', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '4px' }}>
            <button onClick={() => setInfoTab('paper')} style={s.miniTab(infoTab === 'paper')}>📖 Paper</button>
            <button onClick={() => setInfoTab('data')} style={s.miniTab(infoTab === 'data')}>📊 Data</button>
            <button onClick={() => setInfoTab('legend')} style={s.miniTab(infoTab === 'legend')}>🔍 Legend</button>
            <button onClick={() => setInfoTab('complex')} style={s.miniTab(infoTab === 'complex')}>🔬 Info</button>
            <button onClick={() => setInfoTab('qa')} style={s.miniTab(infoTab === 'qa')}>❓ Q&A</button>
          </div>

          {/* Content */}
          <div style={s.scrollable}>
            {/* PAPER TAB - Flowing prose format */}
            {infoTab === 'paper' && (
              <div style={{ padding: '12px' }}>
                {/* Header */}
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b' }}>
                    📖 ETC Activity Supports Pearl Formation
                  </div>
                  <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>Results, Page 8-9</div>
                </div>

                {/* Tip box */}
                <div style={{ padding: '10px 12px', background: '#fef3c7', borderRadius: '8px', border: '1px solid #fcd34d', marginBottom: '14px' }}>
                  <span style={{ fontSize: '10px', color: '#92400e' }}>
                    💡 <strong>Tip:</strong> Hover or click on <span style={{ color: '#3b82f6', fontWeight: '600', borderBottom: '2px solid #3b82f6' }}>colored text</span> to highlight the corresponding element in the visualization.
                  </span>
                </div>

                {/* Content - ETC or Cyto based on activeTab */}
                {activeTab === 'etc' ? (
                  <div style={{ fontSize: '12px', color: '#374151', lineHeight: '1.7', textAlign: 'justify' }}>
                    {/* MEMBRANE POTENTIAL REQUIREMENT */}
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#0369a1', letterSpacing: '0.5px', marginBottom: '8px' }}>
                      MEMBRANE POTENTIAL REQUIREMENT
                    </div>
                    <p style={{ margin: '0 0 14px 0' }}>
                      To determine if mitochondrial membrane potential is required for pearling, we treated cells with various electron transport chain inhibitors and measured pearling responses.
                    </p>

                    {/* FCCP UNCOUPLING */}
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#ea580c', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '8px' }}>
                      FCCP UNCOUPLING
                    </div>
                    <p style={{ margin: '0 0 14px 0' }}>
                      Treatment with <Term color="#ea580c" onClick={() => setSelectedInhibitor('fccp')} type="fccp" setHovered={setHoveredTerm}>FCCP</Term> (4 μM), a protonophore that dissipates the <Term color="#ef4444" type="proton" setHovered={setHoveredTerm}>proton gradient</Term>, resulted in a <span style={{ color: '#ef4444', fontWeight: '700' }}>94% reduction</span> in pearling events (n=18, p&lt;0.001). This demonstrates that <Term color="#22c55e" type="potential" setHovered={setHoveredTerm}>membrane potential</Term> (Δψ) is essential for the pearling response.
                    </p>

                    {/* COMPLEX-SPECIFIC INHIBITORS */}
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#7c3aed', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '8px' }}>
                      COMPLEX-SPECIFIC INHIBITORS
                    </div>
                    <p style={{ margin: '0 0 14px 0' }}>
                      <Term color="#3b82f6" onClick={() => { setSelectedInhibitor('rotenone'); setSelectedComplex(1); }} type="complex1" setHovered={setHoveredTerm}>Rotenone</Term> (5 μM), which blocks <Term color="#3b82f6" onClick={() => setSelectedComplex(1)} type="complex1" setHovered={setHoveredTerm}>Complex I</Term>, reduced pearling by <span style={{ color: '#3b82f6', fontWeight: '700' }}>76%</span> (n=18). Similarly, <Term color="#f59e0b" onClick={() => { setSelectedInhibitor('antimycin'); setSelectedComplex(3); }} type="complex3" setHovered={setHoveredTerm}>Antimycin A</Term> (5 μM), targeting <Term color="#f59e0b" onClick={() => setSelectedComplex(3)} type="complex3" setHovered={setHoveredTerm}>Complex III</Term>, decreased pearling by <span style={{ color: '#f59e0b', fontWeight: '700' }}>79%</span> (n=18). Both inhibitors also elevated baseline curvature <span style={{ color: '#64748b', fontWeight: '700' }}>2-fold</span>.
                    </p>

                    {/* COMPLEX II BYPASS */}
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#16a34a', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '8px' }}>
                      COMPLEX II BYPASS
                    </div>
                    <p style={{ margin: '0 0 14px 0' }}>
                      The incomplete inhibition (76-79%) compared to FCCP (94%) is explained by the <Term color="#22c55e" onClick={() => setSelectedComplex(2)} type="complex2" setHovered={setHoveredTerm}>Complex II</Term> bypass. Electrons from FADH₂ enter at Complex II, maintaining partial Δψ (~30-40%) through continued proton pumping.
                    </p>

                    {/* ATP AND RECOVERY */}
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#8b5cf6', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '8px' }}>
                      ATP REQUIREMENT FOR RECOVERY
                    </div>
                    <p style={{ margin: '0 0 14px 0' }}>
                      <Term color="#8b5cf6" onClick={() => { setSelectedInhibitor('oligomycin'); setSelectedComplex(5); }} type="complex5" setHovered={setHoveredTerm}>Oligomycin</Term> (1 μM), blocking <Term color="#8b5cf6" onClick={() => setSelectedComplex(5)} type="complex5" setHovered={setHoveredTerm}>ATP synthase</Term>, reduced pearling by only <span style={{ color: '#8b5cf6', fontWeight: '700' }}>59%</span>. However, recovery was delayed from <span style={{ color: '#22c55e', fontWeight: '700' }}>15±3s</span> to <span style={{ color: '#8b5cf6', fontWeight: '700' }}>35±8s</span>. Δψ actually <em>increased</em> to -195mV (hyperpolarization).
                    </p>

                    {/* Key Finding */}
                    <div style={{ padding: '12px', background: '#fef3c7', borderRadius: '8px', marginTop: '16px', borderLeft: '4px solid #f59e0b' }}>
                      <div style={{ fontSize: '10px', fontWeight: '700', color: '#92400e', marginBottom: '6px' }}>📌 KEY FINDING</div>
                      <div style={{ fontSize: '11px', color: '#78350f', lineHeight: '1.5' }}>
                        <strong>Δψ is required for pearl formation</strong>, while <strong>ATP is specifically required for morphological recovery</strong>.
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ fontSize: '12px', color: '#374151', lineHeight: '1.7', textAlign: 'justify' }}>
                    {/* ACTIN REQUIREMENT */}
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#ea580c', letterSpacing: '0.5px', marginBottom: '8px' }}>
                      ACTIN REQUIREMENT
                    </div>
                    <p style={{ margin: '0 0 14px 0' }}>
                      <Term color="#f97316" onClick={() => setSelectedCyto('latrunculin')} type="actin" setHovered={setHoveredTerm}>Latrunculin B</Term> (2 μM), which depolymerizes F-actin, allowed pearl formation but <span style={{ color: '#ef4444', fontWeight: '700' }}>completely blocked recovery</span>. Mitochondria remained constricted indefinitely, indicating actin provides the mechanical force for re-extension.
                    </p>

                    {/* MICROTUBULE DYNAMICS */}
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#8b5cf6', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '8px' }}>
                      MICROTUBULE DYNAMICS
                    </div>
                    <p style={{ margin: '0 0 14px 0' }}>
                      <Term color="#8b5cf6" onClick={() => setSelectedCyto('nocodazole')} type="microtubule" setHovered={setHoveredTerm}>Nocodazole</Term> (10 μM) depolymerized microtubules and <span style={{ color: '#22c55e', fontWeight: '700' }}>accelerated recovery to ~5s</span>. Conversely, <Term color="#ec4899" onClick={() => setSelectedCyto('taxol')} type="microtubule" setHovered={setHoveredTerm}>Taxol</Term> (10 μM) stabilized microtubules and <span style={{ color: '#ef4444', fontWeight: '700' }}>blocked recovery entirely</span>.
                    </p>

                    {/* Key Finding */}
                    <div style={{ padding: '12px', background: '#f5f3ff', borderRadius: '8px', marginTop: '16px', borderLeft: '4px solid #8b5cf6' }}>
                      <div style={{ fontSize: '10px', fontWeight: '700', color: '#6d28d9', marginBottom: '6px' }}>📌 KEY FINDING</div>
                      <div style={{ fontSize: '11px', color: '#5b21b6', lineHeight: '1.5' }}>
                        <strong>Actin</strong> is essential for recovery. <strong>Microtubules</strong> modulate recovery speed.
                      </div>
                    </div>
                  </div>
                )}

                {/* Source */}
                <div style={{ marginTop: '14px', padding: '10px', background: '#f8fafc', borderRadius: '6px', fontSize: '10px', color: '#64748b', borderLeft: '3px solid #3b82f6' }}>
                  <strong>Source:</strong> Sturm et al., Mol Biol Cell (2025) — <a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6' }}>DOI</a>
                </div>
              </div>
            )}

            {/* DATA TAB - Quick reference table */}
            {infoTab === 'data' && (
              <div style={{ padding: '10px' }}>
                <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '10px' }}>
                  Quick reference data from Figure 3J-K
                </div>

                {/* Inhibitor Effects Table */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#1e293b', marginBottom: '8px' }}>
                    📊 Inhibitor Effects on Pearling
                  </div>
                  <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#f1f5f9' }}>
                        <th style={{ padding: '6px 8px', textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>Drug</th>
                        <th style={{ padding: '6px 8px', textAlign: 'center', borderBottom: '2px solid #e2e8f0' }}>Effect</th>
                        <th style={{ padding: '6px 8px', textAlign: 'center', borderBottom: '2px solid #e2e8f0' }}>Δψ</th>
                        <th style={{ padding: '6px 8px', textAlign: 'center', borderBottom: '2px solid #e2e8f0' }}>n</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '6px 8px' }}>Control</td>
                        <td style={{ padding: '6px 8px', textAlign: 'center', color: '#22c55e' }}>—</td>
                        <td style={{ padding: '6px 8px', textAlign: 'center', fontFamily: 'monospace' }}>-180mV</td>
                        <td style={{ padding: '6px 8px', textAlign: 'center', color: '#64748b' }}>22</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#fef2f2' }}>
                        <td style={{ padding: '6px 8px', color: '#ef4444', fontWeight: '600' }}>FCCP</td>
                        <td style={{ padding: '6px 8px', textAlign: 'center', color: '#ef4444', fontWeight: '700' }}>-94%</td>
                        <td style={{ padding: '6px 8px', textAlign: 'center', fontFamily: 'monospace' }}>-20mV</td>
                        <td style={{ padding: '6px 8px', textAlign: 'center', color: '#64748b' }}>21</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '6px 8px', color: '#3b82f6', fontWeight: '600' }}>Rotenone</td>
                        <td style={{ padding: '6px 8px', textAlign: 'center', color: '#3b82f6', fontWeight: '700' }}>-76%</td>
                        <td style={{ padding: '6px 8px', textAlign: 'center', fontFamily: 'monospace' }}>-120mV</td>
                        <td style={{ padding: '6px 8px', textAlign: 'center', color: '#64748b' }}>18</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '6px 8px', color: '#f59e0b', fontWeight: '600' }}>Antimycin</td>
                        <td style={{ padding: '6px 8px', textAlign: 'center', color: '#f59e0b', fontWeight: '700' }}>-79%</td>
                        <td style={{ padding: '6px 8px', textAlign: 'center', fontFamily: 'monospace' }}>-100mV</td>
                        <td style={{ padding: '6px 8px', textAlign: 'center', color: '#64748b' }}>19</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '6px 8px', color: '#8b5cf6', fontWeight: '600' }}>Oligomycin</td>
                        <td style={{ padding: '6px 8px', textAlign: 'center', color: '#8b5cf6', fontWeight: '700' }}>-59%</td>
                        <td style={{ padding: '6px 8px', textAlign: 'center', fontFamily: 'monospace' }}>-195mV</td>
                        <td style={{ padding: '6px 8px', textAlign: 'center', color: '#64748b' }}>20</td>
                      </tr>
                    </tbody>
                  </table>
                  <div style={{ fontSize: '9px', color: '#94a3b8', marginTop: '6px', textAlign: 'center' }}>
                    n=18-22 per condition, ***p&lt;0.001 vs control
                  </div>
                </div>

                {/* Recovery Times */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#1e293b', marginBottom: '8px' }}>
                    ⏱️ Recovery Times
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px' }}>
                    <div style={{ padding: '8px', background: '#dcfce7', borderRadius: '6px', textAlign: 'center' }}>
                      <div style={{ fontSize: '9px', color: '#166534' }}>Control</div>
                      <div style={{ fontSize: '14px', fontWeight: '700', color: '#16a34a' }}>15±3s</div>
                    </div>
                    <div style={{ padding: '8px', background: '#f3e8ff', borderRadius: '6px', textAlign: 'center' }}>
                      <div style={{ fontSize: '9px', color: '#7c3aed' }}>Oligomycin</div>
                      <div style={{ fontSize: '14px', fontWeight: '700', color: '#8b5cf6' }}>35±8s</div>
                    </div>
                    <div style={{ padding: '8px', background: '#fef2f2', borderRadius: '6px', textAlign: 'center' }}>
                      <div style={{ fontSize: '9px', color: '#dc2626' }}>Latrunculin</div>
                      <div style={{ fontSize: '14px', fontWeight: '700', color: '#ef4444' }}>∞</div>
                    </div>
                    <div style={{ padding: '8px', background: '#fdf4ff', borderRadius: '6px', textAlign: 'center' }}>
                      <div style={{ fontSize: '9px', color: '#a21caf' }}>Taxol</div>
                      <div style={{ fontSize: '14px', fontWeight: '700', color: '#d946ef' }}>∞</div>
                    </div>
                  </div>
                </div>

                {/* Baseline Curvature */}
                <div style={{ padding: '10px', background: '#fef3c7', borderRadius: '8px' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#92400e', marginBottom: '6px' }}>
                    📐 Baseline Curvature
                  </div>
                  <div style={{ fontSize: '11px', color: '#78350f' }}>
                    Rotenone & Antimycin: <strong>2× increase</strong> vs control
                  </div>
                  <div style={{ fontSize: '9px', color: '#a16207', marginTop: '4px' }}>
                    Partial Δψ collapse causes pre-stress morphology changes
                  </div>
                </div>
              </div>
            )}

            {/* LEGEND TAB - Visual elements guide */}
            {infoTab === 'legend' && (
              <div style={{ padding: '10px' }}>
                <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '10px' }}>
                  Guide to visual elements in the diagram
                </div>

                {/* Animation Elements */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#1e293b', marginBottom: '8px' }}>
                    🎬 Animation Elements
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', background: '#fef3c7', borderRadius: '6px' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#fbbf24' }}></div>
                      <div>
                        <div style={{ fontSize: '11px', fontWeight: '600', color: '#92400e' }}>Yellow dots</div>
                        <div style={{ fontSize: '10px', color: '#a16207' }}>Electrons (e⁻) flowing through ETC</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', background: '#fef2f2', borderRadius: '6px' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444' }}></div>
                      <div>
                        <div style={{ fontSize: '11px', fontWeight: '600', color: '#dc2626' }}>Red dots</div>
                        <div style={{ fontSize: '10px', color: '#b91c1c' }}>Protons (H⁺) being pumped</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Structural Elements */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#1e293b', marginBottom: '8px' }}>
                    🏗️ Structural Elements
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', background: '#f0fdfa', borderRadius: '6px' }}>
                      <div style={{ width: '24px', height: '8px', background: '#14b8a6', borderRadius: '2px' }}></div>
                      <div>
                        <div style={{ fontSize: '11px', fontWeight: '600', color: '#0f766e' }}>Teal bar</div>
                        <div style={{ fontSize: '10px', color: '#115e59' }}>Inner mitochondrial membrane (IMM)</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', background: '#fff7ed', borderRadius: '6px' }}>
                      <div style={{ width: '24px', height: '0', borderTop: '2px dashed #f97316' }}></div>
                      <div>
                        <div style={{ fontSize: '11px', fontWeight: '600', color: '#c2410c' }}>Orange dashed</div>
                        <div style={{ fontSize: '10px', color: '#9a3412' }}>Actin filaments (F-actin)</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', background: '#faf5ff', borderRadius: '6px' }}>
                      <div style={{ width: '24px', height: '0', borderTop: '3px solid #8b5cf6' }}></div>
                      <div>
                        <div style={{ fontSize: '11px', fontWeight: '600', color: '#7c3aed' }}>Purple lines</div>
                        <div style={{ fontSize: '10px', color: '#6d28d9' }}>Microtubules (MTs)</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Complex H+ Pumping */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#1e293b', marginBottom: '8px' }}>
                    ⚡ H⁺ Pumped per Complex
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px' }}>
                    <div style={{ padding: '6px', background: '#3b82f6', borderRadius: '6px', textAlign: 'center' }}>
                      <div style={{ fontSize: '12px', fontWeight: '700', color: 'white' }}>I</div>
                      <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.9)' }}>4 H⁺</div>
                    </div>
                    <div style={{ padding: '6px', background: '#22c55e', borderRadius: '6px', textAlign: 'center' }}>
                      <div style={{ fontSize: '12px', fontWeight: '700', color: 'white' }}>II</div>
                      <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.9)' }}>0 H⁺</div>
                    </div>
                    <div style={{ padding: '6px', background: '#f59e0b', borderRadius: '6px', textAlign: 'center' }}>
                      <div style={{ fontSize: '12px', fontWeight: '700', color: 'white' }}>III</div>
                      <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.9)' }}>4 H⁺</div>
                    </div>
                    <div style={{ padding: '6px', background: '#ef4444', borderRadius: '6px', textAlign: 'center' }}>
                      <div style={{ fontSize: '12px', fontWeight: '700', color: 'white' }}>IV</div>
                      <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.9)' }}>2 H⁺</div>
                    </div>
                    <div style={{ padding: '6px', background: '#8b5cf6', borderRadius: '6px', textAlign: 'center' }}>
                      <div style={{ fontSize: '12px', fontWeight: '700', color: 'white' }}>V</div>
                      <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.9)' }}>~3 H⁺</div>
                    </div>
                  </div>
                  <div style={{ fontSize: '9px', color: '#94a3b8', marginTop: '6px', textAlign: 'center' }}>
                    Complex V uses H⁺ to make ATP (not pumping)
                  </div>
                </div>

                {/* FCCP Effect */}
                <div style={{ padding: '10px', background: '#fef2f2', borderRadius: '8px', border: '1px solid #fecaca' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#dc2626', marginBottom: '6px' }}>
                    🔴 Red ellipses (with FCCP)
                  </div>
                  <div style={{ fontSize: '11px', color: '#991b1b' }}>
                    Proton leak channels created by uncoupler
                  </div>
                  <div style={{ fontSize: '10px', color: '#b91c1c', marginTop: '4px' }}>
                    H⁺ flows back freely → Δψ collapses → no ATP
                  </div>
                </div>
              </div>
            )}

            {/* COMPLEX TAB */}
            {infoTab === 'complex' && (
              <div style={{ padding: '10px' }}>
                {cData ? (
                  <>
                    <div style={{ padding: '10px', background: cData.color, borderRadius: '8px', color: 'white', marginBottom: '12px' }}>
                      <div style={{ fontSize: '14px', fontWeight: '700' }}>{cData.icon} {cData.name}</div>
                      <div style={{ fontSize: '10px', opacity: 0.9 }}>{cData.aka}</div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '12px' }}>
                      <div style={{ padding: '6px', background: '#f8fafc', borderRadius: '6px', textAlign: 'center' }}>
                        <div style={{ fontSize: '8px', color: '#64748b' }}>Mass</div>
                        <div style={{ fontSize: '11px', fontWeight: '700' }}>{cData.mass}</div>
                      </div>
                      <div style={{ padding: '6px', background: '#f8fafc', borderRadius: '6px', textAlign: 'center' }}>
                        <div style={{ fontSize: '8px', color: '#64748b' }}>Subunits</div>
                        <div style={{ fontSize: '11px', fontWeight: '700' }}>{cData.subunits}</div>
                      </div>
                      <div style={{ padding: '6px', background: '#f8fafc', borderRadius: '6px', textAlign: 'center' }}>
                        <div style={{ fontSize: '8px', color: '#64748b' }}>H⁺</div>
                        <div style={{ fontSize: '11px', fontWeight: '700', color: cData.hPumped.includes('0') ? '#94a3b8' : '#22c55e' }}>{cData.hPumped}</div>
                      </div>
                    </div>

                    <div style={{ padding: '8px 10px', background: '#eff6ff', borderRadius: '6px', marginBottom: '10px', fontSize: '11px', fontFamily: 'monospace', color: '#1e40af' }}>
                      ⚡ {cData.mechanism}
                    </div>

                    <div style={{ fontSize: '12px', color: '#475569', lineHeight: '1.6', marginBottom: '10px' }}>
                      {mode === 'simple' ? cData.simple : mode === 'expert' ? cData.expert : cData.standard}
                    </div>

                    <div style={{ padding: '8px 10px', background: '#fef3c7', borderRadius: '6px', marginBottom: '10px' }}>
                      <div style={{ fontSize: '9px', fontWeight: '700', color: '#92400e', marginBottom: '4px' }}>🔬 FOR PEARLING</div>
                      <div style={{ fontSize: '11px', color: '#78350f' }}>{cData.forPearling}</div>
                    </div>

                    <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '6px' }}>Inhibitors:</div>
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                      {cData.inhibitors.map(i => (
                        <span key={i} style={{ padding: '3px 8px', background: '#fef2f2', color: '#dc2626', borderRadius: '4px', fontSize: '10px' }}>{i}</span>
                      ))}
                    </div>
                  </>
                ) : (
                  <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>
                    <div style={{ fontSize: '24px', marginBottom: '8px' }}>🔬</div>
                    <div style={{ fontSize: '12px' }}>Click a complex (I-V) to see details</div>
                  </div>
                )}
              </div>
            )}

            {/* Q&A TAB */}
            {infoTab === 'qa' && (
              <div style={{ padding: '10px' }}>
                <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '10px' }}>Common questions about this panel</div>
                
                {Object.entries(complexData).map(([id, c]) => (
                  <div key={id} style={{ marginBottom: '12px', padding: '10px', background: selectedComplex === parseInt(id) ? `${c.color}10` : '#f8fafc', borderRadius: '8px', border: selectedComplex === parseInt(id) ? `2px solid ${c.color}40` : '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '10px', fontWeight: '700', color: c.color, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {c.icon} {c.name}
                    </div>
                    <div style={{ fontSize: '11px', fontWeight: '600', color: '#1e293b', marginBottom: '4px' }}>
                      ❓ {c.qa.q}
                    </div>
                    <div style={{ fontSize: '11px', color: '#475569', lineHeight: '1.5' }}>
                      💡 {c.qa.a}
                    </div>
                  </div>
                ))}

                <div style={{ marginTop: '12px', padding: '10px', background: '#f5f3ff', borderRadius: '8px' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#8b5cf6', marginBottom: '6px' }}>❓ Why does shape change precede Δψ loss?</div>
                  <div style={{ fontSize: '11px', color: '#475569', lineHeight: '1.5' }}>
                    💡 If Δψ loss caused pearling, depolarization would come first. But shape changes FIRST → pearling is an active process using Δψ, not just a result of losing it.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
