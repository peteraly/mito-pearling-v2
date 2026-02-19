import { useResponsive } from '../hooks/useResponsive';

/**
 * Responsive Layout Wrapper for Panel Content
 * 
 * Desktop: Side-by-side (visualization left, info right)
 * Mobile: Stacked (visualization top, info bottom)
 */
export const ResponsiveLayout = ({ 
  children, 
  visualization, 
  infoPanel,
  stats,
  title,
  subtitle,
  accentColor = '#3b82f6'
}) => {
  const { isMobile, isTablet, device } = useResponsive();
  const isCompact = isMobile || isTablet;

  // Mobile/Tablet Layout
  if (isCompact) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        paddingTop: '70px', // Space for hamburger
        background: '#f8fafc'
      }}>
        {/* Header */}
        <div style={{
          padding: '0 16px 16px 16px',
          background: 'white',
          borderBottom: '1px solid #e2e8f0'
        }}>
          <h1 style={{
            fontSize: isMobile ? '20px' : '24px',
            fontWeight: '700',
            color: '#1e293b',
            margin: 0,
            lineHeight: '1.3'
          }}>
            {title}
          </h1>
          {subtitle && (
            <p style={{
              fontSize: '13px',
              color: '#64748b',
              margin: '4px 0 0 0'
            }}>
              {subtitle}
            </p>
          )}
        </div>

        {/* Visualization Section */}
        <div style={{
          padding: '16px',
          background: 'white',
          borderBottom: '1px solid #e2e8f0'
        }}>
          {visualization}
        </div>

        {/* Stats Cards */}
        {stats && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(3, 1fr)',
            gap: '8px',
            padding: '12px 16px',
            background: 'white',
            borderBottom: '1px solid #e2e8f0'
          }}>
            {stats}
          </div>
        )}

        {/* Info Panel (Scrollable) */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}>
          {infoPanel}
        </div>
      </div>
    );
  }

  // Desktop Layout (unchanged)
  return children;
};

/**
 * Mobile-optimized Stats Card
 */
export const MobileStatCard = ({ value, label, color, tooltip, isMobile }) => (
  <div 
    style={{
      padding: isMobile ? '12px' : '14px',
      background: `${color}10`,
      borderRadius: '10px',
      border: `2px solid ${color}`,
      textAlign: 'center'
    }}
    title={tooltip}
  >
    <div style={{ 
      fontSize: isMobile ? '18px' : '20px', 
      fontWeight: '700', 
      color 
    }}>
      {value}
    </div>
    <div style={{ 
      fontSize: isMobile ? '10px' : '11px', 
      color,
      marginTop: '2px'
    }}>
      {label}
    </div>
  </div>
);

/**
 * Mobile-optimized Tab Bar
 */
export const MobileTabBar = ({ tabs, activeTab, onTabChange, accentColor = '#3b82f6' }) => {
  const { isMobile } = useResponsive();
  
  return (
    <div style={{
      display: 'flex',
      gap: '4px',
      padding: '8px 12px',
      background: '#f8fafc',
      borderBottom: '1px solid #e2e8f0',
      overflowX: 'auto',
      WebkitOverflowScrolling: 'touch',
      scrollbarWidth: 'none',
      msOverflowStyle: 'none'
    }}>
      {tabs.map(([key, label]) => (
        <button
          key={key}
          onClick={() => onTabChange(key)}
          style={{
            flex: isMobile ? '1' : 'none',
            minWidth: isMobile ? '0' : 'auto',
            padding: isMobile ? '10px 8px' : '8px 14px',
            border: 'none',
            borderRadius: '8px',
            background: activeTab === key ? accentColor : 'white',
            color: activeTab === key ? 'white' : '#64748b',
            fontSize: isMobile ? '11px' : '12px',
            fontWeight: '600',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            boxShadow: activeTab === key ? `0 2px 8px ${accentColor}40` : '0 1px 2px rgba(0,0,0,0.05)',
            transition: 'all 0.2s ease'
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

export default ResponsiveLayout;
