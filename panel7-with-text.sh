#!/bin/bash

# ============================================================================
# PANEL 7: WITH INTERACTIVE PAPER TEXT SIDEBAR
# Verbatim paper text with bidirectional highlighting to visualizations
# 
# RUN: cd ~/mito-pearling-viz && bash panel7-with-text.sh
# ============================================================================

set -e

echo "📖 Panel 7: Interactive Paper Text Feature"
echo "==========================================="

if [ ! -d "src" ]; then
    echo "❌ Error: Run from ~/mito-pearling-viz"
    exit 1
fi

cp src/App.jsx src/App.jsx.backup.$(date +%Y%m%d_%H%M%S) 2>/dev/null || true

cat > src/ETCPanelWithText.jsx << 'COMPONENT_EOF'
import { useState, useEffect, useRef } from 'react'

// ============================================================================
// PANEL 7: ETC & CYTOSKELETON WITH INTERACTIVE PAPER TEXT
// Features:
// - Collapsible sidebar with verbatim paper text
// - Bidirectional highlighting (text ↔ visualization)
// - Click/hover to connect concepts
// - Figure references linked to data
// ============================================================================

export default function ETCPanelWithText({ mode = 'standard' }) {
  // Core state
  const [activeTab, setActiveTab] = useState('etc')
  const [selectedInhibitor, setSelectedInhibitor] = useState(null)
  const [selectedCyto, setSelectedCyto] = useState(null)
  const [isPlaying, setIsPlaying] = useState(true)
  const [electronPos, setElectronPos] = useState(0)
  const [recoveryPhase, setRecoveryPhase] = useState(0)
  
  // Text panel state
  const [showTextPanel, setShowTextPanel] = useState(true)
  const [highlightedElement, setHighlightedElement] = useState(null)
  const [highlightedText, setHighlightedText] = useState(null)
  const [textPanelWidth, setTextPanelWidth] = useState(320)
  
  const frameRef = useRef()
  const textPanelRef = useRef()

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

  // ============================================================================
  // PAPER TEXT DATA - Verbatim excerpts with links
  // ============================================================================
  const paperText = {
    etc: {
      title: "ETC Activity Supports Pearl Formation",
      source: "Results, Page 8-9",
      sections: [
        {
          id: "etc-intro",
          heading: "Membrane Potential Requirement",
          text: `To determine if mitochondrial membrane potential is required for pearling, we treated cells with various electron transport chain inhibitors and measured pearling responses.`,
          links: []
        },
        {
          id: "fccp-section",
          heading: "FCCP Uncoupling",
          text: `Treatment with {FCCP} (4 μM), a protonophore that dissipates the {proton gradient}, resulted in a {94% reduction} in pearling events (n=18, p<0.001). This demonstrates that {membrane potential} (Δψ) is essential for the pearling response.`,
          links: [
            { phrase: "FCCP", target: "fccp", type: "inhibitor", color: "#ef4444" },
            { phrase: "proton gradient", target: "membrane", type: "structure", color: "#14b8a6" },
            { phrase: "94% reduction", target: "fccp-stat", type: "statistic", color: "#ef4444" },
            { phrase: "membrane potential", target: "psi-meter", type: "element", color: "#3b82f6" }
          ]
        },
        {
          id: "complex-inhibitors",
          heading: "Complex-Specific Inhibitors",
          text: `{Rotenone} (5 μM), which blocks {Complex I}, reduced pearling by {76%} (n=18). Similarly, {Antimycin A} (5 μM), targeting {Complex III}, decreased pearling by {79%} (n=18). Both inhibitors also elevated baseline curvature approximately {2-fold}.`,
          links: [
            { phrase: "Rotenone", target: "rotenone", type: "inhibitor", color: "#3b82f6" },
            { phrase: "Complex I", target: "complex-1", type: "complex", color: "#3b82f6" },
            { phrase: "76%", target: "rotenone-stat", type: "statistic", color: "#3b82f6" },
            { phrase: "Antimycin A", target: "antimycin", type: "inhibitor", color: "#f59e0b" },
            { phrase: "Complex III", target: "complex-3", type: "complex", color: "#f59e0b" },
            { phrase: "79%", target: "antimycin-stat", type: "statistic", color: "#f59e0b" },
            { phrase: "2-fold", target: "curvature", type: "measurement", color: "#8b5cf6" }
          ]
        },
        {
          id: "oligomycin-section",
          heading: "ATP Synthase Inhibition",
          text: `{Oligomycin} (1 μM), which blocks {Complex V} (ATP synthase), had a more moderate effect, reducing pearling by {59%} (n=21). Notably, oligomycin treatment {delayed recovery} to approximately {35 seconds}, compared to ~15 seconds in controls.`,
          links: [
            { phrase: "Oligomycin", target: "oligomycin", type: "inhibitor", color: "#8b5cf6" },
            { phrase: "Complex V", target: "complex-5", type: "complex", color: "#8b5cf6" },
            { phrase: "59%", target: "oligomycin-stat", type: "statistic", color: "#8b5cf6" },
            { phrase: "delayed recovery", target: "recovery-time", type: "measurement", color: "#f59e0b" },
            { phrase: "35 seconds", target: "recovery-time", type: "measurement", color: "#f59e0b" }
          ]
        },
        {
          id: "figure-ref",
          heading: "Figure Reference",
          text: `These results are summarized in {Figure 3J}, which shows normalized curvature changes across all ETC inhibitor conditions.`,
          links: [
            { phrase: "Figure 3J", target: "fig3j", type: "figure", color: "#6366f1" }
          ]
        }
      ]
    },
    cyto: {
      title: "Cytoskeleton Structures Support Recovery",
      source: "Results, Page 9-10",
      sections: [
        {
          id: "cyto-intro",
          heading: "Role of Cytoskeleton",
          text: `We next investigated whether cytoskeletal elements contribute to pearl formation or recovery by treating cells with drugs targeting actin and microtubules.`,
          links: []
        },
        {
          id: "latrunculin-section",
          heading: "Actin Depolymerization",
          text: `Treatment with {Latrunculin B} (2 μM), which {depolymerizes F-actin}, revealed a striking phenotype: pearls formed normally but {could not recover} to the tubular state. This demonstrates that {actin is required for recovery}, not formation.`,
          links: [
            { phrase: "Latrunculin B", target: "latrunculin", type: "drug", color: "#ef4444" },
            { phrase: "depolymerizes F-actin", target: "actin-network", type: "structure", color: "#f97316" },
            { phrase: "could not recover", target: "recovery-status", type: "status", color: "#ef4444" },
            { phrase: "actin is required for recovery", target: "key-finding-1", type: "finding", color: "#f59e0b" }
          ]
        },
        {
          id: "nocodazole-section",
          heading: "Microtubule Disruption",
          text: `{Nocodazole} (10 μM), which {disrupts microtubules}, had unexpected effects: curvature was {reduced by ~10%} and recovery was actually {faster} (~5 seconds vs 15 seconds in controls). This suggests microtubules normally contribute to {membrane tension}.`,
          links: [
            { phrase: "Nocodazole", target: "nocodazole", type: "drug", color: "#8b5cf6" },
            { phrase: "disrupts microtubules", target: "mt-network", type: "structure", color: "#8b5cf6" },
            { phrase: "reduced by ~10%", target: "curvature-change", type: "measurement", color: "#3b82f6" },
            { phrase: "faster", target: "recovery-time", type: "measurement", color: "#22c55e" },
            { phrase: "membrane tension", target: "tension", type: "concept", color: "#f59e0b" }
          ]
        },
        {
          id: "taxol-section",
          heading: "Microtubule Stabilization",
          text: `Conversely, {Taxol} (10 μM), which {hyperstabilizes microtubules}, prevented recovery similar to Latrunculin B. This indicates that {dynamic cytoskeletal remodeling} is essential for the recovery process.`,
          links: [
            { phrase: "Taxol", target: "taxol", type: "drug", color: "#ec4899" },
            { phrase: "hyperstabilizes microtubules", target: "mt-network-stable", type: "structure", color: "#ec4899" },
            { phrase: "dynamic cytoskeletal remodeling", target: "key-finding-2", type: "finding", color: "#f59e0b" }
          ]
        },
        {
          id: "figure-ref-cyto",
          heading: "Figure Reference",
          text: `Cytoskeleton perturbation results are shown in {Figure 3K}.`,
          links: [
            { phrase: "Figure 3K", target: "fig3k", type: "figure", color: "#6366f1" }
          ]
        }
      ]
    }
  }

  // ETC Inhibitors data
  const inhibitors = [
    { id: null, name: 'Control', conc: '-', target: 'None', effect: 0, psi: -180, recovery: '15s', color: '#22c55e' },
    { id: 'fccp', name: 'FCCP', conc: '4 μM', target: 'Uncoupler', effect: 94, psi: -20, recovery: 'N/A', color: '#ef4444' },
    { id: 'rotenone', name: 'Rotenone', conc: '5 μM', target: 'Complex I', effect: 76, psi: -120, recovery: '25s', color: '#3b82f6' },
    { id: 'antimycin', name: 'Antimycin A', conc: '5 μM', target: 'Complex III', effect: 79, psi: -100, recovery: '28s', color: '#f59e0b' },
    { id: 'oligomycin', name: 'Oligomycin', conc: '1 μM', target: 'Complex V', effect: 59, psi: -195, recovery: '35s', color: '#8b5cf6' }
  ]

  // Cytoskeleton agents
  const cytoAgents = [
    { id: null, name: 'Control', target: '-', forms: true, recovers: true, time: '15s', color: '#22c55e' },
    { id: 'latrunculin', name: 'Latrunculin B', target: 'Actin ↓', forms: true, recovers: false, time: '∞', color: '#ef4444' },
    { id: 'nocodazole', name: 'Nocodazole', target: 'MT ↓', forms: true, recovers: true, time: '~5s', color: '#8b5cf6' },
    { id: 'taxol', name: 'Taxol', target: 'MT stable', forms: true, recovers: false, time: '∞', color: '#ec4899' }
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

  // Check if element should be highlighted
  const isHighlighted = (elementId) => {
    return highlightedElement === elementId
  }

  // Handle text link hover/click
  const handleTextLink = (link, action) => {
    if (action === 'enter') {
      setHighlightedElement(link.target)
      // Auto-select inhibitor if it's an inhibitor link
      if (link.type === 'inhibitor' && link.target !== selectedInhibitor) {
        // Just highlight, don't select
      }
    } else if (action === 'leave') {
      setHighlightedElement(null)
    } else if (action === 'click') {
      // Persistent highlight + select if applicable
      if (link.type === 'inhibitor') {
        setSelectedInhibitor(link.target)
      } else if (link.type === 'drug') {
        setSelectedCyto(link.target)
      }
      setHighlightedElement(link.target)
    }
  }

  // Handle visual element hover (reverse direction)
  const handleVisualHover = (elementId, action) => {
    if (action === 'enter') {
      setHighlightedText(elementId)
      // Scroll to relevant text
      const textEl = document.querySelector(`[data-link-target="${elementId}"]`)
      if (textEl && textPanelRef.current) {
        textEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    } else {
      setHighlightedText(null)
    }
  }

  // Render linked text with highlights
  const renderLinkedText = (text, links) => {
    if (!links || links.length === 0) return text
    
    let result = text
    const elements = []
    
    // Sort links by position in text (longest first to avoid partial replacements)
    const sortedLinks = [...links].sort((a, b) => b.phrase.length - a.phrase.length)
    
    // Replace each linked phrase with a marker
    sortedLinks.forEach((link, i) => {
      const marker = `__LINK_${i}__`
      result = result.replace(`{${link.phrase}}`, marker)
    })
    
    // Split by markers and rebuild with React elements
    const parts = result.split(/(__LINK_\d+__)/g)
    
    return parts.map((part, i) => {
      const linkMatch = part.match(/__LINK_(\d+)__/)
      if (linkMatch) {
        const linkIndex = parseInt(linkMatch[1])
        const link = sortedLinks[linkIndex]
        const isActive = highlightedElement === link.target || highlightedText === link.target
        
        return (
          <span
            key={i}
            data-link-target={link.target}
            onClick={() => handleTextLink(link, 'click')}
            onMouseEnter={() => handleTextLink(link, 'enter')}
            onMouseLeave={() => handleTextLink(link, 'leave')}
            style={{
              color: link.color,
              fontWeight: '600',
              cursor: 'pointer',
              borderBottom: `2px dotted ${link.color}50`,
              backgroundColor: isActive ? `${link.color}20` : 'transparent',
              padding: '0 2px',
              borderRadius: '2px',
              transition: 'all 0.2s ease'
            }}
          >
            {link.phrase}
          </span>
        )
      }
      return <span key={i}>{part}</span>
    })
  }

  // ============================================================================
  // STYLES
  // ============================================================================
  const styles = {
    container: {
      display: 'flex',
      gap: '16px',
      fontFamily: 'system-ui, sans-serif',
      minHeight: '600px'
    },
    mainPanel: {
      flex: 1,
      minWidth: 0
    },
    textPanel: {
      width: showTextPanel ? `${textPanelWidth}px` : '0px',
      overflow: 'hidden',
      transition: 'width 0.3s ease',
      flexShrink: 0
    },
    textPanelInner: {
      width: `${textPanelWidth}px`,
      height: '100%',
      background: '#fafafa',
      borderRadius: '16px',
      border: '1px solid #e2e8f0',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    },
    textPanelHeader: {
      padding: '16px',
      borderBottom: '1px solid #e2e8f0',
      background: 'white',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    textPanelTitle: {
      fontSize: '14px',
      fontWeight: '700',
      color: '#1e293b',
      margin: 0
    },
    textPanelSource: {
      fontSize: '11px',
      color: '#64748b',
      marginTop: '2px'
    },
    textPanelContent: {
      flex: 1,
      overflowY: 'auto',
      padding: '16px'
    },
    textSection: {
      marginBottom: '20px'
    },
    textSectionHeading: {
      fontSize: '12px',
      fontWeight: '700',
      color: '#3b82f6',
      marginBottom: '8px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    textSectionBody: {
      fontSize: '13px',
      color: '#374151',
      lineHeight: '1.7',
      textAlign: 'justify'
    },
    toggleButton: {
      position: 'absolute',
      right: showTextPanel ? `${textPanelWidth + 8}px` : '8px',
      top: '8px',
      padding: '8px 12px',
      background: '#3b82f6',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '12px',
      fontWeight: '600',
      zIndex: 10,
      transition: 'right 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '16px',
      flexWrap: 'wrap',
      gap: '12px'
    },
    title: {
      fontSize: '20px',
      fontWeight: '700',
      color: '#1e293b',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    tabContainer: {
      display: 'flex',
      background: '#f1f5f9',
      borderRadius: '10px',
      padding: '4px'
    },
    tab: (active) => ({
      padding: '8px 16px',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '13px',
      fontWeight: '600',
      background: active ? '#3b82f6' : 'transparent',
      color: active ? 'white' : '#64748b',
      transition: 'all 0.2s'
    }),
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
      gap: '16px',
      marginBottom: '16px'
    },
    card: {
      background: 'white',
      borderRadius: '16px',
      padding: '20px',
      border: '1px solid #e2e8f0',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
    },
    cardTitle: {
      fontSize: '12px',
      fontWeight: '600',
      color: '#64748b',
      marginBottom: '12px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    button: (selected, color, highlighted) => ({
      width: '100%',
      padding: '12px 16px',
      marginBottom: '8px',
      border: `2px solid ${highlighted ? color : (selected ? color : '#e2e8f0')}`,
      borderRadius: '12px',
      cursor: 'pointer',
      textAlign: 'left',
      transition: 'all 0.2s',
      background: highlighted ? `${color}30` : (selected ? `${color}15` : 'white'),
      boxShadow: highlighted ? `0 0 12px ${color}40` : 'none',
      transform: highlighted ? 'scale(1.02)' : 'scale(1)'
    }),
    meter: {
      marginTop: '16px',
      padding: '16px',
      background: '#f8fafc',
      borderRadius: '12px',
      border: '1px solid #e2e8f0'
    },
    meterHighlight: (highlighted) => ({
      marginTop: '16px',
      padding: '16px',
      background: highlighted ? '#eff6ff' : '#f8fafc',
      borderRadius: '12px',
      border: `2px solid ${highlighted ? '#3b82f6' : '#e2e8f0'}`,
      boxShadow: highlighted ? '0 0 16px rgba(59, 130, 246, 0.3)' : 'none',
      transition: 'all 0.3s ease'
    }),
    summary: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '12px',
      marginTop: '16px'
    },
    summaryCard: (color, highlighted) => ({
      padding: '14px',
      borderRadius: '12px',
      background: highlighted ? `${color}20` : `${color}08`,
      border: `2px solid ${highlighted ? color : `${color}25`}`,
      boxShadow: highlighted ? `0 0 12px ${color}30` : 'none',
      transition: 'all 0.3s ease'
    }),
    legend: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '12px',
      padding: '12px',
      background: '#f8fafc',
      borderRadius: '8px',
      marginTop: '12px',
      fontSize: '11px'
    },
    legendItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    legendDot: (color) => ({
      width: '10px',
      height: '10px',
      borderRadius: '50%',
      background: color
    })
  }

  const currentText = activeTab === 'etc' ? paperText.etc : paperText.cyto

  return (
    <div style={{ position: 'relative' }}>
      {/* Toggle Text Panel Button */}
      <button
        onClick={() => setShowTextPanel(!showTextPanel)}
        style={styles.toggleButton}
      >
        {showTextPanel ? '✕ Hide' : '📖 Show'} Paper Text
      </button>

      <div style={styles.container}>
        {/* Main Panel */}
        <div style={styles.mainPanel}>
          {/* Header */}
          <div style={styles.header}>
            <h2 style={styles.title}>
              <span>⚡</span>
              ETC & Cytoskeleton
            </h2>
            <div style={styles.tabContainer}>
              {[{ id: 'etc', label: '⚡ ETC' }, { id: 'cyto', label: '🦴 Cytoskeleton' }].map(t => (
                <button key={t.id} onClick={() => setActiveTab(t.id)} style={styles.tab(activeTab === t.id)}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* ETC Tab */}
          {activeTab === 'etc' && (
            <div style={styles.grid}>
              {/* Visualization */}
              <div style={styles.card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={styles.cardTitle}>Electron Transport Chain</span>
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    style={{ padding: '4px 12px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}
                  >
                    {isPlaying ? '⏸' : '▶'}
                  </button>
                </div>

                <svg viewBox="0 0 360 140" style={{ width: '100%', height: '160px' }}>
                  <text x="5" y="15" fill="#94a3b8" fontSize="9">IMS [H⁺ high]</text>
                  <text x="5" y="135" fill="#94a3b8" fontSize="9">Matrix [H⁺ low]</text>
                  
                  {/* Membrane - highlighted when relevant */}
                  <rect
                    x="0" y="55" width="360" height="30"
                    fill={isHighlighted('membrane') ? '#14b8a6' : '#14b8a6'}
                    opacity={isHighlighted('membrane') ? 0.5 : 0.2}
                    rx="4"
                    style={{ transition: 'all 0.3s' }}
                  />
                  
                  {/* FCCP holes */}
                  {selectedInhibitor === 'fccp' && [80, 160, 240].map((x, i) => (
                    <g key={i}>
                      <ellipse cx={x} cy="70" rx="10" ry="15" fill="#ef4444" opacity="0.3" />
                      <text x={x} y="73" fill="#ef4444" fontSize="9" textAnchor="middle" fontWeight="bold">H⁺</text>
                    </g>
                  ))}
                  
                  {/* Complexes */}
                  {complexes.map(c => {
                    const complexHighlighted = isHighlighted(`complex-${c.id}`)
                    return (
                      <g
                        key={c.id}
                        onMouseEnter={() => handleVisualHover(`complex-${c.id}`, 'enter')}
                        onMouseLeave={() => handleVisualHover(`complex-${c.id}`, 'leave')}
                        style={{ cursor: 'pointer' }}
                      >
                        <rect
                          x={c.x} y="40" width="45" height="60" rx="8"
                          fill={isActive(c.id) ? c.color : '#cbd5e1'}
                          opacity={isActive(c.id) ? 0.9 : 0.4}
                          stroke={complexHighlighted ? c.color : 'none'}
                          strokeWidth={complexHighlighted ? 3 : 0}
                          style={{
                            filter: complexHighlighted ? `drop-shadow(0 0 8px ${c.color})` : 'none',
                            transition: 'all 0.3s'
                          }}
                        />
                        <text x={c.x + 22} y="75" fill="white" fontSize="18" fontWeight="bold" textAnchor="middle">
                          {c.name}
                        </text>
                        {isBlocked(c.id) && (
                          <>
                            <line x1={c.x} y1="35" x2={c.x + 45} y2="105" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
                            <line x1={c.x + 45} y1="35" x2={c.x} y2="105" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
                          </>
                        )}
                      </g>
                    )
                  })}
                  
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
                  
                  {selectedInhibitor === 'fccp' && (
                    <text x="180" y="120" fill="#ef4444" fontSize="11" textAnchor="middle" fontWeight="bold">
                      UNCOUPLED – Δψ COLLAPSED
                    </text>
                  )}
                </svg>

                {/* Membrane Potential Meter */}
                <div
                  style={styles.meterHighlight(isHighlighted('psi-meter'))}
                  onMouseEnter={() => handleVisualHover('psi-meter', 'enter')}
                  onMouseLeave={() => handleVisualHover('psi-meter', 'leave')}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>Membrane Potential (Δψ)</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '28px', fontWeight: '700', fontFamily: 'monospace', color: current.psi < -150 ? '#22c55e' : current.psi < -80 ? '#f59e0b' : '#ef4444' }}>
                        {current.psi} mV
                      </span>
                      <span style={{
                        display: 'inline-block', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '600',
                        background: current.psi < -150 ? '#dcfce7' : '#fef2f2',
                        color: current.psi < -150 ? '#16a34a' : '#dc2626'
                      }}>
                        {current.psi < -150 ? 'POLARIZED' : current.psi < -80 ? 'PARTIAL' : 'DEPOLARIZED'}
                      </span>
                    </div>
                  </div>
                  <div style={{ height: '12px', background: '#e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', width: `${Math.abs(current.psi) / 2}%`, borderRadius: '6px', transition: 'all 0.5s',
                      background: current.psi < -150 ? 'linear-gradient(90deg, #22c55e, #4ade80)' : current.psi < -80 ? 'linear-gradient(90deg, #f59e0b, #fbbf24)' : 'linear-gradient(90deg, #ef4444, #f87171)'
                    }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#94a3b8', marginTop: '4px' }}>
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
                  <button
                    key={inhib.id || 'ctrl'}
                    onClick={() => setSelectedInhibitor(inhib.id)}
                    onMouseEnter={() => handleVisualHover(inhib.id, 'enter')}
                    onMouseLeave={() => handleVisualHover(inhib.id, 'leave')}
                    style={styles.button(selectedInhibitor === inhib.id, inhib.color, isHighlighted(inhib.id))}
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
                ))}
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
                  <g
                    opacity={selectedCyto === 'latrunculin' ? 0.2 : 0.5}
                    style={{
                      filter: isHighlighted('actin-network') ? 'drop-shadow(0 0 4px #f97316)' : 'none'
                    }}
                  >
                    {[...Array(10)].map((_, i) => (
                      <line key={i} x1={20 + i * 35} y1="5" x2={30 + i * 33} y2="125" stroke="#f97316" strokeWidth="1.5" strokeDasharray="4,3" />
                    ))}
                  </g>
                  
                  {/* Microtubules */}
                  <g
                    opacity={selectedCyto === 'nocodazole' ? 0.2 : 0.6}
                    style={{
                      filter: isHighlighted('mt-network') || isHighlighted('mt-network-stable') ? 'drop-shadow(0 0 4px #8b5cf6)' : 'none'
                    }}
                  >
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
                  
                  {!currentCyto.recovers && (
                    <text x="170" y="120" fill="#ef4444" fontSize="12" textAnchor="middle" fontWeight="bold">
                      ✗ CANNOT RECOVER
                    </text>
                  )}
                </svg>

                {/* Recovery Status */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '12px',
                    marginTop: '16px',
                    padding: isHighlighted('recovery-status') ? '12px' : '0',
                    background: isHighlighted('recovery-status') ? '#fef2f2' : 'transparent',
                    borderRadius: '10px',
                    border: isHighlighted('recovery-status') ? '2px solid #ef4444' : 'none',
                    transition: 'all 0.3s'
                  }}
                >
                  <div style={{ textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '10px' }}>
                    <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>Pearls Form?</div>
                    <div style={{ fontSize: '18px', fontWeight: '700', color: currentCyto.forms ? '#22c55e' : '#ef4444' }}>
                      {currentCyto.forms ? '✓ YES' : '✗ NO'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '10px' }}>
                    <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>Can Recover?</div>
                    <div style={{ fontSize: '18px', fontWeight: '700', color: currentCyto.recovers ? '#22c55e' : '#ef4444' }}>
                      {currentCyto.recovers ? '✓ YES' : '✗ NO'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '10px' }}>
                    <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>Recovery Time</div>
                    <div style={{ fontSize: '18px', fontWeight: '700', color: '#64748b', fontFamily: 'monospace' }}>
                      {currentCyto.time}
                    </div>
                  </div>
                </div>
              </div>

              {/* Agent Selector */}
              <div style={styles.card}>
                <span style={styles.cardTitle}>Select Treatment</span>
                {cytoAgents.map(agent => (
                  <button
                    key={agent.id || 'ctrl'}
                    onClick={() => setSelectedCyto(agent.id)}
                    onMouseEnter={() => handleVisualHover(agent.id, 'enter')}
                    onMouseLeave={() => handleVisualHover(agent.id, 'leave')}
                    style={styles.button(selectedCyto === agent.id, agent.color, isHighlighted(agent.id))}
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
                ))}
              </div>
            </div>
          )}

          {/* Summary Cards */}
          <div style={styles.summary}>
            <div
              style={styles.summaryCard('#3b82f6', isHighlighted('key-finding-1'))}
              onMouseEnter={() => handleVisualHover('key-finding-1', 'enter')}
              onMouseLeave={() => handleVisualHover('key-finding-1', 'leave')}
            >
              <div style={{ fontSize: '12px', fontWeight: '700', color: '#3b82f6', marginBottom: '4px' }}>⚡ ETC → FORMATION</div>
              <div style={{ fontSize: '13px', color: '#475569', lineHeight: '1.4' }}>Membrane potential required for pearling</div>
            </div>
            <div
              style={styles.summaryCard('#8b5cf6', isHighlighted('key-finding-2'))}
              onMouseEnter={() => handleVisualHover('key-finding-2', 'enter')}
              onMouseLeave={() => handleVisualHover('key-finding-2', 'leave')}
            >
              <div style={{ fontSize: '12px', fontWeight: '700', color: '#8b5cf6', marginBottom: '4px' }}>🦴 Actin → RECOVERY</div>
              <div style={{ fontSize: '13px', color: '#475569', lineHeight: '1.4' }}>Actin required for re-extension</div>
            </div>
            <div style={styles.summaryCard('#f59e0b', false)}>
              <div style={{ fontSize: '12px', fontWeight: '700', color: '#f59e0b', marginBottom: '4px' }}>📊 Δψ → DELAYED</div>
              <div style={{ fontSize: '13px', color: '#475569', lineHeight: '1.4' }}>Shape change precedes depolarization</div>
            </div>
          </div>

          {/* Interactive Legend */}
          <div style={styles.legend}>
            <span style={{ fontWeight: '600', color: '#64748b' }}>Legend:</span>
            <div style={styles.legendItem}>
              <div style={styles.legendDot('#ef4444')} />
              <span style={{ color: '#64748b' }}>Inhibitor/Block</span>
            </div>
            <div style={styles.legendItem}>
              <div style={styles.legendDot('#3b82f6')} />
              <span style={{ color: '#64748b' }}>Complex</span>
            </div>
            <div style={styles.legendItem}>
              <div style={styles.legendDot('#f59e0b')} />
              <span style={{ color: '#64748b' }}>Key Finding</span>
            </div>
            <div style={styles.legendItem}>
              <div style={styles.legendDot('#6366f1')} />
              <span style={{ color: '#64748b' }}>Figure Ref</span>
            </div>
          </div>
        </div>

        {/* Text Panel */}
        <div style={styles.textPanel}>
          <div style={styles.textPanelInner} ref={textPanelRef}>
            <div style={styles.textPanelHeader}>
              <div>
                <h3 style={styles.textPanelTitle}>📖 {currentText.title}</h3>
                <div style={styles.textPanelSource}>{currentText.source}</div>
              </div>
            </div>
            
            <div style={styles.textPanelContent}>
              {/* Instructions */}
              <div style={{
                padding: '10px 12px',
                background: '#eff6ff',
                borderRadius: '8px',
                marginBottom: '16px',
                fontSize: '11px',
                color: '#3b82f6',
                border: '1px solid #bfdbfe'
              }}>
                💡 <strong>Tip:</strong> Hover or click on <span style={{ color: '#ef4444', fontWeight: '600', borderBottom: '2px dotted #ef4444' }}>colored text</span> to highlight the corresponding element in the visualization.
              </div>

              {/* Paper Text Sections */}
              {currentText.sections.map(section => (
                <div key={section.id} style={styles.textSection}>
                  <div style={styles.textSectionHeading}>{section.heading}</div>
                  <p style={styles.textSectionBody}>
                    {renderLinkedText(section.text, section.links)}
                  </p>
                </div>
              ))}

              {/* Citation */}
              <div style={{
                marginTop: '24px',
                padding: '12px',
                background: '#f8fafc',
                borderRadius: '8px',
                fontSize: '10px',
                color: '#64748b',
                borderLeft: '3px solid #3b82f6'
              }}>
                <strong>Source:</strong> Sturm et al., "The biophysical mechanism of mitochondrial pearling," 
                <em> Mol Biol Cell</em> (2025).<br/>
                <a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6' }}>
                  DOI: 10.1091/mbc.E25-06-0302
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
COMPONENT_EOF

echo "✅ Component created with paper text sidebar"

# Update App.jsx
if grep -q "ETCPanel10x" src/App.jsx; then
    sed -i '' 's/ETCPanel10x/ETCPanelWithText/g' src/App.jsx
    echo "✅ Updated App.jsx (replaced ETCPanel10x)"
fi

if ! grep -q "ETCPanelWithText" src/App.jsx; then
    sed -i '' "1s/^/import ETCPanelWithText from '.\/ETCPanelWithText'\n/" src/App.jsx
fi

node -e "
const fs = require('fs');
let lines = fs.readFileSync('src/App.jsx', 'utf8').split('\n');
let start = lines.findIndex(l => l.includes(\"p.id === 'etc'\"));
let end = lines.findIndex((l, i) => i > start && l.includes(\"p.id === 'genetics'\"));
if (start > 0 && end > start) {
  const result = [...lines.slice(0, start), 
    \"    if (p.id === 'etc') {\",
    \"      return <ETCPanelWithText mode={mode} />\",
    \"    }\",
    \"\",
    ...lines.slice(end)];
  fs.writeFileSync('src/App.jsx', result.join('\n'));
  console.log('✅ App.jsx updated');
}
"

echo ""
echo "============================================"
echo "✅ Panel 7 with Interactive Paper Text!"
echo "============================================"
echo ""
echo "NEW FEATURES:"
echo ""
echo "📖 PAPER TEXT SIDEBAR"
echo "   • Verbatim excerpts from Results section"
echo "   • Collapsible panel (toggle button top-right)"
echo "   • Organized by subsection with headers"
echo ""
echo "🔗 BIDIRECTIONAL HIGHLIGHTING"
echo "   • Hover/click colored text → highlights visual"
echo "   • Hover visual element → scrolls to text"
echo "   • Color-coded by element type"
echo ""
echo "📊 LINKED ELEMENTS:"
echo "   • Inhibitor names (FCCP, Rotenone, etc.)"
echo "   • Complex references (I, II, III, IV, V)"
echo "   • Statistical values (94%, 76%, etc.)"
echo "   • Figure references (Fig 3J, 3K)"
echo "   • Key findings"
echo ""
echo "✨ VISUAL FEEDBACK:"
echo "   • Glow effect on highlighted elements"
echo "   • Background highlight on linked text"
echo "   • Dotted underline on interactive text"
echo ""
echo "Run: npm run dev"
echo ""
