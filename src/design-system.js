// ============================================================================
// DESIGN SYSTEM - Professional Polish
// ============================================================================

export const tokens = {
  // Spacing (8px grid)
  space: {
    0: '0',
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    8: '32px',
    10: '40px',
    12: '48px',
    16: '64px',
  },
  
  // Border radius
  radius: {
    xs: '4px',
    sm: '6px',
    md: '10px',
    lg: '14px',
    xl: '20px',
    '2xl': '24px',
    full: '9999px',
  },
  
  // Shadows (layered for realism)
  shadow: {
    xs: '0 1px 2px rgba(0,0,0,0.04)',
    sm: '0 1px 2px rgba(0,0,0,0.04), 0 2px 4px rgba(0,0,0,0.04)',
    md: '0 2px 4px rgba(0,0,0,0.03), 0 4px 8px rgba(0,0,0,0.04), 0 8px 16px rgba(0,0,0,0.04)',
    lg: '0 4px 8px rgba(0,0,0,0.03), 0 8px 16px rgba(0,0,0,0.04), 0 16px 32px rgba(0,0,0,0.06)',
    xl: '0 8px 16px rgba(0,0,0,0.04), 0 16px 32px rgba(0,0,0,0.06), 0 24px 48px rgba(0,0,0,0.08)',
    glow: (color, opacity = 0.3) => `0 0 20px ${color}${Math.round(opacity * 255).toString(16)}, 0 4px 16px ${color}${Math.round(opacity * 0.5 * 255).toString(16)}`,
    inner: 'inset 0 2px 4px rgba(0,0,0,0.06)',
  },
  
  // Typography
  font: {
    sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    mono: "'JetBrains Mono', 'SF Mono', 'Fira Code', monospace",
  },
  
  fontSize: {
    xs: { size: '11px', lineHeight: '16px', letterSpacing: '0.02em' },
    sm: { size: '13px', lineHeight: '18px', letterSpacing: '0.01em' },
    base: { size: '14px', lineHeight: '22px', letterSpacing: '0' },
    md: { size: '15px', lineHeight: '24px', letterSpacing: '-0.01em' },
    lg: { size: '17px', lineHeight: '26px', letterSpacing: '-0.01em' },
    xl: { size: '20px', lineHeight: '28px', letterSpacing: '-0.02em' },
    '2xl': { size: '24px', lineHeight: '32px', letterSpacing: '-0.02em' },
    '3xl': { size: '30px', lineHeight: '38px', letterSpacing: '-0.025em' },
    '4xl': { size: '36px', lineHeight: '44px', letterSpacing: '-0.03em' },
  },
  
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  
  // Animation
  easing: {
    default: 'cubic-bezier(0.4, 0, 0.2, 1)',
    in: 'cubic-bezier(0.4, 0, 1, 1)',
    out: 'cubic-bezier(0, 0, 0.2, 1)',
    inOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    spring: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
    springGentle: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    smooth: 'cubic-bezier(0.45, 0, 0.15, 1)',
  },
  
  duration: {
    instant: '50ms',
    fast: '150ms',
    normal: '200ms',
    moderate: '300ms',
    slow: '400ms',
    slower: '500ms',
    leisurely: '700ms',
  },
  
  // Colors
  color: {
    // Surfaces
    surface: { 
      primary: '#ffffff',
      secondary: '#f8fafc',
      tertiary: '#f1f5f9',
      elevated: '#ffffff',
      inverse: '#0f172a',
      overlay: 'rgba(15, 23, 42, 0.6)',
    },
    // Text
    text: {
      primary: '#0f172a',
      secondary: '#475569',
      tertiary: '#94a3b8',
      muted: '#cbd5e1',
      inverse: '#ffffff',
      link: '#2563eb',
      linkHover: '#1d4ed8',
    },
    // Borders
    border: {
      subtle: '#f1f5f9',
      default: '#e2e8f0',
      strong: '#cbd5e1',
      focus: '#3b82f6',
    },
    // Semantic
    accent: {
      blue: { 
        50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 
        400: '#60a5fa', 500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8' 
      },
      green: { 
        50: '#f0fdf4', 100: '#dcfce7', 200: '#bbf7d0',
        400: '#4ade80', 500: '#22c55e', 600: '#16a34a', 700: '#15803d' 
      },
      amber: { 
        50: '#fffbeb', 100: '#fef3c7', 200: '#fde68a',
        400: '#fbbf24', 500: '#f59e0b', 600: '#d97706', 700: '#b45309' 
      },
      red: { 
        50: '#fef2f2', 100: '#fee2e2', 200: '#fecaca',
        400: '#f87171', 500: '#ef4444', 600: '#dc2626', 700: '#b91c1c' 
      },
      purple: { 
        50: '#faf5ff', 100: '#f3e8ff', 200: '#e9d5ff',
        400: '#c084fc', 500: '#a855f7', 600: '#9333ea', 700: '#7e22ce' 
      },
      cyan: {
        50: '#ecfeff', 100: '#cffafe', 200: '#a5f3fc',
        400: '#22d3ee', 500: '#06b6d4', 600: '#0891b2', 700: '#0e7490'
      },
    },
  },
};

// Helper to get nested value
export const getToken = (path) => {
  return path.split('.').reduce((obj, key) => obj?.[key], tokens);
};

// CSS variable generator
export const cssVars = () => {
  const vars = [];
  const flatten = (obj, prefix = '') => {
    Object.entries(obj).forEach(([key, value]) => {
      const varName = prefix ? `${prefix}-${key}` : key;
      if (typeof value === 'object' && !Array.isArray(value) && value !== null) {
        flatten(value, varName);
      } else if (typeof value === 'string' || typeof value === 'number') {
        vars.push(`--${varName}: ${value};`);
      }
    });
  };
  flatten(tokens);
  return vars.join('\n  ');
};

export default tokens;
