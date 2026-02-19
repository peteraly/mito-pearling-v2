import { useState, useEffect, useRef } from 'react'
import { DefTerm as KnowledgeDefTerm } from './components/knowledge'
import { useResponsive } from './hooks/useResponsive';

// ============================================================================
// GLOSSARY - Plain English definitions
// ============================================================================
const PANEL_ID = 3

const glossary = {
  MCU: "MCU (Mitochondrial Calcium Uniporter) — the channel protein that lets calcium ions enter the mitochondrion",
  MICU: "MICU1/2 — regulatory proteins that set the calcium threshold for MCU opening",
  EMRE: "Essential MCU Regulator — required for the calcium channel to function",
  calcium: "Calcium (Ca²⁺) — a signaling ion that triggers many cellular processes",
  kinesin: "Kinesin — a motor protein that 'walks' along microtubules toward the cell edge (plus-end)",
  dynein: "Dynein — a motor protein that 'walks' along microtubules toward the cell center (minus-end)",
  MIRO: "MIRO (Mitochondrial Rho GTPase) — adaptor protein connecting motors to the outer mitochondrial membrane",
  TRAK: "TRAK (Trafficking protein) — links MIRO to the motor proteins",
  sigma: "σ (sigma) — membrane surface tension, measured in mN/m",
  kappa: "κ (kappa) — bending rigidity of the membrane, approximately 20 kT",
  radius: "R — the radius of the tubule, typically 100-200nm"
}

// Figure descriptions from the paper
const figureDescriptions = {
  '1H': 'Class I pearling event with simultaneous Ca²⁺ trace showing calcium spike',
  '1I': 'Class II pearling event with length trace showing elongation',
  '1J': 'Quantification of tubule length changes during pearling',
  '1K': 'Frequency distribution: ~70% Class I, ~30% Class II',
  '1L': 'Final morphology comparison showing identical pearl structures',
  '1H-L': 'Complete comparison of Class I vs Class II pearling mechanisms (panels H through L)'
}

// ============================================================================
// SMART TOOLTIP - Detects edges, positions accordingly
// ============================================================================
const SmartTooltip = ({ children, show, maxWidth = 220 }) => {
  const tooltipRef = useRef(null)
  const [position, setPosition] = useState({ left: 0, right: 'auto' })
  
  useEffect(() => {
    if (show && tooltipRef.current) {
      const rect = tooltipRef.current.getBoundingClientRect()
      if (rect.right > window.innerWidth - 20) {
        setPosition({ left: 'auto', right: 0 })
      } else {
        setPosition({ left: 0, right: 'auto' })
      }
    }
  }, [show])
  
  if (!show) return null
  
  return (
    <span ref={tooltipRef} style={{
      position: 'absolute', bottom: '100%', left: position.left, right: position.right,
      background: '#1e293b', color: 'white', padding: '6px 10px', borderRadius: '6px',
      fontSize: '10px', zIndex: 1000, marginBottom: '4px', maxWidth: `${maxWidth}px`,
      whiteSpace: 'normal', lineHeight: '1.4', boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
    }}>{children}</span>
  )
}

// ============================================================================
// INTERACTIVE COMPONENTS
// ============================================================================

// Figure link with tooltip
const FigureLink = ({ fig, children }) => {
  const [show, setShow] = useState(false)
  const desc = figureDescriptions[fig] || `Figure ${fig}`
  return (
    <span style={{ position: 'relative', display: 'inline' }} 
      onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      <a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer"
        style={{ color: '#3b82f6', textDecoration: 'underline', cursor: 'pointer', fontWeight: '600', fontSize: '11px' }}>
        {children || `Fig. ${fig}`}
      </a>
      <SmartTooltip show={show} maxWidth={200}>
        📊 {desc} <span style={{ opacity: 0.7 }}>• click to open paper</span>
      </SmartTooltip>
    </span>
  )
}

// Interactive term with tooltip and cross-highlighting
const Term = ({ children, color, type, tooltip, setHovered, setViewMode, viewTarget }) => {
  const [showTooltip, setShowTooltip] = useState(false)
  const isClickable = setViewMode && viewTarget
  
  return (
    <span 
      onClick={() => isClickable && setViewMode(viewTarget)}
      onMouseEnter={() => { setHovered?.(type); tooltip && setShowTooltip(true) }}
      onMouseLeave={() => { setHovered?.(null); setShowTooltip(false) }}
      style={{ 
        position: 'relative', display: 'inline', color: color || '#3b82f6', fontWeight: '600', 
        borderBottom: `2px solid ${color || '#3b82f6'}`, padding: '0 2px', borderRadius: '2px',
        cursor: isClickable ? 'pointer' : 'help',
        background: showTooltip ? `${color || '#3b82f6'}15` : 'transparent',
        transition: 'background 0.2s'
      }}>
      {children}
      <SmartTooltip show={showTooltip && tooltip} maxWidth={200}>
        {tooltip}
        {isClickable && <span style={{ opacity: 0.7 }}> • click to view</span>}
      </SmartTooltip>
    </span>
  )
}

// Glossary term with definition
const DefTerm = ({ term, children }) => {
  const [show, setShow] = useState(false)
  const definition = glossary[term]
  return (
    <span style={{ position: 'relative', display: 'inline' }}
      onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      <span style={{ fontWeight: '600', color: '#0369a1', borderBottom: '1px dashed #0369a1', cursor: 'help' }}>
        {children || term}
      </span>
      <SmartTooltip show={show && definition} maxWidth={240}>📚 {definition}</SmartTooltip>
    </span>
  )
}

// Equation with explanation
const Equation = ({ children, explanation }) => {
  const [show, setShow] = useState(false)
  return (
    <span style={{ position: 'relative', display: 'inline' }}
      onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      <span style={{ fontFamily: 'Georgia, serif', fontWeight: '600', color: '#7c3aed', cursor: 'help', borderBottom: '1px dashed #7c3aed' }}>
        {children}
      </span>
      <SmartTooltip show={show} maxWidth={220}>📐 {explanation}</SmartTooltip>
    </span>
  )
}

// ============================================================================
// CLASS I VISUALIZATION - WITH Ca²⁺ ANIMATION + WATER SWELLING
// ============================================================================
const Class1Visualization = ({ progress, showCristae, hoveredTerm, size = 'normal' }) => {
  const t = progress / 100
  
  const width = size === 'small' ? 200 : 400
  const height = size === 'small' ? 150 : 190
  
  // Tubule dimensions - shrinks during process
  const baseLength = 280
  const lengthShrink = 70 * Math.max(0, Math.min(1, (t - 0.5) * 2.5))
  const tubuleLength = baseLength - lengthShrink
  
  // Diameter increases as matrix swells (40-70%)
  const baseDiameter = 26
  const swellAmount = 10 * Math.max(0, Math.min(1, (t - 0.35) * 3))
  const tubuleDiameter = baseDiameter + swellAmount
  
  // Pearl formation (starts at 65%)
  const pearlPhase = t < 0.65 ? 0 : Math.min(1, (t - 0.65) * 2.9)
  const numPearls = 4
  
  const centerX = width / 2
  const tubuleY = height / 2 + 8
  const tubuleLeft = centerX - tubuleLength / 2
  const tubuleRight = centerX + tubuleLength / 2

  // Ca²⁺ particles - float outside then stream in
  const calciumParticles = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2
    const startRadius = size === 'small' ? 50 : 70
    const endRadius = 5
    
    // Particles move inward during 0-40%
    const moveProgress = Math.min(1, t * 2.5)
    const currentRadius = startRadius - (startRadius - endRadius) * moveProgress
    
    // Vertical offset to make them enter from top half
    const yOffset = Math.sin(angle) * 0.4
    
    return {
      x: centerX + Math.cos(angle) * currentRadius,
      y: tubuleY - 10 + yOffset * currentRadius,
      opacity: t < 0.35 ? 1 : Math.max(0, 1 - (t - 0.35) * 4),
      scale: 1 - moveProgress * 0.3
    }
  })

  // Water droplets - follow calcium, accumulate inside
  const waterDroplets = Array.from({ length: 5 }, (_, i) => {
    const showAt = 0.25 + i * 0.03
    const opacity = t > showAt && t < 0.6 ? Math.min(1, (t - showAt) * 5) * (1 - Math.max(0, (t - 0.5) * 3)) : 0
    const angle = (i / 5) * Math.PI - Math.PI / 2
    const radius = 15 + i * 3
    return {
      x: centerX + Math.cos(angle) * radius * Math.min(1, (t - showAt) * 3),
      y: tubuleY + Math.sin(angle) * radius * 0.5 * Math.min(1, (t - showAt) * 3),
      opacity
    }
  })

  // Phase label
  const getPhaseLabel = () => {
    if (t < 0.2) return '1. Calcium approaches'
    if (t < 0.4) return '2. Calcium enters mitochondrion'
    if (t < 0.55) return '3. Matrix swells with water'
    if (t < 0.7) return '4. Tubule shrinks (volume conserved)'
    if (t < 0.85) return '5. Membrane tension increases'
    return '6. Tension → Pearling!'
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', maxWidth: width }}>
      <defs>
        <linearGradient id={`tubuleGrad1-${size}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="50%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
        <linearGradient id={`matrixGrad-${size}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#bbf7d0" stopOpacity={0.5 + swellAmount * 0.05} />
          <stop offset="100%" stopColor="#86efac" stopOpacity={0.5 + swellAmount * 0.05} />
        </linearGradient>
        <filter id="glowGreen"><feGaussianBlur stdDeviation="2" result="coloredBlur"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="glowOrange"><feGaussianBlur stdDeviation="3" result="coloredBlur"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>

      {/* Phase label */}
      <text x={width/2} y={14} fontSize={size === 'small' ? '9' : '11'} fill="#64748b" textAnchor="middle" fontWeight="600">
        {getPhaseLabel()}
      </text>

      {/* Ca²⁺ particles - floating outside then streaming in */}
      {calciumParticles.map((p, i) => (
        <g key={i} opacity={p.opacity * (hoveredTerm === 'calcium' ? 1.2 : 1)}>
          <circle cx={p.x} cy={p.y} r={size === 'small' ? 5 * p.scale : 7 * p.scale} fill="#22c55e" filter="url(#glowGreen)">
            <animate attributeName="r" values={`${(size === 'small' ? 4 : 6) * p.scale};${(size === 'small' ? 6 : 8) * p.scale};${(size === 'small' ? 4 : 6) * p.scale}`} dur="0.8s" begin={`${i * 0.1}s`} repeatCount="indefinite" />
          </circle>
          <text x={p.x} y={p.y + 3} fontSize={size === 'small' ? '5' : '6'} fill="white" textAnchor="middle" fontWeight="bold">Ca²⁺</text>
        </g>
      ))}

      {/* Water droplets - following calcium */}
      {waterDroplets.map((w, i) => (
        <circle key={`water-${i}`} cx={w.x} cy={w.y} r={size === 'small' ? 3 : 4} fill="#60a5fa" opacity={w.opacity * 0.7}>
          <animate attributeName="r" values={`${size === 'small' ? 2 : 3};${size === 'small' ? 4 : 5};${size === 'small' ? 2 : 3}`} dur="1s" begin={`${i * 0.15}s`} repeatCount="indefinite" />
        </circle>
      ))}

      {/* Tubule outer membrane */}
      <rect 
        x={tubuleLeft} y={tubuleY - tubuleDiameter/2} 
        width={tubuleLength} height={tubuleDiameter} rx={tubuleDiameter/2}
        fill={`url(#tubuleGrad1-${size})`}
        opacity={1 - pearlPhase * 0.5}
        stroke={t > 0.6 ? '#f59e0b' : '#16a34a'}
        strokeWidth={t > 0.6 ? 2 : 1}
      />

      {/* Matrix (inner) - shows swelling with lighter color */}
      <rect 
        x={tubuleLeft + 3} y={tubuleY - (tubuleDiameter - 6)/2} 
        width={tubuleLength - 6} height={tubuleDiameter - 6} rx={(tubuleDiameter - 6)/2}
        fill={`url(#matrixGrad-${size})`}
        opacity={(0.4 + swellAmount * 0.06) * (1 - pearlPhase * 0.5)}
      />

      {/* Swelling indicator arrows (during swell phase) */}
      {t > 0.35 && t < 0.65 && size !== 'small' && (
        <g opacity={Math.min(1, (t - 0.35) * 4) * (t < 0.55 ? 1 : Math.max(0, 1 - (t - 0.55) * 5))}>
          <text x={centerX + 45} y={tubuleY - tubuleDiameter/2 - 8} fontSize="9" fill="#f59e0b" textAnchor="middle" fontWeight="600">↑ swelling</text>
          <text x={centerX + 45} y={tubuleY + tubuleDiameter/2 + 14} fontSize="9" fill="#f59e0b" textAnchor="middle" fontWeight="600">↓</text>
        </g>
      )}

      {/* Shrinking indicator arrows (during shrink phase) */}
      {t > 0.5 && t < 0.8 && size !== 'small' && (
        <g opacity={Math.min(1, (t - 0.5) * 4) * (t < 0.7 ? 1 : Math.max(0, 1 - (t - 0.7) * 5))}>
          <text x={tubuleLeft - 20} y={tubuleY + 4} fontSize="9" fill="#ef4444" textAnchor="middle" fontWeight="600">→</text>
          <text x={tubuleRight + 20} y={tubuleY + 4} fontSize="9" fill="#ef4444" textAnchor="middle" fontWeight="600">←</text>
          <text x={centerX} y={tubuleY + tubuleDiameter/2 + 22} fontSize="8" fill="#ef4444" textAnchor="middle">shrinking</text>
        </g>
      )}

      {/* Pearls */}
      {pearlPhase > 0 && Array.from({ length: numPearls }).map((_, i) => {
        const pearlSpacing = tubuleLength / (numPearls + 1)
        const x = tubuleLeft + pearlSpacing * (i + 1)
        const radius = 12 + pearlPhase * 10
        return (
          <g key={i}>
            <ellipse cx={x} cy={tubuleY} rx={radius} ry={radius * 0.85} fill="#f59e0b" opacity={pearlPhase}
              filter={pearlPhase > 0.5 ? 'url(#glowOrange)' : undefined}
              stroke={hoveredTerm === 'pearls' ? '#fbbf24' : 'none'} strokeWidth={2} />
            {showCristae && pearlPhase > 0.3 && (
              <g opacity={pearlPhase * 0.8}>
                <ellipse cx={x} cy={tubuleY} rx={radius * 0.65} ry={radius * 0.5} fill="none" stroke="#92400e" strokeWidth="1.5" strokeDasharray="4,2" />
                <ellipse cx={x} cy={tubuleY} rx={radius * 0.35} ry={radius * 0.25} fill="none" stroke="#b45309" strokeWidth="1" />
              </g>
            )}
          </g>
        )
      })}

      {/* Constrictions between pearls */}
      {pearlPhase > 0.2 && Array.from({ length: numPearls - 1 }).map((_, i) => {
        const pearlSpacing = tubuleLength / (numPearls + 1)
        const x1 = tubuleLeft + pearlSpacing * (i + 1) + 12 + pearlPhase * 10
        const x2 = tubuleLeft + pearlSpacing * (i + 2) - 12 - pearlPhase * 10
        return <line key={i} x1={x1} y1={tubuleY} x2={x2} y2={tubuleY} stroke="#f59e0b" strokeWidth={Math.max(2, 6 - pearlPhase * 4)} strokeLinecap="round" opacity={pearlPhase} />
      })}

      {/* Length indicator */}
      <g>
        <line x1={tubuleLeft} y1={height - 18} x2={tubuleRight} y2={height - 18} stroke="#94a3b8" strokeWidth="1" />
        <line x1={tubuleLeft} y1={height - 23} x2={tubuleLeft} y2={height - 13} stroke="#94a3b8" strokeWidth="1" />
        <line x1={tubuleRight} y1={height - 23} x2={tubuleRight} y2={height - 13} stroke="#94a3b8" strokeWidth="1" />
        <text x={centerX} y={height - 5} fontSize={size === 'small' ? '8' : '10'} fill="#64748b" textAnchor="middle">
          {Math.round(tubuleLength * 10)}nm {t > 0.5 ? '(shrinking ↓)' : ''}
        </text>
      </g>

      {/* Label for small view */}
      {size === 'small' && (
        <text x={centerX} y={height - 1} fontSize="7" fill="#15803d" textAnchor="middle" fontWeight="600">Class I: Calcium</text>
      )}
    </svg>
  )
}

// ============================================================================
// CLASS II VISUALIZATION - MOTOR PROTEINS
// ============================================================================
const Class2Visualization = ({ progress, showCristae, hoveredTerm, size = 'normal' }) => {
  const t = progress / 100
  
  const width = size === 'small' ? 200 : 400
  const height = size === 'small' ? 150 : 190
  
  // Tubule dimensions - elongates during process
  const baseLength = 160
  const lengthGain = 120 * Math.min(1, t * 1.3)
  const tubuleLength = baseLength + lengthGain
  
  const tubuleDiameter = 26
  const pearlPhase = t < 0.6 ? 0 : Math.min(1, (t - 0.6) * 2.5)
  const numPearls = 4
  
  const centerX = width / 2
  const tubuleY = height / 2 + 8
  const tubuleLeft = centerX - tubuleLength / 2
  const tubuleRight = centerX + tubuleLength / 2

  // Clamped motor positions
  const motorBoxWidth = size === 'small' ? 32 : 42
  const motorBoxHeight = size === 'small' ? 20 : 26
  const leftMotorX = Math.max(3, tubuleLeft - motorBoxWidth - 8)
  const rightMotorX = Math.min(width - motorBoxWidth - 3, tubuleRight + 8)

  // Phase label
  const getPhaseLabel = () => {
    if (t < 0.2) return '1. Motor proteins attach'
    if (t < 0.45) return '2. Motors pull opposite directions'
    if (t < 0.65) return '3. Tubule stretches like taffy'
    if (t < 0.85) return '4. Membrane tension increases'
    return '5. Tension → Pearling!'
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', maxWidth: width }}>
      <defs>
        <linearGradient id={`tubuleGrad2-${size}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="50%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
        <filter id="glowBlue"><feGaussianBlur stdDeviation="2" result="coloredBlur"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="glowPurple"><feGaussianBlur stdDeviation="3" result="coloredBlur"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>

      {/* Phase label */}
      <text x={width/2} y={14} fontSize={size === 'small' ? '9' : '11'} fill="#64748b" textAnchor="middle" fontWeight="600">
        {getPhaseLabel()}
      </text>

      {/* Microtubule track (subtle) */}
      {size !== 'small' && (
        <g opacity="0.3">
          <line x1={10} y1={tubuleY} x2={width - 10} y2={tubuleY} stroke="#cbd5e1" strokeWidth="3" strokeDasharray="8,4" />
        </g>
      )}

      {/* Left motor protein */}
      <g opacity={0.3 + t * 0.7}>
        <rect x={leftMotorX} y={tubuleY - motorBoxHeight/2} width={motorBoxWidth} height={motorBoxHeight} rx="5" 
          fill={hoveredTerm === 'motors' ? '#1d4ed8' : '#3b82f6'} filter="url(#glowBlue)" />
        <text x={leftMotorX + motorBoxWidth/2} y={tubuleY - 2} fontSize={size === 'small' ? '7' : '8'} fill="white" textAnchor="middle" fontWeight="700">Motor</text>
        <text x={leftMotorX + motorBoxWidth/2} y={tubuleY + 8} fontSize={size === 'small' ? '6' : '7'} fill="#bfdbfe" textAnchor="middle">← pull</text>
        {/* Connection line */}
        <line x1={leftMotorX + motorBoxWidth} y1={tubuleY} x2={tubuleLeft} y2={tubuleY} stroke="#3b82f6" strokeWidth="2" strokeDasharray="4,2" opacity="0.6" />
      </g>

      {/* Right motor protein */}
      <g opacity={0.3 + t * 0.7}>
        <rect x={rightMotorX} y={tubuleY - motorBoxHeight/2} width={motorBoxWidth} height={motorBoxHeight} rx="5" 
          fill={hoveredTerm === 'motors' ? '#1d4ed8' : '#3b82f6'} filter="url(#glowBlue)" />
        <text x={rightMotorX + motorBoxWidth/2} y={tubuleY - 2} fontSize={size === 'small' ? '7' : '8'} fill="white" textAnchor="middle" fontWeight="700">Motor</text>
        <text x={rightMotorX + motorBoxWidth/2} y={tubuleY + 8} fontSize={size === 'small' ? '6' : '7'} fill="#bfdbfe" textAnchor="middle">pull →</text>
        {/* Connection line */}
        <line x1={rightMotorX} y1={tubuleY} x2={tubuleRight} y2={tubuleY} stroke="#3b82f6" strokeWidth="2" strokeDasharray="4,2" opacity="0.6" />
      </g>

      {/* Stretching indicator (during stretch phase) */}
      {t > 0.2 && t < 0.65 && size !== 'small' && (
        <g opacity={Math.min(1, (t - 0.2) * 3) * (t < 0.55 ? 1 : Math.max(0, 1 - (t - 0.55) * 5))}>
          <text x={centerX} y={tubuleY - tubuleDiameter/2 - 10} fontSize="9" fill="#f59e0b" textAnchor="middle" fontWeight="600">← stretching →</text>
        </g>
      )}

      {/* Tubule */}
      <rect 
        x={tubuleLeft} y={tubuleY - tubuleDiameter/2} 
        width={tubuleLength} height={tubuleDiameter} rx={tubuleDiameter/2}
        fill={`url(#tubuleGrad2-${size})`}
        opacity={1 - pearlPhase * 0.5}
        stroke={t > 0.5 ? '#8b5cf6' : '#2563eb'}
        strokeWidth={t > 0.5 ? 2 : 1}
      />

      {/* Pearls */}
      {pearlPhase > 0 && Array.from({ length: numPearls }).map((_, i) => {
        const pearlSpacing = tubuleLength / (numPearls + 1)
        const x = tubuleLeft + pearlSpacing * (i + 1)
        const radius = 12 + pearlPhase * 10
        return (
          <g key={i}>
            <ellipse cx={x} cy={tubuleY} rx={radius} ry={radius * 0.85} fill="#8b5cf6" opacity={pearlPhase}
              filter={pearlPhase > 0.5 ? 'url(#glowPurple)' : undefined}
              stroke={hoveredTerm === 'pearls' ? '#a78bfa' : 'none'} strokeWidth={2} />
            {showCristae && pearlPhase > 0.3 && (
              <g opacity={pearlPhase * 0.8}>
                <ellipse cx={x} cy={tubuleY} rx={radius * 0.65} ry={radius * 0.5} fill="none" stroke="#5b21b6" strokeWidth="1.5" strokeDasharray="4,2" />
                <ellipse cx={x} cy={tubuleY} rx={radius * 0.35} ry={radius * 0.25} fill="none" stroke="#6d28d9" strokeWidth="1" />
              </g>
            )}
          </g>
        )
      })}

      {/* Constrictions */}
      {pearlPhase > 0.2 && Array.from({ length: numPearls - 1 }).map((_, i) => {
        const pearlSpacing = tubuleLength / (numPearls + 1)
        const x1 = tubuleLeft + pearlSpacing * (i + 1) + 12 + pearlPhase * 10
        const x2 = tubuleLeft + pearlSpacing * (i + 2) - 12 - pearlPhase * 10
        return <line key={i} x1={x1} y1={tubuleY} x2={x2} y2={tubuleY} stroke="#8b5cf6" strokeWidth={Math.max(2, 6 - pearlPhase * 4)} strokeLinecap="round" opacity={pearlPhase} />
      })}

      {/* Length indicator */}
      <g>
        <line x1={tubuleLeft} y1={height - 18} x2={tubuleRight} y2={height - 18} stroke="#94a3b8" strokeWidth="1" />
        <line x1={tubuleLeft} y1={height - 23} x2={tubuleLeft} y2={height - 13} stroke="#94a3b8" strokeWidth="1" />
        <line x1={tubuleRight} y1={height - 23} x2={tubuleRight} y2={height - 13} stroke="#94a3b8" strokeWidth="1" />
        <text x={centerX} y={height - 5} fontSize={size === 'small' ? '8' : '10'} fill="#64748b" textAnchor="middle">
          {Math.round(tubuleLength * 10)}nm {t > 0.2 ? '(stretching ↑)' : ''}
        </text>
      </g>

      {/* Label for small view */}
      {size === 'small' && (
        <text x={centerX} y={height - 1} fontSize="7" fill="#1d4ed8" textAnchor="middle" fontWeight="600">Class II: Motors</text>
      )}
    </svg>
  )
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export default function TwoClassesPanelEnhanced({ mode = 'standard' }) {
  const { isMobile, isTablet } = useResponsive();
  const [progress, setProgress] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [showCristae, setShowCristae] = useState(false)
  const [viewMode, setViewMode] = useState('compare')
  const [infoTab, setInfoTab] = useState('paper')
  const [hoveredTerm, setHoveredTerm] = useState(null)
  const [speed, setSpeed] = useState(1)

  useEffect(() => {
    if (!isPlaying) return
    const interval = setInterval(() => setProgress(p => (p + 0.35 * speed) % 100), 50)
    return () => clearInterval(interval)
  }, [isPlaying, speed])

  useEffect(() => {
    const handleKey = (e) => {
      if (e.code === 'Space') { e.preventDefault(); setIsPlaying(p => !p) }
      if (e.key === '1') setViewMode('class1')
      if (e.key === '2') setViewMode('class2')
      if (e.key === '3') setViewMode('compare')
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  const s = {
    container: { display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '12px' : '16px', fontFamily: 'system-ui, sans-serif', height: isMobile ? 'auto' : 'calc(100vh - 200px)', maxHeight: '650px', minHeight: '500px' },
    leftCol: { flex: '1 1 auto', display: 'flex', flexDirection: 'column', gap: '10px', minWidth: 0 },
    rightCol: { width: '350px', flexShrink: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
    card: { background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' },
    tabs: { display: 'flex', gap: '3px' },
    tab: (active) => ({ padding: '4px 8px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '10px', fontWeight: '600', background: active ? '#3b82f6' : '#f1f5f9', color: active ? 'white' : '#64748b', transition: 'all 0.2s' }),
    scrollable: { flex: 1, overflowY: 'auto', padding: '12px' },
    toggleBtn: (active, color) => ({ padding: '8px 16px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', background: active ? color : '#f1f5f9', color: active ? 'white' : '#64748b', transition: 'all 0.2s' })
  }

  return (
    <div style={s.container}>
      {/* LEFT COLUMN */}
      <div style={s.leftCol}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>Two Classes of Pearling</div>
          <div style={{ display: 'flex', gap: '4px' }}>
            <button onClick={() => setViewMode('class1')} style={s.toggleBtn(viewMode === 'class1', '#22c55e')}>Class I (Calcium)</button>
            <button onClick={() => setViewMode('class2')} style={s.toggleBtn(viewMode === 'class2', '#3b82f6')}>Class II (Motors)</button>
            <button onClick={() => setViewMode('compare')} style={s.toggleBtn(viewMode === 'compare', '#8b5cf6')}>Compare</button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => setIsPlaying(!isPlaying)} style={{ width: '40px', height: '40px', borderRadius: '10px', border: 'none', background: isPlaying ? '#ef4444' : '#22c55e', color: 'white', fontSize: '14px', cursor: 'pointer' }}>
            {isPlaying ? '❚❚' : '▶'}
          </button>
          <div style={{ flex: 1, height: '8px', borderRadius: '4px', background: '#e2e8f0', cursor: 'pointer' }}
            onClick={(e) => { const rect = e.currentTarget.getBoundingClientRect(); setProgress(((e.clientX - rect.left) / rect.width) * 100) }}>
            <div style={{ height: '100%', width: `${progress}%`, borderRadius: '4px',
              background: viewMode === 'class1' ? 'linear-gradient(90deg, #22c55e, #f59e0b)' : viewMode === 'class2' ? 'linear-gradient(90deg, #3b82f6, #8b5cf6)' : 'linear-gradient(90deg, #22c55e, #3b82f6)' }} />
          </div>
          <span style={{ fontSize: '12px', color: '#64748b', minWidth: '35px' }}>{Math.round(progress)}%</span>
          <div style={{ display: 'flex', gap: '2px' }}>
            {[0.5, 1, 2].map(sp => (
              <button key={sp} onClick={() => setSpeed(sp)} style={{ padding: '4px 8px', border: 'none', borderRadius: '4px', fontSize: '10px', cursor: 'pointer', background: speed === sp ? '#3b82f6' : '#e2e8f0', color: speed === sp ? 'white' : '#64748b' }}>{sp}x</button>
            ))}
          </div>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', cursor: 'pointer', color: '#475569' }}>
          <input type="checkbox" checked={showCristae} onChange={(e) => setShowCristae(e.target.checked)} />
          Show internal folds (cristae)
          <span style={{ fontSize: '10px', color: '#94a3b8' }}>— visible when pearls form</span>
        </label>

        <div style={{ ...s.card, flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #e2e8f0', background: viewMode === 'class1' ? '#f0fdf4' : viewMode === 'class2' ? '#eff6ff' : '#faf5ff' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: viewMode === 'class1' ? '#15803d' : viewMode === 'class2' ? '#1d4ed8' : '#7c3aed' }}>
              {viewMode === 'class1' ? '🧪 CLASS I — Calcium enters → Matrix swells → Tubule shrinks → Pearls' : 
               viewMode === 'class2' ? '⚙️ CLASS II — Motors pull → Tubule stretches → Pearls' : 
               '⚖️ COMPARE — Different paths, same result'}
            </div>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '12px', gap: '12px' }}>
            {viewMode === 'compare' ? (
              <div style={{ display: 'flex', gap: '12px', width: '100%' }}>
                <div style={{ flex: 1, padding: '8px', background: '#f0fdf4', borderRadius: '12px', border: '2px solid #22c55e' }}>
                  <Class1Visualization progress={progress} showCristae={showCristae} hoveredTerm={hoveredTerm} size="small" />
                </div>
                <div style={{ flex: 1, padding: '8px', background: '#eff6ff', borderRadius: '12px', border: '2px solid #3b82f6' }}>
                  <Class2Visualization progress={progress} showCristae={showCristae} hoveredTerm={hoveredTerm} size="small" />
                </div>
              </div>
            ) : viewMode === 'class1' ? (
              <Class1Visualization progress={progress} showCristae={showCristae} hoveredTerm={hoveredTerm} size="normal" />
            ) : (
              <Class2Visualization progress={progress} showCristae={showCristae} hoveredTerm={hoveredTerm} size="normal" />
            )}

            {/* Mechanism explanation box */}
            <div style={{ padding: '10px 14px', background: viewMode === 'class1' ? '#f0fdf4' : viewMode === 'class2' ? '#eff6ff' : '#faf5ff', borderRadius: '8px', borderLeft: `4px solid ${viewMode === 'class1' ? '#22c55e' : viewMode === 'class2' ? '#3b82f6' : '#8b5cf6'}`, width: '100%', maxWidth: '520px' }}>
              <div style={{ fontSize: '11px', color: viewMode === 'class1' ? '#15803d' : viewMode === 'class2' ? '#1d4ed8' : '#6d28d9', lineHeight: '1.6' }}>
                {viewMode === 'class1' ? (
                  <span><strong>Mechanism:</strong> Ca²⁺ enters through <DefTerm term="MCU">MCU</DefTerm> → water follows (osmosis) → matrix swells → diameter ↑ → length ↓ (volume conserved) → membrane tension (σ) increases → σ {'>'} κ/R² → pearling</span>
                ) : viewMode === 'class2' ? (
                  <span><strong>Mechanism:</strong> <DefTerm term="kinesin">Kinesin</DefTerm>/<DefTerm term="dynein">dynein</DefTerm> motors attach via <DefTerm term="MIRO">MIRO</DefTerm> → pull opposite directions → tubule stretches → membrane tension (σ) increases directly → σ {'>'} κ/R² → pearling</span>
                ) : (
                  <span><strong>Key insight:</strong> Both paths reach the same threshold: <Equation explanation="When membrane tension exceeds bending rigidity divided by radius squared, pearling begins">σ {'>'} κ/R²</Equation>. Class I lowers R (shrinks), Class II raises σ directly (stretches). Same physics!</span>
                )}
              </div>
            </div>
          </div>

          <div style={{ padding: '8px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'center', gap: '16px', fontSize: '10px' }}>
            <span style={{ color: progress < 20 ? '#22c55e' : '#94a3b8', fontWeight: progress < 20 ? '700' : '400' }}>● Trigger</span>
            <span style={{ color: progress >= 20 && progress < 50 ? '#f59e0b' : '#94a3b8', fontWeight: progress >= 20 && progress < 50 ? '700' : '400' }}>● Changing</span>
            <span style={{ color: progress >= 50 && progress < 75 ? '#f97316' : '#94a3b8', fontWeight: progress >= 50 && progress < 75 ? '700' : '400' }}>● Tension ↑</span>
            <span style={{ color: progress >= 75 ? '#ef4444' : '#94a3b8', fontWeight: progress >= 75 ? '700' : '400' }}>● Pearled</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <div style={{ flex: 1, padding: '10px', background: '#f0fdf4', borderRadius: '10px', border: '2px solid #22c55e', textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: '700', color: '#22c55e' }}>~70%</div>
            <div style={{ fontSize: '9px', color: '#15803d' }}>CLASS I • Calcium</div>
          </div>
          <div style={{ flex: 1, padding: '10px', background: '#eff6ff', borderRadius: '10px', border: '2px solid #3b82f6', textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: '700', color: '#3b82f6' }}>~30%</div>
            <div style={{ fontSize: '9px', color: '#1d4ed8' }}>CLASS II • Motors</div>
          </div>
          <div style={{ flex: 1, padding: '10px', background: 'white', borderRadius: '10px', border: '2px solid #f59e0b', textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: '700', color: '#f59e0b' }}>Same</div>
            <div style={{ fontSize: '9px', color: '#b45309' }}>320-480nm pearls</div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div style={s.rightCol}>
        <div style={{ ...s.card, flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px 12px', borderBottom: '1px solid #e2e8f0' }}>
            <div style={s.tabs}>
              <button onClick={() => setInfoTab('paper')} style={s.tab(infoTab === 'paper')}>📖 Paper</button>
              <button onClick={() => setInfoTab('data')} style={s.tab(infoTab === 'data')}>📊 Data</button>
              <button onClick={() => setInfoTab('legend')} style={s.tab(infoTab === 'legend')}>🔍 Legend</button>
              <button onClick={() => setInfoTab('info')} style={s.tab(infoTab === 'info')}>🔬 Info</button>
              <button onClick={() => setInfoTab('qa')} style={s.tab(infoTab === 'qa')}>❓ Q&A</button>
            </div>
          </div>

          <div style={s.scrollable}>
            {/* PAPER TAB - Combined approach */}
            {infoTab === 'paper' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>📖 Two Ways to Make Pearls</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '12px' }}>Sturm et al., 2025 — <FigureLink fig="1H-L" /></div>

                <div style={{ padding: '10px', background: '#f8fafc', borderRadius: '8px', marginBottom: '14px', borderLeft: '4px solid #64748b' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>💡 WHAT IS PEARLING?</div>
                  <div style={{ fontSize: '11px', color: '#64748b', lineHeight: '1.5' }}>
                    A tube-shaped mitochondrion transforms into a chain of spheres — like beads on a string.
                  </div>
                </div>

                <div style={{ padding: '8px 10px', background: '#dbeafe', borderRadius: '8px', marginBottom: '14px', fontSize: '10px', color: '#1e40af' }}>
                  💡 <strong>Interactive:</strong> Click{' '}
                  <Term color="#22c55e" type="class1" setHovered={setHoveredTerm} setViewMode={setViewMode} viewTarget="class1">Class I</Term> or{' '}
                  <Term color="#3b82f6" type="class2" setHovered={setHoveredTerm} setViewMode={setViewMode} viewTarget="class2">Class II</Term> to switch views. Hover underlined terms for definitions.
                </div>

                <div style={{ fontSize: '12px', color: '#374151', lineHeight: '1.7' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#15803d', marginBottom: '6px' }}>🧪 CLASS I: CALCIUM (~70%)</div>
                  <div style={{ padding: '10px', background: '#f0fdf4', borderRadius: '8px', marginBottom: '10px', fontSize: '11px' }}>
                    <strong>Watch the animation to see:</strong><br/>
                    1. <Term color="#22c55e" type="calcium" setHovered={setHoveredTerm} tooltip="Green Ca²⁺ particles floating outside, then streaming in">Ca²⁺ ions</Term> floating outside<br/>
                    2. Ions enter through <DefTerm term="MCU">MCU channel</DefTerm><br/>
                    3. Water follows → matrix <span style={{color:'#f59e0b', fontWeight:'600'}}>swells</span><br/>
                    4. Tubule <span style={{color:'#ef4444', fontWeight:'600'}}>shrinks</span> (volume conserved)<br/>
                    5. Tension rises → <span style={{color:'#f59e0b', fontWeight:'600'}}>pearls form!</span>
                  </div>
                  <p style={{ margin: '0 0 14px 0', fontSize: '11px', color: '#64748b' }}>
                    Identified by <strong>decreasing tubule length</strong> during pearling. Blocked by <strong>Ru360</strong> (MCU inhibitor) or <strong>EGTA</strong> (Ca²⁺ chelator). See <FigureLink fig="1H">Fig. 1H</FigureLink> for Ca²⁺ trace, <FigureLink fig="1J">Fig. 1J</FigureLink> for quantification.
                  </p>

                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#1d4ed8', marginBottom: '6px' }}>⚙️ CLASS II: MOTORS (~30%)</div>
                  <div style={{ padding: '10px', background: '#eff6ff', borderRadius: '8px', marginBottom: '10px', fontSize: '11px' }}>
                    <strong>Watch the animation to see:</strong><br/>
                    1. <Term color="#3b82f6" type="motors" setHovered={setHoveredTerm} tooltip="Blue motor boxes pulling in opposite directions">Motor proteins</Term> attach<br/>
                    2. Pull in <span style={{color:'#f59e0b', fontWeight:'600'}}>opposite directions</span><br/>
                    3. Tubule <span style={{color:'#f59e0b', fontWeight:'600'}}>stretches</span> like taffy<br/>
                    4. Tension → <span style={{color:'#8b5cf6', fontWeight:'600'}}>pearls form!</span>
                  </div>
                  <p style={{ margin: '0 0 14px 0', fontSize: '11px', color: '#64748b' }}>
                    Identified by <strong>increasing tubule length</strong> during pearling. Requires <DefTerm term="kinesin">kinesin</DefTerm> and <DefTerm term="dynein">dynein</DefTerm> motors connected via <DefTerm term="MIRO">MIRO</DefTerm>/<DefTerm term="TRAK">TRAK</DefTerm>. Blocked by <strong>Ciliobrevin D</strong>. See <FigureLink fig="1I">Fig. 1I</FigureLink> for length trace.
                  </p>

                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#7c3aed', marginBottom: '6px' }}>📐 THE PEARLING THRESHOLD</div>
                  <div style={{ padding: '10px', background: '#faf5ff', borderRadius: '8px', marginBottom: '14px', textAlign: 'center' }}>
                    <Equation explanation="When membrane tension (σ) exceeds bending rigidity (κ, ~20 kT) divided by radius squared (R, 100-200nm), the tubule becomes unstable and pearls form">
                      <span style={{ fontSize: '15px' }}>σ {'>'} κ/R²</span>
                    </Equation>
                    <div style={{ fontSize: '10px', color: '#6d28d9', marginTop: '6px' }}>
                      tension {'>'} stiffness ÷ radius²
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
                    <div style={{ flex: 1, padding: '8px', background: '#f0fdf4', borderRadius: '8px', fontSize: '10px', textAlign: 'center', cursor: 'pointer', border: '2px solid transparent', transition: 'all 0.2s' }}
                      onClick={() => setViewMode('class1')}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#22c55e'; setHoveredTerm('class1') }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'transparent'; setHoveredTerm(null) }}>
                      <strong style={{ color: '#15803d' }}>Class I path:</strong><br/>Shrinks R → lowers threshold
                    </div>
                    <div style={{ flex: 1, padding: '8px', background: '#eff6ff', borderRadius: '8px', fontSize: '10px', textAlign: 'center', cursor: 'pointer', border: '2px solid transparent', transition: 'all 0.2s' }}
                      onClick={() => setViewMode('class2')}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#3b82f6'; setHoveredTerm('class2') }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'transparent'; setHoveredTerm(null) }}>
                      <strong style={{ color: '#1d4ed8' }}>Class II path:</strong><br/>Raises σ → exceeds threshold
                    </div>
                  </div>

                  <div style={{ padding: '12px', background: '#ecfdf5', borderRadius: '8px', borderLeft: '4px solid #22c55e' }}>
                    <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '4px' }}>📌 KEY INSIGHT</div>
                    <div style={{ fontSize: '11px', color: '#166534', lineHeight: '1.5' }}>
                      Same result, different paths! Class I <strong>shrinks</strong>, Class II <strong>stretches</strong> — both increase tension until pearling occurs. Final morphology is <strong>identical</strong>: <Term color="#166534" type="pearls" setHovered={setHoveredTerm} tooltip="The bead-like structures that form">320-480nm pearls</Term> spaced 0.8-1.3μm apart (<FigureLink fig="1L">Fig. 1L</FigureLink>).
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '14px', padding: '10px', background: '#f8fafc', borderRadius: '6px', fontSize: '10px', color: '#64748b', borderLeft: '3px solid #3b82f6' }}>
                  <strong>Source:</strong> Sturm et al., Mol Biol Cell (2025) — <a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6' }}>Read full paper →</a>
                </div>
              </div>
            )}

            {/* DATA TAB */}
            {infoTab === 'data' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>📊 Quantitative Comparison</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '14px' }}>Data from <FigureLink fig="1J">Fig. 1J-K</FigureLink></div>
                
                <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse', marginBottom: '16px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                      <th style={{ textAlign: 'left', padding: '6px 4px', color: '#64748b' }}>Parameter</th>
                      <th style={{ textAlign: 'center', padding: '6px 4px', color: '#22c55e', cursor: 'pointer' }} onClick={() => setViewMode('class1')}>Class I ▶</th>
                      <th style={{ textAlign: 'center', padding: '6px 4px', color: '#3b82f6', cursor: 'pointer' }} onClick={() => setViewMode('class2')}>Class II ▶</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['Frequency', '~70%', '~30%'],
                      ['Trigger', 'Ca²⁺ influx', 'Motor forces'],
                      ['Tubule length', '↓ Decreases', '↑ Increases'],
                      ['Duration', '5-15 sec', '15-60 sec'],
                      ['Pearl diameter', '320-480nm', '320-480nm'],
                      ['Pearl spacing', '0.8-1.3μm', '0.8-1.3μm'],
                      ['Blocker', 'Ru360, EGTA', 'Ciliobrevin D'],
                      ['Mechanism', 'Lowers R', 'Raises σ']
                    ].map(([p, c1, c2], i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '5px 4px', color: '#64748b' }}>{p}</td>
                        <td style={{ padding: '5px 4px', textAlign: 'center', fontWeight: '500', color: '#15803d' }}>{c1}</td>
                        <td style={{ padding: '5px 4px', textAlign: 'center', fontWeight: '500', color: '#1d4ed8' }}>{c2}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                <div style={{ padding: '12px', background: '#fef3c7', borderRadius: '8px', borderLeft: '4px solid #f59e0b' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#92400e', marginBottom: '4px' }}>🎯 CONVERGENT MORPHOLOGY</div>
                  <div style={{ fontSize: '11px', color: '#92400e', lineHeight: '1.5' }}>
                    Different triggers, different kinetics, but <strong>identical final structures</strong>. The physics of membrane tension determines the outcome, not the biology that caused it.
                  </div>
                </div>
              </div>
            )}

            {/* LEGEND TAB */}
            {infoTab === 'legend' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '14px' }}>🔍 Visual Guide</div>
                
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>CLASS I ELEMENTS</div>
                  <div style={{ fontSize: '11px', color: '#374151', lineHeight: '2' }}>
                    <div><strong style={{color:'#22c55e'}}>Green Ca²⁺ particles:</strong> Calcium ions (float → enter)</div>
                    <div><strong style={{color:'#60a5fa'}}>Blue droplets:</strong> Water following calcium</div>
                    <div><strong style={{color:'#f59e0b'}}>↑↓ arrows:</strong> Matrix swelling</div>
                    <div><strong style={{color:'#ef4444'}}>→← arrows:</strong> Length shrinking</div>
                    <div><strong style={{color:'#f59e0b'}}>Orange pearls:</strong> Final Class I pearls</div>
                  </div>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>CLASS II ELEMENTS</div>
                  <div style={{ fontSize: '11px', color: '#374151', lineHeight: '2' }}>
                    <div><strong style={{color:'#3b82f6'}}>Blue Motor boxes:</strong> Kinesin/dynein proteins</div>
                    <div><strong style={{color:'#3b82f6'}}>← pull / pull →:</strong> Force direction</div>
                    <div><strong style={{color:'#cbd5e1'}}>Dashed line:</strong> Microtubule track</div>
                    <div><strong style={{color:'#f59e0b'}}>←→ arrows:</strong> Stretching</div>
                    <div><strong style={{color:'#8b5cf6'}}>Purple pearls:</strong> Final Class II pearls</div>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>COMMON ELEMENTS</div>
                  <div style={{ fontSize: '11px', color: '#374151', lineHeight: '2' }}>
                    <div><strong>Phase label:</strong> Current step in process</div>
                    <div><strong>Length bar:</strong> Tubule size in nm</div>
                    <div><strong>Dashed ellipses:</strong> Cristae (internal folds)</div>
                  </div>
                </div>
              </div>
            )}

            {/* INFO TAB */}
            {infoTab === 'info' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '14px' }}>🔬 Molecular Details</div>
                
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#15803d', marginBottom: '6px' }}>CLASS I MACHINERY</div>
                  <div style={{ fontSize: '11px', color: '#374151', lineHeight: '1.8', marginLeft: '8px' }}>
                    • <DefTerm term="MCU">MCU</DefTerm> — calcium channel (main entry)<br/>
                    • <DefTerm term="MICU">MICU1/2</DefTerm> — gatekeepers (set threshold)<br/>
                    • <DefTerm term="EMRE">EMRE</DefTerm> — essential for channel function
                  </div>
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#1d4ed8', marginBottom: '6px' }}>CLASS II MACHINERY</div>
                  <div style={{ fontSize: '11px', color: '#374151', lineHeight: '1.8', marginLeft: '8px' }}>
                    • <DefTerm term="kinesin">Kinesin (KIF5)</DefTerm> — plus-end motor<br/>
                    • <DefTerm term="dynein">Dynein</DefTerm> — minus-end motor<br/>
                    • <DefTerm term="MIRO">MIRO1/2</DefTerm> — OMM receptor<br/>
                    • <DefTerm term="TRAK">TRAK1/2</DefTerm> — motor adaptor
                  </div>
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', marginBottom: '6px' }}>EXPERIMENTAL INDUCTION</div>
                  <div style={{ fontSize: '11px', color: '#374151', lineHeight: '1.8', marginLeft: '8px' }}>
                    • <strong style={{color:'#15803d'}}>Class I:</strong> Histamine, ATP, ionomycin<br/>
                    • <strong style={{color:'#1d4ed8'}}>Class II:</strong> Nocodazole washout
                  </div>
                </div>

                <div style={{ padding: '10px', background: '#f0fdf4', borderRadius: '8px', borderLeft: '3px solid #22c55e' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '4px' }}>🔬 KEY DIAGNOSTIC</div>
                  <div style={{ fontSize: '11px', color: '#166534' }}>
                    Watch tubule length: <strong>shrinks</strong> = Class I, <strong>stretches</strong> = Class II
                  </div>
                </div>
              </div>
            )}

            {/* Q&A TAB */}
            {infoTab === 'qa' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '14px' }}>❓ Frequently Asked Questions</div>
                {[
                  { q: "Why does calcium make the tubule shrink?", a: "Water follows Ca²⁺ into the matrix (osmosis), causing it to swell in diameter. Since volume is conserved, the length must decrease — like squeezing a water balloon in the middle.", term: 'calcium' },
                  { q: "What exactly are motor proteins?", a: "Molecular machines that 'walk' along microtubule tracks. Kinesin walks toward the cell edge (+ end), dynein toward the center (- end). When both pull on the same mitochondrion, it stretches.", term: 'motors' },
                  { q: "Why do both classes make identical pearls?", a: "Once membrane tension exceeds the threshold (σ > κ/R²), physics takes over. The pearl size and spacing are determined by membrane properties, not by what caused the tension.", term: 'pearls' },
                  { q: "Can you selectively block one class?", a: "Yes! Ru360 blocks the MCU channel (stops Class I). Ciliobrevin D blocks dynein (stops Class II). This is how the two classes were distinguished.", term: null },
                  { q: "Is pearling reversible?", a: "Yes! Pearled mitochondria can return to tubular form once the trigger is removed. This suggests pearling may be a protective response rather than damage.", term: null }
                ].map((item, i) => (
                  <div key={i} style={{ marginBottom: '12px', padding: '12px', background: '#f8fafc', borderRadius: '8px', cursor: item.term ? 'pointer' : 'default' }}
                    onMouseEnter={() => item.term && setHoveredTerm(item.term)}
                    onMouseLeave={() => setHoveredTerm(null)}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#1e293b', marginBottom: '6px' }}>Q: {item.q}</div>
                    <div style={{ fontSize: '11px', color: '#64748b', lineHeight: '1.6' }}>A: {item.a}</div>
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
