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

export default function FRAPPanelEnhanced({ mode = "standard", phase }) {
  const [bleachedPearls, setBleachedPearls] = useState({})
  const [showCurve, setShowCurve] = useState(false)
  const [showHowItWorks, setShowHowItWorks] = useState(false)
  const [moleculePhase, setMoleculePhase] = useState(0)
  const [donorLoss, setDonorLoss] = useState({})
  const [viewMode, setViewMode] = useState("linear")
  const [networkBleached, setNetworkBleached] = useState(null)
  const [networkRecovery, setNetworkRecovery] = useState(0)
  const [selectedTopic, setSelectedTopic] = useState(null)
  const [hoveredTerm, setHoveredTerm] = useState(null)
  const [infoTab, setInfoTab] = useState('paper')

  const tau = 8.5
  const mobileFraction = 73

  const networkNodes = [
    { id: "A1", x: 80, y: 120, connections: ["A2"], branch: "main" },
    { id: "A2", x: 140, y: 120, connections: ["A1", "A3", "B1"], branch: "main" },
    { id: "A3", x: 200, y: 120, connections: ["A2", "A4"], branch: "main" },
    { id: "A4", x: 260, y: 120, connections: ["A3", "A5", "C1"], branch: "main" },
    { id: "A5", x: 320, y: 120, connections: ["A4"], branch: "main" },
    { id: "B1", x: 140, y: 60, connections: ["A2", "B2"], branch: "upper" },
    { id: "B2", x: 200, y: 40, connections: ["B1", "B3"], branch: "upper" },
    { id: "B3", x: 260, y: 50, connections: ["B2"], branch: "upper" },
    { id: "C1", x: 260, y: 180, connections: ["A4", "C2"], branch: "lower" },
    { id: "C2", x: 320, y: 190, connections: ["C1"], branch: "lower" },
  ]

  const detailedTopics = [
    { id: "what-is-frap", title: "What is FRAP?", icon: "🔬", content: "FRAP = Fluorescence Recovery After Photobleaching. A laser destroys glowing molecules in ONE spot. If glow returns, the spot is connected to the network!" },
    { id: "what-is-gfp", title: "What is GFP?", icon: "✨", content: "GFP (Green Fluorescent Protein) glows green. When bleached, it is PERMANENTLY destroyed. Recovery = new molecules diffusing in." },
    { id: "why-73", title: "Why 73%?", icon: "📊", content: "73% can diffuse freely. 27% are anchored to cristae and cannot move." },
    { id: "chain", title: "Chain Reaction", icon: "🔗", content: "Neighbors donate → get refilled by their neighbors → continues through network!" },
  ]

  // Molecule animation phase
  useEffect(() => {
    const id = setInterval(() => setMoleculePhase(p => (p + 0.1) % (Math.PI * 2)), 50)
    return () => clearInterval(id)
  }, [])

  // Linear view recovery animation
  useEffect(() => {
    const bleachedIndices = Object.keys(bleachedPearls).map(k => parseInt(k))
    const hasRecovering = bleachedIndices.some(i => bleachedPearls[i] < mobileFraction)
    if (!hasRecovering) return

    const id = setInterval(() => {
      // Update recovery
      setBleachedPearls(prev => {
        const updated = {...prev}
        Object.keys(updated).forEach(key => {
          if (updated[key] < mobileFraction) {
            const newR = updated[key] + (mobileFraction - updated[key]) * 0.06
            updated[key] = newR >= mobileFraction - 0.5 ? mobileFraction : newR
          }
        })
        return updated
      })

      // Calculate donor loss safely
      const newLoss = {}
      bleachedIndices.forEach(idx => {
        if (bleachedPearls[idx] < mobileFraction) {
          // Check neighbors
          const neighbors = [idx - 1, idx + 1]
          neighbors.forEach(n => {
            if (n >= 0 && n <= 4 && bleachedPearls[n] === undefined) {
              newLoss[n] = Math.min(8, (newLoss[n] || 0) + 0.3)
            }
          })
          // Check 2nd neighbors
          const secondNeighbors = [idx - 2, idx + 2]
          secondNeighbors.forEach(n => {
            if (n >= 0 && n <= 4 && bleachedPearls[n] === undefined) {
              newLoss[n] = Math.min(4, (newLoss[n] || 0) + 0.1)
            }
          })
        }
      })
      setDonorLoss(newLoss)
    }, 100)

    return () => clearInterval(id)
  }, [Object.keys(bleachedPearls).join(",")])

  // Network view recovery
  useEffect(() => {
    if (!networkBleached || networkRecovery >= mobileFraction) return
    const id = setInterval(() => {
      setNetworkRecovery(r => r >= mobileFraction - 0.5 ? mobileFraction : r + (mobileFraction - r) * 0.04)
    }, 100)
    return () => clearInterval(id)
  }, [networkBleached, networkRecovery])

  const bleachPearl = (i) => {
    const current = bleachedPearls[i]
    if (current !== undefined && current < mobileFraction - 1) return
    setBleachedPearls(prev => ({...prev, [i]: 0}))
    setDonorLoss({})
  }

  const bleachNode = (id) => {
    if (networkBleached === id && networkRecovery < mobileFraction - 1) return
    setNetworkBleached(id)
    setNetworkRecovery(0)
  }

  const reset = () => {
    setBleachedPearls({})
    setDonorLoss({})
    setNetworkBleached(null)
    setNetworkRecovery(0)
  }

  const activeBleaches = Object.keys(bleachedPearls).length
  const avgRecovery = activeBleaches > 0 ? Object.values(bleachedPearls).reduce((a,b) => a+b, 0) / activeBleaches : 0
  const hasRecovering = Object.values(bleachedPearls).some(r => r > 0 && r < mobileFraction)

  const getExplanation = () => {
    if (viewMode === "network") {
      if (!networkBleached) return { icon: "🕸️", title: "Network View", text: "Click any pearl to bleach it!" }
      if (networkRecovery < 10) return { icon: "⚡", title: "Bleached!", text: "Watch molecules flow from connected branches..." }
      if (networkRecovery < mobileFraction - 1) return { icon: "🌊", title: "Multi-Branch Flow!", text: "Molecules flowing from all connections!" }
      return { icon: "✅", title: "Recovered!", text: "73% via multiple pathways!" }
    }
    if (activeBleaches === 0) return { icon: "🔬", title: "Ready", text: "Click any pearl to bleach it!" }
    if (Object.values(bleachedPearls).some(r => r < 10)) return { icon: "⚡", title: "Zapped!", text: "Laser destroyed the GFP!" }
    if (hasRecovering) return { icon: "✨", title: "Flowing!", text: "Chain reaction in progress!" }
    return { icon: "✅", title: "Done!", text: "73% recovered!" }
  }

  const explanation = getExplanation()

  const measurements = [
    { id: "tau", value: "8.5", unit: "s", label: "τ", color: "#3b82f6" },
    { id: "mobile", value: "73", unit: "%", label: "Mobile", color: "#22c55e" },
    { id: "immobile", value: "27", unit: "%", label: "Immobile", color: "#f59e0b" },
    { id: "tether", value: "~50", unit: "nm", label: "Tether", color: "#8b5cf6" }
  ]

  // Generate molecules inside a pearl
  const genMolecules = (idx, recovery, x, y, r, loss) => {
    const baseCount = recovery !== undefined ? Math.floor((recovery / 100) * 10) : 10 - Math.floor((loss || 0) / 2)
    const count = Math.max(0, Math.min(10, baseCount))
    return Array.from({length: 10}, (_, i) => {
      const angle = (i / 10) * Math.PI * 2 + moleculePhase * 0.3
      const dist = r * 0.5
      const visible = i < count
      return (
        <circle 
          key={"m-" + idx + "-" + i} 
          cx={x + Math.cos(angle) * dist} 
          cy={y + Math.sin(angle) * dist * 0.7} 
          r={visible ? 2.5 : 0} 
          fill="#4ade80" 
          opacity={visible ? 0.8 : 0}
        />
      )
    })
  }

  // Generate flowing molecules between pearls
  const genFlow = (fromX, toX, y, flowKey) => {
    return Array.from({length: 3}, (_, i) => {
      const progress = ((moleculePhase * 0.5 + i * 2) % 6.28) / 6.28
      return (
        <circle 
          key={"fl-" + flowKey + "-" + i} 
          cx={fromX + (toX - fromX) * progress} 
          cy={y + Math.sin(moleculePhase * 2 + i) * 2} 
          r={2} 
          fill="#4ade80" 
          opacity={0.7}
        />
      )
    })
  }

  // Calculate flows for linear view
  const flows = []
  Object.keys(bleachedPearls).forEach(key => {
    const idx = parseInt(key)
    const rec = bleachedPearls[idx]
    if (rec > 0 && rec < mobileFraction) {
      if (idx > 0 && bleachedPearls[idx - 1] === undefined) {
        flows.push({ from: idx - 1, to: idx })
      }
      if (idx < 4 && bleachedPearls[idx + 1] === undefined) {
        flows.push({ from: idx + 1, to: idx })
      }
    }
  })

  return (
    <>
      {/* View Toggle */}
      <div style={{display: "flex", justifyContent: "center", gap: 8, marginBottom: 16}}>
        <button 
          onClick={() => setViewMode("linear")} 
          style={{
            padding: "8px 16px",
            border: "2px solid",
            borderColor: viewMode === "linear" ? "#3b82f6" : "#e2e8f0",
            background: viewMode === "linear" ? "#3b82f6" : "white",
            color: viewMode === "linear" ? "white" : "#374151",
            borderRadius: 8,
            cursor: "pointer",
            fontSize: 12,
            fontWeight: 500
          }}
        >
          📏 Linear View
        </button>
        <button 
          onClick={() => setViewMode("network")} 
          style={{
            padding: "8px 16px",
            border: "2px solid",
            borderColor: viewMode === "network" ? "#8b5cf6" : "#e2e8f0",
            background: viewMode === "network" ? "#8b5cf6" : "white",
            color: viewMode === "network" ? "white" : "#374151",
            borderRadius: 8,
            cursor: "pointer",
            fontSize: 12,
            fontWeight: 500
          }}
        >
          🕸️ Network View
        </button>
      </div>

      {/* Simple Mode Intro */}
      {mode === "simple" && (
        <div style={{background: "linear-gradient(135deg, #ecfdf5, #d1fae5)", border: "2px solid #6ee7b7", borderRadius: 12, padding: 14, marginBottom: 16}}>
          <h4 style={{margin: "0 0 10px", color: "#047857", fontSize: 14}}>🔬 FRAP: Testing if Pearls are Connected</h4>
          <div style={{fontSize: 12, color: "#374151", lineHeight: 1.6}}>
            <strong>1.</strong> Add glowing dye (GFP) ✨ → <strong>2.</strong> Zap one pearl ⚡ → <strong>3.</strong> Watch ~8s 👀 → <strong>4.</strong> Glow returns to 73%! 🎉
          </div>
          <button 
            onClick={() => setShowHowItWorks(!showHowItWorks)} 
            style={{marginTop: 10, padding: "5px 10px", border: "2px solid #059669", background: "white", color: "#059669", borderRadius: 6, cursor: "pointer", fontSize: 10}}
          >
            {showHowItWorks ? "Hide" : "📚 Learn More"}
          </button>
        </div>
      )}

      {/* Learn More Section */}
      {mode === "simple" && showHowItWorks && (
        <div style={{background: "white", border: "2px solid #e2e8f0", borderRadius: 12, padding: 14, marginBottom: 16}}>
          <div style={{display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8, marginBottom: 12}}>
            {detailedTopics.map(t => (
              <button 
                key={t.id} 
                onClick={() => setSelectedTopic(selectedTopic === t.id ? null : t.id)} 
                style={{
                  padding: 8,
                  background: selectedTopic === t.id ? "#3b82f6" : "#f8fafc",
                  border: "2px solid " + (selectedTopic === t.id ? "#3b82f6" : "#e2e8f0"),
                  borderRadius: 6,
                  cursor: "pointer",
                  textAlign: "center"
                }}
              >
                <div style={{fontSize: 16}}>{t.icon}</div>
                <div style={{fontSize: 10, color: selectedTopic === t.id ? "white" : "#374151", marginTop: 2}}>{t.title}</div>
              </button>
            ))}
          </div>
          {selectedTopic && (
            <div style={{padding: 12, background: "#f0f9ff", borderRadius: 8, border: "2px solid #bfdbfe", fontSize: 11, color: "#374151"}}>
              {detailedTopics.find(t => t.id === selectedTopic)?.content}
            </div>
          )}
        </div>
      )}

      {/* Expert Mode */}
      {mode === "expert" && (
        <div style={{background: "#f8fafc", borderLeft: "4px solid #3b82f6", borderRadius: 8, padding: 12, marginBottom: 16}}>
          <div style={{fontFamily: "serif", fontSize: 14, color: "#1e293b", textAlign: "center"}}>
            F(t) = F∞(1 - e^(-t/τ)) | τ = 8.5s | D_eff ≈ 0.15 μm²/s
          </div>
        </div>
      )}

      {/* Measurements */}
      <div style={{display: "flex", gap: 8, justifyContent: "center", marginBottom: 12, flexWrap: "wrap"}}>
        {measurements.map(m => (
          <div key={m.id} style={{padding: "8px 12px", background: "white", borderRadius: 8, border: "2px solid " + m.color + "40", textAlign: "center", minWidth: 60}}>
            <div style={{fontSize: 15, fontWeight: "bold", color: m.color}}>{m.value}<span style={{fontSize: 9}}>{m.unit}</span></div>
            <div style={{fontSize: 8, color: "#64748b"}}>{m.label}</div>
          </div>
        ))}
      </div>

      {/* Explanation Box */}
      <div style={{
        background: activeBleaches === 0 && !networkBleached ? "#f8fafc" : hasRecovering || (networkRecovery > 0 && networkRecovery < mobileFraction) ? "#fef3c7" : "#f0fdf4",
        border: "2px solid " + (activeBleaches === 0 && !networkBleached ? "#e2e8f0" : hasRecovering || (networkRecovery > 0 && networkRecovery < mobileFraction) ? "#fcd34d" : "#bbf7d0"),
        borderRadius: 10,
        padding: 10,
        marginBottom: 12,
        textAlign: "center"
      }}>
        <div style={{fontSize: 18}}>{explanation.icon}</div>
        <div style={{fontSize: 12, fontWeight: 600, color: "#1e293b"}}>{explanation.title}</div>
        <div style={{fontSize: 10, color: "#374151"}}>{explanation.text}</div>
      </div>

      {/* LINEAR VIEW */}
      {viewMode === "linear" && (
        <svg viewBox="0 0 520 160" style={{width: "100%", maxWidth: 580, display: "block", margin: "0 auto"}}>
          <defs>
            <linearGradient id="tg"><stop offset="0%" stopColor="#22c55e"/><stop offset="100%" stopColor="#4ade80"/></linearGradient>
            <filter id="gl"><feGaussianBlur stdDeviation="3"/></filter>
            <radialGradient id="pg" cx="30%" cy="30%"><stop offset="0%" stopColor="#86efac"/><stop offset="100%" stopColor="#22c55e"/></radialGradient>
            <radialGradient id="bg" cx="30%" cy="30%"><stop offset="0%" stopColor="#6b7280"/><stop offset="100%" stopColor="#374151"/></radialGradient>
          </defs>
          <rect width="520" height="160" fill="#1e293b" rx="12"/>
          
          {/* Network hints */}
          <text x="15" y="75" fontSize="16" fill="#4ade80" opacity="0.5">⋯</text>
          <text x="490" y="75" fontSize="16" fill="#4ade80" opacity="0.5">⋯</text>
          <text x="260" y="150" textAnchor="middle" fontSize="9" fill="#64748b">Click any pearl to bleach</text>
          
          {/* Tethers */}
          {[0, 1, 2, 3].map(i => (
            <line key={"tether-" + i} x1={70 + i * 100 + 30} y1="70" x2={70 + (i + 1) * 100 - 30} y2="70" stroke="url(#tg)" strokeWidth="5" opacity="0.6"/>
          ))}
          
          {/* Flow animations */}
          {flows.map((f, i) => genFlow(70 + f.from * 100, 70 + f.to * 100, 70, i))}
          
          {/* Pearls */}
          {[0, 1, 2, 3, 4].map(i => {
            const x = 70 + i * 100
            const rec = bleachedPearls[i]
            const isBleached = rec !== undefined
            const isRecovering = isBleached && rec > 0 && rec < mobileFraction
            const loss = donorLoss[i] || 0
            const r = 30
            
            return (
              <g key={"pearl-" + i} style={{cursor: "pointer"}} onClick={() => bleachPearl(i)}>
                <circle 
                  cx={x} cy="70" r={r} 
                  fill={isBleached && rec < mobileFraction ? "url(#bg)" : "url(#pg)"} 
                  filter={(!isBleached || rec > mobileFraction / 2) ? "url(#gl)" : "none"} 
                  opacity="0.95"
                />
                {genMolecules(i, rec, x, 70, r, loss)}
                
                {/* Laser effect */}
                {isBleached && rec < 10 && (
                  <g>
                    <line x1={x} y1="5" x2={x} y2="45" stroke="#a855f7" strokeWidth="3" opacity="0.8"/>
                    <circle cx={x} cy="70" r="35" fill="none" stroke="#ef4444" strokeWidth="2" opacity="0.5">
                      <animate attributeName="r" values="35;45;35" dur="0.5s" repeatCount="3"/>
                    </circle>
                  </g>
                )}
                
                {/* Donor indicator */}
                {loss > 0 && !isBleached && (
                  <text x={x} y="38" textAnchor="middle" fontSize="9" fill="#fbbf24">↓</text>
                )}
                
                {/* Flow arrows */}
                {isRecovering && (
                  <g>
                    {i > 0 && bleachedPearls[i - 1] === undefined && <text x={x - 35} y="73" fontSize="12" fill="#4ade80">→</text>}
                    {i < 4 && bleachedPearls[i + 1] === undefined && <text x={x + 28} y="73" fontSize="12" fill="#4ade80">←</text>}
                  </g>
                )}
                
                {/* Label */}
                <text x={x} y="115" textAnchor="middle" fontSize="9" fill={isBleached ? "#f59e0b" : loss > 0 ? "#fbbf24" : "#94a3b8"}>
                  {!isBleached ? (loss > 0 ? "(-" + loss.toFixed(0) + "%)" : "P" + (i + 1)) : rec < 10 ? "⚡" : rec < mobileFraction - 1 ? rec.toFixed(0) + "%" : "✅" + rec.toFixed(0) + "%"}
                </text>
              </g>
            )
          })}
        </svg>
      )}

      {/* NETWORK VIEW */}
      {viewMode === "network" && (
        <svg viewBox="0 0 420 200" style={{width: "100%", maxWidth: 470, display: "block", margin: "0 auto"}}>
          <defs>
            <filter id="gln"><feGaussianBlur stdDeviation="3"/></filter>
            <radialGradient id="pn" cx="30%" cy="30%"><stop offset="0%" stopColor="#86efac"/><stop offset="100%" stopColor="#22c55e"/></radialGradient>
            <radialGradient id="bn" cx="30%" cy="30%"><stop offset="0%" stopColor="#6b7280"/><stop offset="100%" stopColor="#374151"/></radialGradient>
          </defs>
          <rect width="420" height="200" fill="#1e293b" rx="12"/>
          
          {/* Connections */}
          {networkNodes.map(node => 
            node.connections.map(connId => {
              const connNode = networkNodes.find(n => n.id === connId)
              if (!connNode || node.id > connId) return null
              return (
                <line 
                  key={"conn-" + node.id + "-" + connId}
                  x1={node.x} y1={node.y} x2={connNode.x} y2={connNode.y}
                  stroke="#4ade80" strokeWidth="3" opacity="0.5"
                />
              )
            })
          )}
          
          {/* Nodes */}
          {networkNodes.map(node => {
            const isBleached = networkBleached === node.id
            const r = node.branch === "main" ? 16 : 12
            
            return (
              <g key={"node-" + node.id} style={{cursor: "pointer"}} onClick={() => bleachNode(node.id)}>
                <circle 
                  cx={node.x} cy={node.y} r={r} 
                  fill={isBleached && networkRecovery < mobileFraction ? "url(#bn)" : "url(#pn)"} 
                  filter="url(#gln)" 
                  opacity="0.95"
                />
                
                {/* Laser effect */}
                {isBleached && networkRecovery < 10 && (
                  <g>
                    <line x1={node.x} y1={node.y - 30} x2={node.x} y2={node.y - r} stroke="#a855f7" strokeWidth="2"/>
                    <circle cx={node.x} cy={node.y} r={r + 4} fill="none" stroke="#ef4444" strokeWidth="2" opacity="0.5">
                      <animate attributeName="r" values={(r + 4) + ";" + (r + 12) + ";" + (r + 4)} dur="0.5s" repeatCount="3"/>
                    </circle>
                  </g>
                )}
                
                {/* Label */}
                <text x={node.x} y={node.y + r + 12} textAnchor="middle" fontSize="8" fill={isBleached ? "#f59e0b" : "#64748b"}>
                  {isBleached ? (networkRecovery < 10 ? "⚡" : networkRecovery.toFixed(0) + "%") : node.id}
                </text>
              </g>
            )
          })}
          
          <text x="210" y="190" textAnchor="middle" fontSize="9" fill="#64748b">Click any node to bleach</text>
        </svg>
      )}

      {/* Recovery Bar */}
      {(activeBleaches > 0 || networkBleached) && (
        <div style={{maxWidth: 380, margin: "12px auto"}}>
          <div style={{display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4}}>
            <span style={{color: "#64748b"}}>Recovery</span>
            <span style={{color: "#22c55e", fontWeight: 600}}>{(viewMode === "linear" ? avgRecovery : networkRecovery).toFixed(0)}%</span>
          </div>
          <div style={{height: 10, background: "#374151", borderRadius: 5, overflow: "hidden", position: "relative"}}>
            <div style={{height: "100%", width: (viewMode === "linear" ? avgRecovery : networkRecovery) + "%", background: "linear-gradient(90deg, #22c55e, #4ade80)", borderRadius: 5, boxShadow: "0 0 8px #4ade80"}}/>
            <div style={{position: "absolute", left: mobileFraction + "%", top: 0, bottom: 0, width: 2, background: "#f59e0b"}}/>
          </div>
          <div style={{display: "flex", justifyContent: "space-between", fontSize: 8, color: "#64748b", marginTop: 2}}>
            <span>0%</span>
            <span style={{color: "#f59e0b"}}>Max {mobileFraction}%</span>
          </div>
        </div>
      )}

      {/* Buttons */}
      <div style={{display: "flex", gap: 6, justifyContent: "center", marginTop: 12, flexWrap: "wrap"}}>
        <button onClick={reset} style={{padding: "6px 12px", border: "2px solid #e2e8f0", background: "white", borderRadius: 6, cursor: "pointer", fontSize: 11}}>🔄 Reset</button>
        {viewMode === "linear" && (
          <button onClick={() => setBleachedPearls({0: 0, 1: 0, 2: 0, 3: 0, 4: 0})} style={{padding: "6px 12px", border: "2px solid #ef4444", background: "#fef2f2", color: "#dc2626", borderRadius: 6, cursor: "pointer", fontSize: 11}}>⚡ Bleach All</button>
        )}
        <button onClick={() => setShowCurve(!showCurve)} style={{padding: "6px 12px", border: "2px solid #e2e8f0", background: showCurve ? "#3b82f6" : "white", color: showCurve ? "white" : "#374151", borderRadius: 6, cursor: "pointer", fontSize: 11}}>📈 Curve</button>
      </div>

      {/* Recovery Curve */}
      {showCurve && (
        <svg viewBox="0 0 380 150" style={{width: "100%", maxWidth: 400, display: "block", margin: "16px auto"}}>
          <rect width="380" height="150" fill="#f8fafc" rx="8"/>
          <line x1="45" y1="20" x2="45" y2="120" stroke="#94a3b8"/>
          <line x1="45" y1="120" x2="350" y2="120" stroke="#94a3b8"/>
          <text x="20" y="75" fontSize="9" fill="#64748b" transform="rotate(-90,20,75)">Recovery %</text>
          <text x="195" y="145" textAnchor="middle" fontSize="9" fill="#64748b">Time (s)</text>
          
          {[0, 25, 50, 75].map(v => (
            <g key={"y-" + v}>
              <line x1="40" y1={120 - v * 1.3} x2="45" y2={120 - v * 1.3} stroke="#94a3b8"/>
              <text x="35" y={123 - v * 1.3} textAnchor="end" fontSize="8" fill="#64748b">{v}</text>
            </g>
          ))}
          {[0, 10, 20, 30].map(v => (
            <g key={"x-" + v}>
              <line x1={45 + v * 10} y1="120" x2={45 + v * 10} y2="125" stroke="#94a3b8"/>
              <text x={45 + v * 10} y="135" textAnchor="middle" fontSize="8" fill="#64748b">{v}</text>
            </g>
          ))}
          
          <line x1="45" y1={120 - mobileFraction * 1.3} x2="350" y2={120 - mobileFraction * 1.3} stroke="#22c55e" strokeDasharray="4,4" opacity="0.5"/>
          <path d={"M " + Array.from({length: 30}, (_, i) => (45 + i * 10) + "," + (120 - mobileFraction * (1 - Math.exp(-i / tau)) * 1.3)).join(" L ")} fill="none" stroke="#3b82f6" strokeWidth="2"/>
          <text x="355" y={123 - mobileFraction * 1.3} fontSize="8" fill="#22c55e">73%</text>
        </svg>
      )}

      {/* Key Finding */}
      <div style={{background: "#f0f9ff", border: "2px solid #bfdbfe", borderRadius: 10, padding: 12, marginTop: 14}}>
        <h5 style={{margin: "0 0 6px", color: "#1e40af", fontSize: 13}}>{mode === "simple" ? "🎉 What This Proves" : "Key Finding"}</h5>
        <p style={{margin: 0, color: "#374151", fontSize: 11, lineHeight: 1.5}}>
          {mode === "simple" 
            ? "Glow recovers to 73%! Molecules flow through the entire network. This proves pearled mitochondria are STILL CONNECTED by tiny tubes (~50nm). Pearling ≠ Breaking apart!" 
            : "73% recovery demonstrates membrane continuity via ~50nm tethers. Network topology provides parallel diffusion paths."}
        </p>
      </div>

      {/* Tip */}
      <div style={{marginTop: 12, padding: 10, background: "#fef3c7", border: "2px solid #fcd34d", borderRadius: 8, fontSize: 10, color: "#92400e"}}>
        <strong>💡 Try:</strong> Bleach middle vs end pearl. In Network View, bleach junction nodes (A2, A4) with multiple connections!
      </div>
    

      {/* PAPER TAB */}
      {infoTab === 'paper' && (
        <div style={{ marginTop: '20px', padding: '16px', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>📖 Matrix Connectivity During Pearling</div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Sturm et al., MBoC 2025 — Figure 3G-I</div>
          </div>
          
          <div style={{ fontSize: '12px', color: '#374151', lineHeight: '1.7', textAlign: 'justify' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#22c55e', letterSpacing: '0.5px', marginBottom: '8px' }}>FRAP CONFIRMS CONNECTION</div>
            <p style={{ margin: '0 0 14px 0' }}>
              FRAP in individual pearls confirmed <strong>material exchange</strong> between adjacent matrices. Fluorescent molecules diffuse through connecting tethers.
            </p>

            <div style={{ fontSize: '11px', fontWeight: '700', color: '#3b82f6', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '8px' }}>RECOVERY KINETICS</div>
            <p style={{ margin: '0 0 14px 0' }}>
              • <strong>Spontaneous pearls:</strong> τ = 9.6 s (n=10)
              <br/>• <strong>Laser-induced:</strong> τ = 7.1 s (n=10)
              <br/>No significant difference (p=0.98) — similar connectivity in both cases.
            </p>

            <div style={{ fontSize: '11px', fontWeight: '700', color: '#8b5cf6', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '8px' }}>MOBILE vs IMMOBILE</div>
            <p style={{ margin: '0 0 14px 0' }}>
              <strong>73% mobile</strong> — can diffuse freely between pearls.
              <br/><strong>27% immobile</strong> — anchored to cristae, cannot pass through thin tethers.
            </p>

            <div style={{ fontSize: '11px', fontWeight: '700', color: '#ef4444', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '8px' }}>NON-RECOVERING PEARLS</div>
            <p style={{ margin: '0 0 14px 0' }}>
              &gt;70% recovered. Non-recovering pearls were at <strong>tubule tips</strong> with independent movement — likely underwent complete <strong>fission</strong>.
            </p>

            <div style={{ padding: '12px', background: '#ecfdf5', borderRadius: '8px', marginTop: '16px', borderLeft: '4px solid #22c55e' }}>
              <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '6px' }}>📌 KEY FINDING</div>
              <div style={{ fontSize: '11px', color: '#166534' }}>
                <strong>Pearled mitochondria maintain matrix flow.</strong> Pearling is a shape change, not fragmentation — unless at tubule tips.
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

