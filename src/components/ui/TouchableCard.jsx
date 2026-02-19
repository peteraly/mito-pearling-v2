import { useState } from 'react';
import tokens from '../../design-system';

export const TouchableCard = ({
  children,
  onPress,
  disabled = false,
  style = {},
  className = '',
}) => {
  const [isTouching, setIsTouching] = useState(false);
  
  return (
    <div
      onTouchStart={() => !disabled && setIsTouching(true)}
      onTouchEnd={() => { setIsTouching(false); !disabled && onPress?.(); }}
      onTouchCancel={() => setIsTouching(false)}
      onClick={() => !disabled && onPress?.()}
      className={className}
      style={{
        transform: isTouching ? 'scale(0.98)' : 'scale(1)',
        opacity: isTouching ? 0.9 : disabled ? 0.5 : 1,
        transition: `all ${tokens.duration.fast} ${tokens.easing.default}`,
        cursor: disabled ? 'not-allowed' : 'pointer',
        WebkitTapHighlightColor: 'transparent',
        userSelect: 'none',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export default TouchableCard;
