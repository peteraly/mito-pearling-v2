#!/bin/bash

# ============================================================================
# PANEL 7: INLINE COMPLEX INFO (NO POPUP)
# Complex details integrated directly into the panel
# ============================================================================

cd ~/mito-pearling-viz || exit 1

echo "🔬 Panel 7: Inline Complex Info (No Popup)"
echo "==========================================="

cat > src/ETCPanelWithText.jsx << 'COMPONENT_EOF'
import { useState, useEffect, useRef } from 'react'

export default function ETCPanelWithText({ mode = 'standard' }) {
  const [activeTab, setActiveTab] = useState('etc')
  const [selectedInhibitor, setSelectedInhibitor] = useState(null)
  const [selectedCyto, setSelectedCyto] = useState(null)
  const [selectedComplex, setSelectedComplex] = useState(null)
  const [expandedCard, setExpandedCard] = useState(null)
  const [isPlaying, setIsPlaying] = useState(true)
  const [showText, setShowText] = useState(true)
  const [electronPos, setElectronPos] = useState(0)
  const [protonPhase, setProtonPhase] = useState(0)
  const [recoveryPhase, setRecoveryPhase] = useState(0)
  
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

  // ============================================================================
  // COMPLEX DATA - Complete info for each complex
  // ============================================================================
  const complexData = {
    1: {
      name: 'Complex I',
      fullName: 'NADH:Ubiquinone Oxidoreductase',
      aka: 'NADH Dehydrogenase',
      mass: '980 kDa',
      subunits: '45',
      hPumped: '4 H⁺',
      role: 'First entry point - takes electrons from NADH',
      mechanism: 'NADH → FMN → 8 Fe-S clusters → Ubiquinone (Q)',
      simple: '🔵 First power station! Takes the "spark" from food digestion and starts the energy chain. Pumps 4 protons.',
      standard: 'Largest ETC complex. Oxidizes NADH, transfers electrons to ubiquinone via FMN and 8 iron-sulfur clusters. Pumps 4 H⁺ per NADH.',
      expert: 'L-shaped, 45 subunits (14 core + 31 supernumerary). NADH binds matrix arm, Q binds membrane arm. Coupling mechanism debated. Major ROS source at IF site.',
      inhibitors: ['Rotenone (pesticide)', 'Piericidin A', 'MPP⁺ (causes Parkinsonism)'],
      diseases: ['Leigh syndrome', "Parkinson's disease", 'LHON (blindness)'],
      analogy: 'Like the first generator in a power plant',
      color: '#3b82f6',
      icon: '🔵'
    },
    2: {
      name: 'Complex II',
      fullName: 'Succinate:Ubiquinone Oxidoreductase',
      aka: 'Succinate Dehydrogenase (SDH)',
      mass: '140 kDa',
      subunits: '4',
      hPumped: '0 H⁺',
      role: 'Backup entry point - electrons from FADH₂ (via succinate)',
      mechanism: 'Succinate → FAD → 3 Fe-S clusters → Ubiquinone (Q)',
      simple: '🟢 Backup generator! A side entrance for electrons. Does NOT pump any protons - less energy extracted.',
      standard: 'Unique: only complex also in TCA cycle. Oxidizes succinate to fumarate. No proton pumping - electrons enter at lower energy.',
      expert: 'Only ETC complex entirely nuclear-encoded. FAD covalently bound to SDHA. Contains heme b for electron tunneling. SDH mutations cause paraganglioma.',
      inhibitors: ['Malonate (competitive)', 'TTFA', '3-NPA'],
      diseases: ['Paraganglioma', 'Pheochromocytoma', 'Gastrointestinal tumors'],
      analogy: 'Like a side entrance that skips the first station',
      color: '#22c55e',
      icon: '🟢'
    },
    3: {
      name: 'Complex III',
      fullName: 'Ubiquinol:Cytochrome c Oxidoreductase',
      aka: 'Cytochrome bc₁ Complex',
      mass: '480 kDa',
      subunits: '11 (dimer)',
      hPumped: '4 H⁺',
      role: 'Middle relay - transfers electrons from Q to cytochrome c',
      mechanism: 'QH₂ → Rieske Fe-S → Cyt c₁ → Cyt c (via Q-cycle)',
      simple: '🟠 Middle station with a clever trick! Uses the "Q-cycle" to pump 4 protons while recycling electrons.',
      standard: 'Operates as dimer. Q-cycle mechanism doubles H⁺ pumping efficiency. Transfers electrons one at a time to cytochrome c.',
      expert: 'Q-cycle: QH₂ at Qo site → 1 e⁻ to Rieske/cyt c₁, 1 e⁻ to cyt bL/bH → reduces Q at Qi. Net: 4 H⁺/2e⁻. Antimycin blocks Qi, causes ROS.',
      inhibitors: ['Antimycin A (Qi site)', 'Myxothiazol (Qo site)', 'Stigmatellin'],
      diseases: ['GRACILE syndrome', 'Exercise intolerance'],
      analogy: 'Like a relay station that doubles its efficiency with a recycling trick',
      color: '#f59e0b',
      icon: '🟠'
    },
    4: {
      name: 'Complex IV',
      fullName: 'Cytochrome c Oxidase',
      aka: 'COX',
      mass: '200 kDa',
      subunits: '13',
      hPumped: '2 H⁺',
      role: 'Final destination - combines electrons with O₂ to make H₂O',
      mechanism: '4 Cyt c + 4H⁺ + O₂ → 4 Cyt c(ox) + 2 H₂O',
      simple: '🔴 The finish line! Electrons meet oxygen, water is produced. This is why we breathe oxygen!',
      standard: 'Terminal oxidase of ETC. Reduces O₂ to H₂O using 4 electrons. Contains copper centers and heme groups.',
      expert: 'Binuclear center (heme a₃-CuB) binds and reduces O₂ without releasing ROS intermediates. CuA accepts e⁻ from cyt c. 1 H⁺ pumped per e⁻.',
      inhibitors: ['Cyanide (CN⁻) ☠️', 'Carbon monoxide (CO)', 'Azide (N₃⁻)', 'H₂S'],
      diseases: ['Leigh syndrome', 'COX deficiency', 'Cardiomyopathy'],
      analogy: 'Like the exhaust of an engine - oxygen in, water out',
      color: '#ef4444',
      icon: '🔴'
    },
    5: {
      name: 'Complex V',
      fullName: 'ATP Synthase',
      aka: 'F₁F₀-ATPase',
      mass: '600 kDa',
      subunits: '16',
      hPumped: '~3 H⁺ used',
      role: 'The ATP factory - uses proton flow to make ATP',
      mechanism: 'H⁺ flow → c-ring rotation → γ rotation → ATP synthesis',
      simple: '🟣 The actual factory! Protons flow back through this spinning motor like water through a turbine, generating ATP (energy currency).',
      standard: 'Rotary motor enzyme. F₀ (membrane) conducts H⁺, causing c-ring rotation. F₁ (matrix) uses rotation to synthesize ATP from ADP + Pi.',
      expert: 'F₁ (α₃β₃γδε) + F₀ (ab₂c₈₋₁₅). 360° rotation per ~10 H⁺ → 3 ATP. Binding change mechanism: L→T→O states. Oligomycin blocks c-ring.',
      inhibitors: ['Oligomycin (F₀ c-ring)', 'DCCD', 'Efrapeptin (F₁)'],
      diseases: ['NARP syndrome', 'Leigh syndrome', 'ATP synthase deficiency'],
      analogy: 'Like a hydroelectric dam turbine - proton flow spins it to generate power',
      color: '#8b5cf6',
      icon: '🟣'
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
    { id: null, name: 'Control', conc: '-', target: 'None', effect: 0, psi: -180, color: '#22c55e',
      mechanism: { simple: '✅ Everything running normally!', standard: 'Active ETC maintains Δψ ≈ -180mV.', expert: 'PMF = Δψ + ΔpH ≈ -220mV. State 3 respiration.' }
    },
    { id: 'fccp', name: 'FCCP', conc: '4 μM', target: 'Proton gradient', effect: 94, psi: -20, color: '#ef4444',
      mechanism: { simple: '🔴 Pokes holes in membrane!', standard: 'Protonophore collapses Δψ.', expert: 'FCCP dissipates ΔμH⁺. Uncoupled respiration.' },
      keyFinding: 'Δψ is REQUIRED for pearling'
    },
    { id: 'rotenone', name: 'Rotenone', conc: '5 μM', target: 'Complex I', effect: 76, psi: -120, color: '#3b82f6',
      mechanism: { simple: '🔵 Blocks Complex I.', standard: 'Blocks NADH dehydrogenase. CII bypass maintains partial Δψ.', expert: 'Binds Q-site of CI. FADH₂ via CII maintains ~65% Δψ.' }
    },
    { id: 'antimycin', name: 'Antimycin A', conc: '5 μM', target: 'Complex III', effect: 79, psi: -100, color: '#f59e0b',
      mechanism: { simple: '🟠 Blocks Complex III.', standard: 'Blocks Qi site of cyt bc₁.', expert: 'Blocks Q-cycle at Qi. QH₂ accumulates → ROS.' }
    },
    { id: 'oligomycin', name: 'Oligomycin', conc: '1 μM', target: 'Complex V', effect: 59, psi: -195, color: '#8b5cf6',
      mechanism: { simple: '🟣 Blocks ATP factory!', standard: 'Blocks F₀ proton channel. Δψ hyperpolarizes.', expert: 'Blocks c-ring rotation. State 4 respiration.' },
      keyFinding: 'Recovery delayed → ATP needed'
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
  const currentComplex = selectedComplex ? complexData[selectedComplex] : null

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
  // INLINE COMPLEX INFO COMPONENT
  // ============================================================================
  const ComplexInfoCard = () => {
    if (!currentComplex) return null
    const c = currentComplex

    return (
      <div style={{
        marginTop: '16px',
        background: `linear-gradient(135deg, ${c.color}08, ${c.color}15)`,
        border: `2px solid ${c.color}40`,
        borderRadius: '16px',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '16px 20px',
          background: c.color,
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ fontSize: '20px', fontWeight: '800' }}>{c.icon} {c.name}</div>
            <div style={{ fontSize: '12px', opacity: 0.9, marginTop: '2px' }}>{c.aka}</div>
          </div>
          <button
            onClick={() => setSelectedComplex(null)}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '8px',
              padding: '6px 12px',
              color: 'white',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: '600'
            }}
          >
            ✕ Close
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '20px' }}>
          {/* Quick Stats Row */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
            <div style={{ padding: '10px 16px', background: 'white', borderRadius: '10px', border: '1px solid #e2e8f0', textAlign: 'center', minWidth: '80px' }}>
              <div style={{ fontSize: '9px', color: '#64748b', marginBottom: '2px' }}>MASS</div>
              <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b' }}>{c.mass}</div>
            </div>
            <div style={{ padding: '10px 16px', background: 'white', borderRadius: '10px', border: '1px solid #e2e8f0', textAlign: 'center', minWidth: '80px' }}>
              <div style={{ fontSize: '9px', color: '#64748b', marginBottom: '2px' }}>SUBUNITS</div>
              <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b' }}>{c.subunits}</div>
            </div>
            <div style={{ padding: '10px 16px', background: 'white', borderRadius: '10px', border: '1px solid #e2e8f0', textAlign: 'center', minWidth: '80px' }}>
              <div style={{ fontSize: '9px', color: '#64748b', marginBottom: '2px' }}>H⁺ PUMPED</div>
              <div style={{ fontSize: '14px', fontWeight: '700', color: c.hPumped.includes('0') ? '#94a3b8' : '#22c55e' }}>{c.hPumped}</div>
            </div>
          </div>

          {/* Role */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Role</div>
            <div style={{ fontSize: '14px', color: '#1e293b', fontWeight: '500' }}>{c.role}</div>
          </div>

          {/* Explanation (mode-dependent) */}
          <div style={{
            padding: '14px',
            background: `${c.color}10`,
            borderRadius: '10px',
            marginBottom: '16px',
            borderLeft: `4px solid ${c.color}`
          }}>
            <div style={{ fontSize: '10px', fontWeight: '700', color: c.color, marginBottom: '6px', textTransform: 'uppercase' }}>
              {mode === 'simple' ? '😊 Simple Explanation' : mode === 'expert' ? '🔬 Expert Details' : '📚 How It Works'}
            </div>
            <div style={{ fontSize: '13px', color: '#475569', lineHeight: '1.6' }}>
              {mode === 'simple' ? c.simple : mode === 'expert' ? c.expert : c.standard}
            </div>
          </div>

          {/* Electron Flow */}
          <div style={{
            padding: '14px',
            background: '#eff6ff',
            borderRadius: '10px',
            marginBottom: '16px'
          }}>
            <div style={{ fontSize: '10px', fontWeight: '700', color: '#3b82f6', marginBottom: '6px' }}>⚡ ELECTRON FLOW</div>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#1e40af', fontFamily: 'monospace' }}>{c.mechanism}</div>
          </div>

          {/* Analogy */}
          <div style={{ marginBottom: '16px', padding: '12px', background: '#fef3c7', borderRadius: '10px' }}>
            <div style={{ fontSize: '13px', color: '#92400e' }}>💡 <strong>Analogy:</strong> {c.analogy}</div>
          </div>

          {/* Two columns: Inhibitors & Diseases */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {/* Inhibitors */}
            <div>
              <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', marginBottom: '8px', textTransform: 'uppercase' }}>🛑 Inhibitors</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {c.inhibitors.map(inh => (
                  <span key={inh} style={{ padding: '6px 10px', background: '#fef2f2', color: '#dc2626', borderRadius: '6px', fontSize: '11px' }}>
                    {inh}
                  </span>
                ))}
              </div>
            </div>

            {/* Diseases */}
            <div>
              <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', marginBottom: '8px', textTransform: 'uppercase' }}>🏥 Related Diseases</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {c.diseases.map(dis => (
                  <span key={dis} style={{ padding: '6px 10px', background: '#fef3c7', color: '#92400e', borderRadius: '6px', fontSize: '11px' }}>
                    {dis}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ============================================================================
  // COMPLEX SELECTOR BUTTONS (for quick selection)
  // ============================================================================
  const ComplexSelector = () => (
    <div style={{ marginTop: '12px' }}>
      <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', marginBottom: '8px', textTransform: 'uppercase' }}>
        Click a complex to learn more
      </div>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {Object.entries(complexData).map(([id, c]) => (
          <button
            key={id}
            onClick={() => setSelectedComplex(selectedComplex === parseInt(id) ? null : parseInt(id))}
            style={{
              padding: '8px 14px',
              background: selectedComplex === parseInt(id) ? c.color : 'white',
              color: selectedComplex === parseInt(id) ? 'white' : c.color,
              border: `2px solid ${c.color}`,
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {c.icon} {c.name.replace('Complex ', '')}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <div style={{ display: 'flex', gap: '16px', fontFamily: 'system-ui, sans-serif' }}>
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
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
              {/* Visualization */}
              <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Electron Transport Chain</span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button onClick={() => setIsPlaying(!isPlaying)} style={{ padding: '4px 10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '11px' }}>{isPlaying ? '⏸' : '▶'}</button>
                    <button onClick={() => { setSelectedInhibitor(null); setSelectedComplex(null); }} style={{ padding: '4px 10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '11px' }}>↻</button>
                  </div>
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

                    {/* COMPLEXES - CLICKABLE */}
                    {complexes.map(c => {
                      const active = isActive(c.id)
                      const blocked = isBlocked(c.id)
                      const selected = selectedComplex === c.id
                      return (
                        <g key={c.id}>
                          {/* Selection ring */}
                          {selected && (
                            <rect
                              x={c.x - 4} y="41" width="56" height="78" rx="12"
                              fill="none" stroke={c.color} strokeWidth="3" strokeDasharray="4,2"
                            />
                          )}
                          {/* Clickable rect */}
                          <rect
                            x={c.x} y="45" width="48" height="70" rx="8"
                            fill={active ? c.color : '#94a3b8'}
                            opacity={active ? (selected ? 1 : 0.85) : 0.35}
                            style={{ cursor: 'pointer' }}
                            onClick={() => setSelectedComplex(selected ? null : c.id)}
                          />
                          <text x={c.x + 24} y="85" fill="white" fontSize="20" fontWeight="bold" textAnchor="middle" style={{ pointerEvents: 'none' }}>{c.name}</text>
                          <text x={c.x + 24} y="100" fill="white" fontSize="7" textAnchor="middle" opacity="0.8" style={{ pointerEvents: 'none' }}>
                            {c.id === 2 ? '0 H⁺' : c.id === 5 ? 'ATP!' : `${c.id === 1 ? 4 : c.id === 3 ? 4 : 2} H⁺`}
                          </text>

                          {/* H+ pumping */}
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

                {/* Complex Selector Buttons */}
                <ComplexSelector />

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
                </div>

                {/* INLINE COMPLEX INFO */}
                <ComplexInfoCard />
              </div>

              {/* Inhibitor Selector */}
              <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '12px' }}>Select Inhibitor</span>
                {inhibitors.map(inhib => {
                  const selected = selectedInhibitor === inhib.id
                  return (
                    <button
                      key={inhib.id || 'ctrl'}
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
                      {selected && inhib.mechanism && (
                        <div style={{ marginTop: '12px', padding: '10px', background: `${inhib.color}08`, borderRadius: '8px', fontSize: '12px', color: '#475569', lineHeight: '1.5' }}>
                          {inhib.mechanism[mode]}
                        </div>
                      )}
                      {selected && inhib.keyFinding && (
                        <div style={{ marginTop: '8px', padding: '8px 10px', background: '#fef3c7', borderRadius: '6px', fontSize: '11px', fontWeight: '600', color: '#92400e' }}>
                          💡 {inhib.keyFinding}
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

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
          </>
        )}

        {/* CYTOSKELETON TAB */}
        {activeTab === 'cyto' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
            <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '12px' }}>Cytoskeleton & Recovery</span>
              
              <div style={{ height: '160px' }}>
                <svg viewBox="0 0 340 140" style={{ width: '100%', height: '100%', display: 'block' }}>
                  <g opacity={selectedCyto === 'latrunculin' ? 0.15 : 0.5}>
                    {[...Array(12)].map((_, i) => (
                      <line key={i} x1={15 + i * 30} y1="5" x2={25 + i * 28} y2="135" stroke="#f97316" strokeWidth="1.5" strokeDasharray="5,3" />
                    ))}
                  </g>
                  <g opacity={selectedCyto === 'nocodazole' ? 0.15 : 0.6}>
                    {[25, 55, 85, 115].map((y, i) => (
                      <line key={i} x1="5" y1={y} x2="335" y2={y} stroke="#8b5cf6" strokeWidth="2.5" strokeDasharray={selectedCyto === 'taxol' ? '0' : '10,5'} />
                    ))}
                  </g>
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

        {mode === 'expert' && (
          <p style={{ marginTop: '16px', fontSize: '11px', color: '#94a3b8', fontStyle: 'italic' }}>
            Data from Figures 3J-K. Sturm et al., Mol Biol Cell (2025). DOI: 10.1091/mbc.E25-06-0302
          </p>
        )}
      </div>

      {/* Text Panel */}
      {showText && (
        <div style={{ width: '320px', flexShrink: 0 }}>
          <div style={{ background: '#fafafa', borderRadius: '16px', border: '1px solid #e2e8f0', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #e2e8f0', background: 'white', borderRadius: '16px 16px 0 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#1e293b', margin: 0 }}>📖 Paper Text</h3>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>Figure 3J-K | Results</div>
                </div>
                <button onClick={() => setShowText(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: '#94a3b8' }}>✕</button>
              </div>
            </div>
            
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
              <div style={{ padding: '10px', background: '#eff6ff', borderRadius: '8px', marginBottom: '16px', fontSize: '11px', color: '#3b82f6' }}>
                💡 Click complexes (I-V) in the diagram for detailed info
              </div>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#ef4444', marginBottom: '6px' }}>FCCP (94% REDUCTION)</div>
                <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.6', margin: 0 }}>
                  <span style={{ color: '#ef4444', fontWeight: '600', cursor: 'pointer' }} onClick={() => setSelectedInhibitor('fccp')}>FCCP</span> (4 μM) collapses Δψ → 94% less pearling. <strong>Δψ is required.</strong>
                </p>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#3b82f6', marginBottom: '6px' }}>ROTENONE (Complex I)</div>
                <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.6', margin: 0 }}>
                  <span style={{ color: '#3b82f6', fontWeight: '600', cursor: 'pointer' }} onClick={() => { setSelectedInhibitor('rotenone'); setSelectedComplex(1); }}>Rotenone</span> blocks <span style={{ color: '#3b82f6', fontWeight: '600', cursor: 'pointer' }} onClick={() => setSelectedComplex(1)}>Complex I</span> → 76% reduction.
                </p>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#f59e0b', marginBottom: '6px' }}>ANTIMYCIN A (Complex III)</div>
                <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.6', margin: 0 }}>
                  <span style={{ color: '#f59e0b', fontWeight: '600', cursor: 'pointer' }} onClick={() => { setSelectedInhibitor('antimycin'); setSelectedComplex(3); }}>Antimycin A</span> blocks <span style={{ color: '#f59e0b', fontWeight: '600', cursor: 'pointer' }} onClick={() => setSelectedComplex(3)}>Complex III</span> → 79% reduction.
                </p>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#8b5cf6', marginBottom: '6px' }}>OLIGOMYCIN (Complex V)</div>
                <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.6', margin: 0 }}>
                  <span style={{ color: '#8b5cf6', fontWeight: '600', cursor: 'pointer' }} onClick={() => { setSelectedInhibitor('oligomycin'); setSelectedComplex(5); }}>Oligomycin</span> blocks <span style={{ color: '#8b5cf6', fontWeight: '600', cursor: 'pointer' }} onClick={() => setSelectedComplex(5)}>Complex V</span> → 59% reduction, delayed recovery (35s).
                </p>
              </div>

              <div style={{ marginTop: '20px', padding: '12px', background: '#f8fafc', borderRadius: '8px', borderLeft: '3px solid #3b82f6' }}>
                <div style={{ fontSize: '10px', color: '#64748b' }}>
                  <strong>Source:</strong> Sturm et al., Mol Biol Cell (2025)<br/>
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

echo "✅ Created Panel 7 with inline Complex info"
echo ""
echo "============================================"
echo "✅ Panel 7: Inline Complex Info (NO POPUP)"
echo "============================================"
echo ""
echo "CHANGES:"
echo "  ✗ Removed popup modal"
echo "  ✓ Complex info now appears INLINE below diagram"
echo "  ✓ Added Complex selector buttons (I, II, III, IV, V)"
echo "  ✓ Clicking diagram boxes also selects complex"
echo "  ✓ Selected complex has dashed border highlight"
echo "  ✓ Close button inline (not modal)"
echo ""
echo "COMPLEX INFO SHOWS:"
echo "  • Mass, Subunits, H⁺ pumped"
echo "  • Role description"
echo "  • Mode-specific explanation"
echo "  • Electron flow mechanism"
echo "  • Analogy"
echo "  • Inhibitors list"
echo "  • Related diseases"
echo ""
echo "Run: npm run dev"
