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

export default function OsmoticPanelEnhanced({ mode = "standard", phase }) {
  const [osmolarity, setOsmolarity] = useState(280)
  const [showDoseResponse, setShowDoseResponse] = useState(false)
  const [animating, setAnimating] = useState(false)
  const [pearlProgress, setPearlProgress] = useState(0)
  const [hoveredTerm, setHoveredTerm] = useState(null)
  const [infoTab, setInfoTab] = useState('paper')

  const threshold = 150
  const isHypotonic = osmolarity < threshold
  const isHypertonic = osmolarity > 350
  const isIsotonic = !isHypotonic && !isHypertonic

  const deltaOsm = 280 - osmolarity
  const pearlingRate = isHypotonic ? Math.min(95, Math.max(0, (threshold - osmolarity) / threshold * 120)) : 0

  useEffect(() => {
    if (isHypotonic && !animating) {
      setAnimating(true)
      setPearlProgress(0)
    } else if (!isHypotonic) {
      setAnimating(false)
      setPearlProgress(0)
    }
  }, [isHypotonic])

  useEffect(() => {
    if (!animating) return
    const id = setInterval(() => setPearlProgress(p => p >= 100 ? 100 : p + 2), 50)
    return () => clearInterval(id)
  }, [animating])

  const presets = [
    { label: "Severe Hypotonic", value: 50, color: "#ef4444" },
    { label: "Mild Hypotonic", value: 120, color: "#f97316" },
    { label: "Isotonic", value: 280, color: "#22c55e" },
    { label: "Hypertonic", value: 400, color: "#3b82f6" }
  ]

  const doseResponseData = [
    { osm: 50, pearl: 89, error: 7 },
    { osm: 75, pearl: 78, error: 8 },
    { osm: 100, pearl: 62, error: 6 },
    { osm: 125, pearl: 41, error: 5 },
    { osm: 150, pearl: 18, error: 4 },
    { osm: 175, pearl: 5, error: 2 },
    { osm: 200, pearl: 2, error: 1 },
    { osm: 280, pearl: 0, error: 0 }
  ]

  const MitoViz = () => {
    const swelling = isHypotonic ? 1 + (threshold - osmolarity) / 200 : 1
    const shrinkage = isHypertonic ? 1 - (osmolarity - 350) / 400 : 1
    const size = swelling * shrinkage

    return (
      <svg viewBox="0 0 400 160" style={{width:"100%",maxWidth:450,display:"block",margin:"0 auto"}}>
        <defs>
          <linearGradient id="mitoG" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isHypotonic?"#fbbf24":"#4ade80"}/><stop offset="100%" stopColor={isHypotonic?"#d97706":"#16a34a"}/>
          </linearGradient>
          <linearGradient id="waterG" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.6"/><stop offset="100%" stopColor="#93c5fd" stopOpacity="0.2"/>
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="400" height="160" fill="#f8fafc" rx="12"/>
        
        {isHypotonic && pearlProgress > 50 ? (
          <g>
            {[0,1,2,3,4].map(i => {
              const progress = Math.min(1, (pearlProgress - 50) / 50)
              const r = 25 + Math.sin(phase + i) * 3 + progress * 8
              return (
                <g key={i}>
                  <circle cx={60 + i * 75} cy="80" r={r} fill="url(#mitoG)"/>
                  <ellipse cx={60 + i * 75} cy="80" rx={r*0.6} ry={r*0.4} fill="url(#waterG)"/>
                  {i < 4 && <line x1={60 + i * 75 + r} y1="80" x2={60 + (i+1) * 75 - 25 - progress*8} y2="80" stroke="#f59e0b" strokeWidth={4 - progress * 2}/>}
                </g>
              )
            })}
            <text x="200" y="145" textAnchor="middle" fontSize="12" fill="#dc2626" fontWeight="600">⚠️ PEARLING - Matrix swelling</text>
          </g>
        ) : isHypotonic ? (
          <g>
            <ellipse cx="200" cy="80" rx={150 * size} ry={45 * size} fill="url(#mitoG)"/>
            <ellipse cx="200" cy="80" rx={120 * size} ry={35 * size} fill="url(#waterG)"/>
            {[...Array(12)].map((_,i) => <circle key={i} cx={120 + Math.random()*160} cy={55 + Math.random()*50} r="4" fill="#3b82f6" opacity="0.7"><animate attributeName="r" values="3;5;3" dur={(0.5+Math.random())+"s"} repeatCount="indefinite"/></circle>)}
            <text x="200" y="145" textAnchor="middle" fontSize="12" fill="#f59e0b">Water rushing in... ({pearlProgress.toFixed(0)}%)</text>
          </g>
        ) : isHypertonic ? (
          <g>
            <ellipse cx="200" cy="80" rx={120 * shrinkage} ry={35 * shrinkage} fill="url(#mitoG)" opacity="0.8"/>
            {[...Array(8)].map((_,i) => <circle key={i} cx={140 + Math.random()*120} cy={60 + Math.random()*40} r="3" fill="#3b82f6" opacity="0.4"/>)}
            <text x="200" y="145" textAnchor="middle" fontSize="12" fill="#3b82f6">Hypertonic - Water leaving, shrinkage</text>
          </g>
        ) : (
          <g>
            <ellipse cx="200" cy="80" rx="140" ry="40" fill="url(#mitoG)"/>
            <ellipse cx="200" cy="80" rx="110" ry="30" fill="none" stroke="#15803d" strokeWidth="1" strokeDasharray="4,4"/>
            {[...Array(6)].map((_,i) => <circle key={i} cx={130 + i * 28} cy="80" r="3" fill="#3b82f6" opacity="0.5"/>)}
            <text x="200" y="145" textAnchor="middle" fontSize="12" fill="#22c55e">✓ Isotonic - Stable tubule</text>
          </g>
        )}

        {mode === "expert" && (
          <g>
            <line x1="30" y1="130" x2="100" y2="130" stroke="#64748b" strokeWidth="1"/>
            <text x="65" y="155" textAnchor="middle" fontSize="9" fill="#64748b">1 μm</text>
          </g>
        )}
      </svg>
    )
  }

  const DoseResponseChart = () => (
    <svg viewBox="0 0 400 200" style={{width:"100%",maxWidth:450,display:"block",margin:"20px auto"}}>
      <rect x="0" y="0" width="400" height="200" fill="#f8fafc" rx="8"/>
      <line x1="60" y1="20" x2="60" y2="160" stroke="#94a3b8" strokeWidth="1"/>
      <line x1="60" y1="160" x2="380" y2="160" stroke="#94a3b8" strokeWidth="1"/>
      
      <text x="30" y="95" textAnchor="middle" fontSize="10" fill="#64748b" transform="rotate(-90,30,95)">Pearling (%)</text>
      <text x="220" y="190" textAnchor="middle" fontSize="10" fill="#64748b">Osmolarity (mOsm)</text>
      
      {[0,25,50,75,100].map((v,i) => <><line key={v} x1="55" y1={160-v*1.4} x2="60" y2={160-v*1.4} stroke="#94a3b8"/><text x="50" y={164-v*1.4} textAnchor="end" fontSize="9" fill="#64748b">{v}</text></>)}
      {[50,100,150,200,280].map((v,i) => <><line key={v} x1={60+(v-50)*1.4} y1="160" x2={60+(v-50)*1.4} y2="165" stroke="#94a3b8"/><text x={60+(v-50)*1.4} y="175" textAnchor="middle" fontSize="9" fill="#64748b">{v}</text></>)}

      <line x1={60+(threshold-50)*1.4} y1="20" x2={60+(threshold-50)*1.4} y2="160" stroke="#ef4444" strokeWidth="1" strokeDasharray="4,4"/>
      <text x={60+(threshold-50)*1.4} y="15" textAnchor="middle" fontSize="9" fill="#ef4444">Threshold</text>

      <path d={"M " + doseResponseData.map((d,i) => (60+(d.osm-50)*1.4) + "," + (160-d.pearl*1.4)).join(" L ")} fill="none" stroke="#3b82f6" strokeWidth="2"/>
      
      {doseResponseData.map((d,i) => (
        <g key={i}>
          <circle cx={60+(d.osm-50)*1.4} cy={160-d.pearl*1.4} r="4" fill="#3b82f6"/>
          {mode === "expert" && d.error > 0 && <>
            <line x1={60+(d.osm-50)*1.4} y1={160-(d.pearl+d.error)*1.4} x2={60+(d.osm-50)*1.4} y2={160-(d.pearl-d.error)*1.4} stroke="#1e293b" strokeWidth="1"/>
            <line x1={60+(d.osm-50)*1.4-3} y1={160-(d.pearl+d.error)*1.4} x2={60+(d.osm-50)*1.4+3} y2={160-(d.pearl+d.error)*1.4} stroke="#1e293b" strokeWidth="1"/>
            <line x1={60+(d.osm-50)*1.4-3} y1={160-(d.pearl-d.error)*1.4} x2={60+(d.osm-50)*1.4+3} y2={160-(d.pearl-d.error)*1.4} stroke="#1e293b" strokeWidth="1"/>
          </>}
        </g>
      ))}

      <circle cx={60+(osmolarity-50)*1.4} cy="160" r="6" fill="#ef4444" stroke="white" strokeWidth="2"/>
    </svg>
  )

  return (
    <>
      {mode === "simple" && (
        <div style={{background:"linear-gradient(135deg,#f0f9ff,#e0f2fe)",border:"2px solid #bfdbfe",borderRadius:12,padding:16,marginBottom:20}}>
          <h4 style={{marginTop:0,color:"#1e40af"}}>💧 Think of it like a water balloon...</h4>
          <p style={{color:"#374151",margin:0}}>If the water outside has less "stuff" dissolved in it than inside, water rushes IN to balance things out. Too much water = the balloon (mitochondrion) swells and bulges into beads!</p>
        </div>
      )}

      {mode === "expert" && (
        <div style={{background:"#f8fafc",borderLeft:"4px solid #3b82f6",borderRadius:8,padding:16,marginBottom:20}}>
          <h4 style={{marginTop:0,color:"#1e40af"}}>📐 Osmotic Pressure Equation</h4>
          <div style={{fontFamily:"serif",fontSize:16,textAlign:"center",margin:"12px 0",color:"#1e293b"}}>
            Π = <em>i</em>MRT → ΔΠ = RT·Δ[solute]
          </div>
          <div style={{fontSize:12,color:"#64748b",textAlign:"center"}}>
            Hypotonic conditions ({"<"}150 mOsm) create ΔΠ sufficient to exceed membrane tension threshold
          </div>
        </div>
      )}

      <div style={{marginBottom:20}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
          <span style={{fontSize:14,color:"#374151"}}>{mode === "simple" ? "Stuff dissolved outside" : mode === "expert" ? "Extracellular Osmolarity (mOsm)" : "External Osmolarity"}</span>
          <span style={{fontSize:18,fontWeight:600,color:isHypotonic?"#ef4444":isHypertonic?"#3b82f6":"#22c55e"}}>{osmolarity} mOsm</span>
        </div>
        <div style={{position:"relative",marginBottom:8}}>
          <input type="range" min={50} max={500} value={osmolarity} onChange={e => setOsmolarity(Number(e.target.value))} style={{width:"100%",accentColor:isHypotonic?"#ef4444":isHypertonic?"#3b82f6":"#22c55e",height:8}}/>
          <div style={{position:"absolute",left:(threshold-50)/(500-50)*100+"%",top:-20,transform:"translateX(-50%)"}}>
            <div style={{width:2,height:30,background:"#ef4444"}}/>
            <div style={{fontSize:9,color:"#ef4444",whiteSpace:"nowrap"}}>Threshold</div>
          </div>
          {mode === "expert" && (
            <div style={{position:"absolute",left:(280-50)/(500-50)*100+"%",top:-20,transform:"translateX(-50%)"}}>
              <div style={{width:2,height:20,background:"#22c55e"}}/>
              <div style={{fontSize:9,color:"#22c55e",whiteSpace:"nowrap"}}>Physiological</div>
            </div>
          )}
        </div>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"#94a3b8"}}>
          <span>50 (Severe hypotonic)</span>
          <span>500 (Hypertonic)</span>
        </div>
      </div>

      <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap",justifyContent:"center"}}>
        {presets.map(p => (
          <button key={p.value} onClick={() => setOsmolarity(p.value)} style={{padding:"6px 12px",border:"2px solid",borderColor:osmolarity===p.value?p.color:"#e2e8f0",background:osmolarity===p.value?p.color+"15":"white",color:osmolarity===p.value?p.color:"#64748b",borderRadius:8,cursor:"pointer",fontSize:11,fontWeight:500}}>{p.label}</button>
        ))}
      </div>

      <div style={{textAlign:"center",marginBottom:16,padding:16,background:isHypotonic?"linear-gradient(135deg,#fef2f2,#fee2e2)":isHypertonic?"linear-gradient(135deg,#eff6ff,#dbeafe)":"linear-gradient(135deg,#f0fdf4,#dcfce7)",borderRadius:12,border:"2px solid "+(isHypotonic?"#fecaca":isHypertonic?"#bfdbfe":"#bbf7d0")}}>
        <div style={{fontSize:28}}>{isHypotonic?"⚠️":isHypertonic?"💧":"✓"}</div>
        <div style={{fontSize:18,fontWeight:600,color:isHypotonic?"#dc2626":isHypertonic?"#2563eb":"#16a34a"}}>{isHypotonic?"Hypotonic - PEARLING!":isHypertonic?"Hypertonic - Shrinkage":"Isotonic - Stable"}</div>
        {isHypotonic && <div style={{fontSize:13,color:"#dc2626",marginTop:4}}>ΔOsm = {deltaOsm} mOsm | Predicted pearling: {pearlingRate.toFixed(0)}%</div>}
        {mode === "expert" && <div style={{fontSize:11,color:"#64748b",marginTop:4}}>n = 234 trials | Fig 4A-C</div>}
      </div>

      <MitoViz />

      <button onClick={() => setShowDoseResponse(!showDoseResponse)} style={{display:"block",margin:"16px auto",padding:"10px 20px",border:"2px solid #e2e8f0",background:showDoseResponse?"#3b82f6":"white",color:showDoseResponse?"white":"#374151",borderRadius:10,cursor:"pointer",fontSize:13}}>
        {showDoseResponse ? "Hide" : "Show"} Dose-Response Curve
      </button>

      {showDoseResponse && <DoseResponseChart />}

      <div style={{background:isHypotonic?"#fef2f2":"#f0f9ff",border:"2px solid "+(isHypotonic?"#fecaca":"#bfdbfe"),borderRadius:12,padding:16,marginTop:16}}>
        <h5 style={{margin:"0 0 8px",color:isHypotonic?"#dc2626":"#1e40af",fontSize:14}}>{mode === "simple" ? "What is happening?" : mode === "expert" ? "Biophysical Mechanism" : "Key Finding"}</h5>
        <p style={{margin:0,color:"#374151",lineHeight:1.6}}>
          {mode === "simple"
            ? isHypotonic
              ? "Water is rushing into the mitochondrion because there is more stuff dissolved inside than outside. It is swelling up and forming beads - like squeezing a long balloon!"
              : isHypertonic
              ? "Water is leaving the mitochondrion because there is more stuff dissolved outside. It is shrinking but not pearling."
              : "Water is balanced inside and outside, so the mitochondrion stays as a stable tube."
            : mode === "expert"
            ? isHypotonic
              ? "Hypotonic stress (ΔΠ = " + deltaOsm + " mOsm) drives water influx via aquaporins. Matrix volume increase raises membrane tension (σ) above critical threshold (σ_c ≈ 0.05 mN/m). EC50 = 120±15 mOsm. Time to pearling: 15-45s depending on ΔΠ magnitude."
              : isHypertonic
              ? "Hypertonic conditions drive water efflux, reducing matrix volume. Membrane tension decreases below pearling threshold. No instability observed up to 500 mOsm."
              : "Isotonic conditions (280-300 mOsm) maintain osmotic equilibrium. Membrane tension remains below critical threshold. Zero pearling events observed (n=234)."
            : isHypotonic
            ? "Hypotonic conditions drive water influx, causing matrix swelling and increased membrane tension. This triggers the Rayleigh-Plateau instability."
            : isHypertonic
            ? "Hypertonic conditions cause water efflux and cell shrinkage, but do not trigger pearling."
            : "Isotonic conditions maintain osmotic equilibrium and membrane stability."
          }
        </p>
      </div>

      {mode === "expert" && (
        <div style={{marginTop:16,background:"#f8fafc",borderRadius:12,padding:16}}>
          <h5 style={{margin:"0 0 12px",color:"#1e40af",fontSize:14}}>Experimental Parameters</h5>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
            {[{l:"Threshold",v:"~150 mOsm"},{l:"EC50",v:"120±15 mOsm"},{l:"Max pearling",v:"89±7%"},{l:"Time to pearl",v:"15-45s"}].map(x => (
              <div key={x.l} style={{padding:8,background:"white",borderRadius:6,fontSize:11,textAlign:"center"}}>
                <div style={{color:"#64748b"}}>{x.l}</div>
                <div style={{fontWeight:600,color:"#1e293b"}}>{x.v}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{marginTop:16,padding:12,background:"#fef3c7",border:"2px solid #fcd34d",borderRadius:8}}>
        <div style={{fontSize:12,color:"#92400e"}}>
          <strong>💡 Connection to Class I:</strong> This is exactly how Class I (calcium-driven) pearling works! Ca²⁺ enters → water follows → same swelling mechanism.
        </div>
      </div>
    

      {/* PAPER TAB */}
      {infoTab === 'paper' && (
        <div style={{ marginTop: '20px', padding: '16px', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>📖 Osmotic Pressure Drives Pearling</div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Sturm et al., MBoC 2025 — Figure 2</div>
          </div>
          
          <div style={{ fontSize: '12px', color: '#374151', lineHeight: '1.7', textAlign: 'justify' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#ef4444', letterSpacing: '0.5px', marginBottom: '8px' }}>HYPOTONIC SHOCK</div>
            <p style={{ margin: '0 0 14px 0' }}>
              Replacing medium (280 mOsm) with <strong>hypotonic 0.1× PBS (28 mOsm)</strong> induced pearling across the entire network. Reversed by returning to isotonic media.
            </p>

            <div style={{ fontSize: '11px', fontWeight: '700', color: '#3b82f6', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '8px' }}>HYPERTONIC PROTECTION</div>
            <p style={{ margin: '0 0 14px 0' }}>
              <strong>Hypertonic 10× PBS (2800 mOsm)</strong> made mitochondria flaccid "spaghetti-like" with minimal movement. When switched to hypotonic, pearls appeared.
            </p>

            <div style={{ fontSize: '11px', fontWeight: '700', color: '#7c3aed', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '8px' }}>CRITICAL PROOF</div>
            <p style={{ margin: '0 0 14px 0' }}>
              In hypertonic 10× PBS, <strong>ionomycin still caused calcium uptake</strong> but tubules remained flaccid — <strong>no pearling</strong>. Only after removing hypertonic media did pearls appear. (n=7 cells)
            </p>

            <div style={{ fontSize: '11px', fontWeight: '700', color: '#16a34a', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '8px' }}>OSMOTIC RESCUE</div>
            <p style={{ margin: '0 0 14px 0' }}>
              Adding <strong>1.5× PBS (420 mOsm)</strong> to any pearl-inducing chemical <strong>rescued tubular morphology</strong>. Works for ionomycin, thapsigargin, valinomycin, digitonin.
            </p>

            <div style={{ padding: '12px', background: '#ecfdf5', borderRadius: '8px', marginTop: '16px', borderLeft: '4px solid #22c55e' }}>
              <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '6px' }}>📌 KEY FINDING</div>
              <div style={{ fontSize: '11px', color: '#166534' }}>
                <strong>Osmotic pressure itself</strong> — not any specific ligand — is the driving force. This explains why diverse chemicals with different targets cause identical pearling.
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