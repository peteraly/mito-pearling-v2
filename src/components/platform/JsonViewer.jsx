import { useState } from 'react'

/**
 * JsonViewer - Expandable JSON display with syntax highlighting
 */
export default function JsonViewer({ data, title, defaultExpanded = false, maxHeight = 300 }) {
  const [expanded, setExpanded] = useState(defaultExpanded)

  if (!data) return null

  // Syntax highlight JSON
  const highlightJson = (json) => {
    const str = JSON.stringify(json, null, 2)
    return str
      .replace(/"([^"]+)":/g, '<span style="color: #7dd3fc">"$1"</span>:') // keys
      .replace(/: "([^"]+)"/g, ': <span style="color: #86efac">"$1"</span>') // string values
      .replace(/: (\d+\.?\d*)/g, ': <span style="color: #fcd34d">$1</span>') // numbers
      .replace(/: (true|false)/g, ': <span style="color: #c4b5fd">$1</span>') // booleans
      .replace(/: (null)/g, ': <span style="color: #94a3b8">$1</span>') // null
  }

  return (
    <div style={{ marginTop: '8px' }}>
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 10px',
          background: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '6px',
          color: '#94a3b8',
          fontSize: '11px',
          fontWeight: '500',
          cursor: 'pointer',
          transition: 'all 0.15s ease'
        }}
      >
        <span style={{
          transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
          transition: 'transform 0.15s ease'
        }}>
          ▶
        </span>
        {title || 'View JSON'}
        <span style={{
          marginLeft: 'auto',
          padding: '2px 6px',
          background: '#334155',
          borderRadius: '4px',
          fontSize: '10px'
        }}>
          {typeof data === 'object' ? Object.keys(data).length + ' keys' : typeof data}
        </span>
      </button>

      {expanded && (
        <pre
          style={{
            marginTop: '8px',
            padding: '12px',
            background: '#0f172a',
            border: '1px solid #1e293b',
            borderRadius: '8px',
            color: '#e2e8f0',
            fontSize: '11px',
            fontFamily: 'ui-monospace, monospace',
            lineHeight: '1.5',
            maxHeight: `${maxHeight}px`,
            overflow: 'auto',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word'
          }}
          dangerouslySetInnerHTML={{ __html: highlightJson(data) }}
        />
      )}
    </div>
  )
}

/**
 * Compact summary of data for stage cards
 */
export function DataSummary({ data, type }) {
  if (!data) return <span style={{ color: '#64748b' }}>No data</span>

  const summaries = {
    extractor: () => {
      const sections = data.sections?.length || 0
      const figures = data.figures?.length || 0
      const numbers = data.extractedData?.numbers?.length || 0
      const pValues = data.extractedData?.statistics?.pValues?.length || 0
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <SummaryRow icon="📑" label="Sections" value={sections} />
          <SummaryRow icon="🖼" label="Figures" value={figures} />
          <SummaryRow icon="🔢" label="Numbers extracted" value={numbers} />
          <SummaryRow icon="📊" label="P-values" value={pValues} />
        </div>
      )
    },

    chunker: () => {
      const beats = data.beats?.length || 0
      const hasArc = !!data.narrativeArc
      const beatTypes = data.beats?.map(b => b.type) || []
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <SummaryRow icon="📖" label="Story beats" value={beats} />
          <SummaryRow icon="🎭" label="Narrative arc" value={hasArc ? 'Yes' : 'No'} />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
            {beatTypes.map((type, i) => (
              <span key={i} style={{
                padding: '2px 6px',
                background: getBeatColor(type),
                borderRadius: '4px',
                fontSize: '9px',
                color: 'white',
                fontWeight: '500'
              }}>
                {type}
              </span>
            ))}
          </div>
        </div>
      )
    },

    architect: () => {
      const panels = data.panels?.length || 0
      const primitiveTypes = [...new Set(data.panels?.map(p =>
        p.primitives?.[0]?.type || p.visualizationType || 'unknown'
      ) || [])]
      const hasBindings = data.panels?.some(p => p.dataBindings?.length > 0)
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <SummaryRow icon="🎨" label="Panels designed" value={panels} />
          <SummaryRow icon="🔗" label="Data bindings" value={hasBindings ? 'Yes' : 'None'} warn={!hasBindings} />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
            {primitiveTypes.map((type, i) => (
              <span key={i} style={{
                padding: '2px 6px',
                background: '#3b82f6',
                borderRadius: '4px',
                fontSize: '9px',
                color: 'white',
                fontWeight: '500'
              }}>
                {type}
              </span>
            ))}
          </div>
        </div>
      )
    },

    assembler: () => {
      const panels = data.panels?.length || 0
      const triggers = data.scrollTriggers?.length || 0
      const hasZoom = !!data.zoomConfig
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <SummaryRow icon="🔧" label="Panels assembled" value={panels} />
          <SummaryRow icon="📜" label="Scroll triggers" value={triggers} />
          <SummaryRow icon="🔍" label="Zoom config" value={hasZoom ? 'Yes' : 'No'} />
        </div>
      )
    },

    verifier: () => {
      const passed = data.passed
      const score = data.overallScore || 0
      const errors = data.errors?.length || 0
      const warnings = data.warnings?.length || 0
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <SummaryRow
            icon={passed ? '✅' : '❌'}
            label="Validation"
            value={passed ? 'Passed' : 'Failed'}
            warn={!passed}
          />
          <SummaryRow icon="📊" label="Score" value={`${score}/100`} />
          <SummaryRow icon="🚨" label="Errors" value={errors} warn={errors > 0} />
          <SummaryRow icon="⚠️" label="Warnings" value={warnings} warn={warnings > 0} />
        </div>
      )
    }
  }

  const renderSummary = summaries[type]
  return renderSummary ? renderSummary() : <span>Data available</span>
}

function SummaryRow({ icon, label, value, warn = false }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '12px'
    }}>
      <span>{icon}</span>
      <span style={{ color: '#94a3b8' }}>{label}:</span>
      <span style={{
        color: warn ? '#f87171' : '#e2e8f0',
        fontWeight: '600'
      }}>
        {value}
      </span>
    </div>
  )
}

function getBeatColor(type) {
  const colors = {
    hook: '#8b5cf6',
    context: '#6366f1',
    mechanism: '#3b82f6',
    evidence: '#22c55e',
    result: '#f59e0b',
    implication: '#ec4899'
  }
  return colors[type] || '#64748b'
}
