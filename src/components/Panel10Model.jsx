import { useState, useEffect } from 'react'
import modelData from '../data/panel10-model.json'

// Pathway colors
const pathwayColors = {
  osmotic: { primary: '#ef4444', secondary: '#fee2e2', icon: '💧' },
  elasticity: { primary: '#8b5cf6', secondary: '#f3e8ff', icon: '🧬' },
  mechanical: { primary: '#22c55e', secondary: '#dcfce7', icon: '📍' }
}

// Balance scale visualization
const BalanceScale = ({ tension, rigidity, radius }) => {
  // Calculate if pearling threshold is exceeded: σ > κ/R²
  const threshold = rigidity / (radius * radius)
  const isExceeded = tension > threshold
  const ratio = tension / (threshold || 1)

  // Scale tilt angle based on ratio
  const tiltAngle = Math.max(-25, Math.min(25, (ratio - 1) * 30))

  return (
    <svg viewBox="0 0 300 180" style={{ width: '100%', maxWidth: '300px' }}>
      <defs>
        <linearGradient id="tensionGrad" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#fecaca"/>
          <stop offset="100%" stopColor="#ef4444"/>
        </linearGradient>
        <linearGradient id="rigidityGrad" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#ddd6fe"/>
          <stop offset="100%" stopColor="#8b5cf6"/>
        </linearGradient>
      </defs>

      {/* Base */}
      <rect x="135" y="150" width="30" height="20" rx="4" fill="#374151"/>
      <polygon points="150,150 135,130 165,130" fill="#4b5563"/>

      {/* Beam */}
      <g transform={`rotate(${tiltAngle}, 150, 130)`}>
        <rect x="40" y="125" width="220" height="10" rx="5" fill="#64748b"/>

        {/* Tension pan (left) */}
        <g transform="translate(70, 130)">
          <line x1="0" y1="0" x2="0" y2="40" stroke="#94a3b8" strokeWidth="2"/>
          <ellipse cx="0" cy="45" rx="30" ry="8" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1"/>
          <rect x="-20" y="25" width="40" height={tension * 20} fill="url(#tensionGrad)" rx="4"/>
          <text x="0" y="65" fontSize="9" textAnchor="middle" fill="#ef4444" fontWeight="700">σ</text>
          <text x="0" y="75" fontSize="8" textAnchor="middle" fill="#64748b">{tension.toFixed(2)}</text>
        </g>

        {/* Rigidity pan (right) */}
        <g transform="translate(230, 130)">
          <line x1="0" y1="0" x2="0" y2="40" stroke="#94a3b8" strokeWidth="2"/>
          <ellipse cx="0" cy="45" rx="30" ry="8" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1"/>
          <rect x="-20" y="25" width="40" height={threshold * 20} fill="url(#rigidityGrad)" rx="4"/>
          <text x="0" y="65" fontSize="9" textAnchor="middle" fill="#8b5cf6" fontWeight="700">κ/R²</text>
          <text x="0" y="75" fontSize="8" textAnchor="middle" fill="#64748b">{threshold.toFixed(2)}</text>
        </g>
      </g>

      {/* Status */}
      <text x="150" y="20" fontSize="12" textAnchor="middle" fontWeight="700" fill={isExceeded ? '#ef4444' : '#22c55e'}>
        {isExceeded ? '⚠️ PEARLING THRESHOLD EXCEEDED' : '✓ Stable tubule'}
      </text>

      {/* Equation */}
      <text x="150" y="175" fontSize="10" textAnchor="middle" fill="#64748b">
        σ {isExceeded ? '>' : '≤'} κ/R²
      </text>
    </svg>
  )
}

// Parameter slider
const ParamSlider = ({ label, symbol, value, min, max, step, unit, onChange, color }) => (
  <div style={{
    padding: '12px',
    background: '#f8fafc',
    borderRadius: '10px',
    border: '1px solid #e2e8f0'
  }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
      <span style={{ fontSize: '12px', fontWeight: '600', color: '#374151' }}>{label}</span>
      <span style={{ fontSize: '14px', fontWeight: '700', color }}>
        {symbol} = {value.toFixed(2)} {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      style={{
        width: '100%',
        height: '8px',
        borderRadius: '4px',
        background: `linear-gradient(to right, ${color} ${((value - min) / (max - min)) * 100}%, #e2e8f0 ${((value - min) / (max - min)) * 100}%)`,
        cursor: 'pointer',
        WebkitAppearance: 'none',
        appearance: 'none'
      }}
    />
  </div>
)

// Pathway card
const PathwayCard = ({ pathway, isActive, onClick }) => {
  const colors = pathwayColors[pathway.id]
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        padding: '16px',
        background: isActive ? colors.secondary : 'white',
        border: `2px solid ${isActive ? colors.primary : '#e2e8f0'}`,
        borderRadius: '12px',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'all 0.2s ease'
      }}
    >
      <div style={{ fontSize: '20px', marginBottom: '4px' }}>{colors.icon}</div>
      <div style={{ fontSize: '12px', fontWeight: '700', color: colors.primary }}>{pathway.name}</div>
      <div style={{ fontSize: '10px', color: '#64748b', marginTop: '4px' }}>{pathway.trigger}</div>
      <div style={{
        fontSize: '11px',
        fontWeight: '600',
        color: colors.primary,
        marginTop: '4px',
        padding: '4px 8px',
        background: `${colors.primary}20`,
        borderRadius: '4px',
        display: 'inline-block'
      }}>
        {pathway.effect}
      </div>
    </button>
  )
}

// Main component
export default function Panel10Model({ mode = 'standard' }) {
  const [tension, setTension] = useState(0.3)
  const [rigidity, setRigidity] = useState(15)
  const [radius, setRadius] = useState(150)
  const [activePathway, setActivePathway] = useState(null)

  const data = modelData
  const content = data.content[mode]

  // Pathway presets
  useEffect(() => {
    if (activePathway === 'osmotic') {
      setTension(0.8) // High tension from ion influx
    } else if (activePathway === 'elasticity') {
      setRigidity(8) // Low rigidity from MICOS knockout
    } else if (activePathway === 'mechanical') {
      setTension(0.7) // Mechanical force increases tension
    }
  }, [activePathway])

  // Normalize radius for calculation (convert nm to relative)
  const normalizedRadius = radius / 100

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
      fontFamily: 'system-ui, sans-serif',
      height: '100%',
      minHeight: '500px'
    }}>
      {/* Header */}
      <div>
        <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#1e293b' }}>
          {mode === 'simple' && content.emoji} {data.title}
        </h2>
        <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b' }}>
          {data.paperFigure} • Rayleigh-Plateau Instability
        </p>
      </div>

      {/* Simple mode content */}
      {mode === 'simple' && (
        <div style={{
          padding: '20px',
          background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
          borderRadius: '16px',
          border: '2px solid #fcd34d'
        }}>
          <div style={{ fontSize: '18px', fontWeight: '700', color: '#92400e', marginBottom: '8px' }}>
            {content.headline}
          </div>
          <p style={{ fontSize: '14px', color: '#a16207', lineHeight: '1.6', margin: 0 }}>
            {content.analogy}
          </p>
          <div style={{
            marginTop: '16px',
            padding: '12px 16px',
            background: 'white',
            borderRadius: '12px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <span style={{ fontSize: '24px', fontWeight: '800', color: '#b45309', fontFamily: 'monospace' }}>
              {content.keyNumber.value}
            </span>
            <span style={{ fontSize: '12px', color: '#64748b' }}>
              {content.keyNumber.label}
            </span>
          </div>
        </div>
      )}

      {/* Equation display */}
      <div style={{
        padding: '16px',
        background: '#f8fafc',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: '11px', fontWeight: '600', color: '#64748b', marginBottom: '8px' }}>
          INSTABILITY CONDITION
        </div>
        <div style={{
          fontSize: '24px',
          fontFamily: 'serif',
          fontStyle: 'italic',
          color: tension > rigidity / (normalizedRadius * normalizedRadius) ? '#ef4444' : '#22c55e'
        }}>
          <span style={{ color: '#ef4444' }}>σ</span>
          {' > '}
          <span style={{ color: '#8b5cf6' }}>κ</span>
          {' / '}
          <span style={{ color: '#3b82f6' }}>R²</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '12px' }}>
          {data.equation.variables.map(v => (
            <div key={v.symbol} style={{ fontSize: '10px', color: '#64748b' }}>
              <span style={{ fontWeight: '700' }}>{v.symbol}</span> = {v.name}
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '16px', flex: 1 }}>
        {/* Left: Balance + Sliders */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Balance visualization */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            padding: '16px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flex: 1
          }}>
            <BalanceScale
              tension={tension}
              rigidity={rigidity}
              radius={normalizedRadius}
            />
          </div>

          {/* Parameter sliders */}
          <ParamSlider
            label="Membrane Tension"
            symbol="σ"
            value={tension}
            min={0.1}
            max={1.0}
            step={0.05}
            unit="mN/m"
            onChange={setTension}
            color="#ef4444"
          />
          <ParamSlider
            label="Bending Modulus"
            symbol="κ"
            value={rigidity}
            min={5}
            max={25}
            step={1}
            unit="kT"
            onChange={setRigidity}
            color="#8b5cf6"
          />
          <ParamSlider
            label="Tubule Radius"
            symbol="R"
            value={radius}
            min={100}
            max={250}
            step={10}
            unit="nm"
            onChange={setRadius}
            color="#3b82f6"
          />
        </div>

        {/* Right: Pathways */}
        <div style={{ width: '200px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', marginBottom: '4px' }}>
            PATHWAYS TO PEARLING
          </div>
          {data.pathways.map(pathway => (
            <PathwayCard
              key={pathway.id}
              pathway={pathway}
              isActive={activePathway === pathway.id}
              onClick={() => setActivePathway(activePathway === pathway.id ? null : pathway.id)}
            />
          ))}
        </div>
      </div>

      {/* Standard mode content */}
      {mode === 'standard' && (
        <div style={{
          padding: '16px',
          background: '#f8fafc',
          borderRadius: '12px',
          border: '1px solid #e2e8f0'
        }}>
          <h4 style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: '700', color: '#64748b' }}>
            MECHANISM
          </h4>
          <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#374151', lineHeight: '1.6' }}>
            {content.mechanism}
          </p>
          <ul style={{ margin: 0, padding: '0 0 0 16px', fontSize: '12px', color: '#374151', lineHeight: '1.8' }}>
            {content.findings.map((f, i) => <li key={i}>{f}</li>)}
          </ul>
        </div>
      )}

      {/* Expert mode content */}
      {mode === 'expert' && (
        <div style={{
          padding: '16px',
          background: '#fefce8',
          borderRadius: '12px',
          border: '1px solid #fde047'
        }}>
          <h4 style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: '700', color: '#854d0e' }}>
            TECHNICAL DETAIL
          </h4>
          <p style={{ margin: '0 0 12px', fontSize: '12px', color: '#713f12', lineHeight: '1.6' }}>
            {content.technicalDetail}
          </p>
          <div style={{ fontSize: '11px' }}>
            <span style={{ fontWeight: '700', color: '#854d0e' }}>Statistics: </span>
            <span style={{ color: '#92400e' }}>{content.statistics}</span>
          </div>
          <div style={{ marginTop: '12px', padding: '10px', background: 'white', borderRadius: '8px' }}>
            <span style={{ fontSize: '10px', fontWeight: '700', color: '#dc2626' }}>CAVEATS: </span>
            <span style={{ fontSize: '10px', color: '#64748b' }}>{content.caveats}</span>
          </div>
          <div style={{ marginTop: '8px', fontSize: '10px', color: '#64748b' }}>
            📖 {content.citation}
          </div>
        </div>
      )}
    </div>
  )
}
