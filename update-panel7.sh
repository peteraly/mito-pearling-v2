#!/bin/bash

# ============================================================================
# PANEL 7: ETC INHIBITORS & CYTOSKELETON
# Matches design system from Panels 1-6 (dark theme)
# Complete coverage of paper section "ETC activity and cytoskeleton 
# structures support pearl formation and recovery" (Figure 3J-K)
# 
# RUN: cd ~/mito-pearling-viz && bash update-panel7.sh
# ============================================================================

set -e

echo "🔬 Panel 7 Update Script (Design System Matched)"
echo "================================================="
echo ""

if [ ! -d "src" ]; then
    echo "❌ Error: Run from ~/mito-pearling-viz"
    exit 1
fi

echo "📁 Creating backup..."
cp src/App.jsx src/App.jsx.backup.$(date +%Y%m%d_%H%M%S)

echo "📝 Writing ETCInhibitorsPanel.jsx..."

cat > src/ETCInhibitorsPanel.jsx << 'COMPONENT_EOF'
import { useState, useEffect, useRef } from 'react'

// ============================================================================
// PANEL 7: ETC INHIBITORS & CYTOSKELETON EFFECTS
// Design system matched to Panels 1-6 (dark theme)
// Paper section: "ETC activity and cytoskeleton structures support 
// pearl formation and recovery" - Figure 3J (ETC) + Figure 3K (Cytoskeleton)
// ============================================================================

// Color palette (matches design system)
const COLORS = {
  bgPrimary: '#111827',
  bgCard: '#1f2937',
  bgElevated: '#374151',
  textPrimary: '#f9fafb',
  textSecondary: '#d1d5db',
  textMuted: '#9ca3af',
  mitoHealthy: '#22c55e',
  mitoStressed: '#f59e0b',
  calcium: '#ef4444',
  potassium: '#8b5cf6',
  membrane: '#14b8a6',
  complexI: '#60a5fa',
  complexII: '#4ade80',
  complexIII: '#fbbf24',
  complexIV: '#f87171',
  complexV: '#c084fc',
  accent: '#60a5fa',
  accentGlow: '#3b82f6',
}

export default function ETCInhibitorsPanel({ mode = 'standard' }) {
  const [selectedInhibitor, setSelectedInhibitor] = useState(null)
  const [selectedCytoAgent, setSelectedCytoAgent] = useState(null)
  const [activeTab, setActiveTab] = useState('etc')
  const [isPlaying, setIsPlaying] = useState(true)
  const [progress, setProgress] = useState(0)
  const [direction, setDirection] = useState(1)
  const frameRef = useRef()
  const lastTimeRef = useRef()

  // Animation loop (design system pattern)
  useEffect(() => {
    if (!isPlaying) return
    
    const animate = (time) => {
      if (lastTimeRef.current) {
        const delta = time - lastTimeRef.current
        setProgress(p => {
          const next = p + direction * (delta / 50)
          if (next >= 100) { setDirection(-1); return 100 }
          if (next <= 0) { setDirection(1); return 0 }
          return next
        })
      }
      lastTimeRef.current = time
      frameRef.current = requestAnimationFrame(animate)
    }
    
    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [isPlaying, direction])

  // ETC Inhibitor data (Figure 3J)
  const inhibitors = [
    { id: 'none', name: 'Control', concentration: '-', target: 'None', blockPoint: null, reduction: 0, color: COLORS.mitoHealthy, n: 0 },
    { id: 'fccp', name: 'FCCP', concentration: '4 μM', target: 'Uncoupler', blockPoint: 'all', reduction: 94, color: COLORS.calcium, n: 18,
      simple: 'Pokes holes in the battery - all the charge leaks out!',
      standard: 'FCCP dissipates the proton gradient, collapsing Δψ from -180mV to near zero.',
      expert: 'Protonophore that eliminates electrochemical gradient. n=18, p<0.001.' },
    { id: 'rotenone', name: 'Rotenone', concentration: '5 μM', target: 'Complex I', blockPoint: 1, reduction: 76, color: COLORS.complexI, n: 18,
      simple: 'Blocks the first power station.',
      standard: 'Blocks electron transfer at Complex I (NADH dehydrogenase).',
      expert: 'Complex I inhibitor. Baseline curvature 2× elevated. n=18.' },
    { id: 'antimycin', name: 'Antimycin A', concentration: '5 μM', target: 'Complex III', blockPoint: 3, reduction: 79, color: COLORS.complexIII, n: 18,
      simple: 'Stops the power chain in the middle.',
      standard: 'Blocks Complex III (cytochrome bc1), halting electron flow.',
      expert: 'Qi site inhibitor. Baseline curvature 2× elevated. n=18.' },
    { id: 'oligomycin', name: 'Oligomycin', concentration: '1 μM', target: 'Complex V', blockPoint: 5, reduction: 59, color: COLORS.complexV, n: 21,
      simple: 'Stops ATP production but keeps the battery charged.',
      standard: 'Blocks ATP synthase. Membrane potential maintained. Recovery delayed to 35s.',
      expert: 'F₀ inhibitor. Hyperpolarizes membrane. Recovery τ=35s. n=21.' }
  ]

  // Cytoskeleton data (Figure 3K)
  const cytoAgents = [
    { id: 'none', name: 'Control', target: '-', color: COLORS.mitoHealthy, forms: true, recovers: true, time: '15s',
      simple: 'Everything works normally!',
      standard: 'Intact actin and microtubule networks. Normal pearling and recovery.',
      expert: 'Control condition. τ_recovery ≈ 15s.' },
    { id: 'latrunculin', name: 'Latrunculin B', concentration: '2 μM', target: 'Actin ↓', color: COLORS.calcium, forms: true, recovers: false, time: '∞',
      simple: 'Pearls get stuck forever! The cell can\'t pull them back.',
      standard: 'Depolymerizes actin. Pearls form but cannot recover to tubules.',
      expert: 'Actin required for recovery, not formation. Permanent pearling.',
      keyFinding: 'Actin is required for RECOVERY, not formation' },
    { id: 'nocodazole', name: 'Nocodazole', concentration: '10 μM', target: 'MT ↓', color: COLORS.potassium, forms: true, recovers: true, time: '~5s',
      simple: 'Pearls are less extreme and bounce back faster!',
      standard: 'Disrupts microtubules. 10% reduced curvature, faster recovery.',
      expert: 'MT contribute to membrane tension. Recovery 10s faster than control.',
      keyFinding: 'Microtubules contribute to tension' },
    { id: 'taxol', name: 'Taxol', concentration: '10 μM', target: 'MT stabilized', color: '#ec4899', forms: true, recovers: false, time: '∞',
      simple: 'Freezes the cell\'s skeleton - pearls get stuck!',
      standard: 'Hyperstabilizes microtubules. Pearls cannot recover.',
      expert: 'Dynamic cytoskeleton required. Similar phenotype to Latrunculin B.',
      keyFinding: 'Dynamic cytoskeleton needed for recovery' }
  ]

  // ETC Complexes
  const complexes = [
    { id: 1, name: 'I', fullName: 'NADH DH', x: 60, pumps: 4, color: COLORS.complexI },
    { id: 2, name: 'II', fullName: 'Succinate DH', x: 130, pumps: 0, color: COLORS.complexII },
    { id: 3, name: 'III', fullName: 'Cyt bc₁', x: 200, pumps: 4, color: COLORS.complexIII },
    { id: 4, name: 'IV', fullName: 'Cyt c Ox', x: 270, pumps: 2, color: COLORS.complexIV },
    { id: 5, name: 'V', fullName: 'ATP Syn', x: 340, pumps: -3, color: COLORS.complexV }
  ]

  const currentInhibitor = inhibitors.find(i => i.id === selectedInhibitor) || inhibitors[0]
  const currentCytoAgent = cytoAgents.find(c => c.id === selectedCytoAgent) || cytoAgents[0]

  const getMembranePotential = () => {
    if (!selectedInhibitor || selectedInhibitor === 'none') return -180
    if (selectedInhibitor === 'fccp') return -20
    if (selectedInhibitor === 'oligomycin') return -195
    if (selectedInhibitor === 'rotenone') return -120
    if (selectedInhibitor === 'antimycin') return -100
    return -180
  }

  const isComplexActive = (id) => {
    if (!selectedInhibitor || selectedInhibitor === 'none') return true
    if (selectedInhibitor === 'fccp') return false
    if (selectedInhibitor === 'oligomycin') return id !== 5
    if (selectedInhibitor === 'rotenone') return id > 1 && id < 5
    if (selectedInhibitor === 'antimycin') return id < 3
    return true
  }

  const membranePotential = getMembranePotential()
  const potentialPercent = Math.abs(membranePotential) / 200 * 100

  const Text = ({ simple, standard, expert }) => 
    mode === 'simple' ? simple : mode === 'expert' ? expert : standard

  const handleReset = () => {
    setSelectedInhibitor(null)
    setSelectedCytoAgent(null)
    setProgress(0)
    setDirection(1)
  }

  return (
    <div className="space-y-6">
      {/* Header with tabs */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2 className="text-xl font-bold text-gray-50 flex items-center gap-2">
          <span className="text-2xl">⚡</span>
          <Text 
            simple="Power & Movement" 
            standard="ETC & Cytoskeleton Effects" 
            expert="ETC Activity & Cytoskeleton (Fig 3J-K)" 
          />
        </h2>
        
        {/* Tab toggle */}
        <div className="flex bg-gray-700 rounded-xl p-1">
          <button
            onClick={() => setActiveTab('etc')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'etc' ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25' : 'text-gray-400 hover:text-white'
            }`}
          >
            ⚡ ETC
          </button>
          <button
            onClick={() => setActiveTab('cyto')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'cyto' ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25' : 'text-gray-400 hover:text-white'
            }`}
          >
            🦴 Cytoskeleton
          </button>
        </div>
      </div>

      {/* Simple mode intro */}
      {mode === 'simple' && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
          <p className="text-amber-200">
            🔋 Two things matter for pearling: <strong>Power</strong> (ETC charges the battery) 
            and <strong>Recovery</strong> (cell skeleton pulls pearls back to tubes). Block either = problems!
          </p>
        </div>
      )}

      {/* Main content grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        
        {/* Left: Visualization */}
        <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-medium text-gray-400">
              {activeTab === 'etc' ? 'Electron Transport Chain' : 'Cytoskeleton Network'}
            </h4>
            <div className="flex gap-2">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-3 py-1 bg-gray-700 text-gray-300 rounded-lg text-sm hover:bg-gray-600"
              >
                {isPlaying ? '⏸ Pause' : '▶ Play'}
              </button>
              <button
                onClick={handleReset}
                className="px-3 py-1 bg-gray-700 text-gray-300 rounded-lg text-sm hover:bg-gray-600"
              >
                ↻ Reset
              </button>
            </div>
          </div>

          {/* ETC Visualization */}
          {activeTab === 'etc' && (
            <svg viewBox="0 0 400 180" className="w-full h-48 mb-4">
              {/* Labels */}
              <text x="10" y="15" fill={COLORS.textMuted} fontSize="8">IMS (H⁺ high)</text>
              <text x="10" y="170" fill={COLORS.textMuted} fontSize="8">Matrix (H⁺ low)</text>
              
              {/* Membrane */}
              <rect x="0" y="70" width="400" height="30" fill={COLORS.membrane} opacity="0.2" rx="4" />
              
              {/* Complexes */}
              {complexes.map((c) => {
                const active = isComplexActive(c.id)
                const isBlocked = currentInhibitor.blockPoint === c.id
                
                return (
                  <g key={c.id}>
                    <rect 
                      x={c.x - 20} y="55" width="40" height="60" rx="6"
                      fill={active ? c.color : COLORS.bgElevated}
                      opacity={active ? 0.9 : 0.4}
                      stroke={isBlocked ? COLORS.calcium : 'none'}
                      strokeWidth={isBlocked ? 3 : 0}
                    />
                    <text x={c.x} y="90" fill="white" fontSize="14" fontWeight="bold" textAnchor="middle">
                      {c.name}
                    </text>
                    <text x={c.x} y="130" fill={COLORS.textMuted} fontSize="7" textAnchor="middle">
                      {c.fullName}
                    </text>
                    
                    {/* Blocked X */}
                    {isBlocked && (
                      <>
                        <line x1={c.x-18} y1="52" x2={c.x+18} y2="118" stroke={COLORS.calcium} strokeWidth="4" strokeLinecap="round" />
                        <line x1={c.x+18} y1="52" x2={c.x-18} y2="118" stroke={COLORS.calcium} strokeWidth="4" strokeLinecap="round" />
                      </>
                    )}
                    
                    {/* H+ pumping animation */}
                    {active && c.pumps !== 0 && isPlaying && [...Array(Math.abs(c.pumps))].map((_, i) => {
                      const offset = (i - Math.abs(c.pumps)/2 + 0.5) * 8
                      const phase = (progress + i * 25) % 100
                      const y = c.pumps > 0 ? 55 - (phase/100) * 30 : 115 + (phase/100) * 30
                      return (
                        <circle key={i} cx={c.x + offset} cy={y} r="3" 
                          fill={COLORS.calcium} opacity={0.4 + (phase/100) * 0.6} />
                      )
                    })}
                  </g>
                )
              })}
              
              {/* Electron flow */}
              {selectedInhibitor !== 'fccp' && isPlaying && [...Array(3)].map((_, i) => {
                const phase = (progress + i * 33) % 100
                let maxX = 270
                if (currentInhibitor.blockPoint === 1) maxX = 60
                else if (currentInhibitor.blockPoint === 3) maxX = 160
                const x = 60 + (phase/100) * (maxX - 60)
                if (x > maxX) return null
                return <circle key={i} cx={x} cy={85} r="4" fill={COLORS.mitoStressed} />
              })}
              
              {/* FCCP holes */}
              {selectedInhibitor === 'fccp' && [100, 200, 300].map((x, i) => (
                <g key={i}>
                  <ellipse cx={x} cy={85} rx="10" ry="15" fill={COLORS.calcium} opacity="0.4" />
                  <text x={x} y={88} fill="white" fontSize="8" textAnchor="middle">H⁺</text>
                </g>
              ))}
            </svg>
          )}

          {/* Cytoskeleton Visualization */}
          {activeTab === 'cyto' && (
            <svg viewBox="0 0 400 160" className="w-full h-44 mb-4">
              {/* Actin filaments */}
              <g opacity={selectedCytoAgent === 'latrunculin' ? 0.2 : 0.6}>
                {[...Array(8)].map((_, i) => (
                  <line key={i} x1={25+i*50} y1="10" x2={35+i*48} y2="150" 
                    stroke="#f97316" strokeWidth="2" strokeDasharray="4,4" />
                ))}
                <text x="380" y="20" fill="#f97316" fontSize="9" textAnchor="end">Actin</text>
              </g>
              
              {/* Microtubules */}
              <g opacity={selectedCytoAgent === 'nocodazole' ? 0.2 : selectedCytoAgent === 'taxol' ? 1 : 0.6}>
                {[40, 80, 120].map((y, i) => (
                  <line key={i} x1="10" y1={y} x2="390" y2={y} 
                    stroke={COLORS.potassium} strokeWidth="2.5" 
                    strokeDasharray={selectedCytoAgent === 'taxol' ? '0' : '8,4'} />
                ))}
                <text x="380" y="135" fill={COLORS.potassium} fontSize="9" textAnchor="end">Microtubules</text>
              </g>
              
              {/* Mitochondria */}
              {[60, 130, 200, 270, 340].map((x, i) => {
                const isPearled = progress < 50
                const showPearl = isPearled || !currentCytoAgent.recovers
                return (
                  <ellipse key={i} cx={x} cy="80"
                    rx={showPearl ? (i % 2 === 0 ? 20 : 8) : 40}
                    ry={showPearl ? (i % 2 === 0 ? 15 : 6) : 12}
                    fill={COLORS.mitoHealthy} opacity="0.9"
                    style={{ transition: currentCytoAgent.recovers ? 'all 0.5s ease' : 'none' }}
                  />
                )
              })}
              
              {/* Status text */}
              {!currentCytoAgent.recovers && (
                <text x="200" y="150" fill={COLORS.calcium} fontSize="12" textAnchor="middle" fontWeight="bold">
                  ✗ Cannot recover - pearls permanent
                </text>
              )}
            </svg>
          )}

          {/* Membrane Potential Meter (ETC only) */}
          {activeTab === 'etc' && (
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">
                  <Text simple="Battery Level" standard="Membrane Potential (Δψ)" expert="ΔΨm" />
                </span>
                <span className={`text-2xl font-bold font-mono ${
                  membranePotential < -150 ? 'text-green-400' : 
                  membranePotential < -80 ? 'text-amber-400' : 'text-red-400'
                }`}>
                  {membranePotential} mV
                </span>
              </div>
              <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${
                    membranePotential < -150 ? 'bg-gradient-to-r from-green-500 to-green-400' :
                    membranePotential < -80 ? 'bg-gradient-to-r from-amber-500 to-amber-400' :
                    'bg-gradient-to-r from-red-500 to-red-400'
                  }`}
                  style={{ width: `${potentialPercent}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0</span>
                <span>-100</span>
                <span>-200 mV</span>
              </div>
            </div>
          )}

          {/* Recovery Status (Cyto only) */}
          {activeTab === 'cyto' && (
            <div className="grid grid-cols-3 gap-3 mt-4">
              <div className="bg-gray-700/50 rounded-lg p-3 text-center">
                <div className="text-xs text-gray-400 mb-1">Pearls Form?</div>
                <div className={`text-lg font-bold ${currentCytoAgent.forms ? 'text-green-400' : 'text-red-400'}`}>
                  {currentCytoAgent.forms ? '✓ YES' : '✗ NO'}
                </div>
              </div>
              <div className="bg-gray-700/50 rounded-lg p-3 text-center">
                <div className="text-xs text-gray-400 mb-1">Can Recover?</div>
                <div className={`text-lg font-bold ${currentCytoAgent.recovers ? 'text-green-400' : 'text-red-400'}`}>
                  {currentCytoAgent.recovers ? '✓ YES' : '✗ NO'}
                </div>
              </div>
              <div className="bg-gray-700/50 rounded-lg p-3 text-center">
                <div className="text-xs text-gray-400 mb-1">Recovery Time</div>
                <div className="text-lg font-bold text-gray-300 font-mono">
                  {currentCytoAgent.time}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Selector + Info */}
        <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
          <h4 className="text-sm font-medium text-gray-400 mb-4">
            {activeTab === 'etc' ? 'Select Inhibitor' : 'Select Treatment'}
          </h4>

          {/* ETC Inhibitor buttons */}
          {activeTab === 'etc' && (
            <div className="space-y-2 mb-6">
              {inhibitors.map(inhib => (
                <button
                  key={inhib.id}
                  onClick={() => setSelectedInhibitor(inhib.id === selectedInhibitor ? null : inhib.id)}
                  className={`w-full p-3 rounded-xl text-left transition-all ${
                    selectedInhibitor === inhib.id 
                      ? 'bg-blue-500/20 border-2 border-blue-500' 
                      : 'bg-gray-700 border-2 border-transparent hover:border-gray-600'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold text-gray-100">{inhib.name}</div>
                      <div className="text-xs text-gray-400">{inhib.concentration} • {inhib.target}</div>
                    </div>
                    <div className={`text-lg font-bold ${
                      inhib.reduction > 80 ? 'text-red-400' : 
                      inhib.reduction > 50 ? 'text-amber-400' : 'text-gray-400'
                    }`}>
                      {inhib.reduction > 0 ? `-${inhib.reduction}%` : '—'}
                    </div>
                  </div>
                  {mode === 'expert' && inhib.n > 0 && (
                    <div className="text-xs text-gray-500 mt-1">n = {inhib.n}</div>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Cytoskeleton buttons */}
          {activeTab === 'cyto' && (
            <div className="space-y-2 mb-6">
              {cytoAgents.map(agent => (
                <button
                  key={agent.id}
                  onClick={() => setSelectedCytoAgent(agent.id === selectedCytoAgent ? null : agent.id)}
                  className={`w-full p-3 rounded-xl text-left transition-all ${
                    selectedCytoAgent === agent.id 
                      ? 'bg-blue-500/20 border-2 border-blue-500' 
                      : 'bg-gray-700 border-2 border-transparent hover:border-gray-600'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold text-gray-100">{agent.name}</div>
                      <div className="text-xs text-gray-400">{agent.target}</div>
                    </div>
                    <div className={`text-xl ${agent.recovers ? 'text-green-400' : 'text-red-400'}`}>
                      {agent.recovers ? '✓' : '✗'}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Mechanism explanation */}
          {((activeTab === 'etc' && currentInhibitor[mode]) || (activeTab === 'cyto' && currentCytoAgent[mode])) && (
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
              <div className="text-sm font-medium text-blue-400 mb-2">
                {activeTab === 'etc' ? currentInhibitor.name : currentCytoAgent.name} Mechanism
              </div>
              <p className="text-sm text-gray-300">
                {activeTab === 'etc' ? currentInhibitor[mode] : currentCytoAgent[mode]}
              </p>
            </div>
          )}

          {/* Key Finding (Cyto only) */}
          {activeTab === 'cyto' && currentCytoAgent.keyFinding && (
            <div className="mt-4 bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
              <div className="text-sm font-medium text-amber-400 mb-1">💡 Key Finding</div>
              <p className="text-sm font-semibold text-gray-100">{currentCytoAgent.keyFinding}</p>
            </div>
          )}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
          <div className="text-sm text-blue-400 font-medium mb-1">⚡ ETC → Pearl FORMATION</div>
          <p className="text-gray-300 text-sm">
            <Text 
              simple="Need the battery charged to pearl"
              standard="Membrane potential (Δψ) required for pearling"
              expert="FCCP reduces pearling 94% (n=18, p<0.001)"
            />
          </p>
        </div>
        <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
          <div className="text-sm text-purple-400 font-medium mb-1">🦴 Actin → Pearl RECOVERY</div>
          <p className="text-gray-300 text-sm">
            <Text 
              simple="Need actin to bounce back to tubes"
              standard="Actin required for recovery, not formation"
              expert="Latrunculin B blocks recovery permanently"
            />
          </p>
        </div>
      </div>

      {/* Expert citation */}
      {mode === 'expert' && (
        <div className="text-xs text-gray-500 italic">
          Data from Figure 3J-K. Sturm et al., Mol Biol Cell (2025). DOI: 10.1091/mbc.E25-06-0302
        </div>
      )}
    </div>
  )
}
COMPONENT_EOF

echo "✅ Component created"

echo "🔧 Updating App.jsx..."

# Add import if not present
if ! grep -q "import ETCInhibitorsPanel" src/App.jsx; then
    sed -i '' "1s/^/import ETCInhibitorsPanel from '.\/ETCInhibitorsPanel'\n/" src/App.jsx
    echo "   Added import statement"
fi

# Update ETC panel section
node -e "
const fs = require('fs');
let code = fs.readFileSync('src/App.jsx', 'utf8');

const etcPattern = /if \\(p\\.id === 'etc'\\) \\{[\\s\\S]*?return[\\s\\S]*?\\)[\\s\\S]*?\\}/;

const newSection = \`if (p.id === 'etc') {
      return <ETCInhibitorsPanel mode={mode} />
    }\`;

if (etcPattern.test(code)) {
    code = code.replace(etcPattern, newSection);
    fs.writeFileSync('src/App.jsx', code);
    console.log('   Updated ETC panel section');
} else {
    console.log('   Warning: ETC section not found - may need manual update');
}
"

echo ""
echo "============================================"
echo "✅ Panel 7 Update Complete!"
echo "============================================"
echo ""
echo "Design system matched:"
echo "  ✓ Dark theme (bg-gray-800, rounded-2xl)"
echo "  ✓ Color palette (complexI-V, accent, etc.)"
echo "  ✓ Animation pattern (requestAnimationFrame)"
echo "  ✓ Button styles (blue-500, gray-700)"
echo "  ✓ Data cards (blue-500/10, border)"
echo ""
echo "Content coverage:"
echo "  ⚡ ETC Tab: FCCP (-94%), Rotenone, Antimycin A, Oligomycin"
echo "  🦴 Cyto Tab: Latrunculin B, Nocodazole, Taxol"
echo ""
echo "Run: npm run dev"
echo ""
