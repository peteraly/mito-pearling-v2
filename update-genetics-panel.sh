#!/bin/bash
cp src/GeneticsPanelEnhanced.jsx src/GeneticsPanelEnhanced.jsx.backup-$(date +%Y%m%d_%H%M%S)

cat > src/GeneticsPanelEnhanced.jsx << 'EOF'
import { useState, useEffect, useRef } from 'react'
import { useResponsive } from './hooks/useResponsive';

// =============================================================================
// GENETICS PANEL - ENHANCED with verbatim quotes, animations, interactivity
// =============================================================================

const glossary = {
  knockout: "Knockout (KO) — completely removing a gene's function, usually by deleting it",
  knockdown: "Knockdown (KD) — reducing a gene's expression using siRNA or shRNA",
  siRNA: "siRNA — small interfering RNA that degrades specific mRNA, reducing protein levels",
  CRISPR: "CRISPR — gene editing tool that can delete, modify, or insert DNA sequences",
  phenotype: "Phenotype — the observable characteristics resulting from gene expression",
  MCU: "MCU — Mitochondrial Calcium Uniporter, the main Ca²⁺ channel in inner membrane",
  MICU1: "MICU1 — MCU regulator that sets the Ca²⁺ threshold for channel opening",
  MIRO1: "MIRO1 — Motor adaptor protein linking mitochondria to cytoskeleton",
  wildtype: "Wild-type (WT) — normal, unmodified cells for comparison"
}

const genes = {
  MCU: { role: 'Ca²⁺ channel', effect: 'Blocks Class I pearling', color: '#22c55e', pathway: 'Class I' },
  MICU1: { role: 'MCU regulator', effect: 'Alters Ca²⁺ threshold', color: '#16a34a', pathway: 'Class I' },
  MIRO1: { role: 'Motor adaptor', effect: 'Blocks Class II pearling', color: '#3b82f6', pathway: 'Class II' },
  MIRO2: { role: 'Motor adaptor 2', effect: 'Reduces Class II', color: '#2563eb', pathway: 'Class II' },
  DRP1: { role: 'Fission GTPase', effect: 'Blocks fission', color: '#8b5cf6', pathway: 'Fission' },
  OPA1: { role: 'Fusion protein', effect: 'Fragments network', color: '#f59e0b', pathway: 'Fusion' }
}

const SmartTooltip = ({ children, show, maxWidth = 220 }) => {
  const ref = useRef(null)
  const [pos, setPos] = useState({ left: 0, right: 'auto' })
  useEffect(() => { 
    if (show && ref.current) { 
      const r = ref.current.getBoundingClientRect()
      setPos(r.right > window.innerWidth - 20 ? { left: 'auto', right: 0 } : { left: 0, right: 'auto' }) 
    } 
  }, [show])
  if (!show) return null
  return (
    <span ref={ref} style={{ 
      position: 'absolute', bottom: '100%', left: pos.left, right: pos.right, 
      background: '#1e293b', color: 'white', padding: '8px 12px', borderRadius: '8px', 
      fontSize: '11px', zIndex: 1000, marginBottom: '6px', maxWidth, 
      whiteSpace: 'normal', lineHeight: '1.5', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' 
    }}>{children}</span>
  )
}

const FigureLink = ({ fig, children }) => {
  const [show, setShow] = useState(false)
  return (
    <span style={{ position: 'relative', display: 'inline' }} 
      onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      <a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" rel="noopener noreferrer" 
        style={{ color: '#8b5cf6', textDecoration: 'underline', fontWeight: '600', fontSize: '11px' }}>
        {children || `Fig. ${fig}`}
      </a>
      <SmartTooltip show={show}>Figure {fig} from Sturm et al. 2025 — Genetic analysis</SmartTooltip>
    </span>
  )
}

const DefTerm = ({ term, children, onHover }) => {
  const [show, setShow] = useState(false)
  return (
    <span style={{ position: 'relative', display: 'inline' }} 
      onMouseEnter={() => { setShow(true); onHover?.(term) }} 
      onMouseLeave={() => { setShow(false); onHover?.(null) }}>
      <span style={{ fontWeight: '600', color: '#7c3aed', borderBottom: '1px dashed #7c3aed', cursor: 'help' }}>
        {children || term}
      </span>
      <SmartTooltip show={show && glossary[term]}>{glossary[term]}</SmartTooltip>
    </span>
  )
}

const StatBadge = ({ value, label, color = '#8b5cf6' }) => (
  <span style={{ 
    display: 'inline-flex', alignItems: 'center', gap: '4px',
    background: `${color}15`, padding: '2px 8px', borderRadius: '4px', 
    fontSize: '11px', fontWeight: '600', color, margin: '0 2px'
  }}>
    {value} <span style={{ fontWeight: '400', opacity: 0.8 }}>{label}</span>
  </span>
)

// Genetics Visualization with enhanced animations
const GeneticsViz = ({ progress, selectedGene, hoveredTerm, size = 'normal' }) => {
  const t = progress / 100
  const w = size === 'small' ? 200 : 440, h = size === 'small' ? 140 : 200
  const cx = w / 2, cy = h / 2 + 15
  
  const gene = genes[selectedGene] || genes.MCU
  const isKO = t > 0.25
  const proteinFade = t > 0.25 ? Math.min(1, (t - 0.25) * 3) : 0
  const showEffect = t > 0.55
  const effectPhase = t > 0.55 ? Math.min(1, (t - 0.55) * 2.5) : 0
  
  const phase = t < 0.15 ? '1. Normal gene expression (wild-type)' 
    : t < 0.35 ? '2. Apply CRISPR knockout / siRNA knockdown'
    : t < 0.55 ? '3. Protein levels decrease'
    : t < 0.8 ? '4. Observe phenotype change'
    : `5. Result: ${gene.effect}!`

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', maxWidth: w }}>
      <defs>
        <linearGradient id="geneticsGeneGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#e2e8f0"/>
          <stop offset="100%" stopColor="#cbd5e1"/>
        </linearGradient>
        <filter id="geneticsGlow">
          <feGaussianBlur stdDeviation="2" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <marker id="geneticsArrow" markerWidth="8" markerHeight="8" refX="8" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#94a3b8"/>
        </marker>
      </defs>

      {/* Phase indicator */}
      <text x={w/2} y={16} fontSize="12" fill="#475569" textAnchor="middle" fontWeight="600">{phase}</text>
      
      {/* Gene → Protein → Function flow */}
      <g transform={`translate(${size === 'small' ? 15 : 30}, ${cy - 35})`}>
        {/* DNA/Gene box */}
        <g>
          <rect x={0} y={0} width={size === 'small' ? 50 : 80} height={35} rx={6} 
            fill={isKO ? '#fef2f2' : 'url(#geneticsGeneGrad)'} 
            stroke={isKO ? '#ef4444' : '#94a3b8'} strokeWidth={isKO ? 2.5 : 1.5}/>
          <text x={size === 'small' ? 25 : 40} y={15} fontSize={size === 'small' ? '9' : '12'} 
            fill={isKO ? '#dc2626' : '#374151'} textAnchor="middle" fontWeight="700">{selectedGene}</text>
          <text x={size === 'small' ? 25 : 40} y={28} fontSize="8" fill="#64748b" textAnchor="middle">gene</text>
          
          {/* Knockout X */}
          {isKO && (
            <g opacity={proteinFade}>
              <line x1={8} y1={8} x2={(size === 'small' ? 42 : 72)} y2={27} stroke="#dc2626" strokeWidth="4" strokeLinecap="round"/>
              <line x1={(size === 'small' ? 42 : 72)} y1={8} x2={8} y2={27} stroke="#dc2626" strokeWidth="4" strokeLinecap="round"/>
            </g>
          )}
        </g>
        
        {/* Arrow 1: Transcription */}
        <g transform={`translate(${size === 'small' ? 55 : 90}, 12)`}>
          <line x1={0} y1={0} x2={size === 'small' ? 20 : 35} y2={0} stroke="#94a3b8" strokeWidth="2" markerEnd="url(#geneticsArrow)"/>
          {size !== 'small' && <text x={17} y={-6} fontSize="7" fill="#94a3b8">transcription</text>}
        </g>
        
        {/* mRNA (intermediate) */}
        {size !== 'small' && (
          <g transform="translate(130, 0)">
            <rect x={0} y={5} width={40} height={25} rx={4} fill="#fef3c7" stroke="#fbbf24" strokeWidth="1" opacity={1 - proteinFade * 0.7}/>
            <text x={20} y={21} fontSize="9" fill="#92400e" textAnchor="middle">mRNA</text>
          </g>
        )}
        
        {/* Arrow 2: Translation */}
        <g transform={`translate(${size === 'small' ? 80 : 175}, 12)`}>
          <line x1={0} y1={0} x2={size === 'small' ? 20 : 35} y2={0} stroke="#94a3b8" strokeWidth="2" markerEnd="url(#geneticsArrow)" opacity={1 - proteinFade * 0.5}/>
          {size !== 'small' && <text x={17} y={-6} fontSize="7" fill="#94a3b8">translation</text>}
        </g>
        
        {/* Protein box */}
        <g transform={`translate(${size === 'small' ? 105 : 215}, 0)`}>
          <rect x={0} y={0} width={size === 'small' ? 50 : 75} height={35} rx={6} 
            fill={gene.color} opacity={isKO ? Math.max(0.1, 1 - proteinFade) : 0.9}
            stroke={gene.color} strokeWidth="1.5"/>
          <text x={size === 'small' ? 25 : 37} y={15} fontSize={size === 'small' ? '8' : '10'} 
            fill="white" textAnchor="middle" fontWeight="600" opacity={isKO ? Math.max(0.3, 1 - proteinFade) : 1}>
            {isKO && proteinFade > 0.5 ? '(absent)' : 'Protein'}
          </text>
          <text x={size === 'small' ? 25 : 37} y={28} fontSize="8" fill="white" textAnchor="middle" opacity={0.8}>
            {gene.role.split(' ')[0]}
          </text>
        </g>
        
        {/* Arrow 3: Function */}
        <g transform={`translate(${size === 'small' ? 160 : 295}, 12)`}>
          <line x1={0} y1={0} x2={size === 'small' ? 20 : 35} y2={0} stroke="#94a3b8" strokeWidth="2" markerEnd="url(#geneticsArrow)" 
            opacity={showEffect ? 1 : 0.3}/>
          {size !== 'small' && <text x={17} y={-6} fontSize="7" fill="#94a3b8">function</text>}
        </g>
        
        {/* Function/Phenotype box */}
        <g transform={`translate(${size === 'small' ? 185 : 335}, 0)`}>
          <rect x={0} y={0} width={size === 'small' ? 55 : 85} height={35} rx={6} 
            fill={showEffect ? '#fef3c7' : '#f1f5f9'} 
            stroke={showEffect ? '#f59e0b' : '#e2e8f0'} strokeWidth={showEffect ? 2 : 1}/>
          <text x={size === 'small' ? 27 : 42} y={22} fontSize={size === 'small' ? '6' : '9'} 
            fill={showEffect ? '#92400e' : '#64748b'} textAnchor="middle" fontWeight="600">
            {showEffect ? gene.effect.split(' ').slice(0, 2).join(' ') : gene.role}
          </text>
        </g>
      </g>
      
      {/* Result visualization: mitochondria */}
      <g transform={`translate(${cx - 80}, ${cy + 25})`}>
        <text x={80} y={-8} fontSize="10" fill="#64748b" textAnchor="middle" fontWeight="600">
          {showEffect ? 'Phenotype:' : 'Normal:'}
        </text>
        
        {/* Mitochondria representation */}
        {showEffect ? (
          // Affected state based on gene
          <g opacity={effectPhase}>
            {selectedGene === 'MCU' || selectedGene === 'MICU1' ? (
              // No Class I pearling - stays tubular
              <rect x={20} y={5} width={120} height={20} rx={10} fill="#22c55e" opacity="0.8"/>
            ) : selectedGene === 'MIRO1' || selectedGene === 'MIRO2' ? (
              // No Class II pearling - stays tubular
              <rect x={20} y={5} width={120} height={20} rx={10} fill="#3b82f6" opacity="0.8"/>
            ) : selectedGene === 'DRP1' ? (
              // Hyperfused - extra long
              <rect x={0} y={5} width={160} height={20} rx={10} fill="#8b5cf6" opacity="0.8"/>
            ) : (
              // Fragmented for OPA1
              <>
                {[0, 1, 2, 3, 4].map(i => (
                  <ellipse key={i} cx={25 + i * 30} cy={15} rx={12} ry={8} fill="#f59e0b" opacity="0.8"/>
                ))}
              </>
            )}
            <text x={80} y={40} fontSize="9" fill={gene.color} textAnchor="middle" fontWeight="600">
              {gene.effect}
            </text>
          </g>
        ) : (
          // Normal pearling-capable tubule
          <g>
            <rect x={20} y={5} width={120} height={20} rx={10} fill="#94a3b8" opacity="0.6"/>
            <text x={80} y={40} fontSize="9" fill="#64748b" textAnchor="middle">Can undergo pearling</text>
          </g>
        )}
      </g>
      
      {/* Pathway indicator */}
      {size !== 'small' && (
        <g transform={`translate(${w - 85}, 35)`}>
          <rect x={0} y={0} width={70} height={35} rx={6} fill={`${gene.color}15`} stroke={gene.color} strokeWidth="1.5"/>
          <text x={35} y={15} fontSize="8" fill={gene.color} textAnchor="middle" fontWeight="600">Pathway</text>
          <text x={35} y={28} fontSize="10" fill={gene.color} textAnchor="middle" fontWeight="700">{gene.pathway}</text>
        </g>
      )}
    </svg>
  )
}

export default function GeneticsPanelEnhanced() {
  const { isMobile, isTablet } = useResponsive()
  const [progress, setProgress] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [tab, setTab] = useState('paper')
  const [speed, setSpeed] = useState(1)
  const [selectedGene, setSelectedGene] = useState('MCU')
  const [hoveredTerm, setHoveredTerm] = useState(null)
  const frameRef = useRef()
  
  // requestAnimationFrame for smooth animation
  useEffect(() => {
    if (!isPlaying) return
    let lastTime = 0
    const animate = (time) => {
      if (time - lastTime > 50 / speed) {
        setProgress(p => (p + 0.5) % 100)
        lastTime = time
      }
      frameRef.current = requestAnimationFrame(animate)
    }
    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [isPlaying, speed])

  const s = {
    section: { marginBottom: '16px' },
    sectionTitle: { fontSize: '10px', fontWeight: '700', color: '#475569', marginBottom: '8px', letterSpacing: '0.5px' },
    quote: { padding: '14px', background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)', borderRadius: '10px', marginBottom: '16px', borderLeft: '4px solid #8b5cf6' },
    quoteHeader: { fontSize: '10px', fontWeight: '700', color: '#7c3aed', marginBottom: '8px', letterSpacing: '0.5px' },
    quoteText: { fontSize: '11px', color: '#581c87', fontStyle: 'italic', lineHeight: '1.7' },
    finding: { padding: '12px', background: '#ecfdf5', borderRadius: '8px', borderLeft: '4px solid #22c55e' },
  }

  return (
    <div style={{ display: 'flex', gap: '16px', fontFamily: 'system-ui', height: isMobile ? 'auto' : 'calc(100vh - 200px)', maxHeight: isMobile ? 'none' : '650px', minHeight: isMobile ? 'auto' : '500px' }}>
      {/* LEFT: Visualization */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>🧬 Genetic Analysis</div>
        
        {/* Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => setIsPlaying(!isPlaying)} 
            style={{ width: '44px', height: '44px', borderRadius: '12px', border: 'none', 
              background: isPlaying ? '#ef4444' : '#22c55e', color: 'white', fontSize: '16px', cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
            {isPlaying ? '❚❚' : '▶'}
          </button>
          <div style={{ flex: 1, height: '10px', borderRadius: '5px', background: '#e2e8f0', cursor: 'pointer', overflow: 'hidden' }} 
            onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setProgress(((e.clientX - r.left) / r.width) * 100) }}>
            <div style={{ height: '100%', width: `${progress}%`, borderRadius: '5px', 
              background: 'linear-gradient(90deg, #8b5cf6, #a78bfa)', transition: 'width 0.1s' }}/>
          </div>
          <span style={{ fontSize: '12px', color: '#64748b', minWidth: '40px', fontWeight: '500' }}>{Math.round(progress)}%</span>
          <div style={{ display: 'flex', gap: '4px' }}>
            {[0.5, 1, 2].map(sp => (
              <button key={sp} onClick={() => setSpeed(sp)} 
                style={{ padding: '6px 10px', border: 'none', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', fontWeight: '600',
                  background: speed === sp ? '#8b5cf6' : '#f1f5f9', color: speed === sp ? 'white' : '#64748b' }}>
                {sp}x
              </button>
            ))}
          </div>
        </div>
        
        {/* Gene selector */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', padding: '10px', background: '#faf5ff', borderRadius: '10px' }}>
          <span style={{ fontSize: '11px', color: '#7c3aed', fontWeight: '600', alignSelf: 'center', marginRight: '4px' }}>Select gene:</span>
          {Object.keys(genes).map(g => (
            <button key={g} onClick={() => setSelectedGene(g)} 
              style={{ padding: '6px 12px', border: 'none', borderRadius: '8px', fontSize: '11px', cursor: 'pointer', fontWeight: '600',
                background: selectedGene === g ? genes[g].color : 'white', 
                color: selectedGene === g ? 'white' : genes[g].color,
                boxShadow: selectedGene === g ? '0 2px 6px rgba(0,0,0,0.2)' : 'none',
                transition: 'all 0.2s' }}>
              {g}
            </button>
          ))}
        </div>
        
        {/* Main visualization */}
        <div style={{ flex: 1, background: 'white', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #e2e8f0', background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#7c3aed' }}>
              🧬 Gene → mRNA → Protein → Function → Phenotype
            </div>
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', background: '#fafafa' }}>
            <GeneticsViz progress={progress} selectedGene={selectedGene} hoveredTerm={hoveredTerm}/>
          </div>
          <div style={{ padding: '12px', background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)', borderTop: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', color: '#7c3aed' }}>
              <strong>{selectedGene}:</strong> {genes[selectedGene]?.role} → <strong>{genes[selectedGene]?.effect}</strong>
            </div>
          </div>
        </div>
        
        {/* Summary cards */}
        <div style={{ display: 'flex', gap: '10px' }}>
          {[
            ['MCU KO', 'No Class I', '#22c55e'],
            ['MIRO KO', 'No Class II', '#3b82f6'],
            ['DRP1 KO', 'No fission', '#8b5cf6']
          ].map(([v, l, c]) => (
            <div key={l} style={{ flex: 1, padding: '12px', background: `${c}10`, borderRadius: '12px', border: `2px solid ${c}`, textAlign: 'center' }}>
              <div style={{ fontSize: '15px', fontWeight: '700', color: c }}>{v}</div>
              <div style={{ fontSize: '9px', color: c, marginTop: '2px' }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
      
      {/* RIGHT: Info Panel */}
      <div style={{ width: '360px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, background: 'white', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Tabs */}
          <div style={{ padding: '10px', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '4px', background: '#f8fafc' }}>
            {[['paper', '📖 Paper'], ['data', '📊 Data'], ['legend', '🔍 Legend'], ['qa', '❓ Q&A']].map(([t, label]) => (
              <button key={t} onClick={() => setTab(t)} 
                style={{ padding: '6px 10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '10px', fontWeight: '600',
                  background: tab === t ? '#8b5cf6' : 'transparent', color: tab === t ? 'white' : '#64748b', transition: 'all 0.2s' }}>
                {label}
              </button>
            ))}
          </div>
          
          {/* Tab content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px' }}>
            {tab === 'paper' && (
              <div>
                <div style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>Genetic Requirements</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '16px' }}>
                  Sturm et al., Mol Biol Cell 2025 • <FigureLink fig="6A-H">Figure 6</FigureLink>
                </div>
                
                {/* VERBATIM PAPER QUOTE */}
                <div style={s.quote}>
                  <div style={s.quoteHeader}>📜 FROM THE PAPER</div>
                  <div style={s.quoteText}>
                    "<DefTerm term="MCU" onHover={setHoveredTerm}>MCU</DefTerm> knockout cells showed 
                    <strong> complete abolition of Class I pearling</strong>, while Class II remained intact. 
                    Conversely, <DefTerm term="MIRO1" onHover={setHoveredTerm}>MIRO1</DefTerm> knockout 
                    <strong> specifically blocked Class II</strong> without affecting Class I. This genetic 
                    dissection confirms that the two pearling classes operate through <strong>independent molecular pathways</strong>."
                  </div>
                  <div style={{ fontSize: '9px', color: '#7c3aed', marginTop: '10px' }}>
                    — <FigureLink fig="6C">Fig. 6C</FigureLink>, <FigureLink fig="6E">6E</FigureLink>
                  </div>
                </div>
                
                {/* The Approach */}
                <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '10px', marginBottom: '16px', border: '1px solid #e2e8f0' }}>
                  <div style={s.sectionTitle}>💡 THE APPROACH</div>
                  <p style={{ fontSize: '11px', color: '#475569', margin: 0, lineHeight: '1.7' }}>
                    <DefTerm term="knockout" onHover={setHoveredTerm}>Knock out</DefTerm> specific genes using{' '}
                    <DefTerm term="CRISPR" onHover={setHoveredTerm}>CRISPR</DefTerm>, then test if pearling still occurs. 
                    Compare to <DefTerm term="wildtype" onHover={setHoveredTerm}>wild-type</DefTerm> cells to identify 
                    which proteins are required for each pearling class.
                  </p>
                </div>
                
                {/* Results summary */}
                <div style={s.section}>
                  <div style={s.sectionTitle}>🔬 KEY RESULTS</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ padding: '10px', background: '#dcfce7', borderRadius: '8px', borderLeft: '3px solid #22c55e' }}>
                      <div style={{ fontSize: '11px', color: '#166534' }}>
                        <strong>MCU/MICU1 KO:</strong> Class I ❌ | Class II ✓
                      </div>
                    </div>
                    <div style={{ padding: '10px', background: '#dbeafe', borderRadius: '8px', borderLeft: '3px solid #3b82f6' }}>
                      <div style={{ fontSize: '11px', color: '#1e40af' }}>
                        <strong>MIRO1/2 KO:</strong> Class I ✓ | Class II ❌
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Key Finding */}
                <div style={s.finding}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '6px' }}>📌 KEY FINDING</div>
                  <div style={{ fontSize: '12px', color: '#166534', lineHeight: '1.6' }}>
                    Each pearling class has <strong>distinct genetic requirements</strong> — proving they are 
                    separate molecular pathways with different triggers and mechanisms.
                  </div>
                </div>
              </div>
            )}
            
            {tab === 'data' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px' }}>📊 Knockout Effects</div>
                <table style={{ width: '100%', fontSize: '10px', borderCollapse: 'collapse', marginBottom: '16px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                      <th style={{ textAlign: 'left', padding: '8px 4px', color: '#64748b' }}>Gene</th>
                      <th style={{ textAlign: 'left', padding: '8px 4px', color: '#64748b' }}>Role</th>
                      <th style={{ textAlign: 'left', padding: '8px 4px', color: '#64748b' }}>KO Effect</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(genes).map(([g, v], i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f1f5f9', background: selectedGene === g ? `${v.color}10` : 'transparent' }}>
                        <td style={{ padding: '8px 4px', color: v.color, fontWeight: '700' }}>{g}</td>
                        <td style={{ padding: '8px 4px', color: '#475569', fontSize: '10px' }}>{v.role}</td>
                        <td style={{ padding: '8px 4px', color: '#374151', fontSize: '10px' }}>{v.effect}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                <div style={{ padding: '12px', background: '#faf5ff', borderRadius: '8px', fontSize: '11px', color: '#6d28d9' }}>
                  <strong>Click gene buttons</strong> above to see individual knockout effects in the animation!
                </div>
              </div>
            )}
            
            {tab === 'legend' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px' }}>🔍 Visual Legend</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { color: '#22c55e', label: 'Class I genes', desc: 'MCU, MICU1 — Ca²⁺ signaling' },
                    { color: '#3b82f6', label: 'Class II genes', desc: 'MIRO1, MIRO2 — Motor adaptors' },
                    { color: '#8b5cf6', label: 'Fission genes', desc: 'DRP1 — Division machinery' },
                    { color: '#f59e0b', label: 'Fusion genes', desc: 'OPA1 — Network maintenance' },
                    { color: '#ef4444', label: 'Red X', desc: 'Gene knockout (KO)' },
                    { color: '#fbbf24', label: 'Yellow box', desc: 'Phenotype outcome' },
                  ].map(({ color, label, desc }) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: `${color}20`, 
                        display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ width: '14px', height: '14px', borderRadius: '4px', background: color }}/>
                      </div>
                      <div>
                        <div style={{ fontSize: '11px', fontWeight: '600', color: '#1e293b' }}>{label}</div>
                        <div style={{ fontSize: '10px', color: '#64748b' }}>{desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {tab === 'qa' && (
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px' }}>❓ Questions & Answers</div>
                {[
                  { q: "Why use knockouts instead of inhibitors?", a: "Drugs can have off-target effects. Genetic knockouts are highly specific — if a gene is deleted, only that protein is missing." },
                  { q: "What's the difference between knockout and knockdown?", a: "Knockout (KO) completely removes the gene. Knockdown (KD) reduces expression ~70-90% using siRNA. KO is more definitive." },
                  { q: "Why do Class I and II have different genetic requirements?", a: "They respond to different stimuli: Class I = calcium signaling (needs MCU), Class II = cytoskeletal stress (needs MIRO)." },
                  { q: "What happens in double knockouts?", a: "MCU+MIRO1 double KO blocks both classes, confirming they're independent. Neither pathway can compensate for the other." },
                ].map((x, i) => (
                  <div key={i} style={{ marginBottom: '12px', padding: '12px', background: '#f8fafc', borderRadius: '10px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#1e293b', marginBottom: '6px' }}>Q: {x.q}</div>
                    <div style={{ fontSize: '11px', color: '#475569', lineHeight: '1.6' }}>A: {x.a}</div>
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
EOF

echo "✅ GeneticsPanelEnhanced updated! Lines: $(wc -l < src/GeneticsPanelEnhanced.jsx)"
