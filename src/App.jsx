import { useState, useEffect } from 'react'
import { useResponsive } from './hooks/useResponsive'
import { MobileSidebar } from './components/MobileSidebar'
import tokens from './design-system'
import PlatformPage from './components/platform/PlatformPage'
import { ProvenanceProvider, SourceQuotePanel } from './components/ProvenanceProvider'
import { ScaleBar } from './components/ui/ScaleBar'
import OverviewPanelEnhanced from './OverviewPanelEnhanced'
import CellTypesPanelEnhanced from './CellTypesPanelEnhanced'
import TwoClassesPanelEnhanced from './TwoClassesPanelEnhanced'
import OsmoticPanelEnhanced from './OsmoticPanelEnhanced'
import LaserPanelEnhanced from './LaserPanelEnhanced'
import FRAPPanelEnhanced from './FRAPPanelEnhanced'
import ETCPanelWithText from './ETCPanelWithText'
import Panel8Genetics from './components/Panel8Genetics'
import Panel9AFM from './components/Panel9AFM'
import Panel10Model from './components/Panel10Model'
import Panel11Fission from './components/Panel11Fission'

const panels = [
  { name: 'Overview', subtitle: 'Introduction to pearling', component: OverviewPanelEnhanced },
  { name: 'Cell Types', subtitle: 'Where pearling occurs', component: CellTypesPanelEnhanced },
  { name: 'Two Classes', subtitle: 'Class I vs Class II', component: TwoClassesPanelEnhanced },
  { name: 'Osmotic', subtitle: 'Water-induced pearling', component: OsmoticPanelEnhanced },
  { name: 'Laser', subtitle: 'Damage propagation', component: LaserPanelEnhanced },
  { name: 'FRAP', subtitle: 'Membrane connectivity', component: FRAPPanelEnhanced },
  { name: 'ETC', subtitle: 'Energy & pearling', component: ETCPanelWithText },
  { name: 'Genetics', subtitle: 'Required genes', component: Panel8Genetics },
  { name: 'AFM', subtitle: 'Mechanical induction', component: Panel9AFM },
  { name: 'Model', subtitle: 'The physics', component: Panel10Model },
  { name: 'Fission', subtitle: 'Pearling vs fission', component: Panel11Fission },
]

// Polished Nav Button
const NavButton = ({ children, active, onClick }) => {
  const [isHovered, setIsHovered] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); setIsPressed(false) }}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      style={{
        width: '100%',
        padding: '12px 14px',
        marginBottom: '4px',
        border: 'none',
        borderRadius: tokens.radius.md,
        background: active 
          ? `linear-gradient(135deg, ${tokens.color.accent.blue[500]} 0%, ${tokens.color.accent.blue[600]} 100%)`
          : isHovered ? tokens.color.surface.tertiary : 'transparent',
        color: active ? 'white' : tokens.color.text.secondary,
        fontSize: '13px',
        fontWeight: active ? '600' : '500',
        fontFamily: tokens.font.sans,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        textAlign: 'left',
        boxShadow: active ? `0 4px 12px ${tokens.color.accent.blue[500]}30` : 'none',
        transform: isPressed ? 'scale(0.98)' : isHovered && !active ? 'translateX(4px)' : 'none',
        transition: `all ${tokens.duration.fast} ${tokens.easing.spring}`,
      }}
    >
      <span style={{
        width: '26px',
        height: '26px',
        borderRadius: tokens.radius.sm,
        background: active ? 'rgba(255,255,255,0.2)' : tokens.color.surface.tertiary,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '11px',
        fontWeight: '700',
        color: active ? 'white' : tokens.color.text.tertiary,
        transition: `all ${tokens.duration.fast} ${tokens.easing.default}`,
      }}>
        {children.index}
      </span>
      <span>{children.name}</span>
    </button>
  )
}

// Polished View Mode Button
const ViewModeButton = ({ mode, active, onClick }) => {
  const [isHovered, setIsHovered] = useState(false)
  
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        padding: '8px 16px',
        border: active ? 'none' : `1px solid ${tokens.color.border.default}`,
        borderRadius: tokens.radius.md,
        background: active 
          ? `linear-gradient(135deg, ${tokens.color.accent.blue[50]} 0%, ${tokens.color.accent.blue[100]} 100%)`
          : isHovered ? tokens.color.surface.tertiary : 'white',
        color: active ? tokens.color.accent.blue[600] : tokens.color.text.secondary,
        fontSize: '12px',
        fontWeight: '600',
        fontFamily: tokens.font.sans,
        cursor: 'pointer',
        boxShadow: active ? `0 2px 8px ${tokens.color.accent.blue[500]}20` : tokens.shadow.xs,
        transform: isHovered ? 'translateY(-1px)' : 'none',
        transition: `all ${tokens.duration.fast} ${tokens.easing.spring}`,
      }}
    >
      {mode}
    </button>
  )
}

// Polished Arrow Button
const ArrowButton = ({ direction, disabled, onClick }) => {
  const [isHovered, setIsHovered] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  const isPrev = direction === 'prev'
  
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); setIsPressed(false) }}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      style={{
        padding: '10px 20px',
        border: isPrev ? `1px solid ${tokens.color.border.default}` : 'none',
        borderRadius: tokens.radius.md,
        background: disabled 
          ? tokens.color.surface.tertiary
          : isPrev 
            ? (isHovered ? tokens.color.surface.tertiary : 'white')
            : `linear-gradient(135deg, ${tokens.color.accent.blue[500]} 0%, ${tokens.color.accent.blue[600]} 100%)`,
        color: disabled 
          ? tokens.color.text.muted 
          : isPrev ? tokens.color.text.primary : 'white',
        fontSize: '13px',
        fontWeight: '600',
        fontFamily: tokens.font.sans,
        cursor: disabled ? 'not-allowed' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        boxShadow: disabled 
          ? 'none' 
          : isPrev 
            ? (isHovered ? tokens.shadow.md : tokens.shadow.sm)
            : `0 4px 12px ${tokens.color.accent.blue[500]}30`,
        transform: isPressed && !disabled 
          ? 'scale(0.97)' 
          : isHovered && !disabled 
            ? 'translateY(-1px)' 
            : 'none',
        transition: `all ${tokens.duration.fast} ${tokens.easing.spring}`,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {isPrev ? '←' : ''} {isPrev ? 'Previous' : 'Next'} {!isPrev ? '→' : ''}
    </button>
  )
}

function App() {
  // App mode: 'platform' for paper upload, 'demo' for mito visualization
  const [appMode, setAppMode] = useState('demo')
  const [activePanel, setActivePanel] = useState(0)
  const [viewMode, setViewMode] = useState('standard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const { isMobile, isTablet, isDesktop, device } = useResponsive()

  // Simulate initial load
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300)
    return () => clearTimeout(timer)
  }, [])

  const ActiveComponent = panels[activePanel]?.component || OverviewPanelEnhanced
  const showMobileNav = isMobile || isTablet

  // Platform mode - show paper upload and generation
  if (appMode === 'platform') {
    return (
      <PlatformPage
        onSwitchToDemo={() => setAppMode('demo')}
      />
    )
  }

  // Demo mode - show mito visualization
  return (
    <ProvenanceProvider>
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      background: tokens.color.surface.secondary,
      fontFamily: tokens.font.sans,
    }}>
      {/* Mobile Sidebar */}
      <MobileSidebar
        panels={panels}
        activePanel={activePanel}
        onPanelChange={setActivePanel}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        isMobile={isMobile}
        isTablet={isTablet}
      />

      {/* Desktop Sidebar */}
      {isDesktop && (
        <aside style={{
          width: '240px',
          background: tokens.color.surface.primary,
          borderRight: `1px solid ${tokens.color.border.subtle}`,
          display: 'flex',
          flexDirection: 'column',
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflow: 'hidden',
          boxShadow: tokens.shadow.sm,
        }}>
          {/* Logo */}
          <div style={{
            padding: '24px 20px',
            borderBottom: `1px solid ${tokens.color.border.subtle}`,
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px' 
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: tokens.radius.md,
                background: `linear-gradient(135deg, ${tokens.color.accent.blue[500]} 0%, ${tokens.color.accent.purple[500]} 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px',
                boxShadow: `0 4px 12px ${tokens.color.accent.blue[500]}30`,
              }}>
                🔬
              </div>
              <div>
                <div style={{ 
                  fontWeight: '700', 
                  fontSize: '15px',
                  color: tokens.color.text.primary,
                  letterSpacing: '-0.01em',
                }}>
                  Mitochondrial
                </div>
                <div style={{ 
                  fontWeight: '600', 
                  fontSize: '13px',
                  color: tokens.color.accent.blue[500],
                }}>
                  Pearling Atlas
                </div>
              </div>
            </div>
            
            {/* Progress indicator */}
            <div style={{ marginTop: '16px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '11px',
                color: tokens.color.text.tertiary,
                marginBottom: '6px',
              }}>
                <span>Progress</span>
                <span>{activePanel + 1} / {panels.length}</span>
              </div>
              <div style={{
                height: '4px',
                background: tokens.color.surface.tertiary,
                borderRadius: '2px',
                overflow: 'hidden',
              }}>
                <div style={{
                  height: '100%',
                  width: `${((activePanel + 1) / panels.length) * 100}%`,
                  background: `linear-gradient(90deg, ${tokens.color.accent.blue[500]} 0%, ${tokens.color.accent.green[500]} 100%)`,
                  borderRadius: '2px',
                  transition: `width ${tokens.duration.slow} ${tokens.easing.spring}`,
                }}/>
              </div>
            </div>
          </div>

          {/* Panel Navigation */}
          <nav style={{
            flex: 1,
            overflowY: 'auto',
            padding: '16px 12px',
          }}>
            {panels.map((panel, index) => (
              <NavButton
                key={index}
                active={index === activePanel}
                onClick={() => setActivePanel(index)}
              >
                {{ index: index + 1, name: panel.name }}
              </NavButton>
            ))}
          </nav>
          
          {/* Footer */}
          <div style={{
            padding: '16px',
            borderTop: `1px solid ${tokens.color.border.subtle}`,
          }}>
            <button
              onClick={() => setAppMode('platform')}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                marginBottom: '8px',
                background: `linear-gradient(135deg, ${tokens.color.accent.blue[500]} 0%, ${tokens.color.accent.purple[500]} 100%)`,
                borderRadius: tokens.radius.md,
                border: 'none',
                color: 'white',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: `0 4px 12px ${tokens.color.accent.blue[500]}30`,
                transition: `all ${tokens.duration.fast} ${tokens.easing.default}`,
              }}
            >
              <span>📄</span>
              <span>Upload Your Paper</span>
              <span style={{ marginLeft: 'auto', opacity: 0.7 }}>→</span>
            </button>
            <a
              href="https://doi.org/10.1091/mbc.E25-06-0302"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                background: tokens.color.surface.tertiary,
                borderRadius: tokens.radius.md,
                color: tokens.color.text.secondary,
                textDecoration: 'none',
                fontSize: '12px',
                fontWeight: '500',
                transition: `all ${tokens.duration.fast} ${tokens.easing.default}`,
              }}
            >
              <span>📖</span>
              <span>Read the Paper</span>
              <span style={{ marginLeft: 'auto', opacity: 0.5 }}>→</span>
            </a>

            {/* Scale Reference */}
            <div style={{ marginTop: '12px' }}>
              <ScaleBar size="small" orientation="vertical" />
            </div>

            {/* Source Provenance Panel */}
            <div style={{ marginTop: '12px' }}>
              <SourceQuotePanel />
            </div>
          </div>
        </aside>
      )}

      {/* Main Content */}
      <main id="main-content" style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        overflow: 'hidden',
      }}>
        {/* Desktop Header */}
        {isDesktop && (
          <header style={{
            padding: '16px 24px',
            background: tokens.color.surface.primary,
            borderBottom: `1px solid ${tokens.color.border.subtle}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: tokens.shadow.xs,
          }}>
            {/* View Mode Toggle */}
            <div style={{ display: 'flex', gap: '6px' }}>
              {['Simple', 'Standard', 'Expert'].map(mode => (
                <ViewModeButton
                  key={mode}
                  mode={mode}
                  active={viewMode === mode.toLowerCase()}
                  onClick={() => setViewMode(mode.toLowerCase())}
                />
              ))}
            </div>

            {/* Navigation Buttons */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <ArrowButton
                direction="prev"
                disabled={activePanel === 0}
                onClick={() => setActivePanel(Math.max(0, activePanel - 1))}
              />
              <ArrowButton
                direction="next"
                disabled={activePanel === panels.length - 1}
                onClick={() => setActivePanel(Math.min(panels.length - 1, activePanel + 1))}
              />
            </div>
          </header>
        )}

        {/* Panel Content */}
        <div style={{
          flex: 1,
          overflow: 'auto',
          padding: isDesktop ? '24px' : '0',
        }}>
          <div 
            key={activePanel}
            className="animate-fadeSlideUp"
            style={{ height: '100%' }}
          >
            <ActiveComponent 
              mode={viewMode} 
              device={device}
              isMobile={isMobile}
              isTablet={isTablet}
            />
          </div>
        </div>

        {/* Mobile Bottom Navigation */}
        {showMobileNav && (
          <nav className="safe-bottom" style={{
            display: 'flex',
            gap: '10px',
            padding: '12px 16px',
            paddingBottom: 'max(12px, env(safe-area-inset-bottom))',
            background: tokens.color.surface.primary,
            borderTop: `1px solid ${tokens.color.border.subtle}`,
            boxShadow: '0 -4px 20px rgba(0,0,0,0.06)',
          }}>
            <button
              onClick={() => setActivePanel(Math.max(0, activePanel - 1))}
              disabled={activePanel === 0}
              className="touch-feedback"
              style={{
                flex: 1,
                padding: '14px',
                minHeight: '52px',
                border: `1px solid ${tokens.color.border.default}`,
                borderRadius: tokens.radius.lg,
                background: tokens.color.surface.primary,
                color: activePanel === 0 ? tokens.color.text.muted : tokens.color.text.primary,
                fontSize: '14px',
                fontWeight: '600',
                fontFamily: tokens.font.sans,
                cursor: activePanel === 0 ? 'not-allowed' : 'pointer',
                opacity: activePanel === 0 ? 0.5 : 1,
                transition: `all ${tokens.duration.fast} ${tokens.easing.default}`,
              }}
            >
              ← Prev
            </button>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 16px',
              fontSize: '13px',
              color: tokens.color.text.secondary,
              fontWeight: '600',
              background: tokens.color.surface.tertiary,
              borderRadius: tokens.radius.md,
            }}>
              {activePanel + 1}/{panels.length}
            </div>
            <button
              onClick={() => setActivePanel(Math.min(panels.length - 1, activePanel + 1))}
              disabled={activePanel === panels.length - 1}
              className="touch-feedback"
              style={{
                flex: 1,
                padding: '14px',
                minHeight: '52px',
                border: 'none',
                borderRadius: tokens.radius.lg,
                background: activePanel === panels.length - 1 
                  ? tokens.color.surface.tertiary
                  : `linear-gradient(135deg, ${tokens.color.accent.blue[500]} 0%, ${tokens.color.accent.blue[600]} 100%)`,
                color: 'white',
                fontSize: '14px',
                fontWeight: '600',
                fontFamily: tokens.font.sans,
                cursor: activePanel === panels.length - 1 ? 'not-allowed' : 'pointer',
                opacity: activePanel === panels.length - 1 ? 0.5 : 1,
                boxShadow: activePanel !== panels.length - 1 ? `0 4px 12px ${tokens.color.accent.blue[500]}30` : 'none',
                transition: `all ${tokens.duration.fast} ${tokens.easing.default}`,
              }}
            >
              Next →
            </button>
          </nav>
        )}
      </main>
    </div>
    </ProvenanceProvider>
  )
}

export default App
