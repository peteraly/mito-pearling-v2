import { useState } from 'react';
import tokens from '../../design-system';

export const Card = ({
  children,
  variant = 'default', // default, elevated, outlined, interactive
  padding = 'md',
  radius = 'lg',
  onClick,
  href,
  className = '',
  style = {},
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  
  const isInteractive = onClick || href || variant === 'interactive';
  
  const paddingSizes = {
    none: '0',
    sm: tokens.space[3],
    md: tokens.space[4],
    lg: tokens.space[6],
    xl: tokens.space[8],
  };
  
  const variantStyles = {
    default: {
      background: tokens.color.surface.primary,
      border: `1px solid ${tokens.color.border.subtle}`,
      shadow: tokens.shadow.sm,
    },
    elevated: {
      background: tokens.color.surface.primary,
      border: 'none',
      shadow: tokens.shadow.md,
    },
    outlined: {
      background: 'transparent',
      border: `1px solid ${tokens.color.border.default}`,
      shadow: 'none',
    },
    interactive: {
      background: tokens.color.surface.primary,
      border: `1px solid ${tokens.color.border.subtle}`,
      shadow: tokens.shadow.sm,
    },
  };
  
  const v = variantStyles[variant];
  
  const Component = href ? 'a' : 'div';
  
  return (
    <Component
      href={href}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); setIsPressed(false); }}
      onMouseDown={() => isInteractive && setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      className={className}
      style={{
        display: 'block',
        padding: paddingSizes[padding],
        borderRadius: tokens.radius[radius],
        background: v.background,
        border: v.border,
        boxShadow: isInteractive && isHovered ? tokens.shadow.lg : v.shadow,
        cursor: isInteractive ? 'pointer' : 'default',
        transform: isPressed ? 'scale(0.99)' : isHovered && isInteractive ? 'translateY(-2px)' : 'none',
        transition: `all ${tokens.duration.fast} ${tokens.easing.spring}`,
        textDecoration: 'none',
        color: 'inherit',
        ...style,
      }}
    >
      {children}
    </Component>
  );
};

export default Card;
