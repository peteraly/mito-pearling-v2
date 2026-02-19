#!/bin/bash

# ============================================================================
# PANEL 7: STABLE VERSION - NO BOUNCE
# Clean rewrite with zero hover size/layout changes
# ============================================================================

cd ~/mito-pearling-viz || exit 1

echo "🔧 Creating stable Panel 7 (no bounce)..."

# Restore App.jsx from most recent backup
BACKUP=$(ls -t src/App.jsx.backup.* 2>/dev/null | head -1)
if [ -n "$BACKUP" ]; then
    cp "$BACKUP" src/App.jsx
    echo "✅ Restored App.jsx from backup"
fi

cat > src/ETCPanelWithText.jsx << 'COMPONENT_EOF'
import { useState, useEffect, useRef } from 'react'

export default function ETCPanelWithText({ mode = 'standard' }) {
  const [activeTab, setActiveTab] = useState('etc')
  const [selectedInhibitor, setSelectedInhibitor] = useState(null)
  const [selectedCyto, setSelectedCyto] = useState(null)
  const [isPlaying, setIsPlaying] = useState(true)
  const [electronPos, setElectronPos] = useState(0)
  const [recoveryPhase, setRecoveryPhase] = useState(0)
  const [showText, setShowText] = useState(true)
  const [hovered, setHovered] = useState(null)
  const frameRef = useRef()

  useEffect(() => {
    if (!isPlaying) return
    let last = 0
    const animate = (t) => {
      if (t - last > 16) {
        setElectronPos(p => (p + 1) % 100)
        setRecoveryPhase(p => (p + 0.5) % 100)
        last = t
      }
      frameRef.current = requestAnimationFrame(animate)
    }
    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [isPlaying])

  const inhibitors = [
    { id: null, name: 'Control', conc: '-', target: 'None', effect: 0, psi: -180, color: '#22c55e' },
    { id: 'fccp', name: 'FCCP', conc: '4 μM', target: 'Uncoupler', effect: 94, psi: -20, color: '#ef4444' },
    { id: 'rotenone', name: 'Rotenone', conc: '5 μM', target: 'Complex I', effect: 76, psi: -120, color: '#3b82f6' },
    { id: 'antimycin', name: 'Antimycin A', conc: '5 μM', target: 'Complex III', effect: 79, psi: -100, color: '#f59e0b' },
    { id: 'oligomycin', name: 'Oligomycin', conc: '1 μM', target: 'Complex V', effect: 59, psi: -195, color: '#8b5cf6' }
  ]

  const cytoAgents = [
    { id: null, name: 'Control', target: '-', recovers: true, time: '15s', color: '#22c55e' },
    { id: 'latrunculin', name: 'Latrunculin B', target: 'Actin ↓', recovers: false, time: '∞', color: '#ef4444', finding: 'Actin required for RECOVERY' },
    { id: 'nocodazole', name: 'Nocodazole', target: 'MT ↓', recovers: true, time: '~5s', color: '#8b5cf6', finding: 'Microtubules add tension' },
    { id: 'taxol', name: 'Taxol', target: 'MT stable', recovers: false, time: '∞', color: '#ec4899', finding: 'Dynamic cytoskeleton needed' }
  ]

  const complexes = [
    { id: 1, name: 'I', x: 50, color: '#3b82f6' },
    { id: 2, name: 'II', x: 110, color: '#22c55e' },
    { id: 3, name: 'III', x: 170, color: '#f59e0b' },
    { id: 4, name: 'IV', x: 230, color: '#ef4444' },
    { id: 5, name: 'V', x: 290, color: '#8b5cf6' }
  ]

  const paperText = {
    etc: [
      { heading: 'Membrane Potential Requirement', text: 'To determine if mitochondrial membrane potential is required for pearling, we treated cells with various electron transport chain inhibitors.' },
      { heading: 'FCCP Uncoupling', text: 'Treatment with FCCP (4 μM), a protonophore that dissipates the proton gradient, resulted in a 94% reduction in pearling events (n=18, p<0.001). This demonstrates that membrane potential (Δψ) is essential.' },
      { heading: 'Complex-Specific Inhibitors', text: 'Rotenone (5 μM), blocking Complex I, reduced pearling by 76%. Antimycin A (5 μM), targeting Complex III, decreased pearling by 79%. Both elevated baseline curvature ~2-fold.' },
      { heading: 'ATP Synthase Inhibition', text: 'Oligomycin (1 μM), blocking Complex V, reduced pearling by 59% (n=21) and delayed recovery to ~35 seconds vs ~15 seconds in controls.' }
    ],
    cyto: [
      { heading: 'Role of Cytoskeleton', text: 'We investigated whether cytoskeletal elements contribute to pearl formation or recovery.' },
      { heading: 'Actin Depolymerization', text: 'Latrunculin B (2 μM) depolymerizes F-actin. Pearls formed normally but could not recover. Actin is required for recovery, not formation.' },
      { heading: 'Microtubule Disruption', text: 'Nocodazole (10 μM) disrupts microtubules. Curvature reduced ~10% and recovery was faster (~5s vs 15s). Microtubules contribute to membrane tension.' },
      { heading: 'Microtubule Stabilization', text: 'Taxol (10 μM) hyperstabilizes microtubules. Like Latrunculin B, recovery was blocked. Dynamic cytoskeletal remodeling is essential.' }
    ]
  }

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

  return (
    <div style={{ display: 'flex', gap: '16px', fontFamily: 'system-ui, sans-serif' }}>
      {/* Main Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b', margin: 0 }}>⚡ ETC & Cytoskeleton</h2>
          <div style={{ display: 'flex', gap: '4px', background: '#e2e8f0', borderRadius: '10px', padding: '4px' }}>
            <button onClick={() => setActiveTab('etc')} style={{ padding: '8px 16px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', background: activeTab === 'etc' ? '#3b82f6' : 'transparent', color: activeTab === 'etc' ? 'white' : '#64748b' }}>⚡ ETC</button>
            <button onClick={() => setActiveTab('cyto')} style={{ padding: '8px 16px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', background: activeTab === 'cyto' ? '#3b82f6' : 'transparent', color: activeTab === 'cyto' ? 'white' : '#64748b' }}>🦴 Cytoskeleton</button>
          </div>
        </div>

        {/* ETC Tab */}
        {activeTab === 'etc' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            {/* Visualization */}
            <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>Electron Transport Chain</span>
                <button onClick={() => setIsPlaying(!isPlaying)} style={{ padding: '4px 12px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>{isPlaying ? '⏸' : '▶'}</button>
              </div>

              <div style={{ height: '160px' }}>
                <svg viewBox="0 0 360 140" style={{ width: '100%', height: '100%', display: 'block' }}>
                  <text x="5" y="15" fill="#94a3b8" fontSize="9">IMS [H⁺ high]</text>
                  <text x="5" y="135" fill="#94a3b8" fontSize="9">Matrix [H⁺ low]</text>
                  <rect x="0" y="55" width="360" height="30" fill="#14b8a6" opacity="0.2" rx="4" />
                  
                  {selectedInhibitor === 'fccp' && [80, 160, 240].map((x, i) => (
                    <g key={i}><ellipse cx={x} cy="70" rx="10" ry="15" fill="#ef4444" opacity="0.3" /><text x={x} y="73" fill="#ef4444" fontSize="9" textAnchor="middle" fontWeight="bold">H⁺</text></g>
                  ))}
                  
                  {complexes.map(c => (
                    <g key={c.id}>
                      <rect x={c.x} y="40" width="45" height="60" rx="8" fill={isActive(c.id) ? c.color : '#cbd5e1'} opacity={isActive(c.id) ? 0.9 : 0.4} />
                      <text x={c.x + 22} y="75" fill="white" fontSize="18" fontWeight="bold" textAnchor="middle">{c.name}</text>
                      {isBlocked(c.id) && (
                        <g>
                          <line x1={c.x} y1="35" x2={c.x + 45} y2="105" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
                          <line x1={c.x + 45} y1="35" x2={c.x} y2="105" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
                        </g>
                      )}
                    </g>
                  ))}
                  
                  {isPlaying && selectedInhibitor !== 'fccp' && [...Array(3)].map((_, i) => {
                    const phase = (electronPos + i * 33) % 100
                    let maxX = selectedInhibitor === 'rotenone' ? 50 : selectedInhibitor === 'antimycin' ? 140 : 290
                    const x = 50 + (phase / 100) * maxX
                    return x <= maxX + 45 ? <circle key={i} cx={x} cy="70" r="5" fill="#fbbf24" /> : null
                  })}
                  
                  {selectedInhibitor === 'fccp' && <text x="180" y="120" fill="#ef4444" fontSize="11" textAnchor="middle" fontWeight="bold">UNCOUPLED – Δψ COLLAPSED</text>}
                </svg>
              </div>

              {/* Membrane Potential Meter */}
              <div style={{ marginTop: '16px', padding: '16px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '13px', color: '#64748b' }}>Membrane Potential (Δψ)</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '28px', fontWeight: '700', fontFamily: 'monospace', color: current.psi < -150 ? '#22c55e' : current.psi < -80 ? '#f59e0b' : '#ef4444' }}>{current.psi} mV</span>
                    <span style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '600', background: current.psi < -150 ? '#dcfce7' : '#fef2f2', color: current.psi < -150 ? '#16a34a' : '#dc2626' }}>
                      {current.psi < -150 ? 'POLARIZED' : current.psi < -80 ? 'PARTIAL' : 'DEPOLARIZED'}
                    </span>
                  </div>
                </div>
                <div style={{ height: '12px', background: '#e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.abs(current.psi) / 2}%`, borderRadius: '6px', background: current.psi < -150 ? '#22c55e' : current.psi < -80 ? '#f59e0b' : '#ef4444', transition: 'width 0.3s' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#94a3b8', marginTop: '4px' }}>
                  <span>0 mV</span><span>-100 mV</span><span>-200 mV</span>
                </div>
              </div>
            </div>

            {/* Inhibitor Buttons */}
            <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '12px' }}>Select Inhibitor</span>
              {inhibitors.map(inhib => {
                const isSelected = selectedInhibitor === inhib.id
                const isHovered = hovered === inhib.id
                return (
                  <button
                    key={inhib.id || 'ctrl'}
                    onClick={() => setSelectedInhibitor(inhib.id)}
                    onMouseEnter={() => setHovered(inhib.id)}
                    onMouseLeave={() => setHovered(null)}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      marginBottom: '8px',
                      border: `2px solid ${isSelected ? inhib.color : '#e2e8f0'}`,
                      borderRadius: '12px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      background: isSelected ? `${inhib.color}15` : (isHovered ? '#f8fafc' : 'white')
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: '600', fontSize: '14px', color: '#1e293b' }}>{inhib.name}</div>
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{inhib.conc} • {inhib.target}</div>
                      </div>
                      <div style={{ fontSize: '16px', fontWeight: '700', color: inhib.effect > 80 ? '#ef4444' : inhib.effect > 50 ? '#f59e0b' : '#22c55e' }}>
                        {inhib.effect > 0 ? `-${inhib.effect}%` : '—'}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Cytoskeleton Tab */}
        {activeTab === 'cyto' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            {/* Visualization */}
            <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '12px' }}>Cytoskeleton & Recovery</span>
              
              <div style={{ height: '140px' }}>
                <svg viewBox="0 0 340 130" style={{ width: '100%', height: '100%', display: 'block' }}>
                  {/* Actin */}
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
                      <ellipse key={i} cx={x + 13} cy="65" rx="38" ry="12" fill="#22c55e" />
                    )
                  })}
                  
                  {!currentCyto.recovers && <text x="170" y="120" fill="#ef4444" fontSize="12" textAnchor="middle" fontWeight="bold">✗ CANNOT RECOVER</text>}
                </svg>
              </div>

              {/* Recovery Status */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginTop: '16px' }}>
                <div style={{ textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '10px' }}>
                  <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>Pearls Form?</div>
                  <div style={{ fontSize: '16px', fontWeight: '700', color: '#22c55e' }}>✓ YES</div>
                </div>
                <div style={{ textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '10px' }}>
                  <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>Can Recover?</div>
                  <div style={{ fontSize: '16px', fontWeight: '700', color: currentCyto.recovers ? '#22c55e' : '#ef4444' }}>{currentCyto.recovers ? '✓ YES' : '✗ NO'}</div>
                </div>
                <div style={{ textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '10px' }}>
                  <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>Recovery Time</div>
                  <div style={{ fontSize: '16px', fontWeight: '700', color: '#64748b', fontFamily: 'monospace' }}>{currentCyto.time}</div>
                </div>
              </div>

              {currentCyto.finding && (
                <div style={{ marginTop: '12px', padding: '12px', background: '#fef3c7', borderRadius: '10px', border: '1px solid #fcd34d' }}>
                  <div style={{ fontSize: '13px', fontWeight: '700', color: '#92400e' }}>💡 {currentCyto.finding}</div>
                </div>
              )}
            </div>

            {/* Agent Buttons */}
            <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '12px' }}>Select Treatment</span>
              {cytoAgents.map(agent => {
                const isSelected = selectedCyto === agent.id
                const isHovered = hovered === `cyto-${agent.id}`
                return (
                  <button
                    key={agent.id || 'ctrl'}
                    onClick={() => setSelectedCyto(agent.id)}
                    onMouseEnter={() => setHovered(`cyto-${agent.id}`)}
                    onMouseLeave={() => setHovered(null)}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      marginBottom: '8px',
                      border: `2px solid ${isSelected ? agent.color : '#e2e8f0'}`,
                      borderRadius: '12px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      background: isSelected ? `${agent.color}15` : (isHovered ? '#f8fafc' : 'white')
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: '600', fontSize: '14px', color: '#1e293b' }}>{agent.name}</div>
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{agent.target}</div>
                      </div>
                      <div style={{ fontSize: '20px', color: agent.recovers ? '#22c55e' : '#ef4444' }}>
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
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginTop: '16px' }}>
          <div style={{ padding: '14px', borderRadius: '12px', background: '#eff6ff', border: '1px solid #bfdbfe' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#3b82f6', marginBottom: '4px' }}>⚡ ETC → FORMATION</div>
            <div style={{ fontSize: '13px', color: '#475569' }}>Membrane potential required</div>
          </div>
          <div style={{ padding: '14px', borderRadius: '12px', background: '#f5f3ff', border: '1px solid #ddd6fe' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#8b5cf6', marginBottom: '4px' }}>🦴 Actin → RECOVERY</div>
            <div style={{ fontSize: '13px', color: '#475569' }}>Actin required for re-extension</div>
          </div>
          <div style={{ padding: '14px', borderRadius: '12px', background: '#fffbeb', border: '1px solid #fde68a' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#f59e0b', marginBottom: '4px' }}>📊 Δψ → DELAYED</div>
            <div style={{ fontSize: '13px', color: '#475569' }}>Shape change precedes depolarization</div>
          </div>
        </div>
      </div>

      {/* Text Panel */}
      {showText && (
        <div style={{ width: '300px', flexShrink: 0 }}>
          <div style={{ background: '#fafafa', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden', height: '100%' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #e2e8f0', background: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', margin: 0 }}>📖 Paper Text</h3>
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Results, Page 8-10</div>
              </div>
              <button onClick={() => setShowText(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#94a3b8' }}>✕</button>
            </div>
            
            <div style={{ padding: '16px', overflowY: 'auto', maxHeight: '500px' }}>
              {(activeTab === 'etc' ? paperText.etc : paperText.cyto).map((section, i) => (
                <div key={i} style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#3b82f6', marginBottom: '6px', textTransform: 'uppercase' }}>{section.heading}</div>
                  <p style={{ fontSize: '13px', color: '#374151', lineHeight: '1.6', margin: 0, textAlign: 'justify' }}>{section.text}</p>
                </div>
              ))}
              
              <div style={{ marginTop: '20px', padding: '12px', background: '#f8fafc', borderRadius: '8px', fontSize: '10px', color: '#64748b', borderLeft: '3px solid #3b82f6' }}>
                <strong>Source:</strong> Sturm et al., Mol Biol Cell (2025)<br />
                <a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6' }}>DOI: 10.1091/mbc.E25-06-0302</a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Show Text Button (when hidden) */}
      {!showText && (
        <button onClick={() => setShowText(true)} style={{ position: 'fixed', right: '20px', top: '100px', padding: '10px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>
          📖 Show Text
        </button>
      )}
    </div>
  )
}
COMPONENT_EOF

echo "✅ Created stable ETCPanelWithText.jsx"

# Update App.jsx
if ! grep -q "ETCPanelWithText" src/App.jsx; then
    sed -i '' "1s/^/import ETCPanelWithText from '.\/ETCPanelWithText'\n/" src/App.jsx
    echo "✅ Added import"
fi

node -e "
const fs = require('fs');
let lines = fs.readFileSync('src/App.jsx', 'utf8').split('\n');
let start = lines.findIndex(l => l.includes(\"p.id === 'etc'\"));
let end = lines.findIndex((l, i) => i > start && l.includes(\"p.id === '\"));
if (start > 0 && end > start) {
  const result = [...lines.slice(0, start), \"    if (p.id === 'etc') {\", \"      return <ETCPanelWithText mode={mode} />\", \"    }\", \"\", ...lines.slice(end)];
  fs.writeFileSync('src/App.jsx', result.join('\n'));
  console.log('✅ Updated App.jsx');
} else {
  console.log('⚠️  Could not update App.jsx automatically');
}
"

echo ""
echo "============================================"
echo "✅ Panel 7 Stable Version Ready"
echo "============================================"
echo ""
echo "BOUNCE FIXES:"
echo "  ✓ No transform/scale effects"
echo "  ✓ No box-shadow changes"
echo "  ✓ No filter effects"
echo "  ✓ No border width changes"
echo "  ✓ No padding changes"
echo "  ✓ Fixed container heights"
echo "  ✓ Only background-color changes on hover"
echo ""
echo "Run: npm run dev"
