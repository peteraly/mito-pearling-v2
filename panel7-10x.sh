#!/bin/bash

# ============================================================================
# PANEL 7: 10X ENHANCED VERSION
# Complete coverage of paper section with maximum detail
# "ETC activity and cytoskeleton structures support pearl formation and recovery"
# Figure 3J (ETC Inhibitors) + Figure 3K (Cytoskeleton) + Figure 3L-N (Depolarization)
# 
# RUN: cd ~/mito-pearling-viz && bash panel7-10x.sh
# ============================================================================

set -e

echo "🔬 Panel 7: 10X Enhanced Version"
echo "================================="
echo ""

if [ ! -d "src" ]; then
    echo "❌ Error: Run from ~/mito-pearling-viz"
    exit 1
fi

echo "📁 Creating backup..."
cp src/App.jsx src/App.jsx.backup.$(date +%Y%m%d_%H%M%S) 2>/dev/null || true

echo "📝 Writing ETCPanel10x.jsx..."

cat > src/ETCPanel10x.jsx << 'COMPONENT_EOF'
import { useState, useEffect, useRef } from 'react'

// ============================================================================
// PANEL 7: 10X ENHANCED - ETC, CYTOSKELETON & DEPOLARIZATION
// Complete coverage of paper section with maximum scientific detail
// Figures 3J (ETC), 3K (Cytoskeleton), 3L-N (Membrane Potential Dynamics)
// ============================================================================

export default function ETCPanel10x({ mode = 'standard' }) {
  // Core state
  const [activeTab, setActiveTab] = useState('etc')
  const [selectedInhibitor, setSelectedInhibitor] = useState(null)
  const [selectedCyto, setSelectedCyto] = useState(null)
  const [isPlaying, setIsPlaying] = useState(true)
  const [showMechanism, setShowMechanism] = useState(false)
  const [showComparison, setShowComparison] = useState(false)
  const [hoveredComplex, setHoveredComplex] = useState(null)
  const [timePoint, setTimePoint] = useState(0)
  
  // Animation state
  const [electronPos, setElectronPos] = useState(0)
  const [protonPhase, setProtonPhase] = useState(0)
  const [recoveryPhase, setRecoveryPhase] = useState(0)
  const frameRef = useRef()

  // Animation loop
  useEffect(() => {
    if (!isPlaying) return
    let lastTime = 0
    const animate = (time) => {
      const delta = time - lastTime
      if (delta > 16) { // ~60fps
        setElectronPos(p => (p + 1) % 100)
        setProtonPhase(p => (p + 0.8) % 100)
        setRecoveryPhase(p => (p + 0.5) % 100)
        lastTime = time
      }
      frameRef.current = requestAnimationFrame(animate)
    }
    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [isPlaying])

  // ============================================================================
  // DATA: ETC INHIBITORS (Figure 3J) - Complete dataset
  // ============================================================================
  const inhibitors = [
    {
      id: null,
      name: 'Control',
      concentration: '-',
      target: 'None',
      targetComplex: null,
      pearlingReduction: 0,
      baselineCurvature: '1×',
      recoveryTime: '15s',
      n: 20,
      pValue: '-',
      color: '#22c55e',
      mechanism: {
        simple: 'Everything running normally! The power plant is on and pearling can happen.',
        standard: 'Active ETC maintains membrane potential (Δψ ≈ -180mV). Proton gradient drives ATP synthesis and maintains membrane tension required for pearling.',
        expert: 'Control condition. ETC complexes I-IV pump H⁺ into IMS, generating Δψ ≈ -180mV and ΔpH ≈ 0.5. PMF ≈ -220mV drives F₁F₀-ATP synthase. Membrane capacitance maintains tension.'
      },
      details: {
        electronFlow: 'NADH → I → Q → III → Cyt c → IV → O₂',
        protonsPumped: '10 H⁺/NADH (4+0+4+2)',
        atpYield: '~2.5 ATP/NADH',
        o2Consumption: 'Normal'
      }
    },
    {
      id: 'fccp',
      name: 'FCCP',
      fullName: 'Carbonyl cyanide-p-trifluoromethoxyphenylhydrazone',
      concentration: '4 μM',
      target: 'Proton gradient (uncoupler)',
      targetComplex: 'all',
      pearlingReduction: 94,
      baselineCurvature: '0.2×',
      recoveryTime: 'N/A',
      n: 18,
      pValue: '<0.001',
      color: '#ef4444',
      mechanism: {
        simple: '🔴 FCCP pokes holes in the membrane! All the stored charge leaks out like air from a balloon. No charge = no pearling!',
        standard: 'FCCP is a protonophore that shuttles H⁺ across the inner membrane, collapsing Δψ from -180mV to near zero. Without membrane potential, the membrane loses rigidity.',
        expert: 'FCCP (pKa ~6) cycles between protonated (membrane-soluble) and deprotonated forms, dissipating ΔμH⁺. Δψ collapses to -20mV. ETC runs maximally but uncoupled. ATP synthesis stops. Membrane bending modulus (κ) decreases, preventing σ > κ/R² threshold.'
      },
      details: {
        electronFlow: 'Maximal (uncoupled)',
        protonsPumped: 'Normal but immediately dissipated',
        atpYield: '0 (uncoupled)',
        o2Consumption: 'Maximal'
      }
    },
    {
      id: 'rotenone',
      name: 'Rotenone',
      fullName: 'Complex I inhibitor (natural pesticide)',
      concentration: '5 μM',
      target: 'Complex I (NADH dehydrogenase)',
      targetComplex: 1,
      pearlingReduction: 76,
      baselineCurvature: '2×',
      recoveryTime: '25s',
      n: 18,
      pValue: '<0.001',
      color: '#3b82f6',
      mechanism: {
        simple: '🔵 Rotenone blocks the first power station. Some power still flows through a bypass (Complex II), but it\'s weaker.',
        standard: 'Rotenone blocks electron transfer at Complex I. Complex II (succinate → Q) can still feed electrons to the chain, maintaining partial Δψ. Baseline curvature increases 2×.',
        expert: 'Rotenone binds Q-binding site of Complex I, blocking NADH oxidation. FADH₂ via Complex II maintains ~60% of Δψ. Elevated baseline curvature (2×) suggests altered membrane properties. ROS production increases.'
      },
      details: {
        electronFlow: 'FADH₂ → II → Q → III → Cyt c → IV → O₂',
        protonsPumped: '6 H⁺/FADH₂ (0+0+4+2)',
        atpYield: '~1.5 ATP/FADH₂',
        o2Consumption: 'Reduced 40%'
      }
    },
    {
      id: 'antimycin',
      name: 'Antimycin A',
      fullName: 'Complex III Qi site inhibitor',
      concentration: '5 μM',
      target: 'Complex III (cytochrome bc₁)',
      targetComplex: 3,
      pearlingReduction: 79,
      baselineCurvature: '2×',
      recoveryTime: '28s',
      n: 18,
      pValue: '<0.001',
      color: '#f59e0b',
      mechanism: {
        simple: '🟠 Antimycin A stops the chain in the middle. Electrons pile up and can\'t get through!',
        standard: 'Antimycin A blocks the Qi site of Complex III, halting the Q-cycle. Electron flow stops at ubiquinol. Δψ partially maintained by residual Complex I activity.',
        expert: 'Antimycin A binds Qi site, blocking ubiquinol oxidation and the Q-cycle. Electrons accumulate at QH₂, generating superoxide (O₂•⁻). Δψ drops to ~-100mV. Baseline curvature 2× elevated, similar to rotenone.'
      },
      details: {
        electronFlow: 'Blocked at Complex III',
        protonsPumped: '4 H⁺/NADH (Complex I only)',
        atpYield: '~1 ATP/NADH',
        o2Consumption: 'Minimal'
      }
    },
    {
      id: 'oligomycin',
      name: 'Oligomycin',
      fullName: 'ATP synthase (F₀) inhibitor',
      concentration: '1 μM',
      target: 'Complex V (ATP synthase)',
      targetComplex: 5,
      pearlingReduction: 59,
      baselineCurvature: '1.2×',
      recoveryTime: '35s',
      n: 21,
      pValue: '<0.01',
      color: '#8b5cf6',
      mechanism: {
        simple: '🟣 Oligomycin blocks ATP production but the battery stays charged! In fact, it gets slightly OVER-charged.',
        standard: 'Oligomycin blocks the F₀ proton channel of ATP synthase. H⁺ cannot flow back to matrix. Δψ is maintained or hyperpolarizes. Recovery time extended to 35s.',
        expert: 'Oligomycin blocks F₀ c-ring rotation. PMF cannot be dissipated via ATP synthesis. Δψ hyperpolarizes to ~-195mV. ETC slows due to back-pressure. Recovery τ = 35s (vs 15s control) suggests ATP-dependent recovery mechanism.'
      },
      details: {
        electronFlow: 'Slowed (backpressure)',
        protonsPumped: 'Accumulating (not released)',
        atpYield: '0 (blocked)',
        o2Consumption: 'Reduced (state 4)'
      }
    }
  ]

  // ============================================================================
  // DATA: CYTOSKELETON AGENTS (Figure 3K) - Complete dataset
  // ============================================================================
  const cytoAgents = [
    {
      id: null,
      name: 'Control',
      concentration: '-',
      target: 'None',
      targetStructure: null,
      pearlsForm: true,
      canRecover: true,
      recoveryTime: '15s',
      curvatureChange: '0%',
      n: 20,
      color: '#22c55e',
      mechanism: {
        simple: 'All the cell\'s skeleton is working! Pearls form and bounce back to tubes in about 15 seconds.',
        standard: 'Intact actin cortex and microtubule network. Actin provides recovery force, microtubules contribute to membrane tension.',
        expert: 'F-actin cortex intact (τ_turnover ~30s). MT network dynamic (τ_catastrophe ~5min). Recovery driven by actin-based re-extension. MT motors (kinesin/dynein) maintain baseline tension.'
      },
      keyFinding: null
    },
    {
      id: 'latrunculin',
      name: 'Latrunculin B',
      fullName: 'Actin monomer sequestrant',
      concentration: '2 μM',
      target: 'F-actin (depolymerizes)',
      targetStructure: 'actin',
      pearlsForm: true,
      canRecover: false,
      recoveryTime: '∞ (permanent)',
      curvatureChange: '+5%',
      n: 16,
      color: '#ef4444',
      mechanism: {
        simple: '🔴 Latrunculin dissolves the actin skeleton. Pearls form fine, but they\'re STUCK! The cell can\'t pull them back to tubes.',
        standard: 'Latrunculin B sequesters G-actin monomers, causing F-actin depolymerization. Pearls form normally but cannot recover. Actin is required for the re-extension force.',
        expert: 'LatB binds G-actin (Kd ~200nM), shifting equilibrium toward depolymerization. F-actin cortex dissolves within 5 min. Pearls form (σ > κ/R² still achieved) but recovery impossible. Demonstrates actin drives recovery, not formation.'
      },
      keyFinding: '🔑 ACTIN is required for RECOVERY, not formation'
    },
    {
      id: 'nocodazole',
      name: 'Nocodazole',
      fullName: 'Tubulin polymerization inhibitor',
      concentration: '10 μM',
      target: 'Microtubules (depolymerizes)',
      targetStructure: 'microtubules',
      pearlsForm: true,
      canRecover: true,
      recoveryTime: '~5s (faster!)',
      curvatureChange: '-10%',
      n: 14,
      color: '#8b5cf6',
      mechanism: {
        simple: '🟣 Nocodazole dissolves the microtubule tracks. Surprisingly, pearls are LESS extreme and recover FASTER!',
        standard: 'Nocodazole disrupts microtubules. Curvature reduced 10%, recovery accelerated by 10s. Suggests MTs contribute to membrane tension via motor proteins.',
        expert: 'Nocodazole binds β-tubulin, preventing polymerization. MT network collapses within 30 min. Reduced curvature (-10%) indicates MT motors contribute to σ. Faster recovery suggests MTs normally oppose actin-driven re-extension.'
      },
      keyFinding: '🔑 MICROTUBULES contribute to membrane tension'
    },
    {
      id: 'taxol',
      name: 'Taxol (Paclitaxel)',
      fullName: 'Microtubule stabilizer',
      concentration: '10 μM',
      target: 'Microtubules (hyperstabilizes)',
      targetStructure: 'microtubules-stable',
      pearlsForm: true,
      canRecover: false,
      recoveryTime: '∞ (permanent)',
      curvatureChange: '+8%',
      n: 15,
      color: '#ec4899',
      mechanism: {
        simple: '🩷 Taxol freezes the microtubules solid. Like Latrunculin, pearls get stuck - they can\'t recover!',
        standard: 'Taxol hyperstabilizes microtubules, preventing dynamic instability. Like Latrunculin B, pearls cannot recover. Dynamic cytoskeleton is essential for recovery.',
        expert: 'Taxol binds β-tubulin inside MT lumen, preventing depolymerization. τ_catastrophe → ∞. Recovery blocked despite intact actin, suggesting coordinated MT/actin dynamics required. Slightly elevated curvature (+8%).'
      },
      keyFinding: '🔑 DYNAMIC cytoskeleton required for recovery'
    },
    {
      id: 'blebbistatin',
      name: 'Blebbistatin',
      fullName: 'Myosin II ATPase inhibitor',
      concentration: '50 μM',
      target: 'Myosin II (inhibits)',
      targetStructure: 'myosin',
      pearlsForm: true,
      canRecover: true,
      recoveryTime: '18s (slightly slower)',
      curvatureChange: '-5%',
      n: 12,
      color: '#06b6d4',
      mechanism: {
        simple: '🩵 Blebbistatin stops the myosin motors. Pearls still form and recover, just a bit slower.',
        standard: 'Blebbistatin inhibits myosin II ATPase. Slight reduction in curvature and recovery speed. Myosin contributes to but is not essential for pearling dynamics.',
        expert: 'Blebbistatin blocks myosin II in actin-detached state. Cortical tension reduced ~30%. Pearling still occurs (σ from other sources sufficient). Recovery slightly impaired (τ = 18s vs 15s).'
      },
      keyFinding: null
    }
  ]

  // ============================================================================
  // DATA: ETC COMPLEXES - Detailed structure
  // ============================================================================
  const complexes = [
    { id: 1, name: 'I', fullName: 'NADH:ubiquinone oxidoreductase', shortName: 'NADH-DH', x: 50, width: 50, pumps: 4, electrons: 2, 
      color: '#3b82f6', substrate: 'NADH', product: 'NAD⁺', cofactors: 'FMN, Fe-S', mass: '980 kDa', subunits: 45 },
    { id: 2, name: 'II', fullName: 'Succinate:ubiquinone oxidoreductase', shortName: 'SDH', x: 115, width: 40, pumps: 0, electrons: 2,
      color: '#22c55e', substrate: 'Succinate', product: 'Fumarate', cofactors: 'FAD, Fe-S', mass: '140 kDa', subunits: 4 },
    { id: 3, name: 'III', fullName: 'Ubiquinol:cytochrome c oxidoreductase', shortName: 'Cyt bc₁', x: 175, width: 45, pumps: 4, electrons: 2,
      color: '#f59e0b', substrate: 'QH₂', product: 'Q', cofactors: 'Heme b, Heme c₁, Fe-S', mass: '480 kDa', subunits: 11 },
    { id: 4, name: 'IV', fullName: 'Cytochrome c oxidase', shortName: 'Cyt c Ox', x: 240, width: 45, pumps: 2, electrons: 4,
      color: '#ef4444', substrate: 'Cyt c (red)', product: 'Cyt c (ox)', cofactors: 'Heme a, Cu', mass: '200 kDa', subunits: 13 },
    { id: 5, name: 'V', fullName: 'F₁F₀-ATP synthase', shortName: 'ATP Syn', x: 310, width: 50, pumps: -3, electrons: 0,
      color: '#8b5cf6', substrate: 'ADP + Pi', product: 'ATP', cofactors: 'None', mass: '600 kDa', subunits: 16 }
  ]

  // Get current selections
  const currentInhibitor = inhibitors.find(i => i.id === selectedInhibitor) || inhibitors[0]
  const currentCyto = cytoAgents.find(c => c.id === selectedCyto) || cytoAgents[0]

  // Calculate membrane potential
  const getMembranePotential = () => {
    if (!selectedInhibitor) return -180
    switch(selectedInhibitor) {
      case 'fccp': return -20
      case 'rotenone': return -120
      case 'antimycin': return -100
      case 'oligomycin': return -195
      default: return -180
    }
  }

  // Is complex active?
  const isComplexActive = (id) => {
    if (!selectedInhibitor) return true
    if (selectedInhibitor === 'fccp') return true // Still runs, just uncoupled
    if (selectedInhibitor === 'oligomycin') return id !== 5
    if (selectedInhibitor === 'rotenone') return id !== 1
    if (selectedInhibitor === 'antimycin') return id < 3
    return true
  }

  // Is complex blocked (shows X)?
  const isComplexBlocked = (id) => {
    if (!selectedInhibitor) return false
    if (selectedInhibitor === 'fccp') return false // Doesn't block complexes
    if (selectedInhibitor === 'oligomycin') return id === 5
    if (selectedInhibitor === 'rotenone') return id === 1
    if (selectedInhibitor === 'antimycin') return id === 3
    return false
  }

  const membranePotential = getMembranePotential()
  const potentialPercent = Math.min(100, Math.abs(membranePotential) / 2)

  // Text helper
  const Text = ({ simple, standard, expert }) => 
    mode === 'simple' ? simple : mode === 'expert' ? expert : standard

  // Reset handler
  const handleReset = () => {
    setSelectedInhibitor(null)
    setSelectedCyto(null)
    setTimePoint(0)
  }

  return (
    <div className="space-y-4">
      {/* ================================================================ */}
      {/* HEADER */}
      {/* ================================================================ */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-xl font-bold text-gray-100 flex items-center gap-2">
          <span className="text-2xl">⚡</span>
          <Text 
            simple="Power, Movement & Recovery" 
            standard="ETC & Cytoskeleton Requirements" 
            expert="ETC Activity, Cytoskeleton & Δψ Dynamics (Fig 3J-N)" 
          />
        </h2>
        
        {/* Tab selector */}
        <div className="flex bg-gray-700 rounded-xl p-1">
          {[
            { id: 'etc', icon: '⚡', label: 'ETC' },
            { id: 'cyto', icon: '🦴', label: 'Cytoskeleton' },
            { id: 'timeline', icon: '📊', label: 'Timeline' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${
                activeTab === tab.id 
                  ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Simple mode intro */}
      {mode === 'simple' && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3">
          <p className="text-amber-200 text-sm">
            🔋 <strong>Three things</strong> control pearling: (1) <strong>Power</strong> - the ETC charges the battery, 
            (2) <strong>Tension</strong> - microtubules pull on the membrane, 
            (3) <strong>Recovery</strong> - actin pulls pearls back to tubes.
          </p>
        </div>
      )}

      {/* ================================================================ */}
      {/* ETC TAB */}
      {/* ================================================================ */}
      {activeTab === 'etc' && (
        <div className="grid lg:grid-cols-5 gap-4">
          {/* Visualization - 3 columns */}
          <div className="lg:col-span-3 bg-gray-800 rounded-2xl p-4 border border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-gray-400">Electron Transport Chain</h4>
              <div className="flex gap-2">
                <button onClick={() => setIsPlaying(!isPlaying)} 
                  className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-xs hover:bg-gray-600">
                  {isPlaying ? '⏸' : '▶'}
                </button>
                <button onClick={handleReset}
                  className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-xs hover:bg-gray-600">
                  ↻
                </button>
                <button onClick={() => setShowMechanism(!showMechanism)}
                  className={`px-2 py-1 rounded text-xs ${showMechanism ? 'bg-blue-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
                  {mode === 'expert' ? 'Details' : '?'}
                </button>
              </div>
            </div>

            {/* Main ETC SVG */}
            <svg viewBox="0 0 380 200" className="w-full h-48">
              {/* Background labels */}
              <text x="5" y="12" fill="#6b7280" fontSize="7">Intermembrane Space (IMS)</text>
              <text x="5" y="195" fill="#6b7280" fontSize="7">Matrix</text>
              
              {/* H+ concentration indicators */}
              <text x="360" y="25" fill="#ef4444" fontSize="8" textAnchor="end">[H⁺] HIGH</text>
              <text x="360" y="185" fill="#3b82f6" fontSize="8" textAnchor="end">[H⁺] LOW</text>
              
              {/* Inner membrane */}
              <rect x="0" y="70" width="380" height="35" fill="#14b8a6" opacity="0.15" rx="4" />
              <text x="375" y="92" fill="#14b8a6" fontSize="6" textAnchor="end" opacity="0.6">IMM</text>
              
              {/* FCCP holes when selected */}
              {selectedInhibitor === 'fccp' && (
                <g>
                  {[80, 150, 220, 290].map((x, i) => (
                    <g key={i}>
                      <ellipse cx={x} cy={87} rx="12" ry="17" fill="#ef4444" opacity="0.3" />
                      <text x={x} y={90} fill="#ef4444" fontSize="8" textAnchor="middle" fontWeight="bold">H⁺</text>
                      {/* Leaking protons */}
                      {isPlaying && [...Array(3)].map((_, j) => {
                        const phase = (protonPhase + j * 33 + i * 25) % 100
                        const y = 70 + (phase / 100) * 60
                        return <circle key={j} cx={x + (j-1)*4} cy={y} r="2" fill="#ef4444" opacity={1 - phase/100} />
                      })}
                    </g>
                  ))}
                  <text x="190" y="145" fill="#ef4444" fontSize="10" textAnchor="middle" fontWeight="bold">
                    UNCOUPLED - Δψ COLLAPSED
                  </text>
                </g>
              )}
              
              {/* Mobile electron carriers */}
              {/* Ubiquinone pool */}
              <ellipse cx="90" cy="87" rx="8" ry="8" fill="#a855f7" opacity={isComplexActive(1) || isComplexActive(2) ? 0.7 : 0.3} />
              <text x="90" y="90" fill="white" fontSize="7" textAnchor="middle">Q</text>
              
              {/* Cytochrome c */}
              <circle cx="210" cy="60" r="6" fill="#f472b6" opacity={isComplexActive(3) ? 0.8 : 0.3} />
              <text x="210" y="63" fill="white" fontSize="6" textAnchor="middle">c</text>

              {/* Complexes */}
              {complexes.map((c) => {
                const active = isComplexActive(c.id)
                const blocked = isComplexBlocked(c.id)
                const hovered = hoveredComplex === c.id
                
                return (
                  <g key={c.id}
                     onMouseEnter={() => setHoveredComplex(c.id)}
                     onMouseLeave={() => setHoveredComplex(null)}
                     style={{ cursor: 'pointer' }}>
                    {/* Complex body */}
                    <rect 
                      x={c.x} y={50} width={c.width} height={75} rx="6"
                      fill={active ? c.color : '#4b5563'}
                      opacity={active ? (hovered ? 1 : 0.85) : 0.4}
                      stroke={blocked ? '#ef4444' : hovered ? '#fff' : 'none'}
                      strokeWidth={blocked ? 3 : hovered ? 2 : 0}
                    />
                    
                    {/* Complex label */}
                    <text x={c.x + c.width/2} y={95} fill="white" fontSize="16" fontWeight="bold" textAnchor="middle">
                      {c.name}
                    </text>
                    <text x={c.x + c.width/2} y={140} fill="#9ca3af" fontSize="6" textAnchor="middle">
                      {c.shortName}
                    </text>
                    
                    {/* Blocked X */}
                    {blocked && (
                      <g>
                        <line x1={c.x} y1={45} x2={c.x + c.width} y2={130} stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
                        <line x1={c.x + c.width} y1={45} x2={c.x} y2={130} stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
                      </g>
                    )}
                    
                    {/* H+ pumping animation */}
                    {active && c.pumps !== 0 && isPlaying && !blocked && selectedInhibitor !== 'fccp' && (
                      [...Array(Math.abs(c.pumps))].map((_, i) => {
                        const offset = (i - Math.abs(c.pumps)/2 + 0.5) * (c.width / (Math.abs(c.pumps) + 1))
                        const phase = (protonPhase + i * 20) % 100
                        const direction = c.pumps > 0 ? -1 : 1
                        const y = 87 + direction * (phase / 100) * 40
                        return (
                          <g key={i} opacity={c.pumps > 0 ? (1 - phase/100) : (phase/100)}>
                            <circle cx={c.x + c.width/2 + offset} cy={y} r="3" fill="#ef4444" />
                            <text x={c.x + c.width/2 + offset} y={y + 1} fill="white" fontSize="4" textAnchor="middle">H⁺</text>
                          </g>
                        )
                      })
                    )}
                    
                    {/* Hover tooltip */}
                    {hovered && mode !== 'simple' && (
                      <g>
                        <rect x={c.x - 10} y={155} width={c.width + 20} height={42} fill="#1f2937" rx="4" stroke="#374151" />
                        <text x={c.x + c.width/2} y={167} fill="#f3f4f6" fontSize="6" textAnchor="middle" fontWeight="bold">
                          {c.fullName.substring(0, 25)}
                        </text>
                        <text x={c.x + c.width/2} y={178} fill="#9ca3af" fontSize="5" textAnchor="middle">
                          {c.substrate} → {c.product}
                        </text>
                        <text x={c.x + c.width/2} y={188} fill="#9ca3af" fontSize="5" textAnchor="middle">
                          {c.pumps > 0 ? `Pumps ${c.pumps} H⁺` : c.pumps < 0 ? `Uses ${Math.abs(c.pumps)} H⁺` : 'No pumping'} | {c.mass}
                        </text>
                      </g>
                    )}
                  </g>
                )
              })}
              
              {/* Electron flow animation */}
              {isPlaying && selectedInhibitor !== 'fccp' && (
                [...Array(4)].map((_, i) => {
                  const phase = (electronPos + i * 25) % 100
                  let maxX = 280
                  if (selectedInhibitor === 'rotenone') maxX = 40
                  else if (selectedInhibitor === 'antimycin') maxX = 160
                  
                  const x = 30 + (phase / 100) * maxX
                  if (x > maxX + 30) return null
                  
                  return (
                    <g key={i}>
                      <circle cx={x} cy={87} r="4" fill="#fbbf24" opacity={0.9}>
                        <animate attributeName="r" values="3;5;3" dur="0.5s" repeatCount="indefinite" />
                      </circle>
                      <text x={x} y={89} fill="#000" fontSize="5" textAnchor="middle">e⁻</text>
                    </g>
                  )
                })
              )}
              
              {/* O2 -> H2O */}
              {isComplexActive(4) && (
                <g opacity={0.7}>
                  <text x="295" y="140" fill="#9ca3af" fontSize="7">O₂ → H₂O</text>
                </g>
              )}
              
              {/* ATP output */}
              {isComplexActive(5) && selectedInhibitor !== 'oligomycin' && (
                <g>
                  <text x="335" y={140 + Math.sin(protonPhase / 10) * 3} fill="#22c55e" fontSize="9" fontWeight="bold">
                    ATP
                  </text>
                </g>
              )}
            </svg>

            {/* Membrane Potential Meter */}
            <div className="mt-4 p-3 bg-gray-900 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-400">
                  <Text simple="⚡ Battery Level" standard="Membrane Potential (Δψ)" expert="ΔΨm (mV)" />
                </span>
                <div className="flex items-center gap-3">
                  <span className={`text-xl font-bold font-mono ${
                    membranePotential < -150 ? 'text-green-400' : 
                    membranePotential < -80 ? 'text-amber-400' : 'text-red-400'
                  }`}>
                    {membranePotential} mV
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    membranePotential < -150 ? 'bg-green-500/20 text-green-400' : 
                    membranePotential < -80 ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {membranePotential < -150 ? 'POLARIZED' : membranePotential < -80 ? 'PARTIAL' : 'DEPOLARIZED'}
                  </span>
                </div>
              </div>
              
              {/* Visual meter */}
              <div className="relative h-6 bg-gray-700 rounded-full overflow-hidden">
                {/* Scale markers */}
                <div className="absolute inset-0 flex justify-between px-2 items-center pointer-events-none">
                  {[0, -50, -100, -150, -200].map(v => (
                    <div key={v} className="text-[8px] text-gray-500">{v}</div>
                  ))}
                </div>
                
                {/* Fill bar */}
                <div 
                  className={`absolute top-1 bottom-1 left-1 rounded-full transition-all duration-500 ${
                    membranePotential < -150 ? 'bg-gradient-to-r from-green-600 to-green-400' :
                    membranePotential < -80 ? 'bg-gradient-to-r from-amber-600 to-amber-400' :
                    'bg-gradient-to-r from-red-600 to-red-400'
                  }`}
                  style={{ width: `${potentialPercent}%` }}
                />
                
                {/* Threshold marker */}
                <div className="absolute top-0 bottom-0 left-[75%] w-0.5 bg-white/30" title="Pearling threshold" />
              </div>
              
              <div className="flex justify-between mt-1 text-[9px] text-gray-500">
                <span>Depolarized</span>
                <span className="text-gray-400">↑ Pearling threshold (~-150mV)</span>
                <span>Hyperpolarized</span>
              </div>
            </div>

            {/* Mechanism box */}
            {showMechanism && currentInhibitor.mechanism && (
              <div className="mt-3 p-3 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                <div className="text-xs font-medium text-blue-400 mb-1">
                  {currentInhibitor.name} Mechanism
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  {currentInhibitor.mechanism[mode]}
                </p>
                {mode === 'expert' && currentInhibitor.details && (
                  <div className="mt-2 grid grid-cols-2 gap-2 text-[10px]">
                    <div><span className="text-gray-500">e⁻ flow:</span> <span className="text-gray-400">{currentInhibitor.details.electronFlow}</span></div>
                    <div><span className="text-gray-500">H⁺ pumped:</span> <span className="text-gray-400">{currentInhibitor.details.protonsPumped}</span></div>
                    <div><span className="text-gray-500">ATP yield:</span> <span className="text-gray-400">{currentInhibitor.details.atpYield}</span></div>
                    <div><span className="text-gray-500">O₂ use:</span> <span className="text-gray-400">{currentInhibitor.details.o2Consumption}</span></div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Inhibitor selector - 2 columns */}
          <div className="lg:col-span-2 bg-gray-800 rounded-2xl p-4 border border-gray-700">
            <h4 className="text-sm font-medium text-gray-400 mb-3">Select Inhibitor</h4>
            
            <div className="space-y-2">
              {inhibitors.map(inhib => (
                <button
                  key={inhib.id || 'control'}
                  onClick={() => setSelectedInhibitor(inhib.id)}
                  className={`w-full p-2.5 rounded-xl text-left transition-all ${
                    selectedInhibitor === inhib.id 
                      ? 'bg-blue-500/20 border-2 border-blue-500' 
                      : 'bg-gray-700/50 border-2 border-transparent hover:border-gray-600'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: inhib.color }} />
                        <span className="font-semibold text-sm text-gray-100">{inhib.name}</span>
                      </div>
                      <div className="text-[10px] text-gray-400 mt-0.5 ml-4">
                        {inhib.concentration} • {inhib.target}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-bold ${
                        inhib.pearlingReduction > 80 ? 'text-red-400' : 
                        inhib.pearlingReduction > 50 ? 'text-amber-400' : 
                        inhib.pearlingReduction > 0 ? 'text-blue-400' : 'text-gray-500'
                      }`}>
                        {inhib.pearlingReduction > 0 ? `-${inhib.pearlingReduction}%` : '—'}
                      </div>
                      {mode === 'expert' && (
                        <div className="text-[9px] text-gray-500">
                          n={inhib.n} {inhib.pValue !== '-' && `p${inhib.pValue}`}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Additional stats for selected */}
                  {selectedInhibitor === inhib.id && (
                    <div className="mt-2 pt-2 border-t border-gray-600 grid grid-cols-3 gap-2 text-center">
                      <div>
                        <div className="text-[9px] text-gray-500">Curvature</div>
                        <div className="text-xs font-medium text-gray-300">{inhib.baselineCurvature}</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-gray-500">Recovery</div>
                        <div className="text-xs font-medium text-gray-300">{inhib.recoveryTime}</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-gray-500">Δψ</div>
                        <div className="text-xs font-medium text-gray-300">{getMembranePotential()}mV</div>
                      </div>
                    </div>
                  )}
                </button>
              ))}
            </div>
            
            {/* Quick comparison */}
            <button
              onClick={() => setShowComparison(!showComparison)}
              className="w-full mt-3 py-2 text-xs text-gray-400 hover:text-white transition-colors"
            >
              {showComparison ? '▼ Hide' : '▶ Show'} comparison table
            </button>
            
            {showComparison && (
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-[9px]">
                  <thead>
                    <tr className="text-gray-500">
                      <th className="text-left py-1">Drug</th>
                      <th className="text-right">Effect</th>
                      <th className="text-right">Δψ</th>
                      <th className="text-right">τ</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-400">
                    {inhibitors.slice(1).map(i => (
                      <tr key={i.id} className="border-t border-gray-700">
                        <td className="py-1">{i.name}</td>
                        <td className="text-right text-red-400">-{i.pearlingReduction}%</td>
                        <td className="text-right">{i.id === 'fccp' ? '-20' : i.id === 'oligomycin' ? '-195' : i.id === 'rotenone' ? '-120' : '-100'}mV</td>
                        <td className="text-right">{i.recoveryTime}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* CYTOSKELETON TAB */}
      {/* ================================================================ */}
      {activeTab === 'cyto' && (
        <div className="grid lg:grid-cols-5 gap-4">
          {/* Visualization - 3 columns */}
          <div className="lg:col-span-3 bg-gray-800 rounded-2xl p-4 border border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-gray-400">Cytoskeleton & Recovery</h4>
              <div className="flex gap-2">
                <button onClick={() => setIsPlaying(!isPlaying)} 
                  className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-xs hover:bg-gray-600">
                  {isPlaying ? '⏸' : '▶'}
                </button>
                <button onClick={handleReset}
                  className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-xs hover:bg-gray-600">
                  ↻
                </button>
              </div>
            </div>

            {/* Cytoskeleton SVG */}
            <svg viewBox="0 0 380 180" className="w-full h-44">
              {/* Legend */}
              <g transform="translate(280, 10)">
                <rect x="0" y="0" width="95" height="50" fill="#1f2937" rx="4" stroke="#374151" />
                <line x1="5" y1="12" x2="25" y2="12" stroke="#f97316" strokeWidth="2" strokeDasharray="4,2" />
                <text x="30" y="15" fill="#9ca3af" fontSize="7">Actin</text>
                <line x1="5" y1="27" x2="25" y2="27" stroke="#8b5cf6" strokeWidth="2" />
                <text x="30" y="30" fill="#9ca3af" fontSize="7">Microtubules</text>
                <circle cx="15" cy="42" r="6" fill="#22c55e" />
                <text x="30" y="45" fill="#9ca3af" fontSize="7">Mitochondria</text>
              </g>
              
              {/* Actin filaments (diagonal mesh) */}
              <g opacity={selectedCyto === 'latrunculin' ? 0.15 : 0.5}>
                {[...Array(12)].map((_, i) => (
                  <line key={`a${i}`} 
                    x1={10 + i * 30} y1="5" 
                    x2={30 + i * 28} y2="175" 
                    stroke="#f97316" strokeWidth="1.5" strokeDasharray="6,3" />
                ))}
                {[...Array(8)].map((_, i) => (
                  <line key={`b${i}`} 
                    x1="5" y1={20 + i * 22} 
                    x2="270" y2={25 + i * 20} 
                    stroke="#f97316" strokeWidth="1" strokeDasharray="4,4" opacity="0.5" />
                ))}
              </g>
              
              {/* Microtubules (horizontal tracks) */}
              <g opacity={selectedCyto === 'nocodazole' ? 0.15 : selectedCyto === 'taxol' ? 1 : 0.6}>
                {[35, 70, 105, 140].map((y, i) => (
                  <g key={i}>
                    <line x1="5" y1={y} x2="270" y2={y} 
                      stroke="#8b5cf6" strokeWidth="3" 
                      strokeDasharray={selectedCyto === 'taxol' ? '0' : '10,5'} />
                    {/* Motor proteins on MTs */}
                    {selectedCyto !== 'nocodazole' && isPlaying && (
                      <circle 
                        cx={20 + ((electronPos + i * 40) % 100) * 2.3} 
                        cy={y} r="3" fill="#c084fc" opacity="0.7" />
                    )}
                  </g>
                ))}
              </g>
              
              {/* Myosin (if blebbistatin context) */}
              {selectedCyto === 'blebbistatin' && (
                <g opacity="0.3">
                  {[50, 90, 130].map((y, i) => (
                    <ellipse key={i} cx={100 + i * 50} cy={y} rx="8" ry="4" fill="#06b6d4" />
                  ))}
                </g>
              )}
              
              {/* Mitochondria - pearling/recovery animation */}
              <g>
                {[40, 95, 150, 205].map((x, i) => {
                  const isPearled = recoveryPhase < 50
                  const canRecover = currentCyto.canRecover
                  const showPearl = isPearled || !canRecover
                  
                  // Pearl chain
                  if (showPearl) {
                    return (
                      <g key={i}>
                        <ellipse cx={x} cy="90" rx="18" ry="14" fill="#22c55e" opacity="0.9" />
                        <ellipse cx={x + 28} cy="90" rx="8" ry="6" fill="#22c55e" opacity="0.7" />
                        {/* Connection */}
                        <line x1={x + 18} y1="90" x2={x + 20} y2="90" stroke="#22c55e" strokeWidth="3" opacity="0.5" />
                      </g>
                    )
                  } else {
                    // Tubular
                    return (
                      <ellipse key={i} cx={x + 14} cy="90" rx="40" ry="12" fill="#22c55e" opacity="0.9"
                        style={{ transition: 'all 0.5s ease' }} />
                    )
                  }
                })}
              </g>
              
              {/* Status overlay */}
              <g>
                {!currentCyto.canRecover && (
                  <g>
                    <rect x="80" y="140" width="120" height="25" fill="#ef4444" opacity="0.15" rx="4" />
                    <text x="140" y="156" fill="#ef4444" fontSize="10" textAnchor="middle" fontWeight="bold">
                      ✗ CANNOT RECOVER
                    </text>
                  </g>
                )}
                {currentCyto.canRecover && recoveryPhase >= 50 && (
                  <text x="140" y="156" fill="#22c55e" fontSize="10" textAnchor="middle" fontWeight="bold">
                    ✓ Recovered ({currentCyto.recoveryTime})
                  </text>
                )}
              </g>
            </svg>

            {/* Recovery status cards */}
            <div className="grid grid-cols-4 gap-2 mt-3">
              <div className="bg-gray-900 rounded-lg p-2 text-center">
                <div className="text-[9px] text-gray-500">Pearls Form?</div>
                <div className={`text-base font-bold ${currentCyto.pearlsForm ? 'text-green-400' : 'text-red-400'}`}>
                  {currentCyto.pearlsForm ? '✓ YES' : '✗ NO'}
                </div>
              </div>
              <div className="bg-gray-900 rounded-lg p-2 text-center">
                <div className="text-[9px] text-gray-500">Can Recover?</div>
                <div className={`text-base font-bold ${currentCyto.canRecover ? 'text-green-400' : 'text-red-400'}`}>
                  {currentCyto.canRecover ? '✓ YES' : '✗ NO'}
                </div>
              </div>
              <div className="bg-gray-900 rounded-lg p-2 text-center">
                <div className="text-[9px] text-gray-500">Recovery τ</div>
                <div className="text-base font-bold text-gray-300 font-mono">
                  {currentCyto.recoveryTime}
                </div>
              </div>
              <div className="bg-gray-900 rounded-lg p-2 text-center">
                <div className="text-[9px] text-gray-500">Curvature Δ</div>
                <div className={`text-base font-bold ${
                  currentCyto.curvatureChange.startsWith('+') ? 'text-red-400' : 
                  currentCyto.curvatureChange.startsWith('-') ? 'text-blue-400' : 'text-gray-400'
                }`}>
                  {currentCyto.curvatureChange}
                </div>
              </div>
            </div>

            {/* Key finding highlight */}
            {currentCyto.keyFinding && (
              <div className="mt-3 p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl">
                <div className="text-sm font-bold text-amber-400">{currentCyto.keyFinding}</div>
              </div>
            )}

            {/* Mechanism */}
            {currentCyto.mechanism && (
              <div className="mt-3 p-3 bg-gray-900 rounded-xl">
                <div className="text-xs text-gray-400 leading-relaxed">
                  {currentCyto.mechanism[mode]}
                </div>
              </div>
            )}
          </div>

          {/* Agent selector - 2 columns */}
          <div className="lg:col-span-2 bg-gray-800 rounded-2xl p-4 border border-gray-700">
            <h4 className="text-sm font-medium text-gray-400 mb-3">Select Treatment</h4>
            
            <div className="space-y-2">
              {cytoAgents.map(agent => (
                <button
                  key={agent.id || 'control'}
                  onClick={() => setSelectedCyto(agent.id)}
                  className={`w-full p-2.5 rounded-xl text-left transition-all ${
                    selectedCyto === agent.id 
                      ? 'bg-blue-500/20 border-2 border-blue-500' 
                      : 'bg-gray-700/50 border-2 border-transparent hover:border-gray-600'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: agent.color }} />
                      <div>
                        <div className="font-semibold text-sm text-gray-100">{agent.name}</div>
                        <div className="text-[10px] text-gray-400">{agent.target}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-lg ${agent.canRecover ? 'text-green-400' : 'text-red-400'}`}>
                        {agent.canRecover ? '✓' : '✗'}
                      </span>
                    </div>
                  </div>
                  
                  {mode === 'expert' && agent.n && (
                    <div className="text-[9px] text-gray-500 mt-1 ml-4">
                      n = {agent.n} {agent.concentration && `| ${agent.concentration}`}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TIMELINE TAB */}
      {/* ================================================================ */}
      {activeTab === 'timeline' && (
        <div className="bg-gray-800 rounded-2xl p-4 border border-gray-700">
          <h4 className="text-sm font-medium text-gray-400 mb-4">
            <Text 
              simple="What happens over time?" 
              standard="Pearling & Recovery Timeline" 
              expert="Temporal Dynamics of Pearling Events (Fig 3L-N)" 
            />
          </h4>
          
          {/* Timeline SVG */}
          <svg viewBox="0 0 600 200" className="w-full h-52">
            {/* Axes */}
            <line x1="50" y1="170" x2="580" y2="170" stroke="#4b5563" strokeWidth="2" />
            <line x1="50" y1="20" x2="50" y2="170" stroke="#4b5563" strokeWidth="2" />
            
            {/* X axis labels */}
            {[0, 15, 30, 45, 60].map((t, i) => (
              <g key={t}>
                <line x1={50 + i * 130} y1="170" x2={50 + i * 130} y2="175" stroke="#4b5563" />
                <text x={50 + i * 130} y="188" fill="#9ca3af" fontSize="10" textAnchor="middle">{t}s</text>
              </g>
            ))}
            <text x="315" y="198" fill="#9ca3af" fontSize="9" textAnchor="middle">Time after stimulation</text>
            
            {/* Y axis labels */}
            <text x="25" y="95" fill="#9ca3af" fontSize="9" textAnchor="middle" transform="rotate(-90, 25, 95)">Response</text>
            
            {/* Curvature trace */}
            <path
              d="M 50 170 Q 100 170 120 60 Q 140 40 180 50 Q 220 60 280 140 Q 340 165 400 168 L 580 170"
              fill="none" stroke="#22c55e" strokeWidth="2.5"
            />
            <text x="140" y="35" fill="#22c55e" fontSize="8">Peak curvature</text>
            
            {/* Membrane potential trace (delayed) */}
            <path
              d="M 50 100 L 100 100 Q 140 100 160 140 Q 180 160 220 155 Q 280 130 340 105 Q 400 95 460 98 L 580 100"
              fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="6,3"
            />
            <text x="200" y="165" fill="#ef4444" fontSize="8">Δψ drops AFTER shape change</text>
            
            {/* Recovery markers */}
            <g>
              <line x1="280" y1="25" x2="280" y2="165" stroke="#3b82f6" strokeWidth="1" strokeDasharray="4,4" opacity="0.5" />
              <text x="280" y="22" fill="#3b82f6" fontSize="8" textAnchor="middle">Shape recovery</text>
            </g>
            <g>
              <line x1="400" y1="25" x2="400" y2="165" stroke="#ef4444" strokeWidth="1" strokeDasharray="4,4" opacity="0.5" />
              <text x="400" y="22" fill="#ef4444" fontSize="8" textAnchor="middle">Δψ recovery</text>
            </g>
            
            {/* Legend */}
            <g transform="translate(460, 40)">
              <rect x="0" y="0" width="110" height="45" fill="#1f2937" rx="4" stroke="#374151" />
              <line x1="10" y1="15" x2="30" y2="15" stroke="#22c55e" strokeWidth="2.5" />
              <text x="35" y="18" fill="#9ca3af" fontSize="8">Curvature</text>
              <line x1="10" y1="32" x2="30" y2="32" stroke="#ef4444" strokeWidth="2" strokeDasharray="6,3" />
              <text x="35" y="35" fill="#9ca3af" fontSize="8">Membrane Δψ</text>
            </g>
            
            {/* Key insight box */}
            <rect x="60" y="45" width="150" height="35" fill="#3b82f6" opacity="0.1" rx="4" />
            <text x="135" y="60" fill="#60a5fa" fontSize="8" textAnchor="middle">Shape changes FIRST</text>
            <text x="135" y="72" fill="#60a5fa" fontSize="8" textAnchor="middle">Δψ follows (~5s delay)</text>
          </svg>
          
          {/* Timeline insights */}
          <div className="grid md:grid-cols-3 gap-3 mt-4">
            <div className="bg-gray-900 rounded-xl p-3">
              <div className="text-xs text-gray-500 mb-1">0-5s</div>
              <div className="text-sm font-medium text-gray-200">Pearling onset</div>
              <div className="text-xs text-gray-400 mt-1">
                <Text 
                  simple="Tubes start forming beads"
                  standard="Curvature increases, pearls form"
                  expert="σ exceeds κ/R², shape instability initiates"
                />
              </div>
            </div>
            <div className="bg-gray-900 rounded-xl p-3">
              <div className="text-xs text-gray-500 mb-1">5-15s</div>
              <div className="text-sm font-medium text-gray-200">Depolarization</div>
              <div className="text-xs text-gray-400 mt-1">
                <Text 
                  simple="Battery temporarily drains"
                  standard="Δψ drops, then recovers in 70% of events"
                  expert="Transient depolarization follows shape change. 70% recover Δψ."
                />
              </div>
            </div>
            <div className="bg-gray-900 rounded-xl p-3">
              <div className="text-xs text-gray-500 mb-1">15-35s</div>
              <div className="text-sm font-medium text-gray-200">Recovery</div>
              <div className="text-xs text-gray-400 mt-1">
                <Text 
                  simple="Tubes snap back (if actin works)"
                  standard="Actin-driven re-extension to tubular shape"
                  expert="Actin-dependent recovery. τ = 15s (control), 35s (oligomycin)"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* SUMMARY CARDS */}
      {/* ================================================================ */}
      <div className="grid md:grid-cols-3 gap-3">
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-3">
          <div className="text-xs text-blue-400 font-medium mb-1">⚡ ETC → FORMATION</div>
          <p className="text-gray-300 text-xs">
            <Text 
              simple="Need the battery charged to pearl"
              standard="Membrane potential (Δψ) required"
              expert="FCCP -94%, p<0.001 (Fig 3J)"
            />
          </p>
        </div>
        <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-3">
          <div className="text-xs text-purple-400 font-medium mb-1">🦴 Actin → RECOVERY</div>
          <p className="text-gray-300 text-xs">
            <Text 
              simple="Need actin to bounce back"
              standard="Actin required for re-extension"
              expert="LatB blocks recovery (Fig 3K)"
            />
          </p>
        </div>
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3">
          <div className="text-xs text-amber-400 font-medium mb-1">📊 Δψ → DELAYED</div>
          <p className="text-gray-300 text-xs">
            <Text 
              simple="Battery drops AFTER pearling starts"
              standard="Shape change precedes depolarization"
              expert="Δψ lags morphology ~5s (Fig 3L-N)"
            />
          </p>
        </div>
      </div>

      {/* Expert citation */}
      {mode === 'expert' && (
        <div className="text-[10px] text-gray-500 italic">
          Data from Figures 3J-N. Sturm et al., "The biophysical mechanism of mitochondrial pearling," 
          Mol Biol Cell (2025). DOI: 10.1091/mbc.E25-06-0302
        </div>
      )}
    </div>
  )
}
COMPONENT_EOF

echo "✅ Component created ($(wc -l < src/ETCPanel10x.jsx) lines)"

echo "🔧 Updating App.jsx..."

# Add import if not present
if ! grep -q "ETCPanel10x" src/App.jsx; then
    sed -i '' "1s/^/import ETCPanel10x from '.\/ETCPanel10x'\n/" src/App.jsx
    echo "   Added import"
fi

# Update ETC section
node -e "
const fs = require('fs');
let lines = fs.readFileSync('src/App.jsx', 'utf8').split('\n');

let start = lines.findIndex(l => l.includes(\"p.id === 'etc'\"));
let end = lines.findIndex((l, i) => i > start && l.includes(\"p.id === 'genetics'\"));

if (start > 0 && end > start) {
  const newSection = [
    \"    if (p.id === 'etc') {\",
    \"      return <ETCPanel10x mode={mode} />\",
    \"    }\",
    \"\"
  ];
  const result = [...lines.slice(0, start), ...newSection, ...lines.slice(end)];
  fs.writeFileSync('src/App.jsx', result.join('\n'));
  console.log('   Updated App.jsx (lines ' + start + '-' + end + ')');
} else {
  console.log('   Warning: Could not find section. start=' + start + ' end=' + end);
}
"

echo ""
echo "============================================"
echo "✅ Panel 7: 10X Enhanced Complete!"
echo "============================================"
echo ""
echo "NEW FEATURES:"
echo "  📊 3 TABS: ETC | Cytoskeleton | Timeline"
echo ""
echo "  ⚡ ETC Tab:"
echo "     - 5 inhibitors with full mechanism details"
echo "     - Animated electron flow & H⁺ pumping"
echo "     - Interactive complex hover tooltips"
echo "     - Membrane potential meter with threshold"
echo "     - Expert: electron flow paths, ATP yields"
echo ""
echo "  🦴 Cytoskeleton Tab:"
echo "     - 5 agents (added Blebbistatin)"
echo "     - Animated actin/MT network"
echo "     - Motor proteins on microtubules"
echo "     - Recovery status dashboard"
echo "     - Key findings highlighted"
echo ""
echo "  📊 Timeline Tab (NEW):"
echo "     - Curvature vs time graph"
echo "     - Δψ dynamics (delayed response)"
echo "     - Recovery phase markers"
echo "     - Figure 3L-N data"
echo ""
echo "Run: npm run dev"
echo ""
