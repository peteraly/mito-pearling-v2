import { useState, useMemo, useEffect, useRef, Component } from 'react'
import { validateVizSpec, sanitizeVizSpec, VizTypes } from '../../lib/vizSchema'
import { SourceTrace, SourceList } from '../viz/SourceTrace'
import { EquationSandbox, RayleighPlateauSandbox } from '../viz/primitives/EquationSandbox'
import { ProcessFlow } from '../viz/primitives/ProcessFlow'
import { ComparisonToggle } from '../viz/primitives/ComparisonToggle'
import { StructureDiagram } from '../viz/renderers/StructureDiagram'
import { StructureDiagramSVG } from '../viz/renderers/StructureDiagramSVG'
import { MechanismAnimation } from '../viz/renderers/MechanismAnimation'
import { GenericVisualization } from '../viz/renderers/GenericVisualization'
import { GuidedExploration } from '../viz/GuidedExploration'
import { PanelFeedbackBar, feedbackStore } from '../viz/UserFeedback'
import { VerificationBadge } from '../viz/VerificationBadge'

/**
 * Error boundary to catch rendering crashes
 */
class PanelErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Panel render error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 bg-red-50 rounded-2xl border border-red-200">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xl">💥</span>
            <span className="text-sm font-semibold text-red-800">Panel crashed during render</span>
          </div>
          <div className="text-xs text-red-700 mb-2">
            {this.state.error?.message || 'Unknown render error'}
          </div>
          {this.props.onRegenerate && (
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null })
                this.props.onRegenerate()
              }}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg text-xs font-semibold hover:bg-blue-600 transition-colors"
            >
              🔄 Regenerate Panel
            </button>
          )}
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================================
// VISUALIZATION COMPONENTS
// ============================================================================

/**
 * Cell Diagram - Interactive biological structure visualization
 */
const CellDiagramViz = ({ data, color, complexity }) => {
  const [activeElement, setActiveElement] = useState(null)
  const [showLabels, setShowLabels] = useState(complexity !== 'simple')

  const structures = data?.structures || [
    { id: 'membrane', label: 'Outer Membrane', color: '#3b82f6', description: 'Protective outer layer' },
    { id: 'inner', label: 'Inner Structure', color: '#22c55e', description: 'Core functional region' },
    { id: 'component', label: 'Component', color: '#f59e0b', description: 'Key element' }
  ]

  return (
    <div className="relative w-full" style={{ minHeight: '200px' }}>
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <linearGradient id="membraneGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
            <stop offset="100%" stopColor={color} stopOpacity="0.1"/>
          </linearGradient>
        </defs>

        {/* Outer membrane - ellipse */}
        <ellipse
          cx="200" cy="100" rx="180" ry="80"
          fill="url(#membraneGradient)"
          stroke={color}
          strokeWidth="3"
          className="cursor-pointer transition-all duration-300"
          style={{
            filter: activeElement === 'membrane' ? 'url(#glow)' : 'none',
            opacity: activeElement && activeElement !== 'membrane' ? 0.5 : 1
          }}
          onMouseEnter={() => setActiveElement('membrane')}
          onMouseLeave={() => setActiveElement(null)}
        />

        {/* Inner membrane */}
        <ellipse
          cx="200" cy="100" rx="140" ry="55"
          fill="none"
          stroke="#22c55e"
          strokeWidth="2"
          strokeDasharray="8,4"
          className="cursor-pointer transition-all duration-300"
          style={{
            opacity: activeElement && activeElement !== 'inner' ? 0.5 : 1
          }}
          onMouseEnter={() => setActiveElement('inner')}
          onMouseLeave={() => setActiveElement(null)}
        />

        {/* Internal structures - cristae-like folds */}
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={`M ${100 + i * 50} 70 Q ${115 + i * 50} 100 ${100 + i * 50} 130`}
            fill="none"
            stroke="#22c55e"
            strokeWidth="2"
            className="transition-all duration-300"
            style={{
              opacity: activeElement && activeElement !== 'cristae' ? 0.5 : 1
            }}
            onMouseEnter={() => setActiveElement('cristae')}
            onMouseLeave={() => setActiveElement(null)}
          />
        ))}

        {/* Molecular components */}
        {[
          { cx: 150, cy: 90, r: 8, color: '#ef4444', label: 'Ion' },
          { cx: 180, cy: 110, r: 6, color: '#f59e0b', label: 'Protein' },
          { cx: 220, cy: 85, r: 10, color: '#8b5cf6', label: 'Complex' },
          { cx: 250, cy: 115, r: 7, color: '#ef4444', label: 'Ion' },
          { cx: 280, cy: 95, r: 5, color: '#f59e0b', label: 'Protein' }
        ].map((mol, i) => (
          <g key={i}>
            <circle
              cx={mol.cx} cy={mol.cy} r={mol.r}
              fill={mol.color}
              className="cursor-pointer transition-all duration-300"
              style={{
                animation: 'pulse 2s infinite',
                animationDelay: `${i * 0.3}s`,
                filter: activeElement === `mol-${i}` ? 'url(#glow)' : 'none'
              }}
              onMouseEnter={() => setActiveElement(`mol-${i}`)}
              onMouseLeave={() => setActiveElement(null)}
            />
            {showLabels && complexity === 'expert' && (
              <text x={mol.cx} y={mol.cy - mol.r - 5} fontSize="8" textAnchor="middle" fill="#64748b">
                {mol.label}
              </text>
            )}
          </g>
        ))}

        {/* Labels for standard/expert */}
        {showLabels && (
          <>
            <text x="200" y="25" fontSize="10" textAnchor="middle" fill={color} fontWeight="600">
              Outer Membrane
            </text>
            <text x="200" y="175" fontSize="10" textAnchor="middle" fill="#22c55e" fontWeight="600">
              Inner Structure
            </text>
          </>
        )}
      </svg>

      {/* Tooltip */}
      {activeElement && (
        <div className="absolute bottom-2 left-2 right-2 bg-gray-800/90 text-white text-xs p-2 rounded shadow-lg">
          <span className="font-semibold">
            {activeElement === 'membrane' && 'Outer Membrane: Protective boundary layer'}
            {activeElement === 'inner' && 'Inner Structure: Core functional region'}
            {activeElement === 'cristae' && 'Internal Folds: Increase surface area for reactions'}
            {activeElement?.startsWith('mol-') && 'Molecular Component: Active in cellular processes'}
          </span>
        </div>
      )}

      {/* Toggle labels button */}
      <button
        onClick={() => setShowLabels(!showLabels)}
        className="absolute top-2 right-2 px-2 py-1 bg-gray-700/80 text-white text-xs rounded hover:bg-gray-600 transition-colors"
      >
        {showLabels ? 'Hide' : 'Show'} Labels
      </button>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.1); }
        }
      `}</style>
    </div>
  )
}

/**
 * Molecular Animation - Animated process visualization
 */
const MolecularAnimationViz = ({ data, color, complexity }) => {
  const [isPlaying, setIsPlaying] = useState(true)
  const [currentFrame, setCurrentFrame] = useState(0)
  const [speed, setSpeed] = useState(1)

  const frames = data?.frames || ['Initial', 'Transition', 'Final']
  const duration = (data?.duration || 3000) / speed

  useEffect(() => {
    if (!isPlaying) return

    const interval = setInterval(() => {
      setCurrentFrame(prev => (prev + 1) % frames.length)
    }, duration / frames.length)

    return () => clearInterval(interval)
  }, [isPlaying, frames.length, duration])

  // Animation positions for molecules
  const getMoleculePosition = (frame, index) => {
    const baseX = 50 + index * 100
    const baseY = 100
    const progress = frame / (frames.length - 1)

    return {
      x: baseX + Math.sin(progress * Math.PI * 2) * 20,
      y: baseY + Math.cos(progress * Math.PI) * 30 * (index % 2 === 0 ? 1 : -1),
      scale: 0.8 + progress * 0.4,
      opacity: 0.5 + progress * 0.5
    }
  }

  return (
    <div className="relative w-full" style={{ minHeight: '220px' }}>
      <svg viewBox="0 0 400 180" className="w-full h-full">
        <defs>
          <filter id="animGlow">
            <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Background gradient */}
        <rect x="0" y="0" width="400" height="180" fill="#1f2937" rx="8"/>

        {/* Animated molecules */}
        {[0, 1, 2, 3].map((i) => {
          const pos = getMoleculePosition(currentFrame, i)
          const colors = ['#3b82f6', '#22c55e', '#ef4444', '#f59e0b']
          return (
            <g key={i} style={{ transition: 'all 0.5s ease-out' }}>
              <circle
                cx={pos.x}
                cy={pos.y}
                r={12 * pos.scale}
                fill={colors[i]}
                opacity={pos.opacity}
                filter="url(#animGlow)"
              />
              {/* Electron cloud effect */}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={20 * pos.scale}
                fill="none"
                stroke={colors[i]}
                strokeWidth="1"
                opacity={pos.opacity * 0.3}
                strokeDasharray="4,4"
              />
            </g>
          )
        })}

        {/* Connection lines */}
        {[0, 1, 2].map((i) => {
          const pos1 = getMoleculePosition(currentFrame, i)
          const pos2 = getMoleculePosition(currentFrame, i + 1)
          return (
            <line
              key={i}
              x1={pos1.x}
              y1={pos1.y}
              x2={pos2.x}
              y2={pos2.y}
              stroke="#64748b"
              strokeWidth="1"
              strokeDasharray="4,4"
              opacity={0.5}
              style={{ transition: 'all 0.5s ease-out' }}
            />
          )
        })}

        {/* Frame indicator */}
        <text x="200" y="165" fontSize="10" textAnchor="middle" fill="#94a3b8">
          {frames[currentFrame]}
        </text>
      </svg>

      {/* Controls */}
      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between bg-gray-800/80 rounded p-2">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
            isPlaying ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
          }`}
        >
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Speed:</span>
          {[0.5, 1, 2].map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`px-2 py-1 rounded text-xs ${
                speed === s ? 'bg-blue-500 text-white' : 'bg-gray-700 text-gray-300'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>

        {/* Progress dots */}
        <div className="flex gap-1">
          {frames.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-colors ${
                i === currentFrame ? 'bg-blue-500' : 'bg-gray-600'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * Pathway Diagram - Biochemical pathway visualization
 */
const PathwayDiagramViz = ({ data, color, complexity }) => {
  const [activeNode, setActiveNode] = useState(null)
  const [highlightPath, setHighlightPath] = useState(false)

  const nodes = data?.nodes || [
    { id: 'input', label: 'Input', x: 50, y: 100, description: 'Starting substrate' },
    { id: 'enzyme1', label: 'Enzyme A', x: 150, y: 60, description: 'First catalytic step' },
    { id: 'enzyme2', label: 'Enzyme B', x: 150, y: 140, description: 'Alternative pathway' },
    { id: 'intermediate', label: 'Intermediate', x: 250, y: 100, description: 'Transition state' },
    { id: 'output', label: 'Product', x: 350, y: 100, description: 'Final product' }
  ]

  const edges = data?.edges || [
    { from: 'input', to: 'enzyme1' },
    { from: 'input', to: 'enzyme2' },
    { from: 'enzyme1', to: 'intermediate' },
    { from: 'enzyme2', to: 'intermediate' },
    { from: 'intermediate', to: 'output' }
  ]

  const getNodeById = (id) => nodes.find(n => n.id === id)

  return (
    <div className="relative w-full" style={{ minHeight: '200px' }}>
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill={highlightPath ? '#22c55e' : '#64748b'} />
          </marker>
        </defs>

        {/* Edges */}
        {edges.map((edge, i) => {
          const from = getNodeById(edge.from)
          const to = getNodeById(edge.to)
          if (!from || !to) return null

          const isHighlighted = highlightPath || activeNode === edge.from || activeNode === edge.to

          return (
            <line
              key={i}
              x1={from.x + 30}
              y1={from.y}
              x2={to.x - 30}
              y2={to.y}
              stroke={isHighlighted ? '#22c55e' : '#64748b'}
              strokeWidth={isHighlighted ? 3 : 2}
              markerEnd="url(#arrowhead)"
              className="transition-all duration-300"
            />
          )
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const isActive = activeNode === node.id
          const nodeColor = node.id === 'input' ? '#3b82f6' :
                           node.id === 'output' ? '#22c55e' :
                           node.id.includes('enzyme') ? '#f59e0b' : '#8b5cf6'

          return (
            <g key={node.id}>
              <rect
                x={node.x - 30}
                y={node.y - 20}
                width="60"
                height="40"
                rx="8"
                fill={isActive ? nodeColor : `${nodeColor}30`}
                stroke={nodeColor}
                strokeWidth={isActive ? 3 : 2}
                className="cursor-pointer transition-all duration-300"
                onMouseEnter={() => setActiveNode(node.id)}
                onMouseLeave={() => setActiveNode(null)}
              />
              <text
                x={node.x}
                y={node.y + 4}
                fontSize="10"
                textAnchor="middle"
                fill={isActive ? 'white' : nodeColor}
                fontWeight="600"
                pointerEvents="none"
              >
                {node.label}
              </text>
            </g>
          )
        })}
      </svg>

      {/* Highlight toggle */}
      <button
        onClick={() => setHighlightPath(!highlightPath)}
        className={`absolute top-2 right-2 px-2 py-1 text-xs rounded transition-colors ${
          highlightPath ? 'bg-green-500 text-white' : 'bg-gray-700 text-gray-300'
        }`}
      >
        {highlightPath ? '✓ Path Highlighted' : 'Highlight Path'}
      </button>

      {/* Tooltip */}
      {activeNode && (
        <div className="absolute bottom-2 left-2 right-2 bg-gray-800/90 text-white text-xs p-2 rounded">
          <span className="font-semibold">{getNodeById(activeNode)?.label}: </span>
          {getNodeById(activeNode)?.description}
        </div>
      )}
    </div>
  )
}

/**
 * Parameter Explorer - Interactive sliders for mathematical relationships
 */
const ParameterExplorerViz = ({ data, color, complexity }) => {
  const [params, setParams] = useState(() => {
    const initial = {}
    ;(data?.parameters || [
      { name: 'σ (Surface Tension)', min: 0, max: 100, default: 50, unit: 'mN/m' },
      { name: 'κ (Bending Rigidity)', min: 0, max: 100, default: 30, unit: 'pN·nm' },
      { name: 'R (Tube Radius)', min: 10, max: 100, default: 50, unit: 'nm' }
    ]).forEach(p => {
      initial[p.name] = p.default
    })
    return initial
  })

  const parameters = data?.parameters || [
    { name: 'σ (Surface Tension)', min: 0, max: 100, default: 50, unit: 'mN/m' },
    { name: 'κ (Bending Rigidity)', min: 0, max: 100, default: 30, unit: 'pN·nm' },
    { name: 'R (Tube Radius)', min: 10, max: 100, default: 50, unit: 'nm' }
  ]

  // Calculate visualization based on parameters
  const sigma = params['σ (Surface Tension)'] || 50
  const kappa = params['κ (Bending Rigidity)'] || 30
  const R = params['R (Tube Radius)'] || 50

  // Rayleigh-Plateau-like instability visualization
  const wavelength = R * 2 * Math.PI * Math.sqrt(1 + kappa / (sigma * R))
  const amplitude = Math.min(R * 0.8, (sigma / 100) * R)

  return (
    <div className="relative w-full" style={{ minHeight: '280px' }}>
      {/* Visualization */}
      <svg viewBox="0 0 400 140" className="w-full" style={{ height: '140px' }}>
        <defs>
          <linearGradient id="tubeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.8"/>
            <stop offset="50%" stopColor={color} stopOpacity="0.3"/>
            <stop offset="100%" stopColor={color} stopOpacity="0.8"/>
          </linearGradient>
        </defs>

        {/* Membrane tube with pearling */}
        <path
          d={`
            M 20 ${70 - R/2}
            ${Array.from({ length: 20 }, (_, i) => {
              const x = 20 + i * 18
              const pearling = Math.sin(i * Math.PI / 3) * amplitude * (sigma / 100)
              return `Q ${x + 9} ${70 - R/2 - pearling} ${x + 18} ${70 - R/2}`
            }).join(' ')}
            L 380 ${70 + R/2}
            ${Array.from({ length: 20 }, (_, i) => {
              const x = 380 - i * 18
              const pearling = Math.sin((19-i) * Math.PI / 3) * amplitude * (sigma / 100)
              return `Q ${x - 9} ${70 + R/2 + pearling} ${x - 18} ${70 + R/2}`
            }).join(' ')}
            Z
          `}
          fill="url(#tubeGradient)"
          stroke={color}
          strokeWidth="2"
        />

        {/* Wavelength indicator */}
        {complexity !== 'simple' && (
          <>
            <line x1="100" y1="120" x2={100 + wavelength} y2="120" stroke="#f59e0b" strokeWidth="2"/>
            <line x1="100" y1="115" x2="100" y2="125" stroke="#f59e0b" strokeWidth="2"/>
            <line x1={100 + wavelength} y1="115" x2={100 + wavelength} y2="125" stroke="#f59e0b" strokeWidth="2"/>
            <text x={100 + wavelength/2} y="135" fontSize="10" textAnchor="middle" fill="#f59e0b">
              λ = {wavelength.toFixed(1)} nm
            </text>
          </>
        )}
      </svg>

      {/* Sliders */}
      <div className="px-4 py-2 space-y-3">
        {parameters.map((param) => (
          <div key={param.name} className="flex items-center gap-3">
            <span className="text-xs text-gray-400 w-32 truncate">{param.name}</span>
            <input
              type="range"
              min={param.min}
              max={param.max}
              value={params[param.name]}
              onChange={(e) => setParams(prev => ({ ...prev, [param.name]: Number(e.target.value) }))}
              className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, ${color} 0%, ${color} ${((params[param.name] - param.min) / (param.max - param.min)) * 100}%, #374151 ${((params[param.name] - param.min) / (param.max - param.min)) * 100}%, #374151 100%)`
              }}
            />
            <span className="text-xs font-mono text-white w-16 text-right">
              {params[param.name]} {param.unit}
            </span>
          </div>
        ))}
      </div>

      {/* Equation display for expert mode */}
      {complexity === 'expert' && (
        <div className="mx-4 mt-2 p-2 bg-gray-800 rounded text-xs font-mono text-gray-300 text-center">
          λ = 2πR√(1 + κ/σR) = 2π × {R} × √(1 + {kappa}/{sigma} × {R}) = {wavelength.toFixed(2)} nm
        </div>
      )}
    </div>
  )
}

/**
 * Before/After Comparison - Slider-based comparison
 */
const BeforeAfterViz = ({ data, color, complexity }) => {
  const [sliderPosition, setSliderPosition] = useState(50)
  const containerRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  const before = data?.before || { label: 'Before', description: 'Initial state', color: '#3b82f6' }
  const after = data?.after || { label: 'After', description: 'Final state', color: '#22c55e' }

  const handleMouseMove = (e) => {
    if (!isDragging || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100))
    setSliderPosition(percentage)
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full cursor-ew-resize select-none"
      style={{ minHeight: '200px' }}
      onMouseMove={handleMouseMove}
      onMouseUp={() => setIsDragging(false)}
      onMouseLeave={() => setIsDragging(false)}
    >
      <svg viewBox="0 0 400 180" className="w-full h-full">
        {/* Before state (left) */}
        <g clipPath="url(#beforeClip)">
          <rect x="0" y="0" width="400" height="180" fill="#1e3a5f"/>
          {/* Before visualization - scattered/disordered */}
          {[...Array(12)].map((_, i) => (
            <circle
              key={`before-${i}`}
              cx={30 + (i % 4) * 100 + Math.random() * 40}
              cy={40 + Math.floor(i / 4) * 50 + Math.random() * 20}
              r={8 + Math.random() * 6}
              fill={before.color || '#3b82f6'}
              opacity={0.6 + Math.random() * 0.4}
            />
          ))}
          <text x="60" y="170" fontSize="12" fill="white" fontWeight="600">{before.label}</text>
        </g>

        {/* After state (right) */}
        <g clipPath="url(#afterClip)">
          <rect x="0" y="0" width="400" height="180" fill="#1a3d2e"/>
          {/* After visualization - organized/aligned */}
          {[...Array(12)].map((_, i) => (
            <circle
              key={`after-${i}`}
              cx={30 + (i % 4) * 100}
              cy={40 + Math.floor(i / 4) * 50}
              r={12}
              fill={after.color || '#22c55e'}
              opacity={0.8}
            />
          ))}
          <text x="340" y="170" fontSize="12" fill="white" fontWeight="600" textAnchor="end">{after.label}</text>
        </g>

        {/* Clip paths */}
        <defs>
          <clipPath id="beforeClip">
            <rect x="0" y="0" width={sliderPosition * 4} height="180"/>
          </clipPath>
          <clipPath id="afterClip">
            <rect x={sliderPosition * 4} y="0" width={400 - sliderPosition * 4} height="180"/>
          </clipPath>
        </defs>

        {/* Slider line */}
        <line
          x1={sliderPosition * 4}
          y1="0"
          x2={sliderPosition * 4}
          y2="180"
          stroke="white"
          strokeWidth="3"
        />

        {/* Slider handle */}
        <circle
          cx={sliderPosition * 4}
          cy="90"
          r="12"
          fill="white"
          stroke={color}
          strokeWidth="3"
          className="cursor-ew-resize"
          onMouseDown={() => setIsDragging(true)}
        />

        {/* Arrows on handle */}
        <text
          x={sliderPosition * 4}
          y="94"
          fontSize="12"
          textAnchor="middle"
          fill={color}
          fontWeight="bold"
          pointerEvents="none"
        >
          ⟷
        </text>
      </svg>

      {/* Labels */}
      <div className="absolute bottom-2 left-2 right-2 flex justify-between text-xs">
        <span className="bg-blue-500/80 text-white px-2 py-1 rounded">{before.description}</span>
        <span className="bg-green-500/80 text-white px-2 py-1 rounded">{after.description}</span>
      </div>
    </div>
  )
}

/**
 * Recovery Curve - FRAP-style dynamic visualization
 */
const RecoveryCurveViz = ({ data, color, complexity }) => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)

  const timepoints = data?.timepoints || [0, 1, 2, 3, 4, 5, 6, 7, 8]
  const values = data?.values || [100, 15, 25, 40, 55, 68, 78, 85, 90]
  const halfTime = data?.halfTime || 2.5

  useEffect(() => {
    if (!isPlaying) return

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          setIsPlaying(false)
          return 0
        }
        return prev + 2
      })
    }, 50)

    return () => clearInterval(interval)
  }, [isPlaying])

  const currentTimeIndex = Math.floor((progress / 100) * (timepoints.length - 1))
  const maxValue = Math.max(...values)
  const minValue = Math.min(...values)

  return (
    <div className="relative w-full" style={{ minHeight: '220px' }}>
      <svg viewBox="0 0 400 160" className="w-full" style={{ height: '160px' }}>
        {/* Grid */}
        {[0, 25, 50, 75, 100].map((pct) => (
          <g key={pct}>
            <line
              x1="50" y1={140 - pct * 1.2}
              x2="380" y2={140 - pct * 1.2}
              stroke="#374151"
              strokeWidth="1"
            />
            <text x="45" y={144 - pct * 1.2} fontSize="8" textAnchor="end" fill="#64748b">
              {pct}%
            </text>
          </g>
        ))}

        {/* Bleach indicator */}
        <rect x="70" y="20" width="30" height="120" fill="#ef4444" opacity="0.2"/>
        <text x="85" y="15" fontSize="8" textAnchor="middle" fill="#ef4444">Bleach</text>

        {/* Recovery curve */}
        <path
          d={`M ${50 + timepoints[0] * 40} ${140 - ((values[0] - minValue) / (maxValue - minValue)) * 120}
              ${timepoints.slice(1).map((t, i) => {
                const x = 50 + t * 40
                const y = 140 - ((values[i + 1] - minValue) / (maxValue - minValue)) * 120
                return `L ${x} ${y}`
              }).join(' ')}`}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={progress < 100 ? `${progress * 4} 1000` : 'none'}
        />

        {/* Data points */}
        {timepoints.map((t, i) => {
          const x = 50 + t * 40
          const y = 140 - ((values[i] - minValue) / (maxValue - minValue)) * 120
          const isReached = i <= currentTimeIndex

          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={isReached ? 5 : 3}
              fill={isReached ? color : '#374151'}
              className="transition-all duration-200"
            />
          )
        })}

        {/* Half-time indicator */}
        {complexity !== 'simple' && (
          <>
            <line
              x1={50 + halfTime * 40}
              y1="20"
              x2={50 + halfTime * 40}
              y2="140"
              stroke="#f59e0b"
              strokeWidth="2"
              strokeDasharray="4,4"
            />
            <text
              x={50 + halfTime * 40}
              y="155"
              fontSize="9"
              textAnchor="middle"
              fill="#f59e0b"
            >
              t½ = {halfTime}s
            </text>
          </>
        )}

        {/* Axes labels */}
        <text x="215" y="155" fontSize="10" textAnchor="middle" fill="#94a3b8">Time (s)</text>
        <text x="15" y="80" fontSize="10" textAnchor="middle" fill="#94a3b8" transform="rotate(-90, 15, 80)">
          Intensity
        </text>
      </svg>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 mt-2">
        <button
          onClick={() => {
            if (progress >= 100) setProgress(0)
            setIsPlaying(!isPlaying)
          }}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
            isPlaying ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
          }`}
        >
          {isPlaying ? '⏸ Pause' : progress >= 100 ? '🔄 Replay' : '▶ Play Recovery'}
        </button>

        <button
          onClick={() => { setProgress(0); setIsPlaying(false) }}
          className="px-4 py-2 bg-gray-700 text-white rounded-lg text-sm"
        >
          Reset
        </button>
      </div>
    </div>
  )
}

/**
 * Network Graph - Interactive node network
 */
const NetworkGraphViz = ({ data, color, complexity }) => {
  const [activeNode, setActiveNode] = useState(null)
  const [hoveredEdge, setHoveredEdge] = useState(null)

  const nodes = data?.nodes || [
    { id: 'A', label: 'Node A', x: 100, y: 50, size: 'large' },
    { id: 'B', label: 'Node B', x: 200, y: 100, size: 'medium' },
    { id: 'C', label: 'Node C', x: 100, y: 150, size: 'medium' },
    { id: 'D', label: 'Node D', x: 300, y: 75, size: 'small' },
    { id: 'E', label: 'Node E', x: 300, y: 125, size: 'small' }
  ]

  const edges = data?.edges || [
    { from: 'A', to: 'B', weight: 3 },
    { from: 'A', to: 'C', weight: 2 },
    { from: 'B', to: 'D', weight: 1 },
    { from: 'B', to: 'E', weight: 2 },
    { from: 'C', to: 'B', weight: 1 }
  ]

  const getNodeById = (id) => nodes.find(n => n.id === id)
  const getNodeSize = (size) => size === 'large' ? 20 : size === 'medium' ? 15 : 10

  const isNodeConnected = (nodeId) => {
    if (!activeNode) return false
    return edges.some(e => (e.from === activeNode && e.to === nodeId) || (e.to === activeNode && e.from === nodeId))
  }

  return (
    <div className="relative w-full" style={{ minHeight: '200px' }}>
      <svg viewBox="0 0 400 200" className="w-full h-full">
        {/* Edges */}
        {edges.map((edge, i) => {
          const from = getNodeById(edge.from)
          const to = getNodeById(edge.to)
          if (!from || !to) return null

          const isHighlighted = activeNode === edge.from || activeNode === edge.to

          return (
            <line
              key={i}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={isHighlighted ? '#22c55e' : '#475569'}
              strokeWidth={isHighlighted ? edge.weight * 2 : edge.weight}
              className="transition-all duration-300 cursor-pointer"
              onMouseEnter={() => setHoveredEdge(edge)}
              onMouseLeave={() => setHoveredEdge(null)}
            />
          )
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const isActive = activeNode === node.id
          const isConnected = isNodeConnected(node.id)
          const size = getNodeSize(node.size)
          const colors = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6']
          const nodeColor = colors[nodes.indexOf(node) % colors.length]

          return (
            <g key={node.id}>
              {/* Glow effect for active */}
              {isActive && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={size + 8}
                  fill={nodeColor}
                  opacity="0.3"
                />
              )}

              <circle
                cx={node.x}
                cy={node.y}
                r={size}
                fill={isActive ? nodeColor : isConnected ? nodeColor : `${nodeColor}80`}
                stroke={nodeColor}
                strokeWidth={isActive ? 3 : 2}
                className="cursor-pointer transition-all duration-300"
                onMouseEnter={() => setActiveNode(node.id)}
                onMouseLeave={() => setActiveNode(null)}
              />

              <text
                x={node.x}
                y={node.y + size + 12}
                fontSize="10"
                textAnchor="middle"
                fill={isActive || isConnected ? 'white' : '#94a3b8'}
                fontWeight={isActive ? '600' : '400'}
              >
                {node.label}
              </text>
            </g>
          )
        })}
      </svg>

      {/* Edge tooltip */}
      {hoveredEdge && (
        <div className="absolute top-2 left-2 bg-gray-800/90 text-white text-xs p-2 rounded">
          <span className="font-semibold">{hoveredEdge.from} → {hoveredEdge.to}</span>
          {complexity !== 'simple' && <span className="ml-2 text-gray-400">Weight: {hoveredEdge.weight}</span>}
        </div>
      )}
    </div>
  )
}

/**
 * Force Simulation - Interactive physics visualization
 */
const ForceSimulationViz = ({ data, color, complexity }) => {
  const [mousePos, setMousePos] = useState({ x: 200, y: 100 })
  const [isInteracting, setIsInteracting] = useState(false)
  const [forceStrength, setForceStrength] = useState(50)

  const handleMouseMove = (e) => {
    if (!isInteracting) return
    const rect = e.currentTarget.getBoundingClientRect()
    setMousePos({
      x: ((e.clientX - rect.left) / rect.width) * 400,
      y: ((e.clientY - rect.top) / rect.height) * 200
    })
  }

  // Calculate membrane deformation based on force position
  const getDeformation = (x, y) => {
    if (!isInteracting) return 0
    const dist = Math.sqrt((x - mousePos.x) ** 2 + (y - mousePos.y) ** 2)
    const maxDist = 100
    const strength = forceStrength / 100
    return Math.max(0, (1 - dist / maxDist)) * 40 * strength
  }

  return (
    <div className="relative w-full" style={{ minHeight: '240px' }}>
      <svg
        viewBox="0 0 400 180"
        className="w-full cursor-crosshair"
        style={{ height: '180px' }}
        onMouseMove={handleMouseMove}
        onMouseDown={() => setIsInteracting(true)}
        onMouseUp={() => setIsInteracting(false)}
        onMouseLeave={() => setIsInteracting(false)}
      >
        <defs>
          <linearGradient id="forceGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.6"/>
            <stop offset="100%" stopColor={color} stopOpacity="0.2"/>
          </linearGradient>
        </defs>

        {/* Membrane surface */}
        <path
          d={`M 20 90
              ${Array.from({ length: 38 }, (_, i) => {
                const x = 20 + i * 10
                const deform = getDeformation(x, 90)
                return `L ${x} ${90 + deform}`
              }).join(' ')}
              L 380 90
              L 380 140
              L 20 140
              Z`}
          fill="url(#forceGradient)"
          stroke={color}
          strokeWidth="2"
        />

        {/* Force indicator */}
        {isInteracting && (
          <>
            {/* Force arrow */}
            <line
              x1={mousePos.x}
              y1={mousePos.y - 30}
              x2={mousePos.x}
              y2={mousePos.y + 10}
              stroke="#ef4444"
              strokeWidth="3"
              markerEnd="url(#forceArrow)"
            />
            <circle
              cx={mousePos.x}
              cy={mousePos.y}
              r="8"
              fill="#ef4444"
              opacity="0.8"
            />

            {/* Probe tip */}
            <polygon
              points={`${mousePos.x},${mousePos.y - 5} ${mousePos.x - 8},${mousePos.y - 25} ${mousePos.x + 8},${mousePos.y - 25}`}
              fill="#64748b"
              stroke="#94a3b8"
              strokeWidth="1"
            />
          </>
        )}

        <defs>
          <marker id="forceArrow" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
            <polygon points="0 0, 6 3, 0 6" fill="#ef4444"/>
          </marker>
        </defs>

        {/* Instructions */}
        {!isInteracting && (
          <text x="200" y="60" fontSize="12" textAnchor="middle" fill="#94a3b8">
            Click and drag to apply force
          </text>
        )}

        {/* Force readout */}
        {isInteracting && complexity !== 'simple' && (
          <text x="20" y="170" fontSize="10" fill="#ef4444">
            Force: {(forceStrength * 0.5).toFixed(1)} nN at ({mousePos.x.toFixed(0)}, {mousePos.y.toFixed(0)})
          </text>
        )}
      </svg>

      {/* Force strength slider */}
      <div className="flex items-center gap-3 px-4 py-2">
        <span className="text-xs text-gray-400">Force:</span>
        <input
          type="range"
          min="10"
          max="100"
          value={forceStrength}
          onChange={(e) => setForceStrength(Number(e.target.value))}
          className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
        />
        <span className="text-xs text-white w-12">{forceStrength}%</span>
      </div>
    </div>
  )
}

/**
 * Timeline Animation - Temporal sequence
 */
const TimelineAnimationViz = ({ data, color, complexity }) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  const steps = data?.frames || data?.steps || [
    { label: 'Initial', description: 'Starting state' },
    { label: 'Phase 1', description: 'Early changes' },
    { label: 'Phase 2', description: 'Progression' },
    { label: 'Phase 3', description: 'Late stage' },
    { label: 'Final', description: 'End state' }
  ]

  useEffect(() => {
    if (!isPlaying) return

    const interval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false)
          return prev
        }
        return prev + 1
      })
    }, 1500)

    return () => clearInterval(interval)
  }, [isPlaying, steps.length])

  return (
    <div className="relative w-full" style={{ minHeight: '200px' }}>
      <svg viewBox="0 0 400 120" className="w-full" style={{ height: '120px' }}>
        {/* Timeline base */}
        <line x1="40" y1="60" x2="360" y2="60" stroke="#374151" strokeWidth="4"/>

        {/* Progress line */}
        <line
          x1="40"
          y1="60"
          x2={40 + (currentStep / (steps.length - 1)) * 320}
          y2="60"
          stroke={color}
          strokeWidth="4"
          className="transition-all duration-500"
        />

        {/* Step markers */}
        {steps.map((step, i) => {
          const x = 40 + (i / (steps.length - 1)) * 320
          const isPast = i < currentStep
          const isCurrent = i === currentStep

          return (
            <g key={i}>
              {/* Marker circle */}
              <circle
                cx={x}
                cy="60"
                r={isCurrent ? 12 : 8}
                fill={isPast || isCurrent ? color : '#374151'}
                stroke={isCurrent ? 'white' : 'none'}
                strokeWidth="3"
                className="cursor-pointer transition-all duration-300"
                onClick={() => setCurrentStep(i)}
              />

              {/* Label */}
              <text
                x={x}
                y={i % 2 === 0 ? 35 : 95}
                fontSize="10"
                textAnchor="middle"
                fill={isCurrent ? 'white' : '#94a3b8'}
                fontWeight={isCurrent ? '600' : '400'}
              >
                {step.label}
              </text>
            </g>
          )
        })}
      </svg>

      {/* Current step description */}
      <div className="text-center py-2">
        <div className="text-sm font-semibold text-white">{steps[currentStep]?.label}</div>
        <div className="text-xs text-gray-400">{steps[currentStep]?.description}</div>
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-2 mt-2">
        <button
          onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
          className="px-3 py-1 bg-gray-700 text-white rounded text-sm hover:bg-gray-600"
          disabled={currentStep === 0}
        >
          ← Prev
        </button>
        <button
          onClick={() => {
            if (currentStep >= steps.length - 1) setCurrentStep(0)
            setIsPlaying(!isPlaying)
          }}
          className={`px-4 py-1 rounded text-sm font-semibold ${
            isPlaying ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
          }`}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>
        <button
          onClick={() => setCurrentStep(Math.min(steps.length - 1, currentStep + 1))}
          className="px-3 py-1 bg-gray-700 text-white rounded text-sm hover:bg-gray-600"
          disabled={currentStep === steps.length - 1}
        >
          Next →
        </button>
      </div>
    </div>
  )
}

/**
 * Condition Matrix - Grid comparison
 */
const ConditionMatrixViz = ({ data, color, complexity }) => {
  const [activeCell, setActiveCell] = useState(null)

  const conditions = data?.conditions || ['Control', 'Treatment A', 'Treatment B']
  const measurements = data?.measurements || ['Metric 1', 'Metric 2', 'Metric 3']

  // Generate mock values
  const values = useMemo(() => {
    return conditions.map((_, ci) =>
      measurements.map((_, mi) => Math.round(Math.random() * 100))
    )
  }, [conditions.length, measurements.length])

  const getColor = (value) => {
    if (value > 75) return '#22c55e'
    if (value > 50) return '#f59e0b'
    if (value > 25) return '#3b82f6'
    return '#ef4444'
  }

  return (
    <div className="relative w-full p-4" style={{ minHeight: '200px' }}>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr>
              <th className="p-2 text-left text-gray-400"></th>
              {conditions.map((cond, i) => (
                <th key={i} className="p-2 text-center text-gray-300 font-semibold">
                  {cond}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {measurements.map((meas, mi) => (
              <tr key={mi}>
                <td className="p-2 text-gray-400 font-medium">{meas}</td>
                {conditions.map((_, ci) => {
                  const value = values[ci][mi]
                  const cellId = `${ci}-${mi}`
                  const isActive = activeCell === cellId

                  return (
                    <td
                      key={ci}
                      className="p-1"
                      onMouseEnter={() => setActiveCell(cellId)}
                      onMouseLeave={() => setActiveCell(null)}
                    >
                      <div
                        className="relative h-12 rounded-lg flex items-center justify-center cursor-pointer transition-all duration-200"
                        style={{
                          backgroundColor: `${getColor(value)}${isActive ? 'ff' : '40'}`,
                          transform: isActive ? 'scale(1.05)' : 'scale(1)',
                          boxShadow: isActive ? `0 0 12px ${getColor(value)}80` : 'none'
                        }}
                      >
                        <span className="text-white font-bold text-lg">{value}</span>
                        {complexity === 'expert' && (
                          <span className="absolute bottom-1 text-white/60 text-[8px]">%</span>
                        )}
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-4 mt-3">
        {[
          { label: 'High', color: '#22c55e' },
          { label: 'Medium', color: '#f59e0b' },
          { label: 'Low', color: '#3b82f6' },
          { label: 'Very Low', color: '#ef4444' }
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-1">
            <div className="w-3 h-3 rounded" style={{ backgroundColor: item.color }}/>
            <span className="text-[10px] text-gray-400">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * Enhanced Bar Chart
 */
const BarChartViz = ({ data, color }) => {
  const [hoveredBar, setHoveredBar] = useState(null)
  const maxValue = Math.max(...(data?.values || [1]))

  return (
    <div className="p-4">
      <div className="flex flex-col gap-2">
        {(data?.labels || []).map((label, i) => {
          const value = data?.values?.[i] || 0
          const percentage = (value / maxValue) * 100
          const isHovered = hoveredBar === i

          return (
            <div
              key={i}
              className="flex items-center gap-3 cursor-pointer"
              onMouseEnter={() => setHoveredBar(i)}
              onMouseLeave={() => setHoveredBar(null)}
            >
              <div className="w-24 text-xs text-gray-400 text-right truncate">{label}</div>
              <div className="flex-1 h-8 bg-gray-700 rounded-lg overflow-hidden relative">
                <div
                  className="h-full rounded-lg transition-all duration-500"
                  style={{
                    width: `${percentage}%`,
                    background: `linear-gradient(90deg, ${color}cc, ${color})`,
                    boxShadow: isHovered ? `0 0 12px ${color}80` : 'none'
                  }}
                />
                {isHovered && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-white text-sm font-bold drop-shadow-lg">{value}</span>
                  </div>
                )}
              </div>
              <div className="w-12 text-sm font-semibold text-right" style={{ color }}>
                {value}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Enhanced Line Graph
 */
const LineGraphViz = ({ data, color }) => {
  const [hoveredPoint, setHoveredPoint] = useState(null)

  const values = data?.values || []
  const labels = data?.labels || []
  const maxValue = Math.max(...values, 1)
  const minValue = Math.min(...values, 0)
  const range = maxValue - minValue || 1

  const width = 360
  const height = 140
  const padding = { top: 20, right: 20, bottom: 30, left: 40 }

  const points = values.map((v, i) => ({
    x: padding.left + (i / (values.length - 1 || 1)) * (width - padding.left - padding.right),
    y: padding.top + (1 - (v - minValue) / range) * (height - padding.top - padding.bottom),
    value: v,
    label: labels[i]
  }))

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')

  // Area fill path
  const areaD = `${pathD} L ${points[points.length - 1]?.x || 0} ${height - padding.bottom} L ${padding.left} ${height - padding.bottom} Z`

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxWidth: width }}>
      <defs>
        <linearGradient id="areaFill" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.4"/>
          <stop offset="100%" stopColor={color} stopOpacity="0.05"/>
        </linearGradient>
      </defs>

      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
        const y = padding.top + pct * (height - padding.top - padding.bottom)
        const value = maxValue - pct * range
        return (
          <g key={i}>
            <line
              x1={padding.left}
              y1={y}
              x2={width - padding.right}
              y2={y}
              stroke="#374151"
              strokeWidth="1"
            />
            <text x={padding.left - 5} y={y + 3} fontSize="8" textAnchor="end" fill="#64748b">
              {value.toFixed(0)}
            </text>
          </g>
        )
      })}

      {/* Area fill */}
      <path d={areaD} fill="url(#areaFill)"/>

      {/* Line */}
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Points */}
      {points.map((p, i) => (
        <g key={i}>
          <circle
            cx={p.x}
            cy={p.y}
            r={hoveredPoint === i ? 8 : 5}
            fill={color}
            stroke="white"
            strokeWidth="2"
            className="cursor-pointer transition-all duration-200"
            onMouseEnter={() => setHoveredPoint(i)}
            onMouseLeave={() => setHoveredPoint(null)}
          />
          {hoveredPoint === i && (
            <text x={p.x} y={p.y - 12} fontSize="10" textAnchor="middle" fill="white" fontWeight="600">
              {p.value}
            </text>
          )}
        </g>
      ))}

      {/* X-axis labels */}
      {labels.map((label, i) => (
        <text
          key={i}
          x={points[i]?.x || 0}
          y={height - 10}
          fontSize="9"
          textAnchor="middle"
          fill="#64748b"
        >
          {label}
        </text>
      ))}
    </svg>
  )
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Get visualization component based on type
 */
const getVisualization = (type, data, color, complexity) => {
  switch (type) {
    case 'cell_diagram':
    case 'anatomy_diagram':
      return <CellDiagramViz data={data} color={color} complexity={complexity} />
    case 'molecular_animation':
      return <MolecularAnimationViz data={data} color={color} complexity={complexity} />
    case 'pathway_diagram':
      return <PathwayDiagramViz data={data} color={color} complexity={complexity} />
    case 'force_simulation':
      return <ForceSimulationViz data={data} color={color} complexity={complexity} />
    case 'parameter_explorer':
      return <ParameterExplorerViz data={data} color={color} complexity={complexity} />
    case 'before_after':
      return <BeforeAfterViz data={data} color={color} complexity={complexity} />
    case 'timeline_animation':
      return <TimelineAnimationViz data={data} color={color} complexity={complexity} />
    case 'recovery_curve':
      return <RecoveryCurveViz data={data} color={color} complexity={complexity} />
    case 'network_graph':
      return <NetworkGraphViz data={data} color={color} complexity={complexity} />
    case 'condition_matrix':
      return <ConditionMatrixViz data={data} color={color} complexity={complexity} />
    case 'bar_chart':
      return <BarChartViz data={data} color={color} />
    case 'line_graph':
      return <LineGraphViz data={data} color={color} />
    default:
      // Default to cell diagram for unknown types
      return <CellDiagramViz data={data} color={color} complexity={complexity} />
  }
}

/**
 * Validate panel data using schema validator
 */
const validatePanel = (panel) => {
  if (!panel) return { valid: false, reason: 'No panel data', errors: [], warnings: [] }
  if (typeof panel !== 'object') return { valid: false, reason: 'Invalid panel type', errors: [], warnings: [] }

  // Basic validation for legacy panels
  if (!panel.title && panel.panelId === undefined) {
    return { valid: false, reason: 'Missing title/panelId', errors: ['Missing title or panelId'], warnings: [] }
  }
  if (!panel.content) {
    return { valid: false, reason: 'Missing content', errors: ['Missing content object'], warnings: [] }
  }

  // If panel has vizType, use full schema validation
  if (panel.vizType) {
    const schemaValidation = validateVizSpec(panel)
    return {
      valid: schemaValidation.valid,
      reason: schemaValidation.errors.length > 0 ? schemaValidation.errors[0] : null,
      errors: schemaValidation.errors,
      warnings: schemaValidation.warnings,
      score: schemaValidation.score
    }
  }

  return { valid: true, errors: [], warnings: [] }
}

/**
 * Check if panel uses new schema format
 */
const isSchemaPanel = (panel) => {
  return panel && (panel.vizType || panel.concept || panel.elements)
}

/**
 * Render schema-based visualization
 */
const SchemaVisualization = ({ panel, complexity }) => {
  const vizType = panel.vizType || VizTypes.STRUCTURE_DIAGRAM

  switch (vizType) {
    case VizTypes.PARAMETER_EXPLORER:
      if (panel.equation && panel.variables) {
        return (
          <EquationSandbox
            equation={panel.equation}
            displayEquation={panel.displayEquation}
            variables={panel.variables}
            description={panel.concept?.summary}
            resultLabel={panel.resultLabel}
            resultUnit={panel.resultUnit}
            source={panel.paperFigure}
            thresholds={panel.thresholds}
          />
        )
      }
      // Fallback for Rayleigh-Plateau without full config
      return <RayleighPlateauSandbox source={panel.paperFigure} />

    case VizTypes.PROCESS_DIAGRAM:
      return (
        <ProcessFlow
          steps={panel.elements?.filter(e => e.type === 'step') || []}
          animated={true}
          showNumbers={true}
        />
      )

    case VizTypes.COMPARISON:
      if (panel.conditions && panel.conditions.length >= 2) {
        return (
          <ComparisonToggle
            conditionA={panel.conditions[0]}
            conditionB={panel.conditions[1]}
            mode={panel.comparisonMode || 'toggle'}
          />
        )
      }
      return <GenericVisualization panel={panel} complexity={complexity} />

    case VizTypes.STRUCTURE_DIAGRAM:
      // Use Claude-generated SVG if available, otherwise fall back to shape-based renderer
      if (panel.data?.svgCode) {
        return (
          <StructureDiagramSVG
            svgCode={panel.data.svgCode}
            interactiveRegions={panel.data.interactiveRegions || []}
            complexity={complexity}
          />
        )
      }
      // Fallback to legacy shape-based renderer
      return (
        <StructureDiagram
          elements={panel.elements}
          connections={panel.connections}
          complexity={complexity}
        />
      )

    case VizTypes.MECHANISM_ANIMATION:
      return (
        <MechanismAnimation
          config={panel.animation}
          elements={panel.elements}
          source={panel.paperFigure}
        />
      )

    case VizTypes.TIMELINE:
    case VizTypes.NETWORK:
    case VizTypes.LOCALIZATION:
    case VizTypes.DATA_CHART:
    default:
      return <GenericVisualization panel={panel} complexity={complexity} showRawData={false} />
  }
}

/**
 * Safe content accessor
 */
const getSafeContent = (panel, complexity) => {
  const content = panel?.content?.[complexity] || panel?.content?.standard || panel?.content?.simple || {}
  return {
    emoji: content.emoji || panel?.icon || '🔬',
    headline: content.headline || panel?.title || 'Panel',
    analogy: content.analogy || '',
    keyNumber: content.keyNumber || { value: 'N/A', label: '' },
    mechanism: content.mechanism || '',
    findings: Array.isArray(content.findings) ? content.findings : [],
    methods: content.methods || '',
    technicalDetail: content.technicalDetail || '',
    statistics: content.statistics || '',
    caveats: content.caveats || '',
    citation: content.citation || ''
  }
}

/**
 * Collect all sources from panel data for traceability
 */
const collectSources = (panel) => {
  const sources = new Set()

  if (panel?.paperFigure) sources.add(panel.paperFigure)

  // Collect from data points
  panel?.concept?.dataPoints?.forEach(dp => {
    if (dp.source) sources.add(dp.source)
  })

  // Collect from elements
  panel?.elements?.forEach(el => {
    if (el.source) sources.add(el.source)
  })

  // Collect from conditions (for comparison type)
  panel?.conditions?.forEach(cond => {
    if (cond.source) sources.add(cond.source)
  })

  return Array.from(sources)
}

/**
 * Main Dynamic Panel Component
 */
function DynamicPanelInner({ panel, complexity = 'standard', isExpanded = false, onRegenerate, onVerify, isVerifying = false }) {
  const validation = useMemo(() => validatePanel(panel), [panel])
  const content = useMemo(() => getSafeContent(panel, complexity), [panel, complexity])
  const useSchemaRenderer = useMemo(() => isSchemaPanel(panel), [panel])
  const sources = useMemo(() => collectSources(panel), [panel])
  const color = panel?.color || '#3b82f6'

  if (!panel) {
    return (
      <div className="p-12 text-center bg-gray-800 rounded-2xl">
        <div className="text-3xl mb-3">📊</div>
        <div className="text-sm text-gray-400">No panel data</div>
      </div>
    )
  }

  // GUARDRAIL: Show validation errors with option to regenerate
  if (!validation.valid) {
    return (
      <div className="p-6 bg-red-900/20 rounded-2xl border border-red-500/30">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xl">⚠️</span>
          <span className="text-sm font-semibold text-red-400">Visualization Error</span>
        </div>
        <p className="text-xs text-gray-400 mb-3">This panel's data didn't pass validation:</p>
        <ul className="text-xs text-red-300 mb-4 list-disc list-inside space-y-1">
          {validation.errors?.map((err, i) => <li key={i}>{err}</li>)}
        </ul>
        {validation.warnings?.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-amber-400 mb-1">Warnings:</p>
            <ul className="text-xs text-amber-300/70 list-disc list-inside space-y-1">
              {validation.warnings.map((warn, i) => <li key={i}>{warn}</li>)}
            </ul>
          </div>
        )}
        {onRegenerate && (
          <button
            onClick={onRegenerate}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg text-xs font-semibold hover:bg-blue-600 transition-colors"
          >
            🔄 Regenerate Panel
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div
        className="px-5 py-4 border-b border-gray-700"
        style={{ background: `linear-gradient(135deg, ${color}15, transparent)` }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{panel.icon || content.emoji}</span>
            <div>
              <h3 className="text-base font-bold text-white">{panel.title}</h3>
              {panel.paperFigure && (
                <div className="text-xs text-gray-400 mt-0.5">{panel.paperFigure}</div>
              )}
            </div>
          </div>
          {/* Verification Badge */}
          <VerificationBadge
            verification={panel.verification}
            onVerify={onVerify}
            isVerifying={isVerifying}
          />
        </div>
      </div>

      {/* Visualization - use schema renderer for new format, legacy for old */}
      <div className="flex-1 min-h-[200px] bg-gray-900/50">
        {useSchemaRenderer ? (
          <SchemaVisualization panel={panel} complexity={complexity} />
        ) : (
          getVisualization(panel.visualizationType, panel.data, color, complexity)
        )}
      </div>

      {/* Key concepts badges (for schema panels) */}
      {panel.concept?.keyConcepts?.length > 0 && (
        <div className="px-4 pt-3 flex flex-wrap gap-2">
          {panel.concept.keyConcepts.map((concept, i) => (
            <span
              key={i}
              className="px-2 py-1 text-xs rounded-full"
              style={{ backgroundColor: `${color}20`, color }}
            >
              {concept}
            </span>
          ))}
        </div>
      )}

      {/* Content */}
      <div className="p-4 border-t border-gray-700">
        {complexity === 'simple' && (
          <div>
            <div className="text-sm font-semibold text-white mb-2">{content.headline}</div>
            {content.analogy && (
              <p className="text-xs text-gray-400 leading-relaxed mb-3">{content.analogy}</p>
            )}
            {content.keyNumber?.value && (
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: `${color}20` }}>
                <span className="text-xl font-bold" style={{ color }}>{content.keyNumber.value}</span>
                <span className="text-xs text-gray-400">{content.keyNumber.label}</span>
              </div>
            )}
          </div>
        )}

        {complexity === 'standard' && (
          <div>
            {content.mechanism && (
              <p className="text-sm text-gray-300 leading-relaxed mb-3">{content.mechanism}</p>
            )}
            {content.findings.length > 0 && (
              <ul className="text-xs text-gray-400 space-y-1 list-disc list-inside">
                {content.findings.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            )}
          </div>
        )}

        {complexity === 'expert' && (
          <div className="text-xs space-y-2">
            {content.technicalDetail && (
              <p className="text-gray-300 leading-relaxed">{content.technicalDetail}</p>
            )}
            {content.statistics && (
              <div>
                <span className="font-semibold text-gray-500">Stats: </span>
                <span className="text-gray-400">{content.statistics}</span>
              </div>
            )}
            {content.caveats && (
              <div className="p-2 bg-red-900/20 rounded border border-red-500/20">
                <span className="font-semibold text-red-400">Caveats: </span>
                <span className="text-red-300">{content.caveats}</span>
              </div>
            )}
            {content.citation && (
              <div className="text-gray-500">📖 {content.citation}</div>
            )}
          </div>
        )}
      </div>

      {/* Error indicator */}
      {panel.error && (
        <div className="px-4 py-2 bg-red-900/30 border-t border-red-500/30 text-xs text-red-400">
          ⚠️ {panel.error}
        </div>
      )}

      {/* Validation warnings (non-blocking) */}
      {validation.warnings?.length > 0 && (
        <div className="px-4 py-2 bg-amber-900/20 border-t border-amber-500/20 text-xs text-amber-400">
          ⚠️ {validation.warnings.length} warning{validation.warnings.length > 1 ? 's' : ''}
        </div>
      )}

      {/* TRACEABILITY FOOTER - shows all data sources */}
      {sources.length > 0 && (
        <div className="px-4 py-3 bg-gray-900/50 border-t border-gray-700">
          <div className="flex items-start gap-2">
            <span className="text-gray-500">📄</span>
            <div className="flex-1">
              <span className="text-xs text-gray-500">Data sources: </span>
              <span className="text-xs text-gray-400">
                {sources.join(' • ')}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* GUIDED EXPLORATION - helps users learn through interaction */}
      {useSchemaRenderer && (
        <div className="px-4 py-3 border-t border-gray-700">
          <GuidedExploration panel={panel} />
        </div>
      )}

      {/* USER FEEDBACK - thumbs up/down and error reporting */}
      <PanelFeedbackBar
        panelId={panel.panelId}
        panelTitle={panel.title}
        paperFigure={panel.paperFigure}
        onFeedback={(feedback) => {
          feedbackStore.save(feedback);
          console.log('[Feedback]', feedback);
        }}
        onErrorReport={(report) => {
          feedbackStore.save(report);
          console.log('[ErrorReport]', report);
        }}
      />
    </div>
  )
}

export default function DynamicPanel(props) {
  return (
    <PanelErrorBoundary onRegenerate={props.onRegenerate}>
      <DynamicPanelInner {...props} />
    </PanelErrorBoundary>
  )
}

// Export verification-related components for use in parent containers
export { VerificationBadge } from '../viz/VerificationBadge'
