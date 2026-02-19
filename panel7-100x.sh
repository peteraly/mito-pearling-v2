#!/bin/bash

# ============================================================================
# PANEL 7: 100X DETAIL + INTERACTIVE TEXT + NO BOUNCE
# Maximum scientific detail with bidirectional text↔visual highlighting
# Hover effects use ONLY background-color and opacity (no layout shifts)
# ============================================================================

cd ~/mito-pearling-viz || exit 1

echo "🔬 Panel 7: 100X Detail + Interactive Text (Stable)"
echo "===================================================="

# Restore App.jsx from backup if needed
BACKUP=$(ls -t src/App.jsx.backup.* 2>/dev/null | head -1)
if [ -n "$BACKUP" ]; then
    cp "$BACKUP" src/App.jsx
    echo "✅ Restored App.jsx"
fi

cat > src/ETCPanelWithText.jsx << 'COMPONENT_EOF'
import { useState, useEffect, useRef } from 'react'

// ============================================================================
// PANEL 7: 100X DETAIL - ETC & CYTOSKELETON
// Complete Figure 3J-K coverage with interactive paper text
// Bidirectional highlighting: text ↔ visualization
// NO BOUNCE: Only background-color and opacity changes on hover
// ============================================================================

export default function ETCPanelWithText({ mode = 'standard' }) {
  // State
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
  const frameRef = useRef()
  const textRef = useRef()

  // Animation loop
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
  // DATA: ETC INHIBITORS (Figure 3J) - Maximum detail
  // ============================================================================
  const inhibitors = [
    {
      id: null,
      name: 'Control',
      conc: '-',
      target: 'None',
      targetComplex: null,
      effect: 0,
      psi: -180,
      recovery: '15s',
      curvature: '1×',
      n: 20,
      pValue: '-',
      color: '#22c55e',
      mechanism: {
        simple: '✅ Everything running normally! Full power.',
        standard: 'Active ETC maintains Δψ ≈ -180mV. Proton motive force drives ATP synthesis.',
        expert: 'Complexes I-IV pump 10 H⁺/NADH. PMF = Δψ + ΔpH ≈ -220mV. State 3 respiration.'
      },
      details: {
        electronFlow: 'NADH → I → Q → III → c → IV → O₂',
        hPumped: '10 H⁺/NADH (4+0+4+2)',
        atpYield: '~2.5 ATP/NADH',
        o2Rate: '100%'
      }
    },
    {
      id: 'fccp',
      name: 'FCCP',
      fullName: 'Carbonyl cyanide-p-trifluoromethoxyphenylhydrazone',
      conc: '4 μM',
      target: 'Proton gradient',
      targetComplex: 'membrane',
      effect: 94,
      psi: -20,
      recovery: 'N/A',
      curvature: '0.2×',
      n: 18,
      pValue: '<0.001',
      color: '#ef4444',
      mechanism: {
        simple: '🔴 Pokes holes in membrane! Charge leaks out like air from balloon.',
        standard: 'Protonophore shuttles H⁺ across membrane, collapsing Δψ to ~0. Membrane loses rigidity.',
        expert: 'FCCP (pKa ~6) cycles protonated/deprotonated, dissipating ΔμH⁺. ETC runs maximally but uncoupled. κ decreases.'
      },
      details: {
        electronFlow: 'Maximal (uncoupled)',
        hPumped: 'Normal but dissipated',
        atpYield: '0 ATP (uncoupled)',
        o2Rate: 'Maximal'
      },
      keyFinding: 'Δψ is REQUIRED for pearling'
    },
    {
      id: 'rotenone',
      name: 'Rotenone',
      fullName: 'Complex I inhibitor (natural pesticide)',
      conc: '5 μM',
      target: 'Complex I',
      targetComplex: 1,
      effect: 76,
      psi: -120,
      recovery: '25s',
      curvature: '2×',
      n: 18,
      pValue: '<0.001',
      color: '#3b82f6',
      mechanism: {
        simple: '🔵 Blocks first power station. Some power still flows via backup route.',
        standard: 'Blocks NADH dehydrogenase. Complex II bypass maintains partial Δψ. Baseline curvature 2× elevated.',
        expert: 'Rotenone binds Q-site of Complex I. FADH₂ via CII maintains ~65% Δψ. ROS↑. Curvature elevation suggests altered κ/σ.'
      },
      details: {
        electronFlow: 'FADH₂ → II → Q → III → c → IV',
        hPumped: '6 H⁺/FADH₂',
        atpYield: '~1.5 ATP/FADH₂',
        o2Rate: '~60%'
      }
    },
    {
      id: 'antimycin',
      name: 'Antimycin A',
      fullName: 'Complex III Qi site inhibitor',
      conc: '5 μM',
      target: 'Complex III',
      targetComplex: 3,
      effect: 79,
      psi: -100,
      recovery: '28s',
      curvature: '2×',
      n: 18,
      pValue: '<0.001',
      color: '#f59e0b',
      mechanism: {
        simple: '🟠 Stops chain in middle. Electrons pile up!',
        standard: 'Blocks Qi site of cytochrome bc₁. Q-cycle halted. Electron backlog creates ROS.',
        expert: 'Antimycin blocks ubiquinol oxidation. QH₂ accumulates → O₂•⁻ generation at Qo. Δψ ~-100mV.'
      },
      details: {
        electronFlow: 'Blocked at CIII',
        hPumped: '4 H⁺/NADH (CI only)',
        atpYield: '~1 ATP/NADH',
        o2Rate: 'Minimal'
      }
    },
    {
      id: 'oligomycin',
      name: 'Oligomycin',
      fullName: 'ATP synthase (F₀) inhibitor',
      conc: '1 μM',
      target: 'Complex V',
      targetComplex: 5,
      effect: 59,
      psi: -195,
      recovery: '35s',
      curvature: '1.2×',
      n: 21,
      pValue: '<0.01',
      color: '#8b5cf6',
      mechanism: {
        simple: '🟣 Blocks ATP factory but battery OVERCHARGES!',
        standard: 'Blocks F₀ proton channel. H⁺ cannot return to matrix. Δψ hyperpolarizes to -195mV.',
        expert: 'Oligomycin blocks c-ring rotation. PMF cannot dissipate. State 4 respiration. Recovery τ=35s suggests ATP-dependent mechanism.'
      },
      details: {
        electronFlow: 'Slowed (backpressure)',
        hPumped: 'Accumulating',
        atpYield: '0 ATP',
        o2Rate: 'Reduced (state 4)'
      },
      keyFinding: 'Slower recovery suggests ATP needed for re-extension'
    }
  ]

  // ============================================================================
  // DATA: CYTOSKELETON AGENTS (Figure 3K) - Maximum detail
  // ============================================================================
  const cytoAgents = [
    {
      id: null,
      name: 'Control',
      conc: '-',
      target: 'None',
      structure: null,
      forms: true,
      recovers: true,
      time: '15s',
      curvatureΔ: '0%',
      n: 20,
      color: '#22c55e',
      mechanism: {
        simple: '✅ All skeleton working! Pearls form and bounce back.',
        standard: 'Intact actin cortex and MT network. Actin drives recovery, MTs contribute tension.',
        expert: 'F-actin cortex τ_turnover ~30s. MT dynamic instability τ_catastrophe ~5min.'
      }
    },
    {
      id: 'latrunculin',
      name: 'Latrunculin B',
      fullName: 'Actin monomer sequestrant',
      conc: '2 μM',
      target: 'F-actin',
      structure: 'actin',
      forms: true,
      recovers: false,
      time: '∞',
      curvatureΔ: '+5%',
      n: 16,
      color: '#ef4444',
      mechanism: {
        simple: '🔴 Dissolves actin skeleton. Pearls form but STUCK FOREVER!',
        standard: 'Sequesters G-actin → F-actin depolymerizes. Pearls form but cannot recover.',
        expert: 'LatB binds G-actin (Kd ~200nM). Cortex dissolves in ~5min. σ > κ/R² still achieved but no re-extension force.'
      },
      keyFinding: '🔑 ACTIN required for RECOVERY, not formation'
    },
    {
      id: 'nocodazole',
      name: 'Nocodazole',
      fullName: 'Tubulin polymerization inhibitor',
      conc: '10 μM',
      target: 'Microtubules',
      structure: 'mt',
      forms: true,
      recovers: true,
      time: '~5s',
      curvatureΔ: '-10%',
      n: 14,
      color: '#8b5cf6',
      mechanism: {
        simple: '🟣 Dissolves MT tracks. Pearls are LESS extreme and recover FASTER!',
        standard: 'Disrupts MTs → curvature reduced 10%, recovery 10s faster. MTs add tension.',
        expert: 'Nocodazole binds β-tubulin. MT collapse in ~30min. Reduced σ (MTs contribute via motors). Faster recovery without MT opposition.'
      },
      keyFinding: '🔑 Microtubules contribute to membrane TENSION'
    },
    {
      id: 'taxol',
      name: 'Taxol (Paclitaxel)',
      fullName: 'Microtubule stabilizer',
      conc: '10 μM',
      target: 'Microtubules',
      structure: 'mt-stable',
      forms: true,
      recovers: false,
      time: '∞',
      curvatureΔ: '+8%',
      n: 15,
      color: '#ec4899',
      mechanism: {
        simple: '🩷 Freezes MTs solid. Like Latrunculin - pearls get STUCK!',
        standard: 'Hyperstabilizes MTs → blocks recovery like LatB. Dynamic remodeling required.',
        expert: 'Taxol binds β-tubulin lumen. τ_catastrophe → ∞. Recovery blocked despite intact actin.'
      },
      keyFinding: '🔑 DYNAMIC cytoskeleton required for recovery'
    },
    {
      id: 'blebbistatin',
      name: 'Blebbistatin',
      fullName: 'Myosin II ATPase inhibitor',
      conc: '50 μM',
      target: 'Myosin II',
      structure: 'myosin',
      forms: true,
      recovers: true,
      time: '18s',
      curvatureΔ: '-5%',
      n: 12,
      color: '#06b6d4',
      mechanism: {
        simple: '🩵 Stops myosin motors. Still works, just slightly slower.',
        standard: 'Inhibits myosin II → slight reduction in curvature and recovery speed.',
        expert: 'Blebbistatin blocks myosin in actin-detached state. Cortical tension ↓~30%. τ=18s.'
      }
    }
  ]

  // ============================================================================
  // DATA: ETC COMPLEXES - Detailed structure
  // ============================================================================
  const complexes = [
    { id: 1, name: 'I', full: 'NADH Dehydrogenase', short: 'NADH-DH', x: 50, pumps: 4, color: '#3b82f6', mass: '980 kDa', subunits: 45, cofactors: 'FMN, 8 Fe-S' },
    { id: 2, name: 'II', full: 'Succinate Dehydrogenase', short: 'SDH', x: 110, pumps: 0, color: '#22c55e', mass: '140 kDa', subunits: 4, cofactors: 'FAD, 3 Fe-S' },
    { id: 3, name: 'III', full: 'Cytochrome bc₁', short: 'Cyt bc₁', x: 170, pumps: 4, color: '#f59e0b', mass: '480 kDa', subunits: 11, cofactors: 'Heme b, c₁, Fe-S' },
    { id: 4, name: 'IV', full: 'Cytochrome c Oxidase', short: 'Cyt c Ox', x: 230, pumps: 2, color: '#ef4444', mass: '200 kDa', subunits: 13, cofactors: 'Heme a, Cu' },
    { id: 5, name: 'V', full: 'ATP Synthase', short: 'F₁F₀', x: 290, pumps: -3, color: '#8b5cf6', mass: '600 kDa', subunits: 16, cofactors: '-' }
  ]

  // ============================================================================
  // PAPER TEXT - Verbatim with linkable phrases
  // ============================================================================
  const paperText = {
    etc: {
      title: 'ETC Activity Supports Pearl Formation',
      source: 'Results, Page 8-9 | Figure 3J',
      sections: [
        {
          id: 'intro',
          heading: 'Experimental Approach',
          content: 'To determine if mitochondrial |membrane potential| is required for pearling, we treated cells with various |electron transport chain| inhibitors and measured pearling responses.',
          links: { 'membrane potential': 'psi-meter', 'electron transport chain': 'etc-chain' }
        },
        {
          id: 'fccp',
          heading: 'FCCP Uncoupling',
          content: 'Treatment with |FCCP| (4 μM), a protonophore that dissipates the |proton gradient|, resulted in a |94% reduction| in pearling events (n=18, p<0.001). This demonstrates that |Δψ| is essential for the pearling response.',
          links: { 'FCCP': 'fccp', 'proton gradient': 'membrane', '94% reduction': 'fccp', 'Δψ': 'psi-meter' }
        },
        {
          id: 'complex-i',
          heading: 'Complex I Inhibition',
          content: '|Rotenone| (5 μM), which blocks |Complex I| (NADH dehydrogenase), reduced pearling by |76%| (n=18). Baseline curvature was elevated approximately |2-fold|.',
          links: { 'Rotenone': 'rotenone', 'Complex I': 'complex-1', '76%': 'rotenone', '2-fold': 'curvature' }
        },
        {
          id: 'complex-iii',
          heading: 'Complex III Inhibition',
          content: '|Antimycin A| (5 μM), targeting |Complex III| (cytochrome bc₁), decreased pearling by |79%| (n=18). Similar to rotenone, baseline curvature was 2-fold elevated.',
          links: { 'Antimycin A': 'antimycin', 'Complex III': 'complex-3', '79%': 'antimycin' }
        },
        {
          id: 'complex-v',
          heading: 'ATP Synthase Inhibition',
          content: '|Oligomycin| (1 μM), which blocks |Complex V| (ATP synthase), had a more moderate effect, reducing pearling by |59%| (n=21). Notably, oligomycin treatment |delayed recovery| to approximately |35 seconds|, compared to ~15 seconds in controls.',
          links: { 'Oligomycin': 'oligomycin', 'Complex V': 'complex-5', '59%': 'oligomycin', 'delayed recovery': 'recovery', '35 seconds': 'recovery' }
        },
        {
          id: 'conclusion',
          heading: 'Key Conclusion',
          content: 'These results demonstrate that active |ETC function| and |membrane potential| are required for mitochondria to undergo the pearling transformation.',
          links: { 'ETC function': 'etc-chain', 'membrane potential': 'psi-meter' }
        }
      ]
    },
    cyto: {
      title: 'Cytoskeleton Structures Support Recovery',
      source: 'Results, Page 9-10 | Figure 3K',
      sections: [
        {
          id: 'intro',
          heading: 'Experimental Approach',
          content: 'We next investigated whether |cytoskeletal elements| contribute to pearl formation or recovery by treating cells with drugs targeting |actin| and |microtubules|.',
          links: { 'cytoskeletal elements': 'cyto-viz', 'actin': 'actin-network', 'microtubules': 'mt-network' }
        },
        {
          id: 'latrunculin',
          heading: 'Actin Depolymerization',
          content: 'Treatment with |Latrunculin B| (2 μM), which depolymerizes |F-actin|, revealed a striking phenotype: pearls formed normally but |could not recover| to the tubular state. This demonstrates that |actin is required for recovery|, not formation.',
          links: { 'Latrunculin B': 'latrunculin', 'F-actin': 'actin-network', 'could not recover': 'recovery-status', 'actin is required for recovery': 'key-finding-1' }
        },
        {
          id: 'nocodazole',
          heading: 'Microtubule Disruption',
          content: '|Nocodazole| (10 μM), which disrupts |microtubules|, had unexpected effects: curvature was |reduced by ~10%| and recovery was actually |faster| (~5 seconds vs 15 seconds in controls). This suggests microtubules normally contribute to |membrane tension|.',
          links: { 'Nocodazole': 'nocodazole', 'microtubules': 'mt-network', 'reduced by ~10%': 'curvature', 'faster': 'recovery', 'membrane tension': 'tension' }
        },
        {
          id: 'taxol',
          heading: 'Microtubule Stabilization',
          content: 'Conversely, |Taxol| (10 μM), which hyperstabilizes microtubules, |prevented recovery| similar to Latrunculin B. This indicates that |dynamic cytoskeletal remodeling| is essential for the recovery process.',
          links: { 'Taxol': 'taxol', 'prevented recovery': 'recovery-status', 'dynamic cytoskeletal remodeling': 'key-finding-2' }
        },
        {
          id: 'conclusion',
          heading: 'Key Conclusion',
          content: 'The cytoskeleton plays distinct roles: |microtubules contribute to tension| that enables pearling, while |actin provides the force| for recovery back to the tubular state.',
          links: { 'microtubules contribute to tension': 'mt-network', 'actin provides the force': 'actin-network' }
        }
      ]
    }
  }

  // Current selections
  const current = inhibitors.find(i => i.id === selectedInhibitor) || inhibitors[0]
  const currentCyto = cytoAgents.find(c => c.id === selectedCyto) || cytoAgents[0]
  const textData = activeTab === 'etc' ? paperText.etc : paperText.cyto

  // Helper functions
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

  // Highlight handlers - scroll text when hovering visual
  const handleHighlight = (id) => {
    setHighlightedId(id)
    // Scroll to text if exists
    if (textRef.current && id) {
      const el = textRef.current.querySelector(`[data-link="${id}"]`)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  // Render linked text
  const renderText = (content, links) => {
    let result = content
    const parts = []
    let lastIndex = 0
    
    // Find all |phrase| patterns
    const regex = /\|([^|]+)\|/g
    let match
    
    while ((match = regex.exec(content)) !== null) {
      // Add text before match
      if (match.index > lastIndex) {
        parts.push({ type: 'text', content: content.slice(lastIndex, match.index) })
      }
      // Add linked phrase
      const phrase = match[1]
      const linkTarget = links[phrase]
      parts.push({ type: 'link', content: phrase, target: linkTarget })
      lastIndex = match.index + match[0].length
    }
    // Add remaining text
    if (lastIndex < content.length) {
      parts.push({ type: 'text', content: content.slice(lastIndex) })
    }

    return parts.map((part, i) => {
      if (part.type === 'text') return <span key={i}>{part.content}</span>
      
      const isHighlighted = highlightedId === part.target
      const color = part.target?.includes('fccp') ? '#ef4444' :
                    part.target?.includes('rotenone') ? '#3b82f6' :
                    part.target?.includes('antimycin') ? '#f59e0b' :
                    part.target?.includes('oligomycin') ? '#8b5cf6' :
                    part.target?.includes('complex') ? '#3b82f6' :
                    part.target?.includes('latrunculin') ? '#ef4444' :
                    part.target?.includes('nocodazole') ? '#8b5cf6' :
                    part.target?.includes('taxol') ? '#ec4899' :
                    part.target?.includes('actin') ? '#f97316' :
                    part.target?.includes('mt') ? '#8b5cf6' :
                    '#3b82f6'
      
      return (
        <span
          key={i}
          data-link={part.target}
          onClick={() => {
            // Select inhibitor/agent on click
            if (part.target === 'fccp') setSelectedInhibitor('fccp')
            else if (part.target === 'rotenone') setSelectedInhibitor('rotenone')
            else if (part.target === 'antimycin') setSelectedInhibitor('antimycin')
            else if (part.target === 'oligomycin') setSelectedInhibitor('oligomycin')
            else if (part.target === 'latrunculin') setSelectedCyto('latrunculin')
            else if (part.target === 'nocodazole') setSelectedCyto('nocodazole')
            else if (part.target === 'taxol') setSelectedCyto('taxol')
            handleHighlight(part.target)
          }}
          onMouseEnter={() => handleHighlight(part.target)}
          onMouseLeave={() => setHighlightedId(null)}
          style={{
            color: color,
            fontWeight: '600',
            cursor: 'pointer',
            borderBottom: `2px dotted ${color}`,
            backgroundColor: isHighlighted ? `${color}20` : 'transparent',
            padding: '0 2px',
            borderRadius: '2px',
            transition: 'background-color 0.15s'
          }}
        >
          {part.content}
        </span>
      )
    })
  }

  // ============================================================================
  // STYLES (no bounce - only bg/opacity changes on hover)
  // ============================================================================
  const s = {
    container: { display: 'flex', gap: '16px', fontFamily: 'system-ui, sans-serif', minHeight: '600px' },
    main: { flex: 1, minWidth: 0 },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' },
    title: { fontSize: '20px', fontWeight: '700', color: '#1e293b', margin: 0 },
    tabs: { display: 'flex', gap: '4px', background: '#e2e8f0', borderRadius: '10px', padding: '4px' },
    tab: (active) => ({ padding: '8px 16px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', background: active ? '#3b82f6' : 'transparent', color: active ? 'white' : '#64748b' }),
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' },
    card: { background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' },
    cardTitle: { fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px', display: 'block' },
    btn: (selected, hovered, color) => ({
      width: '100%', padding: '14px 16px', marginBottom: '10px', border: '2px solid', borderColor: selected ? color : '#e2e8f0',
      borderRadius: '12px', cursor: 'pointer', textAlign: 'left',
      background: selected ? `${color}12` : (hovered ? '#f8fafc' : 'white'),
      transition: 'background-color 0.15s'
    }),
    btnRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
    btnName: { fontWeight: '700', fontSize: '15px', color: '#1e293b' },
    btnMeta: { fontSize: '11px', color: '#64748b', marginTop: '3px' },
    btnEffect: (v) => ({ fontSize: '20px', fontWeight: '800', color: v > 80 ? '#ef4444' : v > 50 ? '#f59e0b' : v > 0 ? '#3b82f6' : '#94a3b8' }),
    expandBtn: { marginTop: '8px', padding: '6px 12px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '11px', color: '#64748b', width: '100%' },
    details: { marginTop: '12px', padding: '12px', background: '#f8fafc', borderRadius: '8px', fontSize: '12px' },
    detailRow: { display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #e2e8f0' },
    meter: { marginTop: '16px', padding: '16px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' },
    meterRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
    meterValue: (psi) => ({ fontSize: '32px', fontWeight: '800', fontFamily: 'monospace', color: psi < -150 ? '#22c55e' : psi < -80 ? '#f59e0b' : '#ef4444' }),
    meterBadge: (psi) => ({ padding: '4px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: '700', background: psi < -150 ? '#dcfce7' : psi < -80 ? '#fef3c7' : '#fef2f2', color: psi < -150 ? '#16a34a' : psi < -80 ? '#d97706' : '#dc2626' }),
    meterBar: { height: '14px', background: '#e2e8f0', borderRadius: '7px', overflow: 'hidden' },
    meterFill: (psi) => ({ height: '100%', width: `${Math.abs(psi) / 2}%`, background: psi < -150 ? '#22c55e' : psi < -80 ? '#f59e0b' : '#ef4444', transition: 'width 0.3s' }),
    summary: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginTop: '16px' },
    summaryCard: (bg, border) => ({ padding: '14px', borderRadius: '12px', background: bg, border: `1px solid ${border}` }),
    textPanel: { width: showText ? '340px' : '0', overflow: 'hidden', transition: 'width 0.3s', flexShrink: 0 },
    textInner: { width: '340px', background: '#fafafa', borderRadius: '16px', border: '1px solid #e2e8f0', height: '100%', display: 'flex', flexDirection: 'column' },
    textHeader: { padding: '16px', borderBottom: '1px solid #e2e8f0', background: 'white', borderRadius: '16px 16px 0 0' },
    textTitle: { fontSize: '15px', fontWeight: '700', color: '#1e293b', margin: 0 },
    textSource: { fontSize: '11px', color: '#64748b', marginTop: '4px' },
    textContent: { flex: 1, overflowY: 'auto', padding: '16px' },
    textSection: { marginBottom: '20px' },
    textHeading: { fontSize: '11px', fontWeight: '700', color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' },
    textBody: { fontSize: '13px', color: '#374151', lineHeight: '1.7' }
  }

  return (
    <div style={s.container}>
      {/* Main Panel */}
      <div style={s.main}>
        {/* Header */}
        <div style={s.header}>
          <h2 style={s.title}>⚡ ETC & Cytoskeleton</h2>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <div style={s.tabs}>
              <button onClick={() => setActiveTab('etc')} style={s.tab(activeTab === 'etc')}>⚡ ETC</button>
              <button onClick={() => setActiveTab('cyto')} style={s.tab(activeTab === 'cyto')}>🦴 Cytoskeleton</button>
            </div>
            <button onClick={() => setShowText(!showText)} style={{ padding: '8px 12px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
              {showText ? '✕ Hide' : '📖 Show'} Text
            </button>
          </div>
        </div>

        {/* Mode Intro */}
        {mode === 'simple' && (
          <div style={{ padding: '12px 16px', background: '#fef3c7', borderRadius: '12px', marginBottom: '16px', border: '1px solid #fcd34d' }}>
            <p style={{ margin: 0, fontSize: '14px', color: '#92400e' }}>
              🔋 <strong>Power</strong> (ETC) is needed to form pearls. <strong>Actin</strong> is needed to recover back to tubes.
            </p>
          </div>
        )}

        {/* ETC TAB */}
        {activeTab === 'etc' && (
          <div style={s.grid}>
            {/* Visualization Card */}
            <div style={s.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={s.cardTitle}>Electron Transport Chain</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => setIsPlaying(!isPlaying)} style={{ padding: '4px 12px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>{isPlaying ? '⏸' : '▶'}</button>
                  <button onClick={() => setSelectedInhibitor(null)} style={{ padding: '4px 12px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>↻</button>
                </div>
              </div>

              {/* SVG Visualization */}
              <div style={{ height: '180px', background: highlightedId === 'etc-chain' ? '#eff6ff' : 'transparent', borderRadius: '12px', transition: 'background-color 0.15s' }}>
                <svg viewBox="0 0 360 160" style={{ width: '100%', height: '100%', display: 'block' }}>
                  {/* Labels */}
                  <text x="5" y="15" fill="#64748b" fontSize="9" fontWeight="600">Intermembrane Space</text>
                  <text x="320" y="15" fill="#ef4444" fontSize="8">[H⁺] HIGH</text>
                  <text x="5" y="155" fill="#64748b" fontSize="9" fontWeight="600">Matrix</text>
                  <text x="320" y="155" fill="#3b82f6" fontSize="8">[H⁺] LOW</text>

                  {/* Inner membrane */}
                  <rect x="0" y="60" width="360" height="40" fill={highlightedId === 'membrane' ? '#14b8a6' : '#14b8a6'} opacity={highlightedId === 'membrane' ? 0.4 : 0.15} rx="4" style={{ transition: 'opacity 0.15s' }} />
                  <text x="358" y="85" fill="#14b8a6" fontSize="7" textAnchor="end" opacity="0.6">IMM</text>

                  {/* FCCP holes */}
                  {selectedInhibitor === 'fccp' && [70, 140, 210, 280].map((x, i) => (
                    <g key={i}>
                      <ellipse cx={x} cy="80" rx="12" ry="20" fill="#ef4444" opacity="0.25" />
                      <text x={x} y="83" fill="#ef4444" fontSize="10" textAnchor="middle" fontWeight="bold">H⁺</text>
                      {/* Animated leaking protons */}
                      {isPlaying && [...Array(2)].map((_, j) => {
                        const phase = (protonPhase + j * 50 + i * 25) % 100
                        return <circle key={j} cx={x} cy={60 + (phase / 100) * 50} r="3" fill="#ef4444" opacity={1 - phase/100} />
                      })}
                    </g>
                  ))}

                  {/* Complexes */}
                  {complexes.map(c => {
                    const active = isActive(c.id)
                    const blocked = isBlocked(c.id)
                    const isHovered = highlightedId === `complex-${c.id}`
                    return (
                      <g key={c.id} 
                         onMouseEnter={() => handleHighlight(`complex-${c.id}`)} 
                         onMouseLeave={() => setHighlightedId(null)}
                         style={{ cursor: 'pointer' }}>
                        <rect x={c.x} y="45" width="48" height="70" rx="8" 
                          fill={active ? c.color : '#94a3b8'} 
                          opacity={active ? (isHovered ? 1 : 0.85) : 0.35}
                          style={{ transition: 'opacity 0.15s' }} />
                        <text x={c.x + 24} y="87" fill="white" fontSize="20" fontWeight="bold" textAnchor="middle">{c.name}</text>
                        <text x={c.x + 24} y="128" fill="#64748b" fontSize="7" textAnchor="middle">{c.short}</text>
                        
                        {/* H+ pumping */}
                        {active && c.pumps > 0 && isPlaying && !blocked && selectedInhibitor !== 'fccp' && (
                          [...Array(c.pumps)].map((_, i) => {
                            const phase = (protonPhase + i * 25) % 100
                            return <circle key={i} cx={c.x + 12 + i * 10} cy={60 - (phase/100) * 30} r="3" fill="#ef4444" opacity={1 - phase/100} />
                          })
                        )}
                        
                        {/* Blocked X */}
                        {blocked && (
                          <g>
                            <line x1={c.x + 4} y1="50" x2={c.x + 44} y2="110" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
                            <line x1={c.x + 44} y1="50" x2={c.x + 4} y2="110" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
                          </g>
                        )}
                      </g>
                    )
                  })}

                  {/* Electron flow */}
                  {isPlaying && selectedInhibitor !== 'fccp' && [...Array(4)].map((_, i) => {
                    const phase = (electronPos + i * 25) % 100
                    let maxX = selectedInhibitor === 'rotenone' ? 50 : selectedInhibitor === 'antimycin' ? 150 : 300
                    const x = 50 + (phase / 100) * maxX
                    return x <= maxX + 40 ? <circle key={i} cx={x} cy="80" r="5" fill="#fbbf24" opacity="0.9" /> : null
                  })}

                  {/* Status text */}
                  {selectedInhibitor === 'fccp' && (
                    <text x="180" y="145" fill="#ef4444" fontSize="11" textAnchor="middle" fontWeight="bold">UNCOUPLED – Δψ COLLAPSED</text>
                  )}
                </svg>
              </div>

              {/* Membrane Potential Meter */}
              <div style={{ ...s.meter, background: highlightedId === 'psi-meter' ? '#eff6ff' : '#f8fafc', transition: 'background-color 0.15s' }}
                   onMouseEnter={() => handleHighlight('psi-meter')}
                   onMouseLeave={() => setHighlightedId(null)}>
                <div style={s.meterRow}>
                  <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>Membrane Potential (Δψ)</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={s.meterValue(current.psi)}>{current.psi} mV</span>
                    <span style={s.meterBadge(current.psi)}>{current.psi < -150 ? 'POLARIZED' : current.psi < -80 ? 'PARTIAL' : 'DEPOLARIZED'}</span>
                  </div>
                </div>
                <div style={s.meterBar}><div style={s.meterFill(current.psi)} /></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#94a3b8', marginTop: '6px' }}>
                  <span>0 mV</span><span>-100 mV</span><span>-200 mV</span>
                </div>
              </div>
            </div>

            {/* Inhibitor Selector */}
            <div style={s.card}>
              <span style={s.cardTitle}>Select Inhibitor</span>
              {inhibitors.map(inhib => {
                const selected = selectedInhibitor === inhib.id
                const hovered = highlightedId === inhib.id
                const expanded = expandedCard === inhib.id
                return (
                  <div key={inhib.id || 'ctrl'}>
                    <button
                      onClick={() => setSelectedInhibitor(inhib.id)}
                      onMouseEnter={() => handleHighlight(inhib.id)}
                      onMouseLeave={() => setHighlightedId(null)}
                      style={s.btn(selected, hovered, inhib.color)}
                    >
                      <div style={s.btnRow}>
                        <div style={{ flex: 1 }}>
                          <div style={s.btnName}>{inhib.name}</div>
                          <div style={s.btnMeta}>{inhib.conc} • {inhib.target}</div>
                          {mode === 'expert' && <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '2px' }}>n={inhib.n} {inhib.pValue !== '-' && `• p${inhib.pValue}`}</div>}
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={s.btnEffect(inhib.effect)}>{inhib.effect > 0 ? `-${inhib.effect}%` : '—'}</div>
                          <div style={{ fontSize: '10px', color: '#64748b' }}>pearling</div>
                        </div>
                      </div>
                      
                      {/* Mechanism text */}
                      {selected && inhib.mechanism && (
                        <div style={{ marginTop: '10px', padding: '10px', background: `${inhib.color}08`, borderRadius: '8px', fontSize: '12px', color: '#475569', lineHeight: '1.5' }}>
                          {inhib.mechanism[mode]}
                        </div>
                      )}
                      
                      {/* Key finding badge */}
                      {selected && inhib.keyFinding && (
                        <div style={{ marginTop: '8px', padding: '8px 10px', background: '#fef3c7', borderRadius: '6px', fontSize: '11px', fontWeight: '600', color: '#92400e' }}>
                          💡 {inhib.keyFinding}
                        </div>
                      )}
                    </button>
                    
                    {/* Expand for expert details */}
                    {selected && mode === 'expert' && (
                      <button onClick={() => setExpandedCard(expanded ? null : inhib.id)} style={s.expandBtn}>
                        {expanded ? '▲ Hide Details' : '▼ Show Details'}
                      </button>
                    )}
                    
                    {expanded && inhib.details && (
                      <div style={s.details}>
                        <div style={s.detailRow}><span style={{ color: '#64748b' }}>e⁻ Flow</span><span style={{ fontWeight: '600' }}>{inhib.details.electronFlow}</span></div>
                        <div style={s.detailRow}><span style={{ color: '#64748b' }}>H⁺ Pumped</span><span style={{ fontWeight: '600' }}>{inhib.details.hPumped}</span></div>
                        <div style={s.detailRow}><span style={{ color: '#64748b' }}>ATP Yield</span><span style={{ fontWeight: '600' }}>{inhib.details.atpYield}</span></div>
                        <div style={{ ...s.detailRow, borderBottom: 'none' }}><span style={{ color: '#64748b' }}>O₂ Rate</span><span style={{ fontWeight: '600' }}>{inhib.details.o2Rate}</span></div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* CYTOSKELETON TAB */}
        {activeTab === 'cyto' && (
          <div style={s.grid}>
            {/* Visualization */}
            <div style={s.card}>
              <span style={s.cardTitle}>Cytoskeleton & Recovery</span>
              
              <div style={{ height: '160px', background: highlightedId === 'cyto-viz' ? '#eff6ff' : 'transparent', borderRadius: '12px', transition: 'background-color 0.15s' }}>
                <svg viewBox="0 0 340 140" style={{ width: '100%', height: '100%', display: 'block' }}>
                  {/* Actin network */}
                  <g opacity={selectedCyto === 'latrunculin' ? 0.15 : (highlightedId === 'actin-network' ? 0.8 : 0.5)}
                     style={{ transition: 'opacity 0.15s' }}>
                    {[...Array(12)].map((_, i) => (
                      <line key={i} x1={15 + i * 30} y1="5" x2={25 + i * 28} y2="135" stroke="#f97316" strokeWidth="1.5" strokeDasharray="5,3" />
                    ))}
                  </g>
                  
                  {/* Microtubule network */}
                  <g opacity={selectedCyto === 'nocodazole' ? 0.15 : (highlightedId === 'mt-network' ? 0.9 : 0.6)}
                     style={{ transition: 'opacity 0.15s' }}>
                    {[25, 55, 85, 115].map((y, i) => (
                      <line key={i} x1="5" y1={y} x2="335" y2={y} stroke="#8b5cf6" strokeWidth="2.5" 
                        strokeDasharray={selectedCyto === 'taxol' ? '0' : '10,5'} />
                    ))}
                  </g>
                  
                  {/* Mitochondria */}
                  {[45, 115, 185, 255].map((x, i) => {
                    const pearled = recoveryPhase < 50 || !currentCyto.recovers
                    return pearled ? (
                      <g key={i}>
                        <ellipse cx={x} cy="70" rx="20" ry="16" fill="#22c55e" />
                        <ellipse cx={x + 30} cy="70" rx="10" ry="8" fill="#22c55e" opacity="0.7" />
                        <line x1={x + 20} y1="70" x2={x + 20} y2="70" stroke="#22c55e" strokeWidth="4" />
                      </g>
                    ) : (
                      <ellipse key={i} cx={x + 15} cy="70" rx="45" ry="14" fill="#22c55e" />
                    )
                  })}
                  
                  {/* Status */}
                  {!currentCyto.recovers && (
                    <g>
                      <rect x="100" y="115" width="140" height="22" fill="#fef2f2" rx="4" />
                      <text x="170" y="130" fill="#ef4444" fontSize="11" textAnchor="middle" fontWeight="bold">✗ CANNOT RECOVER</text>
                    </g>
                  )}
                </svg>
              </div>

              {/* Recovery Status Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginTop: '16px' }}
                   onMouseEnter={() => handleHighlight('recovery-status')}
                   onMouseLeave={() => setHighlightedId(null)}>
                <div style={{ textAlign: 'center', padding: '14px', background: highlightedId === 'recovery-status' ? '#eff6ff' : '#f8fafc', borderRadius: '10px', transition: 'background-color 0.15s' }}>
                  <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>Pearls Form?</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#22c55e' }}>✓ YES</div>
                </div>
                <div style={{ textAlign: 'center', padding: '14px', background: highlightedId === 'recovery-status' ? '#eff6ff' : '#f8fafc', borderRadius: '10px', transition: 'background-color 0.15s' }}>
                  <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>Can Recover?</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: currentCyto.recovers ? '#22c55e' : '#ef4444' }}>{currentCyto.recovers ? '✓ YES' : '✗ NO'}</div>
                </div>
                <div style={{ textAlign: 'center', padding: '14px', background: highlightedId === 'recovery-status' ? '#eff6ff' : '#f8fafc', borderRadius: '10px', transition: 'background-color 0.15s' }}>
                  <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>Recovery τ</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#64748b', fontFamily: 'monospace' }}>{currentCyto.time}</div>
                </div>
              </div>

              {/* Key finding */}
              {currentCyto.keyFinding && (
                <div style={{ marginTop: '12px', padding: '12px 16px', background: '#fef3c7', borderRadius: '10px', border: '1px solid #fcd34d' }}>
                  <div style={{ fontSize: '13px', fontWeight: '700', color: '#92400e' }}>{currentCyto.keyFinding}</div>
                </div>
              )}
            </div>

            {/* Agent Selector */}
            <div style={s.card}>
              <span style={s.cardTitle}>Select Treatment</span>
              {cytoAgents.map(agent => {
                const selected = selectedCyto === agent.id
                const hovered = highlightedId === agent.id
                return (
                  <button
                    key={agent.id || 'ctrl'}
                    onClick={() => setSelectedCyto(agent.id)}
                    onMouseEnter={() => handleHighlight(agent.id)}
                    onMouseLeave={() => setHighlightedId(null)}
                    style={s.btn(selected, hovered, agent.color)}
                  >
                    <div style={s.btnRow}>
                      <div style={{ flex: 1 }}>
                        <div style={s.btnName}>{agent.name}</div>
                        <div style={s.btnMeta}>{agent.conc !== '-' ? `${agent.conc} • ` : ''}{agent.target}</div>
                        {mode === 'expert' && agent.n && <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '2px' }}>n={agent.n}</div>}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '24px', color: agent.recovers ? '#22c55e' : '#ef4444' }}>{agent.recovers ? '✓' : '✗'}</div>
                        <div style={{ fontSize: '9px', color: '#64748b' }}>recovery</div>
                      </div>
                    </div>
                    
                    {selected && agent.mechanism && (
                      <div style={{ marginTop: '10px', padding: '10px', background: `${agent.color}08`, borderRadius: '8px', fontSize: '12px', color: '#475569', lineHeight: '1.5' }}>
                        {agent.mechanism[mode]}
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Summary Cards */}
        <div style={s.summary}>
          <div style={s.summaryCard('#eff6ff', '#bfdbfe')} 
               onMouseEnter={() => handleHighlight('key-finding-1')} 
               onMouseLeave={() => setHighlightedId(null)}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#3b82f6', marginBottom: '4px' }}>⚡ ETC → FORMATION</div>
            <div style={{ fontSize: '13px', color: '#475569', lineHeight: '1.4' }}>Membrane potential (Δψ) required for pearling</div>
          </div>
          <div style={s.summaryCard('#f5f3ff', '#ddd6fe')}
               onMouseEnter={() => handleHighlight('key-finding-2')} 
               onMouseLeave={() => setHighlightedId(null)}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#8b5cf6', marginBottom: '4px' }}>🦴 Actin → RECOVERY</div>
            <div style={{ fontSize: '13px', color: '#475569', lineHeight: '1.4' }}>Actin provides force for re-extension</div>
          </div>
          <div style={s.summaryCard('#fffbeb', '#fde68a')}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#d97706', marginBottom: '4px' }}>📊 Δψ → DELAYED</div>
            <div style={{ fontSize: '13px', color: '#475569', lineHeight: '1.4' }}>Shape change precedes depolarization</div>
          </div>
        </div>

        {/* Expert citation */}
        {mode === 'expert' && (
          <p style={{ marginTop: '16px', fontSize: '11px', color: '#94a3b8', fontStyle: 'italic' }}>
            Data from Figures 3J-K. Sturm et al., "The biophysical mechanism of mitochondrial pearling," Mol Biol Cell (2025). DOI: 10.1091/mbc.E25-06-0302
          </p>
        )}
      </div>

      {/* TEXT PANEL */}
      <div style={s.textPanel}>
        <div style={s.textInner} ref={textRef}>
          <div style={s.textHeader}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h3 style={s.textTitle}>📖 {textData.title}</h3>
                <div style={s.textSource}>{textData.source}</div>
              </div>
              <button onClick={() => setShowText(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: '#94a3b8', padding: '0' }}>✕</button>
            </div>
          </div>
          
          <div style={s.textContent}>
            {/* Instructions */}
            <div style={{ padding: '10px 12px', background: '#eff6ff', borderRadius: '8px', marginBottom: '16px', fontSize: '11px', color: '#3b82f6', border: '1px solid #bfdbfe' }}>
              💡 <strong>Interactive:</strong> Click or hover on <span style={{ color: '#ef4444', fontWeight: '600', borderBottom: '2px dotted #ef4444' }}>colored text</span> to highlight the visualization
            </div>

            {/* Paper sections */}
            {textData.sections.map(section => (
              <div key={section.id} style={s.textSection}>
                <div style={s.textHeading}>{section.heading}</div>
                <p style={s.textBody}>{renderText(section.content, section.links)}</p>
              </div>
            ))}

            {/* Citation */}
            <div style={{ marginTop: '24px', padding: '12px', background: '#f8fafc', borderRadius: '8px', fontSize: '10px', color: '#64748b', borderLeft: '3px solid #3b82f6' }}>
              <strong>Source:</strong> Sturm et al., "The biophysical mechanism of mitochondrial pearling," <em>Mol Biol Cell</em> (2025).<br/>
              <a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6' }}>DOI: 10.1091/mbc.E25-06-0302</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
COMPONENT_EOF

echo "✅ Created ETCPanelWithText.jsx (100x detail)"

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
}
"

echo ""
echo "============================================"
echo "✅ Panel 7: 100X Detail + Interactive Text"
echo "============================================"
echo ""
echo "FEATURES:"
echo ""
echo "📊 100X DATA DEPTH:"
echo "   • 5 ETC inhibitors with full mechanisms"
echo "   • 5 cytoskeleton agents with mechanisms"
echo "   • Expert mode: n values, p-values, details"
echo "   • Expandable cards with electron flow, ATP yield"
echo "   • Key findings highlighted"
echo ""
echo "🔗 INTERACTIVE TEXT:"
echo "   • Verbatim paper text in sidebar"
echo "   • Clickable phrases (colored, underlined)"
echo "   • Click text → selects inhibitor/agent"
echo "   • Hover text → highlights visualization"
echo "   • Hover visual → scrolls to text"
echo ""
echo "⚡ RICH VISUALIZATION:"
echo "   • Animated electron flow"
echo "   • H⁺ pumping per complex"
echo "   • FCCP membrane holes"
echo "   • Blocked complex X markers"
echo "   • Membrane potential meter"
echo "   • Actin/MT network display"
echo "   • Pearl/tubule animation"
echo ""
echo "🎯 NO BOUNCE:"
echo "   • Only background-color changes on hover"
echo "   • Only opacity changes on hover"
echo "   • No transform, shadow, or border changes"
echo ""
echo "Run: npm run dev"
