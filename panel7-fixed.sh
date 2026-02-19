#!/bin/bash

# ============================================================================
# PANEL 7: FIXED STYLING VERSION
# Uses inline styles instead of Tailwind for consistent rendering
# 
# RUN: cd ~/mito-pearling-viz && bash panel7-fixed.sh
# ============================================================================

set -e

echo "🔧 Panel 7: Fixed Styling Version"
echo "=================================="

if [ ! -d "src" ]; then
    echo "❌ Error: Run from ~/mito-pearling-viz"
    exit 1
fi

cp src/App.jsx src/App.jsx.backup.$(date +%Y%m%d_%H%M%S) 2>/dev/null || true

cat > src/ETCPanel10x.jsx << 'COMPONENT_EOF'
import { useState, useEffect, useRef } from 'react'

// ============================================================================
// PANEL 7: ETC & CYTOSKELETON (INLINE STYLES VERSION)
// Fixed layout with proper spacing and readability
// ============================================================================

export default function ETCPanel10x({ mode = 'standard' }) {
  const [activeTab, setActiveTab] = useState('etc')
  const [selectedInhibitor, setSelectedInhibitor] = useState(null)
  const [selectedCyto, setSelectedCyto] = useState(null)
  const [isPlaying, setIsPlaying] = useState(true)
  const [electronPos, setElectronPos] = useState(0)
  const [recoveryPhase, setRecoveryPhase] = useState(0)
  const frameRef = useRef()

  // Animation
  useEffect(() => {
    if (!isPlaying) return
    let lastTime = 0
    const animate = (time) => {
      if (time - lastTime > 16) {
        setElectronPos(p => (p + 1) % 100)
        setRecoveryPhase(p => (p + 0.5) % 100)
        lastTime = time
      }
      frameRef.current = requestAnimationFrame(animate)
    }
    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [isPlaying])

  // ETC Inhibitors data
  const inhibitors = [
    { id: null, name: 'Control', conc: '-', target: 'None', effect: 0, psi: -180, recovery: '15s', color: '#22c55e' },
    { id: 'fccp', name: 'FCCP', conc: '4 μM', target: 'Uncoupler', effect: 94, psi: -20, recovery: 'N/A', color: '#ef4444',
      desc: { simple: 'Pokes holes - charge leaks out!', standard: 'Collapses proton gradient, Δψ → 0', expert: 'Protonophore. n=18, p<0.001' }},
    { id: 'rotenone', name: 'Rotenone', conc: '5 μM', target: 'Complex I', effect: 76, psi: -120, recovery: '25s', color: '#3b82f6',
      desc: { simple: 'Blocks first power station', standard: 'Blocks NADH dehydrogenase', expert: 'Complex I inhibitor. n=18' }},
    { id: 'antimycin', name: 'Antimycin A', conc: '5 μM', target: 'Complex III', effect: 79, psi: -100, recovery: '28s', color: '#f59e0b',
      desc: { simple: 'Stops chain in middle', standard: 'Blocks cytochrome bc₁', expert: 'Qi site inhibitor. n=18' }},
    { id: 'oligomycin', name: 'Oligomycin', conc: '1 μM', target: 'Complex V', effect: 59, psi: -195, recovery: '35s', color: '#8b5cf6',
      desc: { simple: 'Stops ATP but battery overcharges', standard: 'Blocks ATP synthase, Δψ hyperpolarizes', expert: 'F₀ inhibitor. τ=35s. n=21' }}
  ]

  // Cytoskeleton agents data
  const cytoAgents = [
    { id: null, name: 'Control', target: '-', forms: true, recovers: true, time: '15s', color: '#22c55e' },
    { id: 'latrunculin', name: 'Latrunculin B', target: 'Actin ↓', forms: true, recovers: false, time: '∞', color: '#ef4444',
      finding: 'Actin required for RECOVERY, not formation' },
    { id: 'nocodazole', name: 'Nocodazole', target: 'MT ↓', forms: true, recovers: true, time: '~5s', color: '#8b5cf6',
      finding: 'Microtubules contribute to tension' },
    { id: 'taxol', name: 'Taxol', target: 'MT stabilized', forms: true, recovers: false, time: '∞', color: '#ec4899',
      finding: 'Dynamic cytoskeleton needed' }
  ]

  const complexes = [
    { id: 1, name: 'I', x: 50, color: '#3b82f6' },
    { id: 2, name: 'II', x: 110, color: '#22c55e' },
    { id: 3, name: 'III', x: 170, color: '#f59e0b' },
    { id: 4, name: 'IV', x: 230, color: '#ef4444' },
    { id: 5, name: 'V', x: 290, color: '#8b5cf6' }
  ]

  const current = inhibitors.find(i => i.id === selectedInhibitor) || inhibitors[0]
  const currentCyto = cytoAgents.find(c => c.id === selectedCyto) || cytoAgents[0]

  const isBlocked = (id) => {
    if (selectedInhibitor === 'fccp') return false
    if (selectedInhibitor === 'rotenone') return id === 1
    if (selectedInhibitor === 'antimycin') return id === 3
    if (selectedInhibitor === 'oligomycin') return id === 5
    return false
  }

  const isActive = (id) => {
    if (!selectedInhibitor) return true
    if (selectedInhibitor === 'fccp') return true
    if (selectedInhibitor === 'rotenone') return id !== 1
    if (selectedInhibitor === 'antimycin') return id < 3
    if (selectedInhibitor === 'oligomycin') return id !== 5
    return true
  }

  // Styles
  const styles = {
    container: { fontFamily: 'system-ui, sans-serif' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' },
    title: { fontSize: '20px', fontWeight: '700', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' },
    tabContainer: { display: 'flex', background: '#f1f5f9', borderRadius: '10px', padding: '4px' },
    tab: (active) => ({
      padding: '8px 16px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600',
      background: active ? '#3b82f6' : 'transparent', color: active ? 'white' : '#64748b', transition: 'all 0.2s'
    }),
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', marginBottom: '16px' },
    card: { background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' },
    cardTitle: { fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' },
    button: (selected, color) => ({
      width: '100%', padding: '12px 16px', marginBottom: '8px', border: `2px solid ${selected ? color : '#e2e8f0'}`,
      borderRadius: '12px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s',
      background: selected ? `${color}15` : 'white'
    }),
    buttonRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    buttonName: { fontWeight: '600', fontSize: '14px', color: '#1e293b' },
    buttonMeta: { fontSize: '11px', color: '#64748b', marginTop: '2px' },
    buttonEffect: (val) => ({ fontSize: '16px', fontWeight: '700', color: val > 80 ? '#ef4444' : val > 50 ? '#f59e0b' : '#22c55e' }),
    meter: { marginTop: '16px', padding: '16px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' },
    meterLabel: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
    meterValue: (psi) => ({ fontSize: '28px', fontWeight: '700', fontFamily: 'monospace', color: psi < -150 ? '#22c55e' : psi < -80 ? '#f59e0b' : '#ef4444' }),
    meterBar: { height: '12px', background: '#e2e8f0', borderRadius: '6px', overflow: 'hidden', position: 'relative' },
    meterFill: (psi) => ({
      height: '100%', width: `${Math.abs(psi) / 2}%`, borderRadius: '6px', transition: 'all 0.5s',
      background: psi < -150 ? 'linear-gradient(90deg, #22c55e, #4ade80)' : psi < -80 ? 'linear-gradient(90deg, #f59e0b, #fbbf24)' : 'linear-gradient(90deg, #ef4444, #f87171)'
    }),
    meterScale: { display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#94a3b8', marginTop: '4px' },
    status: (good) => ({ 
      display: 'inline-block', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '600',
      background: good ? '#dcfce7' : '#fef2f2', color: good ? '#16a34a' : '#dc2626'
    }),
    infoBox: (color) => ({
      marginTop: '12px', padding: '12px 16px', borderRadius: '10px', background: `${color}10`, border: `1px solid ${color}30`
    }),
    summary: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginTop: '16px' },
    summaryCard: (color) => ({
      padding: '14px', borderRadius: '12px', background: `${color}08`, border: `1px solid ${color}25`
    }),
    summaryTitle: (color) => ({ fontSize: '12px', fontWeight: '700', color: color, marginBottom: '4px' }),
    summaryText: { fontSize: '13px', color: '#475569', lineHeight: '1.4' },
    recoveryGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginTop: '16px' },
    recoveryCard: { textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '10px' },
    recoveryLabel: { fontSize: '10px', color: '#64748b', marginBottom: '4px' },
    recoveryValue: (good) => ({ fontSize: '18px', fontWeight: '700', color: good ? '#22c55e' : '#ef4444' })
  }

  const Text = ({ simple, standard, expert }) => mode === 'simple' ? simple : mode === 'expert' ? expert : standard

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h2 style={styles.title}>
          <span>⚡</span>
          <Text simple="Power & Movement" standard="ETC & Cytoskeleton" expert="ETC & Cytoskeleton (Fig 3J-K)" />
        </h2>
        <div style={styles.tabContainer}>
          {[{ id: 'etc', label: '⚡ ETC' }, { id: 'cyto', label: '🦴 Cytoskeleton' }].map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={styles.tab(activeTab === t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Simple mode intro */}
      {mode === 'simple' && (
        <div style={{ padding: '12px 16px', background: '#fef3c7', borderRadius: '12px', marginBottom: '16px', border: '1px solid #fcd34d' }}>
          <p style={{ margin: 0, color: '#92400e', fontSize: '14px' }}>
            🔋 <strong>Power</strong> (ETC) is needed to form pearls. <strong>Actin</strong> is needed to recover back to tubes.
          </p>
        </div>
      )}

      {/* ETC Tab */}
      {activeTab === 'etc' && (
        <div style={styles.grid}>
          {/* Visualization */}
          <div style={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={styles.cardTitle}>Electron Transport Chain</span>
              <button onClick={() => setIsPlaying(!isPlaying)} style={{ padding: '4px 12px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>
                {isPlaying ? '⏸ Pause' : '▶ Play'}
              </button>
            </div>
            
            <svg viewBox="0 0 360 140" style={{ width: '100%', height: '160px' }}>
              {/* Labels */}
              <text x="5" y="15" fill="#94a3b8" fontSize="9">IMS [H⁺ high]</text>
              <text x="5" y="135" fill="#94a3b8" fontSize="9">Matrix [H⁺ low]</text>
              
              {/* Membrane */}
              <rect x="0" y="55" width="360" height="30" fill="#14b8a6" opacity="0.2" rx="4" />
              
              {/* FCCP holes */}
              {selectedInhibitor === 'fccp' && [80, 160, 240].map((x, i) => (
                <g key={i}>
                  <ellipse cx={x} cy="70" rx="10" ry="15" fill="#ef4444" opacity="0.3" />
                  <text x={x} y="73" fill="#ef4444" fontSize="9" textAnchor="middle" fontWeight="bold">H⁺</text>
                </g>
              ))}
              
              {/* Complexes */}
              {complexes.map(c => (
                <g key={c.id}>
                  <rect x={c.x} y="40" width="45" height="60" rx="8" fill={isActive(c.id) ? c.color : '#cbd5e1'} opacity={isActive(c.id) ? 0.9 : 0.4} />
                  <text x={c.x + 22} y="75" fill="white" fontSize="18" fontWeight="bold" textAnchor="middle">{c.name}</text>
                  {isBlocked(c.id) && (
                    <>
                      <line x1={c.x} y1="35" x2={c.x + 45} y2="105" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
                      <line x1={c.x + 45} y1="35" x2={c.x} y2="105" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
                    </>
                  )}
                </g>
              ))}
              
              {/* Electron flow */}
              {isPlaying && selectedInhibitor !== 'fccp' && [...Array(3)].map((_, i) => {
                const phase = (electronPos + i * 33) % 100
                let maxX = 290
                if (selectedInhibitor === 'rotenone') maxX = 50
                if (selectedInhibitor === 'antimycin') maxX = 140
                const x = 50 + (phase / 100) * maxX
                if (x > maxX + 45) return null
                return <circle key={i} cx={x} cy="70" r="5" fill="#fbbf24" />
              })}
              
              {/* FCCP label */}
              {selectedInhibitor === 'fccp' && (
                <text x="180" y="120" fill="#ef4444" fontSize="11" textAnchor="middle" fontWeight="bold">
                  UNCOUPLED – Δψ COLLAPSED
                </text>
              )}
            </svg>

            {/* Membrane Potential Meter */}
            <div style={styles.meter}>
              <div style={styles.meterLabel}>
                <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>
                  <Text simple="Battery Level" standard="Membrane Potential (Δψ)" expert="ΔΨm" />
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={styles.meterValue(current.psi)}>{current.psi} mV</span>
                  <span style={styles.status(current.psi < -150)}>
                    {current.psi < -150 ? 'POLARIZED' : current.psi < -80 ? 'PARTIAL' : 'DEPOLARIZED'}
                  </span>
                </div>
              </div>
              <div style={styles.meterBar}>
                <div style={styles.meterFill(current.psi)} />
              </div>
              <div style={styles.meterScale}>
                <span>0 mV</span>
                <span>-100 mV</span>
                <span>-200 mV</span>
              </div>
            </div>
          </div>

          {/* Inhibitor Selector */}
          <div style={styles.card}>
            <span style={styles.cardTitle}>Select Inhibitor</span>
            {inhibitors.map(inhib => (
              <button key={inhib.id || 'ctrl'} onClick={() => setSelectedInhibitor(inhib.id)} style={styles.button(selectedInhibitor === inhib.id, inhib.color)}>
                <div style={styles.buttonRow}>
                  <div>
                    <div style={styles.buttonName}>{inhib.name}</div>
                    <div style={styles.buttonMeta}>{inhib.conc} • {inhib.target}</div>
                  </div>
                  <div style={styles.buttonEffect(inhib.effect)}>
                    {inhib.effect > 0 ? `-${inhib.effect}%` : '—'}
                  </div>
                </div>
              </button>
            ))}
            
            {/* Description */}
            {current.desc && (
              <div style={styles.infoBox(current.color)}>
                <div style={{ fontSize: '12px', fontWeight: '600', color: current.color, marginBottom: '4px' }}>
                  {current.name} Effect
                </div>
                <p style={{ margin: 0, fontSize: '13px', color: '#374151', lineHeight: '1.5' }}>
                  {current.desc[mode]}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Cytoskeleton Tab */}
      {activeTab === 'cyto' && (
        <div style={styles.grid}>
          {/* Visualization */}
          <div style={styles.card}>
            <span style={styles.cardTitle}>Cytoskeleton & Recovery</span>
            
            <svg viewBox="0 0 340 130" style={{ width: '100%', height: '140px', marginTop: '12px' }}>
              {/* Actin filaments */}
              <g opacity={selectedCyto === 'latrunculin' ? 0.2 : 0.5}>
                {[...Array(10)].map((_, i) => (
                  <line key={i} x1={20 + i * 35} y1="5" x2={30 + i * 33} y2="125" stroke="#f97316" strokeWidth="1.5" strokeDasharray="4,3" />
                ))}
              </g>
              
              {/* Microtubules */}
              <g opacity={selectedCyto === 'nocodazole' ? 0.2 : 0.6}>
                {[30, 60, 90].map((y, i) => (
                  <line key={i} x1="10" y1={y} x2="330" y2={y} stroke="#8b5cf6" strokeWidth="2.5" strokeDasharray={selectedCyto === 'taxol' ? '0' : '8,4'} />
                ))}
              </g>
              
              {/* Mitochondria */}
              {[50, 120, 190, 260].map((x, i) => {
                const pearled = recoveryPhase < 50 || !currentCyto.recovers
                return pearled ? (
                  <g key={i}>
                    <ellipse cx={x} cy="65" rx="18" ry="14" fill="#22c55e" />
                    <ellipse cx={x + 26} cy="65" rx="8" ry="6" fill="#22c55e" opacity="0.7" />
                  </g>
                ) : (
                  <ellipse key={i} cx={x + 13} cy="65" rx="38" ry="12" fill="#22c55e" style={{ transition: 'all 0.5s' }} />
                )
              })}
              
              {/* Status */}
              {!currentCyto.recovers && (
                <text x="170" y="120" fill="#ef4444" fontSize="12" textAnchor="middle" fontWeight="bold">
                  ✗ CANNOT RECOVER
                </text>
              )}
            </svg>

            {/* Recovery Status */}
            <div style={styles.recoveryGrid}>
              <div style={styles.recoveryCard}>
                <div style={styles.recoveryLabel}>Pearls Form?</div>
                <div style={styles.recoveryValue(currentCyto.forms)}>{currentCyto.forms ? '✓ YES' : '✗ NO'}</div>
              </div>
              <div style={styles.recoveryCard}>
                <div style={styles.recoveryLabel}>Can Recover?</div>
                <div style={styles.recoveryValue(currentCyto.recovers)}>{currentCyto.recovers ? '✓ YES' : '✗ NO'}</div>
              </div>
              <div style={styles.recoveryCard}>
                <div style={styles.recoveryLabel}>Recovery Time</div>
                <div style={{ fontSize: '18px', fontWeight: '700', color: '#64748b', fontFamily: 'monospace' }}>{currentCyto.time}</div>
              </div>
            </div>

            {/* Key Finding */}
            {currentCyto.finding && (
              <div style={{ marginTop: '12px', padding: '12px 16px', background: '#fef3c7', borderRadius: '10px', border: '1px solid #fcd34d' }}>
                <div style={{ fontSize: '13px', fontWeight: '700', color: '#92400e' }}>💡 {currentCyto.finding}</div>
              </div>
            )}
          </div>

          {/* Agent Selector */}
          <div style={styles.card}>
            <span style={styles.cardTitle}>Select Treatment</span>
            {cytoAgents.map(agent => (
              <button key={agent.id || 'ctrl'} onClick={() => setSelectedCyto(agent.id)} style={styles.button(selectedCyto === agent.id, agent.color)}>
                <div style={styles.buttonRow}>
                  <div>
                    <div style={styles.buttonName}>{agent.name}</div>
                    <div style={styles.buttonMeta}>{agent.target}</div>
                  </div>
                  <div style={{ fontSize: '20px', color: agent.recovers ? '#22c55e' : '#ef4444' }}>
                    {agent.recovers ? '✓' : '✗'}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div style={styles.summary}>
        <div style={styles.summaryCard('#3b82f6')}>
          <div style={styles.summaryTitle('#3b82f6')}>⚡ ETC → FORMATION</div>
          <div style={styles.summaryText}>
            <Text simple="Need battery charged to pearl" standard="Membrane potential required" expert="FCCP -94% (n=18, p<0.001)" />
          </div>
        </div>
        <div style={styles.summaryCard('#8b5cf6')}>
          <div style={styles.summaryTitle('#8b5cf6')}>🦴 Actin → RECOVERY</div>
          <div style={styles.summaryText}>
            <Text simple="Need actin to bounce back" standard="Actin required for re-extension" expert="Latrunculin blocks recovery" />
          </div>
        </div>
        <div style={styles.summaryCard('#f59e0b')}>
          <div style={styles.summaryTitle('#f59e0b')}>📊 Δψ → DELAYED</div>
          <div style={styles.summaryText}>
            <Text simple="Battery drops AFTER pearling" standard="Shape change precedes depolarization" expert="Δψ lags morphology ~5s" />
          </div>
        </div>
      </div>

      {/* Expert citation */}
      {mode === 'expert' && (
        <p style={{ marginTop: '12px', fontSize: '11px', color: '#94a3b8', fontStyle: 'italic' }}>
          Data from Figure 3J-K. Sturm et al., Mol Biol Cell (2025). DOI: 10.1091/mbc.E25-06-0302
        </p>
      )}
    </div>
  )
}
COMPONENT_EOF

echo "✅ Component created with inline styles"

# Update App.jsx
if ! grep -q "ETCPanel10x" src/App.jsx; then
    sed -i '' "1s/^/import ETCPanel10x from '.\/ETCPanel10x'\n/" src/App.jsx
fi

node -e "
const fs = require('fs');
let lines = fs.readFileSync('src/App.jsx', 'utf8').split('\n');
let start = lines.findIndex(l => l.includes(\"p.id === 'etc'\"));
let end = lines.findIndex((l, i) => i > start && l.includes(\"p.id === 'genetics'\"));
if (start > 0 && end > start) {
  const result = [...lines.slice(0, start), \"    if (p.id === 'etc') {\", \"      return <ETCPanel10x mode={mode} />\", \"    }\", \"\", ...lines.slice(end)];
  fs.writeFileSync('src/App.jsx', result.join('\n'));
  console.log('✅ App.jsx updated');
}
"

echo ""
echo "============================================"
echo "✅ Panel 7 Fixed!"
echo "============================================"
echo ""
echo "FIXES:"
echo "  ✓ Inline styles (no Tailwind issues)"
echo "  ✓ Clear membrane potential meter"
echo "  ✓ Readable inhibitor cards"
echo "  ✓ Proper spacing throughout"
echo "  ✓ Clean 2-column layout"
echo ""
echo "Run: npm run dev"
