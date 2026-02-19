import { useState } from 'react';
import tokens from '../../design-system';

const variants = {
  primary: {
    background: `linear-gradient(135deg, ${tokens.color.accent.blue[500]} 0%, ${tokens.color.accent.blue[600]} 100%)`,
    color: '#ffffff',
    border: 'none',
    shadow: `0 2px 8px ${tokens.color.accent.blue[500]}40`,
    shadowHover: `0 4px 16px ${tokens.color.accent.blue[500]}50`,
  },
  secondary: {
    background: tokens.color.surface.primary,
    color: tokens.color.text.primary,
    border: `1px solid ${tokens.color.border.default}`,
    shadow: tokens.shadow.sm,
    shadowHover: tokens.shadow.md,
  },
  ghost: {
    background: 'transparent',
    color: tokens.color.text.secondary,
    border: 'none',
    shadow: 'none',
    shadowHover: 'none',
  },
  danger: {
    background: `linear-gradient(135deg, ${tokens.color.accent.red[500]} 0%, ${tokens.color.accent.red[600]} 100%)`,
    color: '#ffffff',
    border: 'none',
    shadow: `0 2px 8px ${tokens.color.accent.red[500]}40`,
    shadowHover: `0 4px 16px ${tokens.color.accent.red[500]}50`,
  },
};

const sizes = {
  sm: { padding: '8px 14px', fontSize: '12px', borderRadius: tokens.radius.sm },
  md: { padding: '10px 18px', fontSize: '13px', borderRadius: tokens.radius.md },
  lg: { padding: '14px 24px', fontSize: '14px', borderRadius: tokens.radius.lg },
};

export const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  iconRight,
  fullWidth = false,
  onClick,
  ...props 
}) => {
  const [isPressed, setIsPressed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  const v = variants[variant] || variants.primary;
  const s = sizes[size] || sizes.md;
  
  return (
    <button
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => { setIsPressed(false); setIsHovered(false); }}
      onMouseEnter={() => setIsHovered(true)}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        padding: s.padding,
        fontSize: s.fontSize,
        fontWeight: tokens.fontWeight.semibold,
        fontFamily: tokens.font.sans,
        borderRadius: s.borderRadius,
        background: disabled ? tokens.color.surface.tertiary : v.background,
        color: disabled ? tokens.color.text.tertiary : v.color,
        border: v.border,
        cursor: disabled ? 'not-allowed' : 'pointer',
        width: fullWidth ? '100%' : 'auto',
        opacity: disabled ? 0.6 : 1,
        boxShadow: isHovered && !disabled ? v.shadowHover : v.shadow,
        transform: isPressed && !disabled ? 'scale(0.97)' : isHovered && !disabled ? 'translateY(-1px)' : 'scale(1)',
        transition: `all ${tokens.duration.fast} ${tokens.easing.spring}`,
        ...props.style,
      }}
      {...props}
    >
      {loading ? (
        <span style={{ 
          width: '14px', 
          height: '14px', 
          border: '2px solid currentColor',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
      ) : icon}
      {children}
      {iconRight}
    </button>
  );
};

export default Button;
