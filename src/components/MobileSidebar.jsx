import { useState, useEffect, useRef } from 'react';

/**
 * MOBILE SIDEBAR NAVIGATION - 10x DETAIL VERSION
 * 
 * Features:
 * - Hamburger button with animated icon
 * - Slide-in panel with spring animation
 * - Swipe-to-close gesture support
 * - Progress bar showing completion
 * - Category groupings (Intro, Methods, Analysis, Synthesis)
 * - Rich panel cards with icons, descriptions, figure refs
 * - Quick-jump search filter
 * - "Currently viewing" indicator
 * - Keyboard navigation support
 * - Touch-optimized (56px min tap targets)
 */

// Panel metadata with full details
const panelMeta = {
  0: { 
    icon: '📊', 
    category: 'Introduction',
    color: '#3b82f6',
    figures: 'Overview',
    description: 'What is mitochondrial pearling?',
    duration: '2 min read'
  },
  1: { 
    icon: '🔬', 
    category: 'Introduction',
    color: '#8b5cf6',
    figures: 'Fig 1',
    description: 'Cell types where pearling occurs',
    duration: '3 min read'
  },
  2: { 
    icon: '⚡', 
    category: 'Core Concepts',
    color: '#f59e0b',
    figures: 'Fig 1',
    description: 'Class I (Ca²⁺) vs Class II (MIRO)',
    duration: '5 min read'
  },
  3: { 
    icon: '💧', 
    category: 'Methods',
    color: '#0ea5e9',
    figures: 'Fig 2',
    description: 'Hypotonic stress induces pearling',
    duration: '4 min read'
  },
  4: { 
    icon: '🔦', 
    category: 'Methods',
    color: '#ef4444',
    figures: 'Fig 3',
    description: 'Laser damage → propagating wave',
    duration: '4 min read'
  },
  5: { 
    icon: '💡', 
    category: 'Methods',
    color: '#22c55e',
    figures: 'Fig 4',
    description: 'Membrane connectivity proof',
    duration: '4 min read'
  },
  6: { 
    icon: '⚡', 
    category: 'Methods',
    color: '#f97316',
    figures: 'Fig 5',
    description: 'Electron transport chain role',
    duration: '4 min read'
  },
  7: { 
    icon: '🧬', 
    category: 'Analysis',
    color: '#8b5cf6',
    figures: 'Fig 6',
    description: 'MCU, MICU1, MIRO knockouts',
    duration: '5 min read'
  },
  8: { 
    icon: '🔬', 
    category: 'Analysis',
    color: '#06b6d4',
    figures: 'Fig 7',
    description: 'Atomic force microscopy data',
    duration: '4 min read'
  },
  9: { 
    icon: '📐', 
    category: 'Synthesis',
    color: '#7c3aed',
    figures: 'Fig 8',
    description: 'σ > κ/R² threshold equation',
    duration: '5 min read'
  },
  10: { 
    icon: '✂️', 
    category: 'Synthesis',
    color: '#ec4899',
    figures: 'Fig 9',
    description: 'Pearling → DRP1 → fission',
    duration: '4 min read'
  }
};

// Category colors
const categoryColors = {
  'Introduction': '#3b82f6',
  'Core Concepts': '#f59e0b',
  'Methods': '#22c55e',
  'Analysis': '#8b5cf6',
  'Synthesis': '#ec4899'
};

export const MobileSidebar = ({ 
  panels, 
  activePanel, 
  onPanelChange, 
  isOpen, 
  onToggle,
  isMobile,
  isTablet 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [touchStart, setTouchStart] = useState(null);
  const sidebarRef = useRef(null);
  const showHamburger = isMobile || isTablet;
  
  // Filter panels based on search
  const filteredPanels = panels.filter((panel, index) => {
    if (!searchQuery) return true;
    const meta = panelMeta[index] || {};
    const searchLower = searchQuery.toLowerCase();
    return (
      panel.name.toLowerCase().includes(searchLower) ||
      (panel.subtitle || '').toLowerCase().includes(searchLower) ||
      (meta.description || '').toLowerCase().includes(searchLower) ||
      (meta.category || '').toLowerCase().includes(searchLower)
    );
  });

  // Swipe to close gesture
  const handleTouchStart = (e) => {
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchMove = (e) => {
    if (!touchStart) return;
    const diff = touchStart - e.touches[0].clientX;
    if (diff > 100) { // Swipe left threshold
      onToggle();
      setTouchStart(null);
    }
  };

  const handleTouchEnd = () => {
    setTouchStart(null);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onToggle();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        onPanelChange(Math.min(panels.length - 1, activePanel + 1));
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        onPanelChange(Math.max(0, activePanel - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activePanel, panels.length, onPanelChange, onToggle]);

  // Group panels by category
  const groupedPanels = {};
  panels.forEach((panel, index) => {
    const category = panelMeta[index]?.category || 'Other';
    if (!groupedPanels[category]) groupedPanels[category] = [];
    groupedPanels[category].push({ ...panel, index });
  });
  
  if (!showHamburger) return null;

  // Calculate progress
  const progress = ((activePanel + 1) / panels.length) * 100;

  return (
    <>
      {/* Hamburger Button - Animated */}
      <button
        onClick={onToggle}
        aria-label={isOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={isOpen}
        style={{
          position: 'fixed',
          top: '12px',
          left: '12px',
          zIndex: 1001,
          width: '52px',
          height: '52px',
          borderRadius: '14px',
          border: 'none',
          background: isOpen 
            ? 'linear-gradient(135deg, #1e293b 0%, #334155 100%)' 
            : 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          color: isOpen ? 'white' : '#1e293b',
          fontSize: '22px',
          cursor: 'pointer',
          boxShadow: isOpen 
            ? '0 4px 20px rgba(0,0,0,0.3)' 
            : '0 4px 15px rgba(0,0,0,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: isOpen ? 'rotate(0deg)' : 'rotate(0deg)'
        }}
      >
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '5px',
          transition: 'all 0.3s ease'
        }}>
          {isOpen ? (
            <span style={{ fontSize: '24px', lineHeight: 1 }}>✕</span>
          ) : (
            <>
              <span style={{ 
                width: '20px', height: '2px', background: '#1e293b', borderRadius: '2px',
                transition: 'all 0.3s ease'
              }}/>
              <span style={{ 
                width: '16px', height: '2px', background: '#1e293b', borderRadius: '2px',
                transition: 'all 0.3s ease'
              }}/>
              <span style={{ 
                width: '20px', height: '2px', background: '#1e293b', borderRadius: '2px',
                transition: 'all 0.3s ease'
              }}/>
            </>
          )}
        </div>
      </button>

      {/* Current Panel Indicator (when closed) */}
      {!isOpen && (
        <div style={{
          position: 'fixed',
          top: '16px',
          left: '72px',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 14px',
          background: 'white',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
          maxWidth: 'calc(100vw - 90px)'
        }}>
          <span style={{ fontSize: '16px' }}>{panelMeta[activePanel]?.icon || '📄'}</span>
          <span style={{ 
            fontSize: '13px', 
            fontWeight: '600', 
            color: '#1e293b',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}>
            {panels[activePanel]?.name || 'Panel'}
          </span>
          <span style={{
            fontSize: '11px',
            color: '#64748b',
            background: '#f1f5f9',
            padding: '2px 8px',
            borderRadius: '10px',
            fontWeight: '600'
          }}>
            {activePanel + 1}/{panels.length}
          </span>
        </div>
      )}

      {/* Overlay with blur */}
      {isOpen && (
        <div
          onClick={onToggle}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            zIndex: 999,
            animation: 'fadeIn 0.25s ease'
          }}
        />
      )}

      {/* Slide-in Sidebar */}
      <aside
        ref={sidebarRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: isMobile ? '88vw' : '340px',
          maxWidth: '380px',
          background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
          zIndex: 1000,
          transform: isOpen ? 'translateX(0)' : 'translateX(-105%)',
          transition: 'transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: isOpen ? '8px 0 40px rgba(0,0,0,0.15)' : 'none',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        {/* Header with Progress */}
        <div style={{
          padding: '24px 20px 20px 20px',
          background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
          color: 'white'
        }}>
          {/* Close hint */}
          <div style={{
            fontSize: '10px',
            color: 'rgba(255,255,255,0.5)',
            marginBottom: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span>←</span> Swipe left or tap outside to close
          </div>
          
          {/* Title */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '14px'
          }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: 'rgba(255,255,255,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '26px'
            }}>
              🔬
            </div>
            <div>
              <div style={{ 
                fontSize: '18px', 
                fontWeight: '700',
                lineHeight: '1.2'
              }}>
                Mitochondrial
              </div>
              <div style={{ 
                fontSize: '16px', 
                fontWeight: '500',
                color: 'rgba(255,255,255,0.8)'
              }}>
                Pearling Atlas
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div style={{ marginTop: '20px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px'
            }}>
              <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>
                Progress
              </span>
              <span style={{ fontSize: '12px', fontWeight: '600' }}>
                {activePanel + 1} of {panels.length} panels
              </span>
            </div>
            <div style={{
              height: '6px',
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '3px',
              overflow: 'hidden'
            }}>
              <div style={{
                height: '100%',
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #22c55e 0%, #10b981 100%)',
                borderRadius: '3px',
                transition: 'width 0.5s ease'
              }}/>
            </div>
          </div>
        </div>

        {/* Search Filter */}
        <div style={{
          padding: '12px 16px',
          borderBottom: '1px solid #e2e8f0'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 14px',
            background: '#f1f5f9',
            borderRadius: '10px'
          }}>
            <span style={{ color: '#94a3b8' }}>🔍</span>
            <input
              type="text"
              placeholder="Search panels..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                flex: 1,
                border: 'none',
                background: 'transparent',
                fontSize: '14px',
                color: '#1e293b',
                outline: 'none'
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{
                  border: 'none',
                  background: '#cbd5e1',
                  color: 'white',
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  fontSize: '12px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Panel List - Grouped by Category */}
        <nav style={{
          flex: 1,
          overflowY: 'auto',
          padding: '8px 12px 16px 12px',
          WebkitOverflowScrolling: 'touch'
        }}>
          {searchQuery ? (
            // Flat list when searching
            filteredPanels.length > 0 ? (
              filteredPanels.map((panel, idx) => {
                const originalIndex = panels.findIndex(p => p.name === panel.name);
                return renderPanelButton(panel, originalIndex, activePanel, onPanelChange, onToggle);
              })
            ) : (
              <div style={{
                padding: '40px 20px',
                textAlign: 'center',
                color: '#94a3b8'
              }}>
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>🔍</div>
                <div style={{ fontSize: '14px' }}>No panels match "{searchQuery}"</div>
              </div>
            )
          ) : (
            // Grouped list
            Object.entries(groupedPanels).map(([category, categoryPanels]) => (
              <div key={category} style={{ marginBottom: '16px' }}>
                {/* Category Header */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  marginBottom: '6px'
                }}>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: categoryColors[category] || '#94a3b8'
                  }}/>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    color: '#64748b',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    {category}
                  </span>
                  <span style={{
                    fontSize: '10px',
                    color: '#94a3b8',
                    background: '#f1f5f9',
                    padding: '2px 6px',
                    borderRadius: '4px'
                  }}>
                    {categoryPanels.length}
                  </span>
                </div>
                
                {/* Category Panels */}
                {categoryPanels.map(panel => 
                  renderPanelButton(panel, panel.index, activePanel, onPanelChange, onToggle)
                )}
              </div>
            ))
          )}
        </nav>

        {/* Footer */}
        <div style={{
          padding: '16px',
          borderTop: '1px solid #e2e8f0',
          background: 'white'
        }}>
          {/* Paper Link */}
          <a
            href="https://doi.org/10.1091/mbc.E25-06-0302"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '14px 16px',
              background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
              borderRadius: '12px',
              color: '#1e40af',
              textDecoration: 'none',
              marginBottom: '12px'
            }}
          >
            <span style={{ fontSize: '20px' }}>📄</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: '600' }}>Read the Full Paper</div>
              <div style={{ fontSize: '11px', color: '#3b82f6' }}>Sturm et al., MBoC 2025</div>
            </div>
            <span style={{ color: '#3b82f6' }}>→</span>
          </a>
          
          {/* Keyboard Shortcuts Hint */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '16px',
            fontSize: '10px',
            color: '#94a3b8'
          }}>
            <span>↑↓ Navigate</span>
            <span>ESC Close</span>
          </div>
        </div>
      </aside>

      {/* CSS Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
};

// Helper function to render panel buttons
function renderPanelButton(panel, index, activePanel, onPanelChange, onToggle) {
  const isActive = index === activePanel;
  const meta = panelMeta[index] || {};
  
  return (
    <button
      key={index}
      onClick={() => {
        onPanelChange(index);
        onToggle();
      }}
      style={{
        width: '100%',
        minHeight: '72px',
        padding: '14px 16px',
        marginBottom: '8px',
        border: isActive ? `2px solid ${meta.color || '#3b82f6'}` : '1px solid #e2e8f0',
        borderRadius: '14px',
        background: isActive 
          ? `linear-gradient(135deg, ${meta.color || '#3b82f6'}10 0%, ${meta.color || '#3b82f6'}05 100%)`
          : 'white',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '14px',
        textAlign: 'left',
        boxShadow: isActive 
          ? `0 4px 15px ${meta.color || '#3b82f6'}20` 
          : '0 1px 3px rgba(0,0,0,0.04)',
        transition: 'all 0.2s ease',
        animation: 'slideUp 0.3s ease forwards',
        animationDelay: `${index * 30}ms`,
        opacity: 0
      }}
    >
      {/* Icon */}
      <div style={{
        width: '44px',
        height: '44px',
        borderRadius: '12px',
        background: isActive 
          ? meta.color || '#3b82f6'
          : '#f8fafc',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '20px',
        flexShrink: 0,
        boxShadow: isActive ? `0 4px 12px ${meta.color || '#3b82f6'}30` : 'none'
      }}>
        {isActive ? (
          <span style={{ filter: 'brightness(0) invert(1)' }}>{meta.icon || '📄'}</span>
        ) : (
          meta.icon || '📄'
        )}
      </div>
      
      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px',
          marginBottom: '4px'
        }}>
          <span style={{
            fontSize: '14px',
            fontWeight: '600',
            color: isActive ? (meta.color || '#3b82f6') : '#1e293b'
          }}>
            {panel.name}
          </span>
          {isActive && (
            <span style={{
              fontSize: '9px',
              fontWeight: '600',
              color: 'white',
              background: meta.color || '#3b82f6',
              padding: '2px 6px',
              borderRadius: '4px'
            }}>
              VIEWING
            </span>
          )}
        </div>
        <div style={{ 
          fontSize: '12px', 
          color: '#64748b',
          lineHeight: '1.4',
          marginBottom: '6px'
        }}>
          {meta.description || panel.subtitle || ''}
        </div>
        <div style={{
          display: 'flex',
          gap: '8px',
          fontSize: '10px'
        }}>
          <span style={{
            color: '#94a3b8',
            background: '#f1f5f9',
            padding: '2px 6px',
            borderRadius: '4px'
          }}>
            {meta.figures || ''}
          </span>
          <span style={{
            color: '#94a3b8'
          }}>
            {meta.duration || ''}
          </span>
        </div>
      </div>
      
      {/* Number Badge */}
      <div style={{
        width: '28px',
        height: '28px',
        borderRadius: '8px',
        background: isActive ? (meta.color || '#3b82f6') : '#f1f5f9',
        color: isActive ? 'white' : '#64748b',
        fontSize: '12px',
        fontWeight: '700',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}>
        {index + 1}
      </div>
    </button>
  );
}

export default MobileSidebar;
