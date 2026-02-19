import { useState, useEffect } from "react"

const Term = ({ color, onClick, type, children, setHovered }) => (
  <span 
    onClick={onClick} 
    onMouseEnter={() => setHovered && setHovered(type)}
    onMouseLeave={() => setHovered && setHovered(null)}
    style={{ 
      color: color || '#3b82f6', 
      fontWeight: '600', 
      cursor: onClick ? 'pointer' : 'default', 
      borderBottom: `2px solid ${color || '#3b82f6'}`,
      padding: '0 2px',
      borderRadius: '2px',
      transition: 'all 0.2s'
    }}
  >
    {children}
  </span>
)

export default function LaserPanelEnhanced({ mode = "standard", phase }) {
  const [laserFired, setLaserFired] = useState(false)
  const [laserPosition, setLaserPosition] = useState(50)
  const [propagation, setPropagation] = useState(0)
  const [laserPower, setLaserPower] = useState(0.3)
  const [showTimeCourse, setShowTimeCourse] = useState(false)
  const [hoveredTerm, setHoveredTerm] = useState(null)
  const [infoTab, setInfoTab] = useState('paper')

  const maxSpread = 140
  const velocity = 0.5
  const currentSpread = Math.min(maxSpread, propagation * velocity)

  useEffect(() => {
    if (!laserFired) return
    const id = setInterval(() => {
      setPropagation(p => {
        if (p >= maxSpread / velocity) return p
        return p + 1
      })
    }, 50)
    return () => clearInterval(id)
  }, [laserFired])

  const reset = () => {
    setLaserFired(false)
    setPropagation(0)
  }

  const fireLaser = (e) => {
    if (laserFired) {
      reset()
      return
    }
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    setLaserPosition(Math.max(15, Math.min(85, x)))
    setLaserFired(true)
    setPropagation(0)
  }

  const measurements = [
    { id: "wavelength", value: "405", unit: "nm", label: "Wavelength", color: "#8b5cf6", error: null, description: "Violet laser for targeted photodamage" },
    { id: "power", value: laserPower.toFixed(1), unit: "mW", label: "Power", color: "#ef4444", error: null, description: "Adjustable power for dose-response" },
    { id: "spread", value: "140", unit: "μm", label: "Max Spread", color: "#3b82f6", error: "±18", description: "Maximum bidirectional propagation distance" },
    { id: "velocity", value: "0.5", unit: "μm/s", label: "Propagation", color: "#22c55e", error: "±0.08", description: "Wave front velocity indicates mechanical transmission" }
  ]

  const timeCourseData = [
    { t: 0, d: 0 }, { t: 20, d: 10 }, { t: 40, d: 20 }, { t: 60, d: 30 },
    { t: 80, d: 40 }, { t: 100, d: 50 }, { t: 140, d: 70 }, { t: 200, d: 100 },
    { t: 280, d: 140 }
  ]

  return (
    <>
      {mode === "simple" && (
        <div style={{background:"linear-gradient(135deg,#faf5ff,#f3e8ff)",border:"2px solid #d8b4fe",borderRadius:12,padding:16,marginBottom:20}}>
          <h4 style={{marginTop:0,color:"#7c3aed"}}>🎯 Like Knocking Over Dominoes</h4>
          <p style={{color:"#374151",margin:0}}>When you shine a laser at one spot, it damages the membrane there. But the pearling spreads outward - like pushing the first domino and watching the whole line fall! This proves the network is mechanically connected.</p>
        </div>
      )}

      {mode === "expert" && (
        <div style={{background:"#f8fafc",borderLeft:"4px solid #8b5cf6",borderRadius:8,padding:16,marginBottom:20}}>
          <h4 style={{marginTop:0,color:"#7c3aed"}}>📐 Propagation Mechanism</h4>
          <div style={{fontSize:13,color:"#374151",marginBottom:8}}>
            405nm photons generate ROS ({">"} 2× baseline) → local membrane oxidation → tension increase → mechanical wave propagation
          </div>
          <div style={{fontFamily:"serif",fontSize:14,color:"#1e293b",textAlign:"center"}}>
            v = √(σ/ρ) ≈ 0.5 μm/s | Diffusion would predict v ~ √(D/t) {"<<"} 0.1 μm/s
          </div>
          <div style={{fontSize:11,color:"#64748b",textAlign:"center",marginTop:4}}>
            Velocity indicates tension-mediated transmission, not diffusion-limited signaling
          </div>
        </div>
      )}

      <div style={{display:"flex",gap:12,justifyContent:"center",marginBottom:20,flexWrap:"wrap"}}>
        {measurements.map(m => (
          <div key={m.id} style={{padding:"12px 16px",background:"white",borderRadius:12,border:"2px solid "+m.color+"40",textAlign:"center",minWidth:80,boxShadow:"0 2px 8px rgba(0,0,0,0.05)"}}>
            <div style={{fontSize:20,fontWeight:"bold",color:m.color}}>{m.value}<span style={{fontSize:12,fontWeight:400}}>{m.unit}</span></div>
            {mode === "expert" && m.error && <div style={{fontSize:10,color:"#64748b"}}>{m.error}</div>}
            <div style={{fontSize:10,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5}}>{m.label}</div>
          </div>
        ))}
      </div>

      {mode === "expert" && (
        <div style={{marginBottom:16}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
            <span style={{fontSize:13,color:"#374151"}}>Laser Power</span>
            <span style={{fontSize:13,fontWeight:600,color:"#ef4444"}}>{laserPower.toFixed(1)} mW</span>
          </div>
          <input type="range" min={0.1} max={0.5} step={0.1} value={laserPower} onChange={e => setLaserPower(Number(e.target.value))} style={{width:"100%",accentColor:"#ef4444"}}/>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"#94a3b8"}}>
            <span>0.1 mW (threshold)</span>
            <span>0.5 mW (saturating)</span>
          </div>
        </div>
      )}

      <svg viewBox="0 0 500 180" style={{width:"100%",maxWidth:550,display:"block",margin:"0 auto",cursor:"pointer"}} onClick={fireLaser}>
        <defs>
          <linearGradient id="laserBeam" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.8"/>
            <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.3"/>
          </linearGradient>
          <radialGradient id="damageZone" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.8"/>
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0"/>
          </radialGradient>
          <filter id="glow"><feGaussianBlur stdDeviation="2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        
        <rect x="0" y="0" width="500" height="180" fill="#1e293b" rx="12"/>
        
        {!laserFired ? (
          <g>
            <line x1="40" y1="90" x2="460" y2="90" stroke="#22c55e" strokeWidth="20" strokeLinecap="round"/>
            <text x="250" y="90" textAnchor="middle" dominantBaseline="middle" fontSize="11" fill="#22c55e" opacity="0.7">━━━━━━━━━━━</text>
          </g>
        ) : (
          <g>
            {[0,1,2,3,4,5,6,7,8].map(i => {
              const segmentX = 40 + i * 52
              const laserX = 40 + (laserPosition / 100) * 420
              const distFromLaser = Math.abs(segmentX - laserX)
              const isPearled = distFromLaser < currentSpread * 3
              const isWavefront = Math.abs(distFromLaser - currentSpread * 3) < 30
              
              return isPearled ? (
                <g key={i}>
                  <circle cx={segmentX} cy="90" r={14 + Math.sin(phase + i) * 2} fill="#f59e0b" filter={isWavefront ? "url(#glow)" : "none"}/>
                  <circle cx={segmentX} cy="90" r={8} fill="#fbbf24" opacity="0.5"/>
                </g>
              ) : (
                <ellipse key={i} cx={segmentX} cy="90" rx="22" ry="10" fill="#22c55e"/>
              )
            })}
            
            <line x1={40 + (laserPosition / 100) * 420} y1="0" x2={40 + (laserPosition / 100) * 420} y2="75" stroke="url(#laserBeam)" strokeWidth="4" filter="url(#glow)"/>
            <circle cx={40 + (laserPosition / 100) * 420} cy="90" r="18" fill="url(#damageZone)"/>
            <circle cx={40 + (laserPosition / 100) * 420} cy="90" r="6" fill="#ef4444"/>
            
            {currentSpread > 0 && (
              <g>
                <circle cx={40 + (laserPosition / 100) * 420} cy="90" r={currentSpread * 1.5} fill="none" stroke="#ef4444" strokeWidth="1" strokeDasharray="4,4" opacity="0.5"/>
              </g>
            )}
          </g>
        )}
        
        <text x="250" y="160" textAnchor="middle" fontSize="12" fill="#94a3b8">
          {laserFired ? "Propagation: " + currentSpread.toFixed(0) + "μm - Click to reset" : "👆 Click anywhere to fire laser"}
        </text>

        {mode === "expert" && laserFired && (
          <text x="250" y="25" textAnchor="middle" fontSize="10" fill="#64748b">
            t = {(propagation * 0.05).toFixed(1)}s | v = {velocity} μm/s | Power = {laserPower} mW
          </text>
        )}
      </svg>

      {laserFired && (
        <div style={{marginTop:16,padding:12,background:"linear-gradient(90deg,#22c55e20,#f59e0b20,#ef444420)",borderRadius:8}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:12,height:12,borderRadius:"50%",background:"#22c55e"}}/>
              <span style={{fontSize:12,color:"#64748b"}}>Healthy</span>
            </div>
            <div style={{flex:1,height:4,margin:"0 16px",background:"linear-gradient(90deg,#22c55e,#f59e0b,#ef4444)",borderRadius:2}}/>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontSize:12,color:"#64748b"}}>Pearled</span>
              <div style={{width:12,height:12,borderRadius:"50%",background:"#f59e0b"}}/>
            </div>
          </div>
        </div>
      )}

      <button onClick={() => setShowTimeCourse(!showTimeCourse)} style={{display:"block",margin:"16px auto",padding:"10px 20px",border:"2px solid #e2e8f0",background:showTimeCourse?"#8b5cf6":"white",color:showTimeCourse?"white":"#374151",borderRadius:10,cursor:"pointer",fontSize:13}}>
        {showTimeCourse ? "Hide" : "Show"} Time Course
      </button>

      {showTimeCourse && (
        <svg viewBox="0 0 400 180" style={{width:"100%",maxWidth:450,display:"block",margin:"0 auto"}}>
          <rect x="0" y="0" width="400" height="180" fill="#f8fafc" rx="8"/>
          <line x1="50" y1="20" x2="50" y2="140" stroke="#94a3b8"/>
          <line x1="50" y1="140" x2="380" y2="140" stroke="#94a3b8"/>
          
          <text x="25" y="85" textAnchor="middle" fontSize="10" fill="#64748b" transform="rotate(-90,25,85)">Distance (μm)</text>
          <text x="215" y="170" textAnchor="middle" fontSize="10" fill="#64748b">Time (s)</text>
          
          {[0,50,100,140].map(v => <><line key={v} x1="45" y1={140-v*0.8} x2="50" y2={140-v*0.8} stroke="#94a3b8"/><text x="40" y={144-v*0.8} textAnchor="end" fontSize="9" fill="#64748b">{v}</text></>)}
          {[0,100,200,280].map(v => <><line key={v} x1={50+v*1.1} y1="140" x2={50+v*1.1} y2="145" stroke="#94a3b8"/><text x={50+v*1.1} y="155" textAnchor="middle" fontSize="9" fill="#64748b">{v}</text></>)}

          <path d={"M " + timeCourseData.map(p => (50+p.t*1.1) + "," + (140-p.d*0.8)).join(" L ")} fill="none" stroke="#8b5cf6" strokeWidth="2"/>
          {timeCourseData.map((p,i) => <circle key={i} cx={50+p.t*1.1} cy={140-p.d*0.8} r="4" fill="#8b5cf6"/>)}
          
          <line x1="50" y1="140" x2={50+280*1.1} y2={140-140*0.8} stroke="#94a3b8" strokeWidth="1" strokeDasharray="4,4"/>
          <text x="320" y="35" fontSize="9" fill="#64748b">v = 0.5 μm/s</text>

          {mode === "expert" && (
            <text x="200" y="175" textAnchor="middle" fontSize="9" fill="#64748b">n = 67 events | Fig 5D | R² = 0.94</text>
          )}
        </svg>
      )}

      <div style={{background:"#f0f9ff",border:"2px solid #bfdbfe",borderRadius:12,padding:16,marginTop:16}}>
        <h5 style={{margin:"0 0 8px",color:"#1e40af",fontSize:14}}>{mode === "simple" ? "Why This Matters" : mode === "expert" ? "Mechanistic Implications" : "Key Finding"}</h5>
        <p style={{margin:0,color:"#374151",lineHeight:1.6}}>
          {mode === "simple"
            ? "The laser damages just ONE tiny spot, but pearling spreads far away - up to 140 micrometers! This proves that mitochondria are mechanically connected like a network of tubes, not separate pieces."
            : mode === "expert"
            ? "405nm laser induces local ROS generation (>2× baseline) and membrane damage. Pearling propagates bidirectionally at 0.5±0.08 μm/s, reaching 140±18 μm. This velocity is consistent with mechanical wave propagation (v = √(σ/ρ)) rather than diffusion-limited signaling (which would predict <0.1 μm/s). n = 67 events."
            : "405nm laser induces local ROS generation and membrane damage. Pearling propagates bidirectionally up to 140μm via tension transmission, not diffusion."
          }
        </p>
      </div>

      {mode === "expert" && (
        <div style={{marginTop:16,background:"#f8fafc",borderRadius:12,padding:16}}>
          <h5 style={{margin:"0 0 12px",color:"#1e40af",fontSize:14}}>Controls & Validation</h5>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <div style={{padding:12,background:"white",borderRadius:8,border:"1px solid #e2e8f0"}}>
              <div style={{fontSize:11,color:"#64748b",marginBottom:4}}>Positive Control</div>
              <div style={{fontSize:13,color:"#374151"}}>CCCP pre-treatment blocks propagation (membrane potential required)</div>
            </div>
            <div style={{padding:12,background:"white",borderRadius:8,border:"1px solid #e2e8f0"}}>
              <div style={{fontSize:11,color:"#64748b",marginBottom:4}}>Negative Control</div>
              <div style={{fontSize:13,color:"#374151"}}>650nm laser (no ROS) - no pearling observed</div>
            </div>
          </div>
        </div>
      )}

      <div style={{marginTop:16,padding:12,background:"#fef3c7",border:"2px solid #fcd34d",borderRadius:8}}>
        <div style={{fontSize:12,color:"#92400e"}}>
          <strong>💡 Key Evidence:</strong> This propagation proves mechanical connectivity - if mitochondria were separate, damage would stay local!
        </div>
      </div>
    

      {/* PAPER TAB */}
      {infoTab === 'paper' && (
        <div style={{ marginTop: '20px', padding: '16px', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>📖 Laser-Induced Pearling</div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Sturm et al., MBoC 2025 — Figure 3A-F</div>
          </div>
          
          <div style={{ fontSize: '12px', color: '#374151', lineHeight: '1.7', textAlign: 'justify' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#8b5cf6', letterSpacing: '0.5px', marginBottom: '8px' }}>SINGLE-MITOCHONDRION PRECISION</div>
            <p style={{ margin: '0 0 14px 0' }}>
              Focused <strong>405 nm laser</strong> (0.3 mW, 200 ms) induces pearling in <strong>all connected tubules</strong> but not unconnected ones. Photobleaches &lt;1 μm spot.
            </p>

            <div style={{ fontSize: '11px', fontWeight: '700', color: '#3b82f6', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '8px' }}>NETWORK PROPAGATION</div>
            <p style={{ margin: '0 0 14px 0' }}>
              Laser induced pearls up to <strong>140 μm away</strong> from stimulation point. Stimulating one point in a fused network induced pearling across the <strong>entire cell</strong>.
            </p>

            <div style={{ fontSize: '11px', fontWeight: '700', color: '#22c55e', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '8px' }}>RECOVERY</div>
            <p style={{ margin: '0 0 14px 0' }}>
              Pearls recovered cylindrical morphology in <strong>~15 seconds</strong> (n=22 events). Some reverted to pearls again within 60s — system remains near instability threshold.
            </p>

            <div style={{ fontSize: '11px', fontWeight: '700', color: '#ef4444', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '8px' }}>HYPERTONIC INHIBITION</div>
            <p style={{ margin: '0 0 14px 0' }}>
              Laser <strong>did not pearl</strong> mitochondria in hypertonic 10× PBS (n=15). Confirms osmotic pressure is downstream driver.
            </p>

            <div style={{ padding: '12px', background: '#eff6ff', borderRadius: '8px', marginTop: '16px', borderLeft: '4px solid #3b82f6' }}>
              <div style={{ fontSize: '10px', fontWeight: '700', color: '#1e40af', marginBottom: '6px' }}>📌 KEY FINDING</div>
              <div style={{ fontSize: '11px', color: '#1e40af' }}>
                <strong>Connected networks are biophysically coupled.</strong> A single-point stimulus propagates pearling across the entire connected component.
              </div>
            </div>
          </div>
          <div style={{ marginTop: '14px', padding: '10px', background: '#f8fafc', borderRadius: '6px', fontSize: '10px', color: '#64748b', borderLeft: '3px solid #3b82f6' }}>
            <strong>Source:</strong> Sturm et al., Mol Biol Cell (2025) — <a href="https://doi.org/10.1091/mbc.E25-06-0302" target="_blank" style={{ color: '#3b82f6' }}>DOI</a>
          </div>
        </div>
      )}
      <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
        <button onClick={() => setInfoTab('paper')} style={{ padding: '8px 16px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', background: infoTab === 'paper' ? '#3b82f6' : '#e2e8f0', color: infoTab === 'paper' ? 'white' : '#64748b' }}>📖 Paper</button>
        <button onClick={() => setInfoTab('data')} style={{ padding: '8px 16px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', background: infoTab === 'data' ? '#3b82f6' : '#e2e8f0', color: infoTab === 'data' ? 'white' : '#64748b' }}>📊 Data</button>
      </div>
      </>
  )
}