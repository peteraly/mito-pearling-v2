import { useState, useEffect } from 'react'
import fissionData from '../data/panel11-fission.json'

// Comparison row component
const ComparisonRow = ({ label, pearling, fission }) => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    padding: '12px',
    borderBottom: '1px solid #f1f5f9'
  }}>
    <div style={{ width: '120px', fontSize: '12px', fontWeight: '600', color: '#64748b' }}>
      {label}
    </div>
    <div style={{
      flex: 1,
      fontSize: '13px',
      color: '#22c55e',
      fontWeight: '500',
      padding: '0 12px'
    }}>
      {typeof pearling === 'boolean' ? (pearling ? '✓ Yes' : '✕ No') : pearling}
    </div>
    <div style={{
      flex: 1,
      fontSize: '13px',
      color: '#ef4444',
      fontWeight: '500',
      padding: '0 12px'
    }}>
      {typeof fission === 'boolean' ? (fission ? '✓ Yes' : '✕ No') : fission}
    </div>
  </div>
)

// FRAP visualization
const FRAPViz = ({ progress, type }) => {
  const halfTime = type === 'spontaneous' ? 9.6 : 7.1
  const recovery = Math.min(1, progress / (halfTime * 2))

  return (
    <svg viewBox="0 0 300 100" style={{ width: '100%', maxWidth: '300px' }}>
      {/* Pearled mitochondria */}
      <ellipse cx="50" cy="50" rx="25" ry="18" fill="#06b6d4" opacity="0.9"/>
      <rect x="70" y="45" width="20" height="10" fill="#06b6d4" opacity="0.5"/>
      <ellipse cx="115" cy="50" rx="25" ry="18" fill="#06b6d4" opacity="0.9">
        {/* Photobleached region recovers */}
        <animate
          attributeName="fill"
          values="#1e293b;#06b6d4"
          dur={`${halfTime * 0.2}s`}
          fill="freeze"
          begin="0.5s"
        />
      </ellipse>
      <rect x="135" y="45" width="20" height="10" fill="#06b6d4" opacity="0.5"/>
      <ellipse cx="180" cy="50" rx="25" ry="18" fill="#06b6d4" opacity="0.9"/>

      {/* Flow arrows */}
      <path d="M 80 35 Q 95 25 115 35" fill="none" stroke="#22c55e" strokeWidth="2" strokeDasharray="4,2">
        <animate attributeName="stroke-dashoffset" values="6;0" dur="0.5s" repeatCount="indefinite"/>
      </path>
      <path d="M 140 35 Q 155 25 175 35" fill="none" stroke="#22c55e" strokeWidth="2" strokeDasharray="4,2">
        <animate attributeName="stroke-dashoffset" values="0;6" dur="0.5s" repeatCount="indefinite"/>
      </path>

      {/* Labels */}
      <text x="115" y="85" fontSize="10" textAnchor="middle" fill="#64748b">
        Photobleached region
      </text>
      <text x="50" y="85" fontSize="8" textAnchor="middle" fill="#22c55e">
        Protein flow →
      </text>
      <text x="180" y="85" fontSize="8" textAnchor="middle" fill="#22c55e">
        ← Protein flow
      </text>

      {/* Recovery indicator */}
      <rect x="220" y="20" width="60" height="60" rx="8" fill="#f8fafc" stroke="#e2e8f0"/>
      <text x="250" y="35" fontSize="9" textAnchor="middle" fill="#64748b" fontWeight="600">Recovery</text>
      <text x="250" y="60" fontSize="16" textAnchor="middle" fill="#22c55e" fontWeight="700">
        {Math.round(recovery * 100)}%
      </text>
      <text x="250" y="75" fontSize="8" textAnchor="middle" fill="#94a3b8">
        t½ = {halfTime}s
      </text>
    </svg>
  )
}

// Animation comparing pearling vs fission
const ProcessAnimation = ({ process, isPlaying }) => {
  const isPearling = process === 'pearling'

  return (
    <svg viewBox="0 0 200 80" style={{ width: '100%', maxWidth: '200px' }}>
      <defs>
        <linearGradient id="mitoGradP" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={isPearling ? '#06b6d4' : '#ef4444'}/>
          <stop offset="100%" stopColor={isPearling ? '#0891b2' : '#dc2626'}/>
        </linearGradient>
      </defs>

      {isPearling ? (
        // Pearling animation - constrictions form but stay connected
        <g>
          <ellipse cx="40" cy="40" rx="20" ry="15" fill="url(#mitoGradP)">
            <animate attributeName="rx" values="20;25;20" dur="2s" repeatCount="indefinite"/>
          </ellipse>
          <rect x="55" y="35" width="30" height="10" fill="url(#mitoGradP)" opacity="0.6">
            <animate attributeName="height" values="10;6;10" dur="2s" repeatCount="indefinite"/>
            <animate attributeName="y" values="35;37;35" dur="2s" repeatCount="indefinite"/>
          </rect>
          <ellipse cx="100" cy="40" rx="20" ry="15" fill="url(#mitoGradP)">
            <animate attributeName="rx" values="20;25;20" dur="2s" repeatCount="indefinite"/>
          </ellipse>
          <rect x="115" y="35" width="30" height="10" fill="url(#mitoGradP)" opacity="0.6">
            <animate attributeName="height" values="10;6;10" dur="2s" repeatCount="indefinite"/>
            <animate attributeName="y" values="35;37;35" dur="2s" repeatCount="indefinite"/>
          </rect>
          <ellipse cx="160" cy="40" rx="20" ry="15" fill="url(#mitoGradP)">
            <animate attributeName="rx" values="20;25;20" dur="2s" repeatCount="indefinite"/>
          </ellipse>
          <text x="100" y="70" fontSize="9" textAnchor="middle" fill="#22c55e" fontWeight="600">
            Connected ✓
          </text>
        </g>
      ) : (
        // Fission animation - complete separation
        <g>
          <ellipse cx="50" cy="40" rx="30" ry="15" fill="url(#mitoGradP)">
            <animate attributeName="cx" values="50;40;50" dur="3s" repeatCount="indefinite"/>
          </ellipse>
          <ellipse cx="150" cy="40" rx="30" ry="15" fill="url(#mitoGradP)">
            <animate attributeName="cx" values="150;160;150" dur="3s" repeatCount="indefinite"/>
          </ellipse>
          <text x="100" y="45" fontSize="16" textAnchor="middle" fill="#ef4444">✂️</text>
          <text x="100" y="70" fontSize="9" textAnchor="middle" fill="#ef4444" fontWeight="600">
            Separated ✕
          </text>
        </g>
      )}
    </svg>
  )
}

// Main component
export default function Panel11Fission({ mode = 'standard' }) {
  const [activeView, setActiveView] = useState('comparison')
  const [frapProgress, setFrapProgress] = useState(0)
  const [frapType, setFrapType] = useState('spontaneous')
  const [isPlaying, setIsPlaying] = useState(true)

  const data = fissionData
  const content = data.content[mode]
  const comparison = data.comparison

  // FRAP animation
  useEffect(() => {
    if (!isPlaying) return
    const interval = setInterval(() => {
      setFrapProgress(p => (p + 0.5) % 30)
    }, 100)
    return () => clearInterval(interval)
  }, [isPlaying])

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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#1e293b' }}>
            {mode === 'simple' && content.emoji} {data.title}
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b' }}>
            {data.paperFigure} • Distinct processes, different machinery
          </p>
        </div>

        {/* View toggle */}
        <div style={{ display: 'flex', gap: '6px' }}>
          {[
            { id: 'comparison', label: 'Compare' },
            { id: 'frap', label: 'FRAP' },
            { id: 'animation', label: 'Animation' }
          ].map(view => (
            <button
              key={view.id}
              onClick={() => setActiveView(view.id)}
              style={{
                padding: '6px 12px',
                border: 'none',
                borderRadius: '8px',
                fontSize: '11px',
                fontWeight: '600',
                cursor: 'pointer',
                background: activeView === view.id ? '#3b82f6' : '#f1f5f9',
                color: activeView === view.id ? 'white' : '#64748b',
                transition: 'all 0.2s ease'
              }}
            >
              {view.label}
            </button>
          ))}
        </div>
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

      {/* Main content area */}
      <div style={{
        flex: 1,
        background: 'white',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        overflow: 'hidden'
      }}>
        {/* Comparison view */}
        {activeView === 'comparison' && (
          <div>
            {/* Header row */}
            <div style={{
              display: 'flex',
              padding: '16px',
              borderBottom: '2px solid #e2e8f0',
              background: '#f8fafc'
            }}>
              <div style={{ width: '120px' }}></div>
              <div style={{
                flex: 1,
                fontSize: '14px',
                fontWeight: '700',
                color: '#22c55e',
                padding: '0 12px'
              }}>
                🟢 Pearling
              </div>
              <div style={{
                flex: 1,
                fontSize: '14px',
                fontWeight: '700',
                color: '#ef4444',
                padding: '0 12px'
              }}>
                🔴 Fission
              </div>
            </div>

            {/* Comparison rows */}
            <ComparisonRow
              label="Drp1 Required"
              pearling={comparison.pearling.drp1Required}
              fission={comparison.fission.drp1Required}
            />
            <ComparisonRow
              label="Reversible"
              pearling={comparison.pearling.reversible}
              fission={comparison.fission.reversible}
            />
            <ComparisonRow
              label="Duration"
              pearling={comparison.pearling.duration}
              fission={comparison.fission.duration}
            />
            <ComparisonRow
              label="Matrix Connected"
              pearling={comparison.pearling.matrixConnected}
              fission={comparison.fission.matrixConnected}
            />
            <ComparisonRow
              label="ER Involved"
              pearling={comparison.pearling.erInvolved}
              fission={comparison.fission.erInvolved}
            />
          </div>
        )}

        {/* FRAP view */}
        {activeView === 'frap' && (
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b' }}>
              FRAP: Matrix Connectivity Proof
            </div>
            <p style={{ fontSize: '12px', color: '#64748b', textAlign: 'center', maxWidth: '400px', margin: 0 }}>
              Fluorescence Recovery After Photobleaching shows proteins flowing between pearled segments,
              proving the matrix remains connected.
            </p>

            <FRAPViz progress={frapProgress} type={frapType} />

            {/* FRAP type selector */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setFrapType('spontaneous')}
                style={{
                  padding: '8px 16px',
                  border: frapType === 'spontaneous' ? '2px solid #22c55e' : '2px solid #e2e8f0',
                  borderRadius: '8px',
                  background: frapType === 'spontaneous' ? '#dcfce7' : 'white',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: frapType === 'spontaneous' ? '#16a34a' : '#64748b'
                }}
              >
                Spontaneous (t½ = 9.6s)
              </button>
              <button
                onClick={() => setFrapType('laser')}
                style={{
                  padding: '8px 16px',
                  border: frapType === 'laser' ? '2px solid #f59e0b' : '2px solid #e2e8f0',
                  borderRadius: '8px',
                  background: frapType === 'laser' ? '#fef3c7' : 'white',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: frapType === 'laser' ? '#d97706' : '#64748b'
                }}
              >
                Laser-induced (t½ = 7.1s)
              </button>
            </div>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              style={{
                padding: '8px 20px',
                border: 'none',
                borderRadius: '8px',
                background: isPlaying ? '#ef4444' : '#22c55e',
                color: 'white',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: '600'
              }}
            >
              {isPlaying ? '⏸ Pause' : '▶ Play'}
            </button>
          </div>
        )}

        {/* Animation view */}
        {activeView === 'animation' && (
          <div style={{ padding: '24px', display: 'flex', gap: '24px', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '14px', fontWeight: '700', color: '#22c55e', marginBottom: '12px' }}>
                Pearling
              </div>
              <div style={{
                padding: '20px',
                background: '#f0fdf4',
                borderRadius: '12px',
                border: '2px solid #86efac'
              }}>
                <ProcessAnimation process="pearling" isPlaying={isPlaying} />
              </div>
              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '8px' }}>
                Reversible • No Drp1 • 2-120s
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '14px', fontWeight: '700', color: '#ef4444', marginBottom: '12px' }}>
                Fission
              </div>
              <div style={{
                padding: '20px',
                background: '#fef2f2',
                borderRadius: '12px',
                border: '2px solid #fca5a5'
              }}>
                <ProcessAnimation process="fission" isPlaying={isPlaying} />
              </div>
              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '8px' }}>
                Permanent • Requires Drp1 • ER-mediated
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Standard mode content */}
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
