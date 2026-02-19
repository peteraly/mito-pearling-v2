import { useState, useEffect } from 'react';

/**
 * Custom hook for responsive design
 * Returns: { device, isMobile, isTablet, isDesktop, width }
 * 
 * Breakpoints:
 * - Mobile: < 768px
 * - Tablet: 768px - 1024px
 * - Desktop: > 1024px
 */
export const useResponsive = () => {
  const [state, setState] = useState({
    device: 'desktop',
    isMobile: false,
    isTablet: false,
    isDesktop: true,
    width: typeof window !== 'undefined' ? window.innerWidth : 1200
  });

  useEffect(() => {
    const checkDevice = () => {
      const width = window.innerWidth;
      let device, isMobile, isTablet, isDesktop;
      
      if (width < 768) {
        device = 'mobile';
        isMobile = true;
        isTablet = false;
        isDesktop = false;
      } else if (width < 1024) {
        device = 'tablet';
        isMobile = false;
        isTablet = true;
        isDesktop = false;
      } else {
        device = 'desktop';
        isMobile = false;
        isTablet = false;
        isDesktop = true;
      }
      
      setState({ device, isMobile, isTablet, isDesktop, width });
    };

    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  return state;
};

export default useResponsive;
