import { useState, useEffect, useCallback } from 'react'
import afmData from '../data/panel9-afm.json'

// Condition colors
const conditionColors = {
  untreated: { primary: '#22c55e', secondary: '#dcfce7', label: 'Normal' },
  fccp: { primary: '#ef4444', secondary: '#fee2e2', label: 'FCCP' },
  latB: { primary: '#f59e0b', secondary: '#fef3c7', label: 'LatB' }
}

// Mitochondrion SVG with pearling animation
const MitochondrionViz = ({ pokePosition, condition, pokeIntensity }) => {
  const isPearling = pokePosition !== null && condition === 'untreated'
  const isFission = pokePosition !== null && condition === 'fccp'
  const isReduced = pokePosition !== null && condition === 'latB'

  // Calculate pearl positions based on poke location
  const pearlProgress = isPearling ? pokeIntensity : 0

  return (
    <svg viewBox="0 0 400 160" style={{ width: '100%', maxWidth: '400px' }}>
      <defs>
        <linearGradient id="mitoGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#0891b2" />
        </linearGradient>
        <linearGradient id="mitoGradDamaged" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      {/* Background cell */}
      <rect x="20" y="20" width="360" height="120" rx="20" fill="#f1f5f9" stroke="#e2e8f0" strokeWidth="1"/>

      {/* Mitochondrion - different states */}
      {!isPearling && !isFission && !isReduced && (
        // Normal tubule
        <rect x="60" y="55" width="280" height="50" rx="25" fill="url(#mitoGrad)" opacity="0.9"/>
      )}

      {isPearling && (
        // Pearled state - bulges at poke site
        <g>
          {/* Left segment */}
          <ellipse cx="100" cy="80" rx={30 + pearlProgress * 8} ry={25 + pearlProgress * 5} fill="url(#mitoGrad)" opacity="0.9"/>
          {/* Connection */}
          <rect x="125" y="70" width="30" height={20 - pearlProgress * 8} fill="url(#mitoGrad)" opacity="0.7"/>
          {/* Center pearl (at poke site) */}
          <ellipse cx="185" cy="80" rx={25 + pearlProgress * 15} ry={25 + pearlProgress * 8} fill="url(#mitoGrad)" filter="url(#glow)"/>
          {/* Connection */}
          <rect x="205" y="70" width="30" height={20 - pearlProgress * 8} fill="url(#mitoGrad)" opacity="0.7"/>
          {/* Right segment */}
          <ellipse cx="280" cy="80" rx={30 + pearlProgress * 8} ry={25 + pearlProgress * 5} fill="url(#mitoGrad)" opacity="0.9"/>
        </g>
      )}

      {isFission && (
        // Fission - breaks apart
        <g>
          <ellipse cx={120 - pokeIntensity * 20} cy="80" rx="50" ry="25" fill="url(#mitoGradDamaged)" opacity="0.9"/>
          <ellipse cx={260 + pokeIntensity * 20} cy="80" rx="50" ry="25" fill="url(#mitoGradDamaged)" opacity="0.9"/>
          {pokeIntensity > 0.3 && (
            <text x="190" y="85" fontSize="20" textAnchor="middle" fill="#ef4444">✂️</text>
          )}
        </g>
      )}

      {isReduced && (
        // Reduced response - slight deformation
        <g>
          <rect x="60" y={55 + pokeIntensity * 3} width="280" height="50" rx="25" fill="url(#mitoGrad)" opacity="0.7"/>
          <ellipse cx="185" cy={80 + pokeIntensity * 5} rx="30" ry={25 + pokeIntensity * 3} fill="url(#mitoGrad)" opacity="0.5"/>
        </g>
      )}

      {/* Needle */}
      {pokePosition !== null && (
        <g transform={`translate(185, ${25 + (1 - pokeIntensity) * 20})`}>
          <line x1="0" y1="0" x2="0" y2="30" stroke="#374151" strokeWidth="3" strokeLinecap="round"/>
          <polygon points="-4,30 4,30 0,40" fill="#374151"/>
          {pokeIntensity > 0.5 && (
            <circle cx="0" cy="35" r="8" fill={conditionColors[condition].primary} opacity="0.3">
              <animate attributeName="r" values="8;15;8" dur="0.5s" repeatCount="indefinite"/>
            </circle>
          )}
        </g>
      )}

      {/* Force indicator */}
      {pokePosition !== null && (
        <text x="185" y="15" fontSize="10" textAnchor="middle" fill="#64748b" fontWeight="600">
          {(pokeIntensity * 1).toFixed(1)} nN
        </text>
      )}

      {/* Labels */}
      <text x="200" y="150" fontSize="11" textAnchor="middle" fill="#64748b">
        {pokePosition === null ? 'Click & drag needle to poke' :
         condition === 'untreated' ? 'Local pearling at contact site!' :
         condition === 'fccp' ? 'Fission instead of pearling!' :
         'Reduced pearling response'}
      </text>
    </svg>
  )
}

// Force gauge component
const ForceGauge = ({ intensity }) => {
  const force = intensity * 1 // ~1nN
  const angle = -90 + (intensity * 180)

  return (
    <div style={{
      padding: '16px',
      background: '#f8fafc',
      borderRadius: '12px',
      border: '1px solid #e2e8f0',
      textAlign: 'center'
    }}>
      <div style={{ fontSize: '11px', fontWeight: '600', color: '#64748b', marginBottom: '8px' }}>
        Applied Force
      </div>
      <svg viewBox="0 0 100 60" style={{ width: '100px' }}>
        {/* Gauge background */}
        <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#e2e8f0" strokeWidth="8" strokeLinecap="round"/>
        {/* Gauge fill */}
        <path
          d="M 10 50 A 40 40 0 0 1 90 50"
          fill="none"
          stroke={intensity > 0.8 ? '#ef4444' : intensity > 0.5 ? '#f59e0b' : '#22c55e'}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${intensity * 126} 126`}
        />
        {/* Needle */}
        <line
          x1="50" y1="50"
          x2={50 + Math.cos(angle * Math.PI / 180) * 30}
          y2={50 + Math.sin(angle * Math.PI / 180) * 30}
          stroke="#374151"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="50" cy="50" r="4" fill="#374151"/>
      </svg>
      <div style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>
        ~{force.toFixed(1)} nN
      </div>
    </div>
  )
}

// Main component
export default function Panel9AFM({ mode = 'standard' }) {
  const [condition, setCondition] = useState('untreated')
  const [pokePosition, setPokePosition] = useState(null)
  const [pokeIntensity, setPokeIntensity] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  const data = afmData
  const content = data.content[mode]
  const currentCondition = data.conditions.find(c => c.id === condition)

  // Handle poke interaction
  const handlePokeStart = useCallback(() => {
    setIsDragging(true)
    setPokePosition(185) // Center position
  }, [])

  const handlePokeMove = useCallback((e) => {
    if (!isDragging) return
    // Increase intensity based on continued interaction
    setPokeIntensity(prev => Math.min(1, prev + 0.05))
  }, [isDragging])

  const handlePokeEnd = useCallback(() => {
    setIsDragging(false)
    // Gradually reduce intensity
    const interval = setInterval(() => {
      setPokeIntensity(prev => {
        if (prev <= 0) {
          clearInterval(interval)
          setPokePosition(null)
          return 0
        }
        return prev - 0.1
      })
    }, 100)
  }, [])

  // Auto-demo on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setPokePosition(185)
      let intensity = 0
      const demoInterval = setInterval(() => {
        intensity += 0.1
        setPokeIntensity(intensity)
        if (intensity >= 0.8) {
          clearInterval(demoInterval)
          setTimeout(() => {
            setPokeIntensity(0)
            setPokePosition(null)
          }, 2000)
        }
      }, 200)
    }, 1000)
    return () => clearTimeout(timer)
  }, [condition])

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
          {data.paperFigure} • AFM microneedle precision: {data.measurements.precision}
        </p>
      </div>

      {/* Simple mode content */}
      {mode === 'simple' && (
        <div style={{
          padding: '20px',
          background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
          borderRadius: '16px',
          border: '2px solid #a7f3d0'
        }}>
          <div style={{ fontSize: '18px', fontWeight: '700', color: '#065f46', marginBottom: '8px' }}>
            {content.headline}
          </div>
          <p style={{ fontSize: '14px', color: '#047857', lineHeight: '1.6', margin: 0 }}>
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
            <span style={{ fontSize: '28px', fontWeight: '800', color: '#059669' }}>
              {content.keyNumber.value}
            </span>
            <span style={{ fontSize: '12px', color: '#64748b' }}>
              {content.keyNumber.label}
            </span>
          </div>
        </div>
      )}

      {/* Condition selector */}
      <div style={{ display: 'flex', gap: '8px' }}>
        {data.conditions.map(cond => {
          const colors = conditionColors[cond.id]
          return (
            <button
              key={cond.id}
              onClick={() => setCondition(cond.id)}
              style={{
                flex: 1,
                padding: '12px',
                border: condition === cond.id ? `2px solid ${colors.primary}` : '2px solid #e2e8f0',
                borderRadius: '12px',
                background: condition === cond.id ? colors.secondary : 'white',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{
                fontSize: '13px',
                fontWeight: '700',
                color: condition === cond.id ? colors.primary : '#64748b'
              }}>
                {cond.label}
              </div>
              <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '2px' }}>
                {cond.description}
              </div>
            </button>
          )
        })}
      </div>

      {/* Main visualization */}
      <div
        style={{
          flex: 1,
          background: 'white',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          cursor: 'pointer'
        }}
        onMouseDown={handlePokeStart}
        onMouseMove={handlePokeMove}
        onMouseUp={handlePokeEnd}
        onMouseLeave={handlePokeEnd}
        onTouchStart={handlePokeStart}
        onTouchMove={handlePokeMove}
        onTouchEnd={handlePokeEnd}
      >
        <MitochondrionViz
          pokePosition={pokePosition}
          condition={condition}
          pokeIntensity={pokeIntensity}
        />
      </div>

      {/* Info row */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <ForceGauge intensity={pokeIntensity} />

        <div style={{
          flex: 1,
          padding: '16px',
          background: conditionColors[condition].secondary,
          borderRadius: '12px',
          border: `1px solid ${conditionColors[condition].primary}20`
        }}>
          <div style={{ fontSize: '12px', fontWeight: '700', color: conditionColors[condition].primary, marginBottom: '4px' }}>
            {currentCondition?.label} Response
          </div>
          <div style={{ fontSize: '13px', color: '#374151', lineHeight: '1.5' }}>
            {condition === 'untreated' && 'Direct mechanical force triggers local pearling at the contact site. Response within 5 seconds.'}
            {condition === 'fccp' && 'FCCP dissipates membrane potential. Same force causes fission instead of pearling.'}
            {condition === 'latB' && 'Latrunculin B disrupts actin. Pearling response is reduced but not eliminated.'}
          </div>
        </div>
      </div>

      {/* Standard/Expert content */}
      {mode === 'standard' && (
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{
            flex: 1,
            padding: '16px',
            background: '#f8fafc',
            borderRadius: '12px',
            border: '1px solid #e2e8f0'
          }}>
            <h4 style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: '700', color: '#64748b' }}>
              MECHANISM
            </h4>
            <p style={{ margin: 0, fontSize: '13px', color: '#374151', lineHeight: '1.6' }}>
              {content.mechanism}
            </p>
          </div>
          <div style={{
            flex: 1,
            padding: '16px',
            background: '#f8fafc',
            borderRadius: '12px',
            border: '1px solid #e2e8f0'
          }}>
            <h4 style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: '700', color: '#64748b' }}>
              KEY FINDINGS
            </h4>
            <ul style={{ margin: 0, padding: '0 0 0 16px', fontSize: '12px', color: '#374151', lineHeight: '1.8' }}>
              {content.findings.map((f, i) => <li key={i}>{f}</li>)}
            </ul>
          </div>
        </div>
      )}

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
