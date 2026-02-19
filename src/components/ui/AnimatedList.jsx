import { useEffect, useState, Children, cloneElement } from 'react';
import tokens from '../../design-system';

export const AnimatedList = ({ 
  children, 
  staggerDelay = 50,
  animation = 'fadeSlideUp', // fadeSlideUp, fadeSlideRight, fadeScale, fade
  className = '',
}) => {
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, []);
  
  const animations = {
    fadeSlideUp: {
      from: { opacity: 0, transform: 'translateY(16px)' },
      to: { opacity: 1, transform: 'translateY(0)' },
    },
    fadeSlideRight: {
      from: { opacity: 0, transform: 'translateX(-16px)' },
      to: { opacity: 1, transform: 'translateX(0)' },
    },
    fadeScale: {
      from: { opacity: 0, transform: 'scale(0.95)' },
      to: { opacity: 1, transform: 'scale(1)' },
    },
    fade: {
      from: { opacity: 0 },
      to: { opacity: 1 },
    },
  };
  
  const anim = animations[animation] || animations.fadeSlideUp;
  
  return (
    <div className={className}>
      {Children.map(children, (child, index) => {
        if (!child) return null;
        
        return (
          <div
            style={{
              ...(!isVisible ? anim.from : anim.to),
              transition: `all ${tokens.duration.moderate} ${tokens.easing.spring}`,
              transitionDelay: `${index * staggerDelay}ms`,
            }}
          >
            {child}
          </div>
        );
      })}
    </div>
  );
};

export default AnimatedList;
