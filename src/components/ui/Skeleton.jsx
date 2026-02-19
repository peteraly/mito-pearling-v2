import tokens from '../../design-system';

export const Skeleton = ({ 
  width = '100%', 
  height = '20px', 
  radius = tokens.radius.md,
  variant = 'default', // default, circle, text
  lines = 1,
  className = '',
}) => {
  if (variant === 'text' && lines > 1) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {Array(lines).fill(0).map((_, i) => (
          <div
            key={i}
            className={`skeleton-pulse ${className}`}
            style={{
              width: i === lines - 1 ? '70%' : width,
              height: height,
              borderRadius: radius,
              background: `linear-gradient(90deg, ${tokens.color.surface.tertiary} 25%, ${tokens.color.border.default} 50%, ${tokens.color.surface.tertiary} 75%)`,
              backgroundSize: '200% 100%',
              animation: 'shimmer 1.5s ease-in-out infinite',
            }}
          />
        ))}
      </div>
    );
  }
  
  return (
    <div
      className={`skeleton-pulse ${className}`}
      style={{
        width: variant === 'circle' ? height : width,
        height: height,
        borderRadius: variant === 'circle' ? '50%' : radius,
        background: `linear-gradient(90deg, ${tokens.color.surface.tertiary} 25%, ${tokens.color.border.default} 50%, ${tokens.color.surface.tertiary} 75%)`,
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.5s ease-in-out infinite',
      }}
    />
  );
};

// Skeleton card for panel loading
export const SkeletonPanel = () => (
  <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
    <Skeleton width="60%" height="28px" />
    <Skeleton width="40%" height="16px" />
    <div style={{ height: '16px' }} />
    <Skeleton height="200px" radius={tokens.radius.lg} />
    <div style={{ display: 'flex', gap: '12px' }}>
      <Skeleton width="80px" height="60px" radius={tokens.radius.md} />
      <Skeleton width="80px" height="60px" radius={tokens.radius.md} />
      <Skeleton width="80px" height="60px" radius={tokens.radius.md} />
    </div>
    <Skeleton variant="text" lines={4} height="14px" />
  </div>
);

export default Skeleton;
