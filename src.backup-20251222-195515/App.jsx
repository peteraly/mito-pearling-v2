import ETCPanelWithText from './ETCPanelWithText'
import ETCPanel10x from './ETCPanel10x'
import FRAPPanelEnhanced from "./FRAPPanelEnhanced"
import LaserPanelEnhanced from "./LaserPanelEnhanced"
import OsmoticPanelEnhanced from "./OsmoticPanelEnhanced"
import TwoClassesPanelEnhanced from "./TwoClassesPanelEnhanced"
import OverviewPanelEnhanced from "./OverviewPanelEnhanced"
import CellTypesPanelEnhanced from "./CellTypesPanelEnhanced"
import { useState, useEffect, useRef } from 'react'

export default function App() {
  const [panel, setPanel] = useState(0)
  const [mode, setMode] = useState('standard')
  const [playing, setPlaying] = useState(true)
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState(0)
  const [classView, setClassView] = useState('both')
  const [osmolarity, setOsmolarity] = useState(280)
  const [tension, setTension] = useState(50)
  const [bending, setBending] = useState(70)
  const [pressure, setPressure] = useState(30)
  const [selectedKO, setSelectedKO] = useState('MIC60')
  const [selectedInhib, setSelectedInhib] = useState(null)
  const [needlePos, setNeedlePos] = useState(80)
  const [drp1Active, setDrp1Active] = useState(true)
  const [laserFired, setLaserFired] = useState(false)
  const [laserWave, setLaserWave] = useState(0)
  const [bleachedPearl, setBleachedPearl] = useState(null)
  const [recovery, setRecovery] = useState(0)
  const [electronPos, setElectronPos] = useState(0)
  const [showCristae, setShowCristae] = useState(true)
  const [selectedCell, setSelectedCell] = useState('U2OS')
  const [energyLandscape, setEnergyLandscape] = useState([])

  // Main animation loop
  useEffect(() => {
    if (!playing) return
    let last = 0, animId
    const tick = (t) => {
      if (last) {
        const delta = t - last
        setProgress(p => (p + delta * 0.015) % 100)
        setPhase(p => (p + delta * 0.002) % (Math.PI * 2))
        setElectronPos(p => (p + delta * 0.05) % 400)
      }
      last = t
      animId = requestAnimationFrame(tick)
    }
    animId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(animId)
  }, [playing])

  // FRAP recovery animation
  useEffect(() => {
    if (bleachedPearl === null || recovery >= 100) return
    const interval = setInterval(() => setRecovery(r => Math.min(100, r + 2)), 80)
    return () => clearInterval(interval)
  }, [bleachedPearl, recovery])

  // Laser propagation animation
  useEffect(() => {
    if (!laserFired || laserWave >= 100) return
    const interval = setInterval(() => setLaserWave(w => Math.min(100, w + 3)), 30)
    return () => clearInterval(interval)
  }, [laserFired, laserWave])

  // Energy landscape calculation
  useEffect(() => {
    const points = []
    for (let x = 0; x <= 100; x += 2) {
      const tubuleEnergy = 50 + Math.sin(x * 0.1) * 10
      const pearlEnergy = 30 + (tension + pressure - bending) * 0.3 + Math.sin(x * 0.3) * 5
      points.push({ x, tubule: tubuleEnergy, pearl: pearlEnergy })
    }
    setEnergyLandscape(points)
  }, [tension, pressure, bending])

  const panels = [
    { id: 'overview', title: 'Overview', icon: '1' },
    { id: 'cells', title: 'Cell Types', icon: '2' },
    { id: 'classes', title: 'Two Classes', icon: '3' },
    { id: 'osmotic', title: 'Osmotic', icon: '4' },
    { id: 'laser', title: 'Laser', icon: '5' },
    { id: 'frap', title: 'FRAP', icon: '6' },
    { id: 'etc', title: 'ETC', icon: '7' },
    { id: 'genetics', title: 'Genetics', icon: '8' },
    { id: 'afm', title: 'AFM', icon: '9' },
    { id: 'model', title: 'Model', icon: '10' },
    { id: 'fission', title: 'Fission', icon: '11' },
  ]

  const Text = ({ simple, standard, expert }) => {
    if (mode === 'simple') return simple
    if (mode === 'expert') return expert || standard
    return standard
  }

  const Toggle = () => (
    <div style={{display:'flex',gap:'8px',marginBottom:'20px',padding:'4px',background:'#f1f5f9',borderRadius:'12px',width:'fit-content'}}>
      {['simple','standard','expert'].map(m => (
        <button key={m} onClick={() => setMode(m)} style={{
          padding:'10px 18px',border:'none',borderRadius:'8px',cursor:'pointer',
          background: mode===m ? 'white' : 'transparent',
          color: mode===m ? '#1e293b' : '#64748b',
          fontWeight: mode===m ? '600' : '400',
          boxShadow: mode===m ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
          transition: 'all 0.2s'
        }}>{m.charAt(0).toUpperCase()+m.slice(1)}</button>
      ))}
    </div>
  )

  const Box = ({ title, children, warn }) => (
    <div style={{background:warn?'#fef3c7':'#f0f9ff',border:`2px solid ${warn?'#fcd34d':'#bfdbfe'}`,borderRadius:'12px',padding:'16px',marginTop:'16px'}}>
      {title && <h5 style={{margin:'0 0 8px',color:warn?'#92400e':'#1e40af',fontSize:'14px'}}>{title}</h5>}
      <div style={{lineHeight:'1.6',color:'#374151'}}>{children}</div>
    </div>
  )

  const SimpleBox = ({ children }) => mode === 'simple' ? (
    <div style={{background:'linear-gradient(135deg,#f0f9ff,#e0f2fe)',border:'2px solid #bfdbfe',borderRadius:'12px',padding:'16px',marginBottom:'20px'}}>{children}</div>
  ) : null

  const ExpertBox = ({ children }) => mode === 'expert' ? (
    <div style={{background:'linear-gradient(135deg,#f8fafc,#f1f5f9)',borderLeft:'4px solid #3b82f6',borderRadius:'8px',padding:'16px',marginTop:'16px'}}>{children}</div>
  ) : null

  const Slider = ({ label, value, onChange, min=0, max=100, color='#3b82f6' }) => (
    <div style={{marginBottom:'16px'}}>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:'4px'}}>
        <span style={{fontSize:'14px',color:'#374151'}}>{label}</span>
        <span style={{fontSize:'14px',fontWeight:'600',color}}>{value}</span>
      </div>
      <input type="range" min={min} max={max} value={value} onChange={e => onChange(Number(e.target.value))} style={{width:'100%',accentColor:color,height:'8px'}} />
    </div>
  )

  const Controls = () => (
    <div style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'16px',padding:'12px 16px',background:'linear-gradient(135deg,#f8fafc,#f1f5f9)',borderRadius:'12px',boxShadow:'inset 0 1px 2px rgba(0,0,0,0.05)'}}>
      <button onClick={() => setPlaying(!playing)} style={{width:'44px',height:'44px',border:'none',background:'linear-gradient(135deg,#3b82f6,#2563eb)',color:'white',borderRadius:'50%',cursor:'pointer',fontSize:'16px',boxShadow:'0 2px 8px rgba(59,130,246,0.4)',transition:'transform 0.1s'}}>{playing ? '❚❚' : '▶'}</button>
      <div style={{flex:1,height:'8px',background:'#e2e8f0',borderRadius:'4px',overflow:'hidden',boxShadow:'inset 0 1px 2px rgba(0,0,0,0.1)'}}>
        <div style={{height:'100%',width:`${progress}%`,background:'linear-gradient(90deg,#3b82f6,#8b5cf6,#ec4899)',transition:'width 0.1s'}}/>
      </div>
      <span style={{fontSize:'12px',color:'#64748b',minWidth:'40px'}}>{progress.toFixed(0)}%</span>
    </div>
  )

  const DataBadge = ({ value, label, color }) => (
    <div style={{padding:'12px 16px',background:'white',borderRadius:'12px',border:`2px solid ${color}`,textAlign:'center',boxShadow:'0 2px 8px rgba(0,0,0,0.05)'}}>
      <div style={{fontSize:'20px',fontWeight:'bold',color,textShadow:'0 1px 2px rgba(0,0,0,0.1)'}}>{value}</div>
      <div style={{fontSize:'10px',color:'#64748b',textTransform:'uppercase',letterSpacing:'0.5px'}}>{label}</div>
    </div>
  )

  // 3D-style mitochondrion with cristae
  const Mito3D = ({ progress, showCristae = true }) => {
    const pearlPhase = progress / 100
    const numPearls = 5
    const cristaeLines = 8
    
    return (
      <svg viewBox="0 0 450 160" style={{width:'100%',maxWidth:'550px',display:'block',margin:'20px auto'}}>
        <defs>
          <linearGradient id="mitoGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4ade80"/>
            <stop offset="30%" stopColor="#22c55e"/>
            <stop offset="70%" stopColor="#16a34a"/>
            <stop offset="100%" stopColor="#15803d"/>
          </linearGradient>
          <linearGradient id="pearlGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24"/>
            <stop offset="30%" stopColor="#f59e0b"/>
            <stop offset="70%" stopColor="#d97706"/>
            <stop offset="100%" stopColor="#b45309"/>
          </linearGradient>
          <linearGradient id="innerGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#86efac"/>
            <stop offset="100%" stopColor="#4ade80"/>
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="shadow">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.2"/>
          </filter>
        </defs>
        
        {/* Background */}
        <rect x="0" y="0" width="450" height="160" fill="#f8fafc" rx="12"/>
        
        {pearlPhase < 0.3 ? (
          // Tubule phase
          <g filter="url(#shadow)">
            <ellipse cx="225" cy="70" rx={180 - pearlPhase * 100} ry={35 + pearlPhase * 10} fill="url(#mitoGrad)"/>
            <ellipse cx="225" cy="70" rx={160 - pearlPhase * 100} ry={25 + pearlPhase * 5} fill="url(#innerGrad)" opacity="0.6"/>
            {showCristae && [...Array(cristaeLines)].map((_, i) => (
              <path key={i} d={`M ${80 + i * 40} ${50 + Math.sin(phase + i) * 5} Q ${90 + i * 40} 90 ${80 + i * 40} ${90 + Math.sin(phase + i) * 5}`} stroke="#16a34a" strokeWidth="2" fill="none" opacity="0.7"/>
            ))}
          </g>
        ) : pearlPhase < 0.7 ? (
          // Constricting phase
          <g filter="url(#shadow)">
            {[...Array(5)].map((_, i) => {
              const x = 65 + i * 80
              const constrict = (pearlPhase - 0.3) * 2.5
              const ry = i % 2 === 0 ? 35 - constrict * 15 : 35
              return (
                <g key={i}>
                  <ellipse cx={x} cy="70" rx={35} ry={ry} fill={i % 2 === 0 ? "url(#pearlGrad)" : "url(#mitoGrad)"}/>
                  {i < 4 && <rect x={x + 30} y={65} width={20} height={10} fill={constrict > 0.5 ? "#f59e0b" : "#22c55e"} rx="2"/>}
                </g>
              )
            })}
          </g>
        ) : (
          // Pearled phase
          <g filter="url(#shadow)">
            {[...Array(numPearls)].map((_, i) => {
              const x = 55 + i * 85
              const r = 32 + Math.sin(phase + i * 0.5) * 4
              return (
                <g key={i}>
                  <circle cx={x} cy="70" r={r} fill="url(#pearlGrad)" filter="url(#glow)"/>
                  <ellipse cx={x} cy="60" rx={r * 0.6} ry={r * 0.3} fill="white" opacity="0.3"/>
                  {showCristae && (
                    <path d={`M ${x - 10} ${60} Q ${x} ${80} ${x + 10} ${60}`} stroke="#d97706" strokeWidth="2" fill="none" opacity="0.5"/>
                  )}
                  {i < numPearls - 1 && (
                    <line x1={x + r} y1="70" x2={x + 85 - r} y2="70" stroke="#f59e0b" strokeWidth={6 + Math.sin(phase + i) * 2} strokeLinecap="round"/>
                  )}
                </g>
              )
            })}
          </g>
        )}
        
        {/* Phase indicator */}
        <text x="225" y="140" textAnchor="middle" fontSize="13" fill="#64748b" fontWeight="500">
          {pearlPhase < 0.3 ? '● Tubule' : pearlPhase < 0.7 ? '◐ Constricting...' : '○ Pearled'}
        </text>
        
        {/* Progress dots */}
        <g>
          {[0.15, 0.5, 0.85].map((p, i) => (
            <circle key={i} cx={160 + i * 65} cy="150" r="4" fill={pearlPhase >= p ? '#3b82f6' : '#e2e8f0'}/>
          ))}
        </g>
      </svg>
    )
  }

  // Cell visualization with mitochondria
  const CellViz = ({ cellType, pearlingRate }) => {
    const colors = { U2OS: '#ef4444', HEK293: '#f97316', Neurons: '#3b82f6', Fibroblasts: '#22c55e' }
    const color = colors[cellType] || '#64748b'
    const numMito = Math.floor(pearlingRate / 3)
    
    return (
      <svg viewBox="0 0 200 200" style={{width:'100%',maxWidth:'200px'}}>
        <defs>
          <radialGradient id={`cellGrad-${cellType}`} cx="30%" cy="30%">
            <stop offset="0%" stopColor={color} stopOpacity="0.2"/>
            <stop offset="100%" stopColor={color} stopOpacity="0.4"/>
          </radialGradient>
        </defs>
        {/* Cell membrane */}
        <ellipse cx="100" cy="100" rx="85" ry="80" fill={`url(#cellGrad-${cellType})`} stroke={color} strokeWidth="3"/>
        {/* Nucleus */}
        <ellipse cx="100" cy="100" rx="30" ry="25" fill={color} opacity="0.3" stroke={color} strokeWidth="2"/>
        {/* Mitochondria */}
        {[...Array(8)].map((_, i) => {
          const angle = (i / 8) * Math.PI * 2 + phase * 0.5
          const r = 50 + Math.sin(phase + i) * 10
          const x = 100 + Math.cos(angle) * r
          const y = 100 + Math.sin(angle) * r
          const isPearled = i < numMito
          return (
            <g key={i} transform={`translate(${x},${y}) rotate(${angle * 180 / Math.PI + 90})`}>
              {isPearled ? (
                <g>
                  <circle cx="-8" cy="0" r="5" fill="#f59e0b"/>
                  <circle cx="0" cy="0" r="5" fill="#f59e0b"/>
                  <circle cx="8" cy="0" r="5" fill="#f59e0b"/>
                </g>
              ) : (
                <ellipse cx="0" cy="0" rx="12" ry="5" fill="#22c55e"/>
              )}
            </g>
          )
        })}
        {/* Label */}
        <text x="100" y="190" textAnchor="middle" fontSize="12" fill={color} fontWeight="600">{cellType}</text>
      </svg>
    )
  }

  // Calcium animation for Class I
  const CalciumFlood = () => (
    <svg viewBox="0 0 200 120" style={{width:'100%',maxWidth:'250px',display:'block',margin:'0 auto'}}>
      <defs>
        <linearGradient id="calcGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4ade80"/><stop offset="100%" stopColor="#16a34a"/>
        </linearGradient>
      </defs>
      {/* Mitochondrion */}
      <ellipse cx="100" cy="60" rx={70 - progress * 0.3} ry={25 + progress * 0.2} fill="url(#calcGrad)" stroke="#15803d" strokeWidth="2"/>
      {/* MCU channels */}
      {[-40, 0, 40].map((x, i) => (
        <rect key={i} x={95 + x} y="32" width="10" height="8" fill="#3b82f6" rx="2"/>
      ))}
      {/* Calcium ions flooding in */}
      {[...Array(15)].map((_, i) => {
        const startY = -20 - i * 10
        const currentY = startY + (phase * 50 + i * 20) % 100
        const x = 60 + (i % 5) * 20 + Math.sin(phase + i) * 10
        const opacity = currentY > 35 && currentY < 85 ? 0.9 : 0.4
        return (
          <g key={i} transform={`translate(${x}, ${currentY})`}>
            <circle r="4" fill="#ef4444" opacity={opacity}/>
            <text y="1" textAnchor="middle" fontSize="6" fill="white" fontWeight="bold">+</text>
          </g>
        )
      })}
      {/* Water molecules following */}
      {[...Array(8)].map((_, i) => {
        const x = 50 + i * 15 + Math.sin(phase * 2 + i) * 8
        const y = 70 + Math.cos(phase + i) * 15
        return <circle key={i} cx={x} cy={y} r="3" fill="#3b82f6" opacity="0.5"/>
      })}
      <text x="100" y="110" textAnchor="middle" fontSize="10" fill="#64748b">Ca²⁺ influx via MCU</text>
    </svg>
  )

  // Motor proteins for Class II
  const MotorPull = () => (
    <svg viewBox="0 0 200 120" style={{width:'100%',maxWidth:'250px',display:'block',margin:'0 auto'}}>
      <defs>
        <linearGradient id="motorMitoGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4ade80"/><stop offset="100%" stopColor="#16a34a"/>
        </linearGradient>
      </defs>
      {/* Microtubule tracks */}
      <line x1="10" y1="60" x2="190" y2="60" stroke="#e2e8f0" strokeWidth="4" strokeDasharray="8,4"/>
      {/* Mitochondrion being stretched */}
      <ellipse cx="100" cy="60" rx={50 + progress * 0.4} ry={20 - progress * 0.1} fill="url(#motorMitoGrad)" stroke="#15803d" strokeWidth="2"/>
      {/* Kinesin (right-walking) */}
      <g transform={`translate(${160 + Math.sin(phase * 3) * 5}, 60)`}>
        <rect x="-8" y="-12" width="16" height="12" fill="#8b5cf6" rx="3"/>
        <line x1="-4" y1="0" x2="-4" y2="8" stroke="#7c3aed" strokeWidth="2"/>
        <line x1="4" y1="0" x2="4" y2="8" stroke="#7c3aed" strokeWidth="2"/>
        <circle cx="-4" cy="10" r="3" fill="#7c3aed"/>
        <circle cx="4" cy="10" r="3" fill="#7c3aed"/>
        <text x="0" y="-16" textAnchor="middle" fontSize="8" fill="#8b5cf6">→</text>
      </g>
      {/* Dynein (left-walking) */}
      <g transform={`translate(${40 - Math.sin(phase * 3) * 5}, 60)`}>
        <rect x="-8" y="-12" width="16" height="12" fill="#ec4899" rx="3"/>
        <line x1="-4" y1="0" x2="-4" y2="8" stroke="#db2777" strokeWidth="2"/>
        <line x1="4" y1="0" x2="4" y2="8" stroke="#db2777" strokeWidth="2"/>
        <circle cx="-4" cy="10" r="3" fill="#db2777"/>
        <circle cx="4" cy="10" r="3" fill="#db2777"/>
        <text x="0" y="-16" textAnchor="middle" fontSize="8" fill="#ec4899">←</text>
      </g>
      {/* Force arrows */}
      <path d="M 30 45 L 15 45 L 20 40 M 15 45 L 20 50" stroke="#ec4899" strokeWidth="2" fill="none"/>
      <path d="M 170 45 L 185 45 L 180 40 M 185 45 L 180 50" stroke="#8b5cf6" strokeWidth="2" fill="none"/>
      <text x="100" y="110" textAnchor="middle" fontSize="10" fill="#64748b">Kinesin/Dynein pulling</text>
    </svg>
  )

  // ETC with electron flow animation
  const ETCAnimation = ({ inhibitor }) => {
    const complexes = [
      { id: 'I', x: 50, color: '#ef4444', name: 'NADH-DH' },
      { id: 'II', x: 120, color: '#f97316', name: 'SDH' },
      { id: 'III', x: 190, color: '#eab308', name: 'Cyt bc1' },
      { id: 'IV', x: 260, color: '#22c55e', name: 'Cyt c Ox' },
      { id: 'V', x: 330, color: '#3b82f6', name: 'ATP Syn' },
    ]
    const blocked = inhibitor === 'FCCP' || inhibitor === 'Rotenone'
    
    return (
      <svg viewBox="0 0 400 150" style={{width:'100%',maxWidth:'500px',display:'block',margin:'20px auto'}}>
        <defs>
          <linearGradient id="membraneGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24"/><stop offset="100%" stopColor="#f59e0b"/>
          </linearGradient>
          <filter id="complexGlow">
            <feGaussianBlur stdDeviation="2" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        
        {/* Inner membrane */}
        <rect x="20" y="50" width="360" height="50" fill="url(#membraneGrad)" rx="8" opacity="0.8"/>
        
        {/* Complexes */}
        {complexes.map((c, i) => (
          <g key={c.id} filter={blocked ? '' : 'url(#complexGlow)'}>
            <rect x={c.x - 20} y="40" width="40" height="70" rx="6" fill={blocked ? '#94a3b8' : c.color} opacity={blocked ? 0.4 : 1}/>
            <text x={c.x} y="80" textAnchor="middle" fontSize="16" fill="white" fontWeight="bold">{c.id}</text>
            <text x={c.x} y="125" textAnchor="middle" fontSize="8" fill="#64748b">{c.name}</text>
          </g>
        ))}
        
        {/* Electron flow */}
        {!blocked && [...Array(3)].map((_, i) => {
          const x = (electronPos + i * 130) % 400
          return (
            <g key={i}>
              <circle cx={x} cy="75" r="6" fill="#fef08a">
                <animate attributeName="opacity" values="1;0.5;1" dur="0.5s" repeatCount="indefinite"/>
              </circle>
              <text x={x} y="78" textAnchor="middle" fontSize="8" fill="#854d0e">e⁻</text>
            </g>
          )
        })}
        
        {/* Proton gradient */}
        {!blocked && [...Array(6)].map((_, i) => (
          <g key={i}>
            <circle cx={70 + i * 55} cy={30 + Math.sin(phase + i) * 8} r="4" fill="#3b82f6" opacity="0.6"/>
            <text x={70 + i * 55} y="33" textAnchor="middle" fontSize="6" fill="white">H⁺</text>
          </g>
        ))}
        
        {/* ATP production */}
        {!blocked && (
          <g transform={`translate(350, ${100 + Math.sin(phase * 2) * 5})`}>
            <circle r="12" fill="#22c55e" opacity="0.8"/>
            <text y="4" textAnchor="middle" fontSize="8" fill="white" fontWeight="bold">ATP</text>
          </g>
        )}
        
        {/* Block indicator */}
        {blocked && (
          <g>
            <line x1="20" y1="20" x2="380" y2="130" stroke="#ef4444" strokeWidth="4" opacity="0.6"/>
            <line x1="380" y1="20" x2="20" y2="130" stroke="#ef4444" strokeWidth="4" opacity="0.6"/>
            <text x="200" y="145" textAnchor="middle" fontSize="12" fill="#ef4444" fontWeight="bold">BLOCKED - {inhibitor}</text>
          </g>
        )}
      </svg>
    )
  }

  // AFM 3D-style visualization
  const AFMViz = ({ needlePosition }) => {
    const force = Math.max(0, (80 - needlePosition) * 2)
    const isPearling = needlePosition < 40
    const deflection = force * 0.3
    
    return (
      <svg viewBox="0 0 400 200" style={{width:'100%',maxWidth:'500px',display:'block',margin:'20px auto'}}>
        <defs>
          <linearGradient id="cantileverGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#94a3b8"/><stop offset="100%" stopColor="#64748b"/>
          </linearGradient>
          <linearGradient id="tipGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#475569"/><stop offset="100%" stopColor="#1e293b"/>
          </linearGradient>
          <filter id="afmShadow">
            <feDropShadow dx="2" dy="4" stdDeviation="3" floodOpacity="0.3"/>
          </filter>
        </defs>
        
        {/* Background grid */}
        {[...Array(10)].map((_, i) => (
          <line key={i} x1={i * 40} y1="0" x2={i * 40} y2="200" stroke="#e2e8f0" strokeWidth="1"/>
        ))}
        {[...Array(5)].map((_, i) => (
          <line key={i} x1="0" y1={i * 40} x2="400" y2={i * 40} stroke="#e2e8f0" strokeWidth="1"/>
        ))}
        
        {/* Mitochondrion */}
        <g filter="url(#afmShadow)">
          {isPearling ? (
            <g>
              {[80, 150, 220, 290].map((x, i) => (
                <ellipse key={i} cx={x} cy="150" rx="28" ry="25" fill="url(#pearlGrad)"/>
              ))}
            </g>
          ) : (
            <ellipse cx="185" cy="150" rx="140" ry="30" fill="url(#mitoGrad)"/>
          )}
        </g>
        
        {/* AFM Cantilever */}
        <g transform={`translate(${50 + needlePosition * 2}, 0)`}>
          {/* Chip */}
          <rect x="-30" y="10" width="60" height="20" fill="#475569" rx="3"/>
          {/* Cantilever arm */}
          <path d={`M 0 30 L 0 ${70 + deflection} L -8 ${70 + deflection} L 0 ${90 + deflection} L 8 ${70 + deflection} L 0 ${70 + deflection}`} fill="url(#tipGrad)" filter="url(#afmShadow)"/>
          {/* Laser beam */}
          <line x1="0" y1="30" x2="0" y2={70 + deflection} stroke="#ef4444" strokeWidth="2" opacity="0.8"/>
          <circle cx="0" cy={50 + deflection / 2} r="3" fill="#ef4444">
            <animate attributeName="opacity" values="1;0.5;1" dur="0.3s" repeatCount="indefinite"/>
          </circle>
        </g>
        
        {/* Force indicator */}
        <g transform="translate(350, 50)">
          <rect x="-25" y="-20" width="50" height="40" fill={isPearling ? '#fee2e2' : '#dcfce7'} rx="8" stroke={isPearling ? '#ef4444' : '#22c55e'} strokeWidth="2"/>
          <text y="5" textAnchor="middle" fontSize="14" fill={isPearling ? '#ef4444' : '#22c55e'} fontWeight="bold">{force.toFixed(0)}</text>
          <text y="18" textAnchor="middle" fontSize="10" fill="#64748b">pN</text>
        </g>
        
        {/* Force vector */}
        {force > 20 && (
          <g transform={`translate(${50 + needlePosition * 2}, ${100 + deflection})`}>
            <line x1="0" y1="0" x2="0" y2={force * 0.3} stroke="#ef4444" strokeWidth="3" markerEnd="url(#arrowhead)"/>
          </g>
        )}
      </svg>
    )
  }

  // Energy landscape visualization
  const EnergyLandscape = () => {
    const ratio = (tension + pressure) / bending
    const isPearling = ratio > 1.2
    
    return (
      <svg viewBox="0 0 400 200" style={{width:'100%',maxWidth:'500px',display:'block',margin:'20px auto'}}>
        <defs>
          <linearGradient id="tubuleEnergyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#22c55e"/><stop offset="100%" stopColor="#16a34a"/>
          </linearGradient>
          <linearGradient id="pearlEnergyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b"/><stop offset="100%" stopColor="#d97706"/>
          </linearGradient>
        </defs>
        
        {/* Axes */}
        <line x1="50" y1="170" x2="380" y2="170" stroke="#94a3b8" strokeWidth="2"/>
        <line x1="50" y1="170" x2="50" y2="20" stroke="#94a3b8" strokeWidth="2"/>
        <text x="215" y="195" textAnchor="middle" fontSize="12" fill="#64748b">Reaction Coordinate</text>
        <text x="20" y="95" textAnchor="middle" fontSize="12" fill="#64748b" transform="rotate(-90, 20, 95)">Energy</text>
        
        {/* Tubule energy well */}
        <path d={`M 80 ${100 - tension * 0.3} Q 130 ${150 - tension * 0.2} 180 ${100 - tension * 0.3}`} stroke="url(#tubuleEnergyGrad)" strokeWidth="3" fill="none"/>
        <circle cx="130" cy={140 - tension * 0.2} r="8" fill="#22c55e"/>
        <text x="130" y="165" textAnchor="middle" fontSize="10" fill="#22c55e">Tubule</text>
        
        {/* Energy barrier */}
        <path d={`M 180 ${100 - tension * 0.3} Q 220 ${60 - (tension + pressure - bending) * 0.3} 260 ${80 + (bending - tension - pressure) * 0.3}`} stroke="#94a3b8" strokeWidth="2" fill="none" strokeDasharray="4,4"/>
        
        {/* Pearl energy well */}
        <path d={`M 260 ${80 + (bending - tension - pressure) * 0.3} Q 310 ${120 + (bending - tension - pressure) * 0.4} 360 ${80 + (bending - tension - pressure) * 0.3}`} stroke="url(#pearlEnergyGrad)" strokeWidth="3" fill="none"/>
        <circle cx="310" cy={110 + (bending - tension - pressure) * 0.35} r="8" fill={isPearling ? '#f59e0b' : '#e2e8f0'}/>
        <text x="310" y="165" textAnchor="middle" fontSize="10" fill={isPearling ? '#f59e0b' : '#94a3b8'}>Pearl</text>
        
        {/* Current state ball */}
        <circle cx={isPearling ? 310 : 130} cy={isPearling ? 102 + (bending - tension - pressure) * 0.35 : 132 - tension * 0.2} r="10" fill={isPearling ? '#f59e0b' : '#22c55e'} stroke="white" strokeWidth="2">
          <animate attributeName="cy" values={`${isPearling ? 102 + (bending - tension - pressure) * 0.35 : 132 - tension * 0.2};${isPearling ? 98 + (bending - tension - pressure) * 0.35 : 128 - tension * 0.2};${isPearling ? 102 + (bending - tension - pressure) * 0.35 : 132 - tension * 0.2}`} dur="1s" repeatCount="indefinite"/>
        </circle>
        
        {/* Legend */}
        <g transform="translate(320, 30)">
          <rect x="-10" y="-10" width="80" height="50" fill="white" rx="6" stroke="#e2e8f0"/>
          <circle cx="5" cy="5" r="4" fill="#22c55e"/><text x="15" y="8" fontSize="10" fill="#374151">Tubule</text>
          <circle cx="5" cy="25" r="4" fill="#f59e0b"/><text x="15" y="28" fontSize="10" fill="#374151">Pearl</text>
        </g>
      </svg>
    )
  }

  // Fission animation with DRP1 rings
  const FissionViz = ({ drp1Active }) => (
    <svg viewBox="0 0 400 150" style={{width:'100%',maxWidth:'500px',display:'block',margin:'20px auto'}}>
      <defs>
        <linearGradient id="drp1Grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8b5cf6"/><stop offset="100%" stopColor="#7c3aed"/>
        </linearGradient>
      </defs>
      
      {drp1Active ? (
        // Normal fission with DRP1
        <g>
          {/* Segmented network */}
          <ellipse cx="70" cy="70" rx="45" ry="20" fill="url(#mitoGrad)"/>
          
          {/* DRP1 ring constricting */}
          <g transform="translate(130, 70)">
            <ellipse cx="0" cy="0" rx="15" ry="20" fill="none" stroke="url(#drp1Grad)" strokeWidth="6"/>
            {[...Array(8)].map((_, i) => {
              const angle = (i / 8) * Math.PI * 2 + phase
              return <circle key={i} cx={Math.cos(angle) * 15} cy={Math.sin(angle) * 20} r="4" fill="#8b5cf6"/>
            })}
          </g>
          
          {/* Pearling section (contained) */}
          {[170, 200, 230].map((x, i) => (
            <circle key={i} cx={x} cy="70" r="12" fill="url(#pearlGrad)"/>
          ))}
          
          {/* Another segment */}
          <ellipse cx="310" cy="70" rx="50" ry="22" fill="url(#mitoGrad)"/>
          
          <text x="200" y="120" textAnchor="middle" fontSize="11" fill="#22c55e" fontWeight="500">✓ Stress compartmentalized</text>
        </g>
      ) : (
        // Hyperfused network without DRP1
        <g>
          {/* Connected pearled network */}
          {[40, 90, 140, 190, 240, 290, 340].map((x, i) => (
            <g key={i}>
              <circle cx={x} cy="70" r={18 + Math.sin(phase + i) * 2} fill="url(#pearlGrad)">
                <animate attributeName="r" values={`${18 + Math.sin(i) * 2};${20 + Math.sin(i) * 2};${18 + Math.sin(i) * 2}`} dur="0.8s" repeatCount="indefinite"/>
              </circle>
              {i < 6 && <line x1={x + 18} y1="70" x2={x + 32} y2="70" stroke="#f59e0b" strokeWidth="5"/>}
            </g>
          ))}
          
          {/* Stress waves propagating */}
          {[...Array(3)].map((_, i) => (
            <circle key={i} cx={190} cy="70" r={20 + ((phase * 30 + i * 40) % 120)} fill="none" stroke="#ef4444" strokeWidth="2" opacity={1 - ((phase * 30 + i * 40) % 120) / 120}/>
          ))}
          
          <text x="200" y="120" textAnchor="middle" fontSize="11" fill="#ef4444" fontWeight="500">✗ Stress spreads globally (+15%)</text>
        </g>
      )}
    </svg>
  )

  const renderContent = () => {
    const p = panels[panel]

    // PANEL 1: OVERVIEW
    if (p.id === "overview") {
      return (
        <>
          <h2 style={{color:"#1e293b",marginBottom:"16px"}}><Text simple="Watch Mitochondria Transform!" standard="The Pearling Transformation" expert="Rayleigh-Plateau Instability in Mitochondrial Membranes" /></h2>
          <OverviewPanelEnhanced mode={mode} playing={playing} setPlaying={setPlaying} progress={progress} phase={phase} />
        </>
      )
    }

    // PANEL 2: CELL TYPES
    if (p.id === "cells") {
      return (
        <>
          <h2 style={{color:"#1e293b",marginBottom:"16px"}}><Text simple="Which Cells Pearl Most?" standard="Cell Type Comparison" expert="Pearling Frequency by Cell Line" /></h2>
          <CellTypesPanelEnhanced mode={mode} />
        </>
      )
    }

    // PANEL 3: TWO CLASSES
    if (p.id === "classes") {
      return (
        <>
          <h2 style={{color:"#1e293b",marginBottom:"16px"}}><Text simple="Two Ways to Make Pearls" standard="Class I vs Class II Pearling" expert="Mechanistically Distinct Pearling Classes" /></h2>
          <TwoClassesPanelEnhanced mode={mode} playing={playing} progress={progress} phase={phase} />
        </>
      )
    }

    // PANEL 4: OSMOTIC
    if (p.id === "osmotic") {
      return (
        <>
          <h2 style={{color:"#1e293b",marginBottom:"16px"}}><Text simple="Water Pressure Effects" standard="Osmotic Pressure" expert="Osmolarity-Dependent Pearling Kinetics" /></h2>
          <OsmoticPanelEnhanced mode={mode} phase={phase} />
        </>
      )
    }

    // PANEL 5: LASER
    if (p.id === "laser") {
      return (
        <>
          <h2 style={{color:"#1e293b",marginBottom:"16px"}}><Text simple="Light Triggers Pearling!" standard="Laser-Induced Pearling" expert="Photostimulation-Induced Mechanical Wave Propagation" /></h2>
          <LaserPanelEnhanced mode={mode} phase={phase} />
        </>
      )
    }

    // PANEL 6: FRAP
    if (p.id === "frap") {
      return (
        <>
          <h2 style={{color:"#1e293b",marginBottom:"16px"}}><Text simple="Are the Beads Still Connected?" standard="FRAP Connectivity Analysis" expert="Fluorescence Recovery After Photobleaching" /></h2>
          <FRAPPanelEnhanced mode={mode} phase={phase} />
        </>
      )
    }

    // PANEL 7: ETC
    if (p.id === 'etc') {
      return <ETCPanelWithText mode={mode} />
    }

    if (p.id === 'genetics') {
      const kos = [
        {gene:'MIC10',effect:18.4,color:'#ef4444',role:'Cristae junction'},
        {gene:'MIC60',effect:16.8,color:'#f97316',role:'MICOS core'},
        {gene:'MIC12',effect:15.2,color:'#f59e0b',role:'Cristae shape'},
        {gene:'TAZ1',effect:9.4,color:'#22c55e',role:'Cardiolipin'},
        {gene:'DRP1',effect:-15,color:'#3b82f6',role:'Fission GTPase'}
      ]
      
      return (
        <>
          <h2 style={{color:'#1e293b',marginBottom:'16px'}}><Text simple="Which Genes Matter?" standard="Genetic Modifiers of Pearling" expert="MICOS Complex and Membrane Lipid Knockouts" /></h2>
          
          <SimpleBox>
            <p style={{color:'#374151'}}>Scientists removed different genes one at a time to see which ones affect pearling. The biggest effects came from genes that build the internal scaffolding of mitochondria (called the MICOS complex).</p>
          </SimpleBox>

          <div style={{display:'flex',gap:'12px',marginBottom:'20px',overflowX:'auto',padding:'8px 0'}}>
            {kos.map(k => (
              <div key={k.gene} onClick={() => setSelectedKO(k.gene)} style={{
                minWidth:'100px',padding:'16px',background:selectedKO===k.gene?'linear-gradient(135deg,#f8fafc,#f1f5f9)':'white',
                border:`3px solid ${selectedKO===k.gene?k.color:'#e2e8f0'}`,borderRadius:'16px',textAlign:'center',cursor:'pointer',transition:'all 0.2s',
                transform:selectedKO===k.gene?'scale(1.05)':'scale(1)'
              }}>
                <div style={{fontSize:'14px',fontWeight:'bold',color:'#1e293b'}}>{k.gene}</div>
                <div style={{fontSize:'28px',fontWeight:'bold',color:k.effect>0?'#ef4444':'#22c55e',margin:'8px 0'}}>
                  {k.effect>0?'+':''}{k.effect}%
                </div>
                <div style={{fontSize:'10px',color:'#64748b'}}>{k.role}</div>
              </div>
            ))}
          </div>

          {/* Gene network visualization */}
          <svg viewBox="0 0 400 150" style={{width:'100%',maxWidth:'500px',display:'block',margin:'20px auto'}}>
            <defs>
              <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8"/>
              </marker>
            </defs>
            
            {/* Central mitochondrion */}
            <ellipse cx="200" cy="75" rx="60" ry="35" fill="url(#mitoGrad)" stroke="#15803d" strokeWidth="2"/>
            
            {/* Gene nodes */}
            {kos.map((k, i) => {
              const angle = (i / kos.length) * Math.PI * 2 - Math.PI/2
              const x = 200 + Math.cos(angle) * 130
              const y = 75 + Math.sin(angle) * 60
              const isSelected = selectedKO === k.gene
              
              return (
                <g key={k.gene}>
                  {/* Connection line */}
                  <line x1={200 + Math.cos(angle) * 60} y1={75 + Math.sin(angle) * 35} x2={x - Math.cos(angle) * 25} y2={y - Math.sin(angle) * 15} stroke={isSelected ? k.color : '#e2e8f0'} strokeWidth={isSelected ? 3 : 1} strokeDasharray={k.effect < 0 ? "4,4" : ""}/>
                  
                  {/* Gene circle */}
                  <circle cx={x} cy={y} r={isSelected ? 28 : 22} fill={isSelected ? k.color : '#f1f5f9'} stroke={k.color} strokeWidth="2" style={{cursor:'pointer'}} onClick={() => setSelectedKO(k.gene)}/>
                  <text x={x} y={y + 4} textAnchor="middle" fontSize="10" fill={isSelected ? 'white' : '#374151'} fontWeight="600">{k.gene}</text>
                </g>
              )
            })}
          </svg>

          <Box warn={selectedKO==='DRP1'}>
            <Text 
              simple={selectedKO==='DRP1' ? "Surprise! Removing DRP1 (which normally cuts mitochondria apart) actually INCREASES pearling. Why? When mitochondria can't be cut into pieces, stress spreads through the whole connected network instead of being contained." : `The ${selectedKO} gene affects how the mitochondrial membrane is structured. Without it, the membrane is weaker and pearling happens more easily.`} 
              standard={selectedKO==='DRP1' ? "DRP1 knockout paradoxically increases pearling because the hyperfused network cannot compartmentalize mechanical stress." : `${selectedKO} knockout alters membrane architecture, changing pearling susceptibility by ${kos.find(k=>k.gene===selectedKO)?.effect}%.`} 
              expert={selectedKO==='DRP1' ? "DRP1-/- creates hyperfused networks where mechanical stress propagates globally rather than being isolated by fission events. This increases pearling by 15% despite preventing fragmentation." : `${selectedKO} KO: ${kos.find(k=>k.gene===selectedKO)?.effect}% change. ${selectedKO.includes('MIC') ? 'MICOS components affect cristae junction stability and membrane curvature.' : 'TAZ1 affects cardiolipin synthesis, altering membrane fluidity and bending modulus.'}`} 
            />
          </Box>
        </>
      )
    }

    // PANEL 9: AFM
    if (p.id === 'afm') {
      const force = Math.max(0, (80 - needlePos) * 2)
      const isPearling = needlePos < 40
      
      return (
        <>
          <h2 style={{color:'#1e293b',marginBottom:'16px'}}><Text simple="Poking Mitochondria" standard="Mechanical Force Application" expert="AFM-Based Force Spectroscopy" /></h2>
          
          <SimpleBox>
            <h4 style={{marginTop:0,color:'#1e40af'}}>🔬 The Experiment</h4>
            <p style={{color:'#374151'}}>Scientists used an incredibly tiny needle (atomic force microscope cantilever) to physically poke individual mitochondria. Push hard enough, and they pearl! This proves that physical force alone - without any chemicals - can trigger the transformation.</p>
          </SimpleBox>

          <AFMViz needlePosition={needlePos} />

          <div style={{maxWidth:'400px',margin:'0 auto 20px'}}>
            <Slider 
              label={<Text simple="Push the needle closer" standard="Cantilever Z-Position" expert="Piezo Z-Displacement" />} 
              value={needlePos} 
              onChange={setNeedlePos} 
              min={20} 
              max={100} 
              color={isPearling ? '#ef4444' : '#22c55e'} 
            />
          </div>

          <div style={{display:'flex',gap:'16px',justifyContent:'center',marginBottom:'20px'}}>
            <DataBadge value={`${force.toFixed(0)} pN`} label="Applied Force" color={isPearling ? '#ef4444' : '#22c55e'}/>
            <DataBadge value={isPearling ? 'PEARLED' : 'NORMAL'} label="Status" color={isPearling ? '#ef4444' : '#22c55e'}/>
            <DataBadge value={`${(force * 0.02).toFixed(1)} mN/m`} label="Est. Tension" color="#3b82f6"/>
          </div>

          <Box>
            <Text 
              simple="Using an incredibly tiny needle, scientists can physically poke a mitochondrion. Push hard enough, and it transforms into beads. This proves that physical force alone can trigger pearling - no chemicals needed!" 
              standard="Atomic force microscopy demonstrates that direct mechanical force application induces pearling, confirming the mechanical basis of the phenomenon." 
              expert="AFM indentation experiments establish force-displacement relationships for pearling induction. Critical forces of 50-100 pN (corresponding to σ ≈ 0.05-0.1 mN/m) confirm that membrane tension, not biochemical signals, is the proximate cause." 
            />
          </Box>
        </>
      )
    }

    // PANEL 10: MODEL
    if (p.id === 'model') {
      const ratio = (tension + pressure) / bending
      const isPearling = ratio > 1.2
      
      return (
        <>
          <h2 style={{color:'#1e293b',marginBottom:'16px'}}><Text simple="Why Does Pearling Happen?" standard="Unified Biophysical Model" expert="Rayleigh-Plateau Energy Landscape" /></h2>
          
          <SimpleBox>
            <h4 style={{marginTop:0,color:'#1e40af'}}>🎈 The Balloon Analogy</h4>
            <p style={{color:'#374151'}}>Think of a mitochondrion like a long balloon. Three forces decide if it stays tube-shaped or bulges into beads:</p>
            <ul style={{marginTop:'8px',paddingLeft:'20px',color:'#374151'}}>
              <li><strong style={{color:'#ef4444'}}>Tension (σ):</strong> Stretching force - like pulling the balloon from both ends</li>
              <li><strong style={{color:'#3b82f6'}}>Pressure (Π):</strong> Internal pressure - like filling it with too much water</li>
              <li><strong style={{color:'#22c55e'}}>Stiffness (κ):</strong> Membrane rigidity - how strong the balloon material is</li>
            </ul>
            <p style={{marginTop:'8px',color:'#374151'}}><strong>When tension + pressure becomes greater than stiffness can resist, the tube bulges into beads!</strong></p>
          </SimpleBox>

          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:'16px',margin:'20px 0'}}>
            <Slider label={<span style={{color:'#ef4444'}}><Text simple="Pulling" standard="Tension (σ)" expert="σ (mN/m)" /></span>} value={tension} onChange={setTension} color="#ef4444" />
            <Slider label={<span style={{color:'#3b82f6'}}><Text simple="Pressure" standard="Pressure (Π)" expert="Π (Pa)" /></span>} value={pressure} onChange={setPressure} color="#3b82f6" />
            <Slider label={<span style={{color:'#22c55e'}}><Text simple="Stiffness" standard="Bending (κ)" expert="κ (kᵦT)" /></span>} value={bending} onChange={setBending} color="#22c55e" />
          </div>

          <EnergyLandscape />

          <div style={{textAlign:'center',margin:'20px 0'}}>
            <div style={{display:'inline-block',padding:'20px 40px',borderRadius:'20px',background:isPearling?'linear-gradient(135deg,#fee2e2,#fecaca)':'linear-gradient(135deg,#dcfce7,#bbf7d0)',color:isPearling?'#991b1b':'#166534',fontWeight:'bold',fontSize:'24px',boxShadow:'0 4px 12px rgba(0,0,0,0.1)'}}>
              {isPearling ? '⚠️ PEARLING!' : '✓ STABLE'}
            </div>
            <div style={{marginTop:'12px',fontSize:'16px',color:'#64748b'}}>
              <Text 
                simple={`Destabilizing forces are ${ratio.toFixed(1)}x the stabilizing force`}
                standard={`(σ + Π) / κ = ${ratio.toFixed(2)} ${ratio > 1.2 ? '> 1.2 threshold' : '< 1.2 threshold'}`}
                expert={`(σ + Π)R² / κ = ${ratio.toFixed(3)} | Critical threshold: 1.2 (Rayleigh-Plateau criterion)`}
              />
            </div>
          </div>

          <div style={{display:'flex',gap:'8px',justifyContent:'center',flexWrap:'wrap'}}>
            {[
              {l:'Normal',t:30,p:20,b:70,icon:'✓'},
              {l:'Ca²⁺ Flood',t:30,p:80,b:70,icon:'🔴'},
              {l:'Weak Membrane',t:30,p:20,b:30,icon:'💔'},
              {l:'Motor Pull',t:80,p:20,b:70,icon:'🟣'}
            ].map(preset => (
              <button key={preset.l} onClick={() => {setTension(preset.t);setPressure(preset.p);setBending(preset.b)}} style={{padding:'10px 16px',border:'2px solid #e2e8f0',borderRadius:'10px',background:'white',cursor:'pointer',fontSize:'13px',fontWeight:'500',transition:'all 0.2s'}}>
                {preset.icon} {preset.l}
              </button>
            ))}
          </div>

          <Box>
            <Text 
              simple="This model explains why so many different things cause pearling! Calcium flooding in? Increases pressure. Motor proteins pulling? Increases tension. Genes that weaken membrane? Decreases stiffness. All roads lead to beads!" 
              standard="This unified framework explains how diverse triggers converge on the same morphological outcome by altering different parameters of the energy balance." 
              expert="The Rayleigh-Plateau instability criterion unifies osmotic (Class I) and mechanical (Class II) pearling: ionomycin increases Π, motor activity increases σ, MICOS/cardiolipin defects reduce κ. All shift the energy balance past the critical threshold where the pearled state has lower free energy than the tubular state." 
            />
          </Box>
        </>
      )
    }

    // PANEL 11: FISSION
    if (p.id === 'fission') {
      return (
        <>
          <h2 style={{color:'#1e293b',marginBottom:'16px'}}><Text simple="The DRP1 Paradox" standard="Fission and Pearling Connection" expert="DRP1-Mediated Network Topology Effects" /></h2>
          
          <SimpleBox>
            <h4 style={{marginTop:0,color:'#1e40af'}}>🧩 The Puzzle</h4>
            <p style={{color:'#374151'}}><strong>DRP1</strong> is a protein that cuts mitochondria into smaller pieces (like scissors). You might think: "If we remove the scissors, mitochondria can't break apart, so there should be LESS pearling!"</p>
            <p style={{color:'#374151',marginTop:'8px'}}><strong>But the opposite happens!</strong> Without DRP1, pearling actually INCREASES by 15%.</p>
            <p style={{color:'#374151',marginTop:'8px'}}><strong>Why?</strong> When mitochondria can't be cut apart, they stay connected in one giant network. Now when stress happens anywhere, it spreads through EVERYTHING instead of being contained in one small section.</p>
          </SimpleBox>

          <div style={{display:'flex',gap:'16px',justifyContent:'center',marginBottom:'20px'}}>
            <button onClick={() => setDrp1Active(true)} style={{
              padding:'14px 28px',border:'3px solid',borderColor:drp1Active?'#22c55e':'#e2e8f0',
              background:drp1Active?'linear-gradient(135deg,#f0fdf4,#dcfce7)':'white',
              color:drp1Active?'#16a34a':'#374151',borderRadius:'12px',cursor:'pointer',fontWeight:'600',fontSize:'15px',transition:'all 0.2s'
            }}>
              ✂️ DRP1 Active (Normal)
            </button>
            <button onClick={() => setDrp1Active(false)} style={{
              padding:'14px 28px',border:'3px solid',borderColor:!drp1Active?'#ef4444':'#e2e8f0',
              background:!drp1Active?'linear-gradient(135deg,#fef2f2,#fee2e2)':'white',
              color:!drp1Active?'#dc2626':'#374151',borderRadius:'12px',cursor:'pointer',fontWeight:'600',fontSize:'15px',transition:'all 0.2s'
            }}>
              🚫 DRP1 Knockout
            </button>
          </div>

          <FissionViz drp1Active={drp1Active} />

          <div style={{display:'flex',gap:'16px',justifyContent:'center',marginBottom:'20px'}}>
            <DataBadge value={drp1Active ? "Segmented" : "Hyperfused"} label="Network" color={drp1Active ? '#22c55e' : '#ef4444'}/>
            <DataBadge value={drp1Active ? "Local" : "Global"} label="Stress" color={drp1Active ? '#22c55e' : '#ef4444'}/>
            <DataBadge value={drp1Active ? "Normal" : "+15%"} label="Pearling" color={drp1Active ? '#22c55e' : '#ef4444'}/>
          </div>

          <Box warn={!drp1Active}>
            <Text 
              simple={drp1Active ? "DRP1 acts like scissors that cut mitochondria into smaller pieces. When something goes wrong in one piece, the damage stays contained - other pieces are protected!" : "Without DRP1 scissors, all mitochondria stay connected in one giant web. Now when pearling starts anywhere, it spreads through EVERYTHING like dominoes falling!"} 
              standard={drp1Active ? "DRP1-mediated fission creates network segments that compartmentalize mechanical stress, limiting pearling propagation to local regions." : "Without fission, the hyperfused network allows mechanical stress to propagate globally, paradoxically increasing total pearling by 15% despite preventing fragmentation."} 
              expert={drp1Active ? "Fission creates topological barriers that isolate local instabilities, preventing cascade propagation through the network. σ_local does not propagate to σ_global." : "DRP1-/- hyperfusion increases network connectivity, enabling long-range stress transmission. Despite preventing fragmentation, total pearling increases 15% (p<0.01) due to loss of topological compartmentalization. σ propagates as σ_global across the continuous membrane system."} 
            />
          </Box>
        </>
      )
    }

    return <div style={{color:'#374151'}}>Panel not found</div>
  }

  return (
    <div style={{fontFamily:'system-ui,-apple-system,sans-serif',background:'linear-gradient(135deg,#f8fafc,#f1f5f9)',minHeight:'100vh'}}>
      <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'12px 20px',background:'white',borderBottom:'1px solid #e2e8f0',boxShadow:'0 1px 3px rgba(0,0,0,0.05)'}}>
        <h1 style={{fontSize:'18px',margin:0,color:'#1e293b',fontWeight:'600'}}>🔬 Mitochondrial Pearling Atlas</h1>
        <span style={{background:'linear-gradient(135deg,#f1f5f9,#e2e8f0)',padding:'6px 14px',borderRadius:'20px',fontSize:'13px',color:'#64748b',fontWeight:'500'}}>{panel+1} / {panels.length}</span>
      </header>
      <div style={{display:'flex',minHeight:'calc(100vh - 57px)'}}>
        <nav style={{width:'150px',background:'white',borderRight:'1px solid #e2e8f0',padding:'8px',overflowY:'auto'}}>
          {panels.map((p,i) => (
            <button key={p.id} onClick={() => setPanel(i)} style={{
              display:'flex',alignItems:'center',gap:'8px',width:'100%',padding:'10px 8px',
              border:'none',background:panel===i?'linear-gradient(135deg,#dbeafe,#bfdbfe)':'transparent',borderRadius:'10px',
              cursor:'pointer',marginBottom:'4px',color:panel===i?'#1d4ed8':'#374151',fontSize:'12px',fontWeight:'500',transition:'all 0.2s'
            }}>
              <span style={{width:'22px',height:'22px',background:panel===i?'#1d4ed8':'#e2e8f0',color:panel===i?'white':'#64748b',borderRadius:'6px',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'10px',fontWeight:'600'}}>{p.icon}</span>
              {p.title}
            </button>
          ))}
        </nav>
        <main style={{flex:1,padding:'24px',overflowY:'auto'}}>
          <div style={{maxWidth:'850px',margin:'0 auto',background:'white',borderRadius:'20px',padding:'28px',boxShadow:'0 4px 20px rgba(0,0,0,0.08)'}}>
            <Toggle />
            {renderContent()}
          </div>
          <div style={{display:'flex',justifyContent:'space-between',maxWidth:'850px',margin:'20px auto'}}>
            <button onClick={() => setPanel(Math.max(0,panel-1))} disabled={panel===0} style={{padding:'14px 28px',border:'2px solid #e2e8f0',background:'white',borderRadius:'12px',cursor:'pointer',opacity:panel===0?0.5:1,fontWeight:'500',color:'#374151',transition:'all 0.2s'}}>← Previous</button>
            <button onClick={() => setPanel(Math.min(panels.length-1,panel+1))} disabled={panel===panels.length-1} style={{padding:'14px 28px',border:'none',background:'linear-gradient(135deg,#3b82f6,#2563eb)',color:'white',borderRadius:'12px',cursor:'pointer',opacity:panel===panels.length-1?0.5:1,fontWeight:'500',boxShadow:'0 2px 8px rgba(59,130,246,0.4)',transition:'all 0.2s'}}>Next →</button>
          </div>
        </main>
      </div>
    </div>
  )
}
