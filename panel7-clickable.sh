#!/bin/bash

# ============================================================================
# PANEL 7: CLICKABLE COMPLEXES
# Clicking Complex I-V boxes shows detailed info popup
# ============================================================================

cd ~/mito-pearling-viz || exit 1

echo "🔬 Panel 7: Adding Clickable Complex Info..."

cat > src/ETCPanelWithText.jsx << 'COMPONENT_EOF'
import { useState, useEffect, useRef } from 'react'

export default function ETCPanelWithText({ mode = 'standard' }) {
  const [activeTab, setActiveTab] = useState('etc')
  const [selectedInhibitor, setSelectedInhibitor] = useState(null)
  const [selectedCyto, setSelectedCyto] = useState(null)
  const [expandedCard, setExpandedCard] = useState(null)
  const [isPlaying, setIsPlaying] = useState(true)
  const [showText, setShowText] = useState(true)
  const [highlightedId, setHighlightedId] = useState(null)
  const [electronPos, setElectronPos] = useState(0)
  const [protonPhase, setProtonPhase] = useState(0)
  const [recoveryPhase, setRecoveryPhase] = useState(0)
  
  // NEW: Complex info popup state
  const [selectedComplex, setSelectedComplex] = useState(null)
  
  const frameRef = useRef()
  const textRef = useRef()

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

  // ============================================================================
  // COMPLEX DATA - Detailed info for each complex
  // ============================================================================
  const complexData = {
    1: {
      name: 'Complex I',
      fullName: 'NADH:Ubiquinone Oxidoreductase',
      aka: 'NADH Dehydrogenase',
      mass: '980 kDa',
      subunits: '45 subunits',
      shape: 'L-shaped',
      function: 'Oxidizes NADH, transfers electrons to ubiquinone (Q), pumps 4 H⁺',
      mechanism: 'NADH → FMN → 8 Fe-S clusters → Ubiquinone',
      hPumped: '4 H⁺ per 2 electrons',
      inhibitors: ['Rotenone', 'Piericidin A', 'MPP⁺'],
      diseases: ['Leigh syndrome', "Parkinson's disease", 'LHON'],
      simple: 'The first power station! Takes electrons from NADH and pumps 4 protons.',
      expert: 'Largest respiratory complex. Contains FMN and 8 Fe-S clusters. Rotenone binds Q-site. Major ROS source.',
      color: '#3b82f6'
    },
    2: {
      name: 'Complex II',
      fullName: 'Succinate:Ubiquinone Oxidoreductase',
      aka: 'Succinate Dehydrogenase (SDH)',
      mass: '140 kDa',
      subunits: '4 subunits',
      shape: 'Membrane-bound',
      function: 'Oxidizes succinate to fumarate, transfers electrons to ubiquinone',
      mechanism: 'Succinate → FAD → 3 Fe-S clusters → Ubiquinone',
      hPumped: '0 H⁺ (does NOT pump protons!)',
      inhibitors: ['Malonate', 'TTFA'],
      diseases: ['Paraganglioma', 'Pheochromocytoma'],
      simple: 'Backup power! Also part of TCA cycle. Does NOT pump protons.',
      expert: 'Only complex that is also a TCA cycle enzyme. Contains FAD covalently bound. SDH mutations cause tumors.',
      color: '#22c55e'
    },
    3: {
      name: 'Complex III',
      fullName: 'Ubiquinol:Cytochrome c Oxidoreductase',
      aka: 'Cytochrome bc₁ Complex',
      mass: '480 kDa',
      subunits: '11 subunits (dimer)',
      shape: 'Dimeric',
      function: 'Transfers electrons from ubiquinol to cytochrome c via Q-cycle',
      mechanism: 'QH₂ → Rieske Fe-S → Cytochrome c₁ → Cytochrome c',
      hPumped: '4 H⁺ per 2 electrons (via Q-cycle)',
      inhibitors: ['Antimycin A (Qi site)', 'Myxothiazol (Qo site)'],
      diseases: ['GRACILE syndrome'],
      simple: 'Middle power station! Uses clever Q-cycle to pump 4 protons.',
      expert: 'Q-cycle: bifurcated electron flow at Qo site. Antimycin blocks Qi, causes ROS. Contains heme bL, bH, c1.',
      color: '#f59e0b'
    },
    4: {
      name: 'Complex IV',
      fullName: 'Cytochrome c Oxidase',
      aka: 'COX',
      mass: '200 kDa',
      subunits: '13 subunits',
      shape: 'Dimeric',
      function: 'Final electron acceptor - reduces O₂ to H₂O',
      mechanism: '4 Cytochrome c + 4H⁺ + O₂ → 4 Cyt c(ox) + 2 H₂O',
      hPumped: '2 H⁺ per 2 electrons',
      inhibitors: ['Cyanide (CN⁻)', 'Carbon monoxide (CO)', 'Azide (N₃⁻)'],
      diseases: ['Leigh syndrome', 'COX deficiency'],
      simple: 'Final station! Combines electrons with oxygen to make water.',
      expert: 'Binuclear center (heme a₃-CuB) binds and reduces O₂. Contains CuA, heme a, heme a₃, CuB. Proton pumping coupled to O₂ reduction.',
      color: '#ef4444'
    },
    5: {
      name: 'Complex V',
      fullName: 'ATP Synthase',
      aka: 'F₁F₀-ATPase',
      mass: '600 kDa',
      subunits: '16 subunits',
      shape: 'Mushroom-shaped rotary motor',
      function: 'Uses proton gradient to synthesize ATP from ADP + Pi',
      mechanism: 'H⁺ flow through F₀ → c-ring rotation → F₁ conformational changes → ATP synthesis',
      hPumped: '~3 H⁺ consumed per ATP made',
      inhibitors: ['Oligomycin (F₀)', 'DCCD'],
      diseases: ['Leigh syndrome', 'NARP'],
      simple: 'The ATP factory! Protons spin it like a turbine to make ATP.',
      expert: 'Rotary motor: c-ring (8-15 subunits) rotates 360° per ~10 H⁺. γ-subunit rotation drives α₃β₃ conformational changes. 3 ATP per rotation.',
      color: '#8b5cf6'
    }
  }

  // Complexes for SVG
  const complexes = [
    { id: 1, name: 'I', x: 50, color: '#3b82f6' },
    { id: 2, name: 'II', x: 110, color: '#22c55e' },
    { id: 3, name: 'III', x: 170, color: '#f59e0b' },
    { id: 4, name: 'IV', x: 230, color: '#ef4444' },
    { id: 5, name: 'V', x: 290, color: '#8b5cf6' }
  ]

  // Inhibitors
  const inhibitors = [
    { id: null, name: 'Control', conc: '-', target: 'None', effect: 0, psi: -180, recovery: '15s', color: '#22c55e',
      mechanism: { simple: '✅ Everything running normally!', standard: 'Active ETC maintains Δψ ≈ -180mV. Proton motive force drives ATP synthesis.', expert: 'Complexes I-IV pump 10 H⁺/NADH. PMF = Δψ + ΔpH ≈ -220mV. State 3 respiration.' },
      details: { flow: 'NADH → I → Q → III → c → IV → O₂', hPumped: '10 H⁺/NADH (4+0+4+2)', atp: '~2.5 ATP/NADH', o2: '100%' }
    },
    { id: 'fccp', name: 'FCCP', conc: '4 μM', target: 'Proton gradient', effect: 94, psi: -20, recovery: 'N/A', color: '#ef4444',
      mechanism: { simple: '🔴 Pokes holes in membrane! Charge leaks out.', standard: 'Protonophore shuttles H⁺ across membrane, collapsing Δψ.', expert: 'FCCP (pKa ~6) cycles protonated/deprotonated, dissipating ΔμH⁺. ETC uncoupled.' },
      keyFinding: 'Δψ is REQUIRED for pearling'
    },
    { id: 'rotenone', name: 'Rotenone', conc: '5 μM', target: 'Complex I', effect: 76, psi: -120, recovery: '25s', color: '#3b82f6',
      mechanism: { simple: '🔵 Blocks first power station.', standard: 'Blocks NADH dehydrogenase. Complex II bypass maintains partial Δψ. Baseline curvature 2× elevated.', expert: 'Rotenone binds Q-site of CI. FADH₂ via CII maintains ~65% Δψ. ROS↑.' }
    },
    { id: 'antimycin', name: 'Antimycin A', conc: '5 μM', target: 'Complex III', effect: 79, psi: -100, recovery: '28s', color: '#f59e0b',
      mechanism: { simple: '🟠 Stops chain in middle.', standard: 'Blocks Qi site of cytochrome bc₁. Q-cycle halted. Electron backlog creates ROS.', expert: 'Antimycin blocks ubiquinol oxidation at Qi. QH₂ accumulates → O₂•⁻.' }
    },
    { id: 'oligomycin', name: 'Oligomycin', conc: '1 μM', target: 'Complex V', effect: 59, psi: -195, recovery: '35s', color: '#8b5cf6',
      mechanism: { simple: '🟣 Blocks ATP factory but battery OVERCHARGES!', standard: 'Blocks F₀ proton channel. H⁺ cannot return to matrix. Δψ hyperpolarizes.', expert: 'Oligomycin blocks c-ring rotation. PMF cannot dissipate. State 4 respiration.' },
      keyFinding: 'Slower recovery suggests ATP needed'
    }
  ]

  // Cytoskeleton agents
  const cytoAgents = [
    { id: null, name: 'Control', conc: '-', target: '-', recovers: true, time: '15s', color: '#22c55e' },
    { id: 'latrunculin', name: 'Latrunculin B', conc: '2 μM', target: 'F-actin ↓', recovers: false, time: '∞', color: '#ef4444', finding: 'Actin required for RECOVERY' },
    { id: 'nocodazole', name: 'Nocodazole', conc: '10 μM', target: 'MTs ↓', recovers: true, time: '~5s', color: '#8b5cf6', finding: 'MTs add tension' },
    { id: 'taxol', name: 'Taxol', conc: '10 μM', target: 'MTs stable', recovers: false, time: '∞', color: '#ec4899', finding: 'Dynamic MTs required' }
  ]

  const current = inhibitors.find(i => i.id === selectedInhibitor) || inhibitors[0]
  const currentCyto = cytoAgents.find(c => c.id === selectedCyto) || cytoAgents[0]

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

  // ============================================================================
  // COMPLEX INFO POPUP COMPONENT
  // ============================================================================
  const ComplexInfoPopup = () => {
    if (!selectedComplex) return null
    const info = complexData[selectedComplex]
    if (!info) return null

    return (
      <div 
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '20px'
        }}
        onClick={() => setSelectedComplex(null)}
      >
        <div 
          style={{
            background: 'white', borderRadius: '20px', maxWidth: '500px', width: '100%',
            maxHeight: '80vh', overflow: 'auto', padding: '0',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }}
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div style={{ 
            padding: '20px 24px', 
            background: `linear-gradient(135deg, ${info.color}, ${info.color}dd)`,
            borderRadius: '20px 20px 0 0',
            color: 'white'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '28px', fontWeight: '800' }}>{info.name}</div>
                <div style={{ fontSize: '14px', opacity: 0.9, marginTop: '4px' }}>{info.aka}</div>
              </div>
              <button 
                onClick={() => setSelectedComplex(null)}
                style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', color: 'white', fontSize: '18px' }}
              >
                ✕
              </button>
            </div>
            <div style={{ fontSize: '13px', opacity: 0.85, marginTop: '12px' }}>{info.fullName}</div>
          </div>

          {/* Content */}
          <div style={{ padding: '24px' }}>
            {/* Quick Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
              <div style={{ textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '10px' }}>
                <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>Mass</div>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#1e293b' }}>{info.mass}</div>
              </div>
              <div style={{ textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '10px' }}>
                <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>Subunits</div>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#1e293b' }}>{info.subunits}</div>
              </div>
              <div style={{ textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '10px' }}>
                <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>H⁺ Pumped</div>
                <div style={{ fontSize: '15px', fontWeight: '700', color: info.hPumped.includes('0') ? '#94a3b8' : '#22c55e' }}>{info.hPumped.split(' ')[0]}</div>
              </div>
            </div>

            {/* Description based on mode */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', marginBottom: '8px', textTransform: 'uppercase' }}>
                {mode === 'simple' ? '😊 Simple Explanation' : mode === 'expert' ? '🔬 Expert Details' : '📚 How It Works'}
              </div>
              <p style={{ fontSize: '14px', color: '#475569', lineHeight: '1.6', margin: 0 }}>
                {mode === 'simple' ? info.simple : mode === 'expert' ? info.expert : info.function}
              </p>
            </div>

            {/* Mechanism */}
            <div style={{ marginBottom: '20px', padding: '16px', background: '#eff6ff', borderRadius: '12px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#3b82f6', marginBottom: '8px' }}>⚡ Electron Flow</div>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e40af', fontFamily: 'monospace' }}>{info.mechanism}</div>
            </div>

            {/* Inhibitors */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', marginBottom: '8px', textTransform: 'uppercase' }}>🛑 Inhibitors</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {info.inhibitors.map(inh => (
                  <span key={inh} style={{ padding: '6px 12px', background: '#fef2f2', color: '#dc2626', borderRadius: '6px', fontSize: '12px', fontWeight: '500' }}>
                    {inh}
                  </span>
                ))}
              </div>
            </div>

            {/* Related Diseases */}
            <div>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', marginBottom: '8px', textTransform: 'uppercase' }}>🏥 Related Diseases</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {info.diseases.map(dis => (
                  <span key={dis} style={{ padding: '6px 12px', background: '#fef3c7', color: '#92400e', borderRadius: '6px', fontSize: '12px', fontWeight: '500' }}>
                    {dis}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div style={{ padding: '16px 24px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', borderRadius: '0 0 20px 20px' }}>
            <button 
              onClick={() => setSelectedComplex(null)}
              style={{ width: '100%', padding: '12px', background: info.color, color: 'white', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', gap: '16px', fontFamily: 'system-ui, sans-serif' }}>
      {/* Complex Info Popup */}
      <ComplexInfoPopup />

      {/* Main Panel */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b', margin: 0 }}>⚡ ETC & Cytoskeleton</h2>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '4px', background: '#e2e8f0', borderRadius: '10px', padding: '4px' }}>
              <button onClick={() => setActiveTab('etc')} style={{ padding: '8px 16px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', background: activeTab === 'etc' ? '#3b82f6' : 'transparent', color: activeTab === 'etc' ? 'white' : '#64748b' }}>⚡ ETC</button>
              <button onClick={() => setActiveTab('cyto')} style={{ padding: '8px 16px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', background: activeTab === 'cyto' ? '#3b82f6' : 'transparent', color: activeTab === 'cyto' ? 'white' : '#64748b' }}>🦴 Cytoskeleton</button>
            </div>
            <button onClick={() => setShowText(!showText)} style={{ padding: '8px 12px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
              {showText ? '✕ Hide' : '📖 Show'} Text
            </button>
          </div>
        </div>

        {/* ETC TAB */}
        {activeTab === 'etc' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
            {/* Visualization */}
            <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Electron Transport Chain</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => setIsPlaying(!isPlaying)} style={{ padding: '4px 10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '11px' }}>{isPlaying ? '⏸' : '▶'}</button>
                  <button onClick={() => setSelectedInhibitor(null)} style={{ padding: '4px 10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '11px' }}>↻</button>
                </div>
              </div>

              {/* Hint */}
              <div style={{ padding: '8px 12px', background: '#eff6ff', borderRadius: '8px', marginBottom: '12px', fontSize: '11px', color: '#3b82f6' }}>
                💡 <strong>Click any Complex box (I-V)</strong> for detailed information
              </div>

              <div style={{ height: '180px' }}>
                <svg viewBox="0 0 360 160" style={{ width: '100%', height: '100%', display: 'block' }}>
                  <text x="5" y="15" fill="#64748b" fontSize="9" fontWeight="600">Intermembrane Space</text>
                  <text x="320" y="15" fill="#ef4444" fontSize="8">[H⁺] HIGH</text>
                  <text x="5" y="155" fill="#64748b" fontSize="9" fontWeight="600">Matrix</text>
                  <text x="320" y="155" fill="#3b82f6" fontSize="8">[H⁺] LOW</text>

                  <rect x="0" y="60" width="360" height="40" fill="#14b8a6" opacity="0.15" rx="4" />
                  <text x="358" y="85" fill="#14b8a6" fontSize="7" textAnchor="end" opacity="0.6">IMM</text>

                  {/* FCCP holes */}
                  {selectedInhibitor === 'fccp' && [70, 140, 210, 280].map((x, i) => (
                    <g key={i}>
                      <ellipse cx={x} cy="80" rx="12" ry="20" fill="#ef4444" opacity="0.25" />
                      <text x={x} y="83" fill="#ef4444" fontSize="10" textAnchor="middle" fontWeight="bold">H⁺</text>
                      {isPlaying && [...Array(2)].map((_, j) => {
                        const phase = (protonPhase + j * 50 + i * 25) % 100
                        return <circle key={j} cx={x} cy={60 + (phase / 100) * 50} r="3" fill="#ef4444" opacity={1 - phase/100} />
                      })}
                    </g>
                  ))}

                  {/* CLICKABLE COMPLEXES */}
                  {complexes.map(c => {
                    const active = isActive(c.id)
                    const blocked = isBlocked(c.id)
                    return (
                      <g key={c.id}>
                        {/* Clickable rect */}
                        <rect 
                          x={c.x} y="45" width="48" height="70" rx="8"
                          fill={active ? c.color : '#94a3b8'}
                          opacity={active ? 0.85 : 0.35}
                          style={{ cursor: 'pointer' }}
                          onClick={() => setSelectedComplex(c.id)}
                        />
                        {/* Label */}
                        <text 
                          x={c.x + 24} y="87" 
                          fill="white" fontSize="20" fontWeight="bold" textAnchor="middle"
                          style={{ pointerEvents: 'none' }}
                        >
                          {c.name}
                        </text>
                        {/* Click hint */}
                        <text 
                          x={c.x + 24} y="102" 
                          fill="white" fontSize="7" textAnchor="middle" opacity="0.7"
                          style={{ pointerEvents: 'none' }}
                        >
                          click
                        </text>

                        {/* H+ pumping animation */}
                        {active && c.id !== 2 && c.id !== 5 && isPlaying && !blocked && selectedInhibitor !== 'fccp' && (
                          [...Array(3)].map((_, i) => {
                            const phase = (protonPhase + i * 30) % 100
                            return <circle key={i} cx={c.x + 15 + i * 10} cy={60 - (phase/100) * 35} r="3" fill="#ef4444" opacity={1 - phase/100} style={{ pointerEvents: 'none' }} />
                          })
                        )}

                        {/* Blocked X */}
                        {blocked && (
                          <g style={{ pointerEvents: 'none' }}>
                            <line x1={c.x + 4} y1="50" x2={c.x + 44} y2="110" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
                            <line x1={c.x + 44} y1="50" x2={c.x + 4} y2="110" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
                          </g>
                        )}
                      </g>
                    )
                  })}

                  {/* Electrons */}
                  {isPlaying && selectedInhibitor !== 'fccp' && [...Array(4)].map((_, i) => {
                    const phase = (electronPos + i * 25) % 100
                    let maxX = selectedInhibitor === 'rotenone' ? 50 : selectedInhibitor === 'antimycin' ? 150 : 300
                    const x = 50 + (phase / 100) * maxX
                    return x <= maxX + 40 ? <circle key={i} cx={x} cy="80" r="5" fill="#fbbf24" opacity="0.9" style={{ pointerEvents: 'none' }} /> : null
                  })}

                  {selectedInhibitor === 'fccp' && (
                    <text x="180" y="145" fill="#ef4444" fontSize="11" textAnchor="middle" fontWeight="bold">UNCOUPLED – Δψ COLLAPSED</text>
                  )}
                </svg>
              </div>

              {/* Membrane Potential */}
              <div style={{ marginTop: '16px', padding: '16px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>Membrane Potential (Δψ)</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '32px', fontWeight: '800', fontFamily: 'monospace', color: current.psi < -150 ? '#22c55e' : current.psi < -80 ? '#f59e0b' : '#ef4444' }}>{current.psi} mV</span>
                    <span style={{ padding: '4px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: '700', background: current.psi < -150 ? '#dcfce7' : current.psi < -80 ? '#fef3c7' : '#fef2f2', color: current.psi < -150 ? '#16a34a' : current.psi < -80 ? '#d97706' : '#dc2626' }}>
                      {current.psi < -150 ? 'POLARIZED' : current.psi < -80 ? 'PARTIAL' : 'DEPOLARIZED'}
                    </span>
                  </div>
                </div>
                <div style={{ height: '14px', background: '#e2e8f0', borderRadius: '7px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.abs(current.psi) / 2}%`, background: current.psi < -150 ? '#22c55e' : current.psi < -80 ? '#f59e0b' : '#ef4444', transition: 'width 0.3s' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#94a3b8', marginTop: '6px' }}>
                  <span>0 mV</span><span>-100 mV</span><span>-200 mV</span>
                </div>
              </div>
            </div>

            {/* Inhibitor Selector */}
            <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '12px' }}>Select Inhibitor</span>
              {inhibitors.map(inhib => {
                const selected = selectedInhibitor === inhib.id
                const expanded = expandedCard === inhib.id
                return (
                  <div key={inhib.id || 'ctrl'}>
                    <button
                      onClick={() => setSelectedInhibitor(inhib.id)}
                      style={{
                        width: '100%', padding: '14px 16px', marginBottom: '8px',
                        border: `2px solid ${selected ? inhib.color : '#e2e8f0'}`,
                        borderRadius: '12px', cursor: 'pointer', textAlign: 'left',
                        background: selected ? `${inhib.color}12` : 'white'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontWeight: '700', fontSize: '15px', color: '#1e293b' }}>{inhib.name}</div>
                          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>{inhib.conc} • {inhib.target}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '20px', fontWeight: '800', color: inhib.effect > 80 ? '#ef4444' : inhib.effect > 50 ? '#f59e0b' : inhib.effect > 0 ? '#3b82f6' : '#94a3b8' }}>
                            {inhib.effect > 0 ? `-${inhib.effect}%` : '—'}
                          </div>
                          <div style={{ fontSize: '9px', color: '#64748b' }}>pearling</div>
                        </div>
                      </div>

                      {/* Mechanism (when selected) */}
                      {selected && inhib.mechanism && (
                        <div style={{ marginTop: '12px', padding: '10px', background: `${inhib.color}08`, borderRadius: '8px', fontSize: '12px', color: '#475569', lineHeight: '1.5' }}>
                          {inhib.mechanism[mode]}
                        </div>
                      )}

                      {/* Key finding */}
                      {selected && inhib.keyFinding && (
                        <div style={{ marginTop: '8px', padding: '8px 10px', background: '#fef3c7', borderRadius: '6px', fontSize: '11px', fontWeight: '600', color: '#92400e' }}>
                          💡 {inhib.keyFinding}
                        </div>
                      )}
                    </button>

                    {/* Expandable details */}
                    {selected && inhib.details && (
                      <>
                        <button onClick={() => setExpandedCard(expanded ? null : inhib.id)} style={{ width: '100%', padding: '6px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '10px', color: '#64748b', marginBottom: '8px' }}>
                          {expanded ? '▲ Hide Details' : '▼ Show Details'}
                        </button>
                        {expanded && (
                          <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', marginBottom: '8px', fontSize: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #e2e8f0' }}><span style={{ color: '#64748b' }}>e⁻ Flow</span><span style={{ fontWeight: '600' }}>{inhib.details.flow}</span></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #e2e8f0' }}><span style={{ color: '#64748b' }}>H⁺ Pumped</span><span style={{ fontWeight: '600' }}>{inhib.details.hPumped}</span></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #e2e8f0' }}><span style={{ color: '#64748b' }}>ATP Yield</span><span style={{ fontWeight: '600' }}>{inhib.details.atp}</span></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}><span style={{ color: '#64748b' }}>O₂ Rate</span><span style={{ fontWeight: '600' }}>{inhib.details.o2}</span></div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* CYTOSKELETON TAB */}
        {activeTab === 'cyto' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
            {/* Visualization */}
            <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '12px' }}>Cytoskeleton & Recovery</span>
              
              <div style={{ height: '160px' }}>
                <svg viewBox="0 0 340 140" style={{ width: '100%', height: '100%', display: 'block' }}>
                  {/* Actin */}
                  <g opacity={selectedCyto === 'latrunculin' ? 0.15 : 0.5}>
                    {[...Array(12)].map((_, i) => (
                      <line key={i} x1={15 + i * 30} y1="5" x2={25 + i * 28} y2="135" stroke="#f97316" strokeWidth="1.5" strokeDasharray="5,3" />
                    ))}
                  </g>
                  
                  {/* Microtubules */}
                  <g opacity={selectedCyto === 'nocodazole' ? 0.15 : 0.6}>
                    {[25, 55, 85, 115].map((y, i) => (
                      <line key={i} x1="5" y1={y} x2="335" y2={y} stroke="#8b5cf6" strokeWidth="2.5" strokeDasharray={selectedCyto === 'taxol' ? '0' : '10,5'} />
                    ))}
                  </g>
                  
                  {/* Mitochondria */}
                  {[45, 115, 185, 255].map((x, i) => {
                    const pearled = recoveryPhase < 50 || !currentCyto.recovers
                    return pearled ? (
                      <g key={i}>
                        <ellipse cx={x} cy="70" rx="20" ry="16" fill="#22c55e" />
                        <ellipse cx={x + 30} cy="70" rx="10" ry="8" fill="#22c55e" opacity="0.7" />
                      </g>
                    ) : (
                      <ellipse key={i} cx={x + 15} cy="70" rx="45" ry="14" fill="#22c55e" />
                    )
                  })}
                  
                  {!currentCyto.recovers && (
                    <g>
                      <rect x="100" y="115" width="140" height="22" fill="#fef2f2" rx="4" />
                      <text x="170" y="130" fill="#ef4444" fontSize="11" textAnchor="middle" fontWeight="bold">✗ CANNOT RECOVER</text>
                    </g>
                  )}
                </svg>
              </div>

              {/* Recovery Status */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginTop: '16px' }}>
                <div style={{ textAlign: 'center', padding: '14px', background: '#f8fafc', borderRadius: '10px' }}>
                  <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>Pearls Form?</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#22c55e' }}>✓ YES</div>
                </div>
                <div style={{ textAlign: 'center', padding: '14px', background: '#f8fafc', borderRadius: '10px' }}>
                  <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>Can Recover?</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: currentCyto.recovers ? '#22c55e' : '#ef4444' }}>{currentCyto.recovers ? '✓ YES' : '✗ NO'}</div>
                </div>
                <div style={{ textAlign: 'center', padding: '14px', background: '#f8fafc', borderRadius: '10px' }}>
                  <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>Recovery τ</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#64748b', fontFamily: 'monospace' }}>{currentCyto.time}</div>
                </div>
              </div>

              {currentCyto.finding && (
                <div style={{ marginTop: '12px', padding: '12px 16px', background: '#fef3c7', borderRadius: '10px', border: '1px solid #fcd34d' }}>
                  <div style={{ fontSize: '13px', fontWeight: '700', color: '#92400e' }}>💡 {currentCyto.finding}</div>
                </div>
              )}
            </div>

            {/* Agent Selector */}
            <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '12px' }}>Select Treatment</span>
              {cytoAgents.map(agent => {
                const selected = selectedCyto === agent.id
                return (
                  <button
                    key={agent.id || 'ctrl'}
                    onClick={() => setSelectedCyto(agent.id)}
                    style={{
                      width: '100%', padding: '14px 16px', marginBottom: '10px',
                      border: `2px solid ${selected ? agent.color : '#e2e8f0'}`,
                      borderRadius: '12px', cursor: 'pointer', textAlign: 'left',
                      background: selected ? `${agent.color}12` : 'white'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: '700', fontSize: '15px', color: '#1e293b' }}>{agent.name}</div>
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>{agent.conc !== '-' && `${agent.conc} • `}{agent.target}</div>
                      </div>
                      <div style={{ fontSize: '24px', color: agent.recovers ? '#22c55e' : '#ef4444' }}>
                        {agent.recovers ? '✓' : '✗'}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Summary */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginTop: '16px' }}>
          <div style={{ padding: '14px', borderRadius: '12px', background: '#eff6ff', border: '1px solid #bfdbfe' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#3b82f6', marginBottom: '4px' }}>⚡ ETC → FORMATION</div>
            <div style={{ fontSize: '13px', color: '#475569' }}>Membrane potential (Δψ) required for pearling</div>
          </div>
          <div style={{ padding: '14px', borderRadius: '12px', background: '#f5f3ff', border: '1px solid #ddd6fe' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#8b5cf6', marginBottom: '4px' }}>🦴 Actin → RECOVERY</div>
            <div style={{ fontSize: '13px', color: '#475569' }}>Actin provides force for re-extension</div>
          </div>
          <div style={{ padding: '14px', borderRadius: '12px', background: '#fffbeb', border: '1px solid #fde68a' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#d97706', marginBottom: '4px' }}>📊 Δψ → DELAYED</div>
            <div style={{ fontSize: '13px', color: '#475569' }}>Shape change precedes depolarization</div>
          </div>
        </div>

        {mode === 'expert' && (
          <p style={{ marginTop: '16px', fontSize: '11px', color: '#94a3b8', fontStyle: 'italic' }}>
            Data from Figures 3J-K. Sturm et al., Mol Biol Cell (2025). DOI: 10.1091/mbc.E25-06-0302
          </p>
        )}
      </div>

      {/* Text Panel */}
      {showText && (
        <div style={{ width: '320px', flexShrink: 0 }}>
          <div style={{ background: '#fafafa', borderRadius: '16px', border: '1px solid #e2e8f0', height: '100%', display: 'flex', flexDirection: 'column' }} ref={textRef}>
            <div style={{ padding: '16px', borderBottom: '1px solid #e2e8f0', background: 'white', borderRadius: '16px 16px 0 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#1e293b', margin: 0 }}>📖 {activeTab === 'etc' ? 'ETC Activity Supports Pearl Formation' : 'Cytoskeleton Supports Recovery'}</h3>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>Results, Page 8-9 | Figure 3{activeTab === 'etc' ? 'J' : 'K'}</div>
                </div>
                <button onClick={() => setShowText(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: '#94a3b8' }}>✕</button>
              </div>
            </div>
            
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
              <div style={{ padding: '10px', background: '#eff6ff', borderRadius: '8px', marginBottom: '16px', fontSize: '11px', color: '#3b82f6' }}>
                💡 <strong>Interactive:</strong> Click or hover on colored text to highlight the visualization
              </div>

              {activeTab === 'etc' ? (
                <>
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', marginBottom: '6px' }}>EXPERIMENTAL APPROACH</div>
                    <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.6', margin: 0 }}>
                      To determine if mitochondrial <span style={{ color: '#3b82f6', fontWeight: '600', cursor: 'pointer' }} onClick={() => setHighlightedId('psi')}>membrane potential</span> is required for pearling, we treated cells with various <span style={{ color: '#3b82f6', fontWeight: '600', cursor: 'pointer' }}>electron transport chain</span> inhibitors and measured pearling responses.
                    </p>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#ef4444', marginBottom: '6px' }}>FCCP UNCOUPLING</div>
                    <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.6', margin: 0 }}>
                      Treatment with <span style={{ color: '#ef4444', fontWeight: '600', cursor: 'pointer' }} onClick={() => setSelectedInhibitor('fccp')}>FCCP</span> (4 μM), a protonophore that dissipates the proton gradient, resulted in a <span style={{ color: '#ef4444', fontWeight: '700' }}>94% reduction</span> in pearling events (n=18, p&lt;0.001). This demonstrates that <span style={{ color: '#3b82f6', fontWeight: '600' }}>Δψ</span> is essential for the pearling response.
                    </p>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#3b82f6', marginBottom: '6px' }}>COMPLEX I INHIBITION</div>
                    <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.6', margin: 0 }}>
                      <span style={{ color: '#3b82f6', fontWeight: '600', cursor: 'pointer' }} onClick={() => setSelectedInhibitor('rotenone')}>Rotenone</span> (5 μM), which blocks <span style={{ color: '#3b82f6', fontWeight: '600', cursor: 'pointer' }} onClick={() => setSelectedComplex(1)}>Complex I</span> (NADH dehydrogenase), reduced pearling by <span style={{ color: '#3b82f6', fontWeight: '700' }}>76%</span> (n=18). Baseline curvature was elevated approximately 2-fold.
                    </p>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#f59e0b', marginBottom: '6px' }}>COMPLEX III INHIBITION</div>
                    <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.6', margin: 0 }}>
                      <span style={{ color: '#f59e0b', fontWeight: '600', cursor: 'pointer' }} onClick={() => setSelectedInhibitor('antimycin')}>Antimycin A</span> (5 μM), targeting <span style={{ color: '#f59e0b', fontWeight: '600', cursor: 'pointer' }} onClick={() => setSelectedComplex(3)}>Complex III</span> (cytochrome bc₁), decreased pearling by <span style={{ color: '#f59e0b', fontWeight: '700' }}>79%</span> (n=18). Similar to rotenone, baseline curvature was 2-fold elevated.
                    </p>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#8b5cf6', marginBottom: '6px' }}>ATP SYNTHASE INHIBITION</div>
                    <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.6', margin: 0 }}>
                      <span style={{ color: '#8b5cf6', fontWeight: '600', cursor: 'pointer' }} onClick={() => setSelectedInhibitor('oligomycin')}>Oligomycin</span> (1 μM), which blocks <span style={{ color: '#8b5cf6', fontWeight: '600', cursor: 'pointer' }} onClick={() => setSelectedComplex(5)}>Complex V</span> (ATP synthase), had a more moderate effect, reducing pearling by <span style={{ color: '#8b5cf6', fontWeight: '700' }}>59%</span> (n=21). Notably, oligomycin treatment delayed recovery to approximately <span style={{ fontWeight: '600' }}>35 seconds</span>, compared to ~15 seconds in controls.
                    </p>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#22c55e', marginBottom: '6px' }}>KEY CONCLUSION</div>
                    <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.6', margin: 0 }}>
                      These results demonstrate that active <span style={{ color: '#3b82f6', fontWeight: '600' }}>ETC function</span> and <span style={{ color: '#3b82f6', fontWeight: '600' }}>membrane potential</span> are required for mitochondria to undergo the pearling transformation.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', marginBottom: '6px' }}>KEY FINDINGS</div>
                    <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.6', margin: 0 }}>
                      <span style={{ color: '#ef4444', fontWeight: '600', cursor: 'pointer' }} onClick={() => setSelectedCyto('latrunculin')}>Latrunculin B</span> blocks recovery (actin required). <span style={{ color: '#8b5cf6', fontWeight: '600', cursor: 'pointer' }} onClick={() => setSelectedCyto('nocodazole')}>Nocodazole</span> speeds recovery (MTs add tension). <span style={{ color: '#ec4899', fontWeight: '600', cursor: 'pointer' }} onClick={() => setSelectedCyto('taxol')}>Taxol</span> blocks recovery (dynamic MTs needed).
                    </p>
                  </div>
                </>
              )}

              <div style={{ marginTop: '20px', padding: '12px', background: '#f8fafc', borderRadius: '8px', borderLeft: '3px solid #3b82f6' }}>
                <div style={{ fontSize: '10px', color: '#64748b' }}>
                  <strong>Source:</strong> Sturm et al., "The biophysical mechanism of mitochondrial pearling," <em>Mol Biol Cell</em> (2025).<br/>
                  <a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6' }}>DOI: 10.1091/mbc.E25-06-0302</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
COMPONENT_EOF

echo "✅ Created Panel 7 with clickable complexes"
echo ""
echo "============================================"
echo "✅ Panel 7: Clickable Complex Info Popups"
echo "============================================"
echo ""
echo "NEW FEATURES:"
echo ""
echo "📦 CLICK ANY COMPLEX (I-V) TO SEE:"
echo "   • Full name and alternate names"
echo "   • Mass and number of subunits"
echo "   • H⁺ pumped per electron pair"
echo "   • Electron flow mechanism"
echo "   • Mode-specific explanation"
echo "   • Known inhibitors"
echo "   • Related diseases"
echo ""
echo "💡 HINT BOX shows 'Click any Complex box'"
echo "📖 TEXT PANEL: Complex names are clickable"
echo ""
echo "Run: npm run dev"
