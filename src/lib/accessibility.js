// Accessibility Utilities
// WCAG 2.1 AA compliance helpers
// Provides ARIA, keyboard navigation, and screen reader support

import { useEffect, useCallback, useRef } from 'react';

/**
 * Generate unique ID for ARIA relationships
 */
let idCounter = 0;
export function generateId(prefix = 'aria') {
  return `${prefix}-${++idCounter}`;
}

/**
 * Announce message to screen readers
 */
export function announce(message, priority = 'polite') {
  const announcer = document.getElementById('aria-live-announcer') || createAnnouncer();
  announcer.setAttribute('aria-live', priority);
  announcer.textContent = '';

  // Small delay to ensure screen readers pick up the change
  setTimeout(() => {
    announcer.textContent = message;
  }, 50);
}

/**
 * Create live region announcer
 */
function createAnnouncer() {
  const announcer = document.createElement('div');
  announcer.id = 'aria-live-announcer';
  announcer.setAttribute('aria-live', 'polite');
  announcer.setAttribute('aria-atomic', 'true');
  announcer.className = 'sr-only';
  announcer.style.cssText = `
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  `;
  document.body.appendChild(announcer);
  return announcer;
}

/**
 * Focus trap for modals and dialogs
 */
export function useFocusTrap(isActive = true) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isActive || !containerRef.current) return;

    const container = containerRef.current;
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    // Store previously focused element
    const previouslyFocused = document.activeElement;

    // Focus first element
    firstElement?.focus();

    const handleKeyDown = (e) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };

    container.addEventListener('keydown', handleKeyDown);

    return () => {
      container.removeEventListener('keydown', handleKeyDown);
      // Restore focus
      previouslyFocused?.focus?.();
    };
  }, [isActive]);

  return containerRef;
}

/**
 * Keyboard navigation for lists/grids
 */
export function useKeyboardNavigation(items, options = {}) {
  const {
    orientation = 'vertical', // 'vertical' | 'horizontal' | 'grid'
    columns = 1,
    wrap = true,
    onSelect,
    onFocus
  } = options;

  const [focusedIndex, setFocusedIndex] = useState(0);
  const containerRef = useRef(null);

  const handleKeyDown = useCallback((e) => {
    const maxIndex = items.length - 1;
    let newIndex = focusedIndex;

    switch (e.key) {
      case 'ArrowUp':
        if (orientation === 'vertical' || orientation === 'grid') {
          e.preventDefault();
          newIndex = orientation === 'grid'
            ? focusedIndex - columns
            : focusedIndex - 1;
        }
        break;

      case 'ArrowDown':
        if (orientation === 'vertical' || orientation === 'grid') {
          e.preventDefault();
          newIndex = orientation === 'grid'
            ? focusedIndex + columns
            : focusedIndex + 1;
        }
        break;

      case 'ArrowLeft':
        if (orientation === 'horizontal' || orientation === 'grid') {
          e.preventDefault();
          newIndex = focusedIndex - 1;
        }
        break;

      case 'ArrowRight':
        if (orientation === 'horizontal' || orientation === 'grid') {
          e.preventDefault();
          newIndex = focusedIndex + 1;
        }
        break;

      case 'Home':
        e.preventDefault();
        newIndex = 0;
        break;

      case 'End':
        e.preventDefault();
        newIndex = maxIndex;
        break;

      case 'Enter':
      case ' ':
        e.preventDefault();
        onSelect?.(items[focusedIndex], focusedIndex);
        return;

      default:
        return;
    }

    // Handle wrapping
    if (wrap) {
      if (newIndex < 0) newIndex = maxIndex;
      if (newIndex > maxIndex) newIndex = 0;
    } else {
      newIndex = Math.max(0, Math.min(maxIndex, newIndex));
    }

    if (newIndex !== focusedIndex) {
      setFocusedIndex(newIndex);
      onFocus?.(items[newIndex], newIndex);
    }
  }, [focusedIndex, items, orientation, columns, wrap, onSelect, onFocus]);

  return {
    containerRef,
    focusedIndex,
    setFocusedIndex,
    handleKeyDown,
    getItemProps: (index) => ({
      tabIndex: index === focusedIndex ? 0 : -1,
      'aria-selected': index === focusedIndex,
      onFocus: () => setFocusedIndex(index)
    })
  };
}

// Need to import useState for the hook above
import { useState } from 'react';

/**
 * Skip link - Use in JSX files
 * Returns props for creating skip link
 */
export function getSkipLinkProps(href = '#main-content') {
  return {
    href,
    className: 'skip-link sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-500 focus:text-white focus:rounded'
  };
}

/**
 * Visually hidden - CSS class for screen reader only
 */
export const visuallyHiddenClass = 'sr-only';

// React components moved to AccessibilityComponents.jsx

/**
 * ARIA props generator for common patterns
 */
export const ariaProps = {
  /**
   * Button props
   */
  button: (label, { pressed, expanded, controls, disabled } = {}) => ({
    role: 'button',
    'aria-label': label,
    'aria-pressed': pressed,
    'aria-expanded': expanded,
    'aria-controls': controls,
    'aria-disabled': disabled,
    tabIndex: disabled ? -1 : 0
  }),

  /**
   * Tab panel props
   */
  tabPanel: (id, labelledBy, selected) => ({
    role: 'tabpanel',
    id,
    'aria-labelledby': labelledBy,
    hidden: !selected,
    tabIndex: selected ? 0 : -1
  }),

  /**
   * Tab props
   */
  tab: (id, controls, selected) => ({
    role: 'tab',
    id,
    'aria-controls': controls,
    'aria-selected': selected,
    tabIndex: selected ? 0 : -1
  }),

  /**
   * Menu props
   */
  menu: (labelledBy) => ({
    role: 'menu',
    'aria-labelledby': labelledBy
  }),

  /**
   * Menu item props
   */
  menuItem: (label, { disabled } = {}) => ({
    role: 'menuitem',
    'aria-label': label,
    'aria-disabled': disabled,
    tabIndex: -1
  }),

  /**
   * Dialog props
   */
  dialog: (labelledBy, describedBy) => ({
    role: 'dialog',
    'aria-modal': true,
    'aria-labelledby': labelledBy,
    'aria-describedby': describedBy
  }),

  /**
   * Alert props
   */
  alert: (live = 'polite') => ({
    role: 'alert',
    'aria-live': live,
    'aria-atomic': true
  }),

  /**
   * Progress props
   */
  progress: (value, min = 0, max = 100, label) => ({
    role: 'progressbar',
    'aria-valuenow': value,
    'aria-valuemin': min,
    'aria-valuemax': max,
    'aria-label': label || `${value}% complete`
  }),

  /**
   * Slider props
   */
  slider: (value, min, max, label, { orientation = 'horizontal' } = {}) => ({
    role: 'slider',
    'aria-valuenow': value,
    'aria-valuemin': min,
    'aria-valuemax': max,
    'aria-label': label,
    'aria-orientation': orientation,
    tabIndex: 0
  }),

  /**
   * Tree item props
   */
  treeItem: (label, { expanded, level, selected } = {}) => ({
    role: 'treeitem',
    'aria-label': label,
    'aria-expanded': expanded,
    'aria-level': level,
    'aria-selected': selected
  }),

  /**
   * Tooltip trigger props
   */
  tooltipTrigger: (describedBy) => ({
    'aria-describedby': describedBy
  }),

  /**
   * Tooltip content props
   */
  tooltip: (id) => ({
    role: 'tooltip',
    id
  })
};

/**
 * Color contrast checker
 * Returns true if contrast ratio meets WCAG AA (4.5:1 for normal text)
 */
export function checkContrast(foreground, background, threshold = 4.5) {
  const getLuminance = (hex) => {
    const rgb = parseInt(hex.slice(1), 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = rgb & 0xff;

    const [rs, gs, bs] = [r, g, b].map(c => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });

    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };

  const l1 = getLuminance(foreground);
  const l2 = getLuminance(background);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

  return ratio >= threshold;
}

/**
 * Reduced motion preference check
 */
export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Hook for reduced motion preference
 */
export function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e) => setReducedMotion(e.matches);

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return reducedMotion;
}

/**
 * High contrast mode check
 */
export function useHighContrast() {
  const [highContrast, setHighContrast] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-contrast: more)');
    setHighContrast(mediaQuery.matches);

    const handler = (e) => setHighContrast(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return highContrast;
}

/**
 * Screen reader detection (heuristic)
 */
export function useScreenReader() {
  const [hasScreenReader, setHasScreenReader] = useState(false);

  useEffect(() => {
    // Check for common screen reader indicators
    const indicators = [
      // NVDA/JAWS on Windows
      navigator.userAgent.includes('NVDA') || navigator.userAgent.includes('JAWS'),
      // VoiceOver on Mac/iOS
      'ontouchstart' in window && navigator.platform.includes('Mac'),
      // Generic accessibility settings
      document.body.classList.contains('accessibility-mode')
    ];

    setHasScreenReader(indicators.some(Boolean));
  }, []);

  return hasScreenReader;
}

export default {
  generateId,
  announce,
  useFocusTrap,
  useKeyboardNavigation,
  getSkipLinkProps,
  visuallyHiddenClass,
  ariaProps,
  checkContrast,
  prefersReducedMotion,
  useReducedMotion,
  useHighContrast,
  useScreenReader
};
