import tokens from '../../design-system';
import Button from './Button';

export const EmptyState = ({
  icon = '📭',
  title = 'Nothing here yet',
  description = 'Get started by adding some content.',
  actionLabel,
  onAction,
}) => (
  <div style={{
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: `${tokens.space[16]} ${tokens.space[6]}`,
    textAlign: 'center',
  }}>
    <div style={{
      width: '88px',
      height: '88px',
      borderRadius: '50%',
      background: `linear-gradient(135deg, ${tokens.color.surface.secondary} 0%, ${tokens.color.surface.tertiary} 100%)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '40px',
      marginBottom: tokens.space[6],
      boxShadow: tokens.shadow.inner,
    }}>
      {icon}
    </div>
    <h3 style={{ 
      fontSize: tokens.fontSize.lg.size,
      fontWeight: tokens.fontWeight.semibold,
      color: tokens.color.text.primary,
      marginBottom: tokens.space[2],
      letterSpacing: tokens.fontSize.lg.letterSpacing,
    }}>
      {title}
    </h3>
    <p style={{ 
      fontSize: tokens.fontSize.base.size,
      color: tokens.color.text.secondary,
      maxWidth: '320px',
      marginBottom: tokens.space[6],
      lineHeight: tokens.fontSize.base.lineHeight,
    }}>
      {description}
    </p>
    {actionLabel && onAction && (
      <Button onClick={onAction} variant="primary">
        {actionLabel}
      </Button>
    )}
  </div>
);

export default EmptyState;
