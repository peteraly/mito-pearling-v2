// Performance Utilities
// Provides memoization, lazy loading, and optimization helpers

import { useMemo, useCallback, useState, useEffect, useRef } from 'react';

// ============================================================================
// MEMOIZATION
// ============================================================================

/**
 * Create a memoized function with LRU cache
 */
export function memoize(fn, options = {}) {
  const { maxSize = 100, keyFn = JSON.stringify } = options;
  const cache = new Map();
  const keys = [];

  return (...args) => {
    const key = keyFn(args);

    if (cache.has(key)) {
      return cache.get(key);
    }

    const result = fn(...args);
    cache.set(key, result);
    keys.push(key);

    // Evict oldest entries if over max size
    while (keys.length > maxSize) {
      const oldKey = keys.shift();
      cache.delete(oldKey);
    }

    return result;
  };
}

/**
 * Debounce function
 */
export function debounce(fn, delay = 300) {
  let timeoutId;

  const debounced = (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };

  debounced.cancel = () => clearTimeout(timeoutId);
  debounced.flush = () => {
    clearTimeout(timeoutId);
    fn();
  };

  return debounced;
}

/**
 * Throttle function
 */
export function throttle(fn, limit = 300) {
  let inThrottle;
  let lastArgs;

  return (...args) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
        if (lastArgs) {
          fn(...lastArgs);
          lastArgs = null;
        }
      }, limit);
    } else {
      lastArgs = args;
    }
  };
}

// ============================================================================
// REACT HOOKS
// ============================================================================

/**
 * Debounced value hook
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Throttled callback hook
 */
export function useThrottle(callback, limit = 300) {
  const throttledFn = useRef(throttle(callback, limit));

  useEffect(() => {
    throttledFn.current = throttle(callback, limit);
  }, [callback, limit]);

  return throttledFn.current;
}

/**
 * Intersection observer hook for lazy loading
 */
export function useIntersectionObserver(options = {}) {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [hasIntersected, setHasIntersected] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting);
        if (entry.isIntersecting) {
          setHasIntersected(true);
          if (options.triggerOnce) {
            observer.unobserve(element);
          }
        }
      },
      {
        threshold: options.threshold || 0.1,
        rootMargin: options.rootMargin || '50px'
      }
    );

    observer.observe(element);

    return () => observer.unobserve(element);
  }, [options.threshold, options.rootMargin, options.triggerOnce]);

  return { ref, isIntersecting, hasIntersected };
}

/**
 * Lazy component wrapper
 */
export function useLazyLoad(loadFn, deps = []) {
  const [Component, setComponent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (Component || loading) return;

    setLoading(true);
    try {
      const loaded = await loadFn();
      setComponent(() => loaded.default || loaded);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [Component, loading, loadFn]);

  return { Component, loading, error, load };
}

// ============================================================================
// VIRTUALIZATION HELPERS
// ============================================================================

/**
 * Calculate visible items for virtual list
 */
export function getVisibleRange(scrollTop, containerHeight, itemHeight, totalItems, overscan = 3) {
  const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const visibleCount = Math.ceil(containerHeight / itemHeight) + overscan * 2;
  const end = Math.min(totalItems, start + visibleCount);

  return { start, end, visibleCount };
}

/**
 * Simple virtual list hook
 */
export function useVirtualList(items, itemHeight, containerHeight) {
  const [scrollTop, setScrollTop] = useState(0);

  const { start, end } = useMemo(
    () => getVisibleRange(scrollTop, containerHeight, itemHeight, items.length),
    [scrollTop, containerHeight, itemHeight, items.length]
  );

  const visibleItems = useMemo(
    () => items.slice(start, end).map((item, i) => ({
      item,
      index: start + i,
      style: {
        position: 'absolute',
        top: (start + i) * itemHeight,
        height: itemHeight,
        left: 0,
        right: 0
      }
    })),
    [items, start, end, itemHeight]
  );

  const totalHeight = items.length * itemHeight;

  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
  }, []);

  return {
    visibleItems,
    totalHeight,
    handleScroll,
    containerStyle: {
      position: 'relative',
      height: containerHeight,
      overflow: 'auto'
    },
    innerStyle: {
      height: totalHeight,
      position: 'relative'
    }
  };
}

// ============================================================================
// PERFORMANCE MONITORING
// ============================================================================

/**
 * Performance mark and measure
 */
export function performanceMark(name) {
  if (typeof performance !== 'undefined' && performance.mark) {
    performance.mark(name);
  }
}

export function performanceMeasure(name, startMark, endMark) {
  if (typeof performance !== 'undefined' && performance.measure) {
    try {
      performance.measure(name, startMark, endMark);
      const entries = performance.getEntriesByName(name, 'measure');
      return entries[entries.length - 1]?.duration;
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Simple performance timer
 */
export function createTimer(name) {
  const start = performance.now();

  return {
    end: () => {
      const duration = performance.now() - start;
      if (process.env.NODE_ENV === 'development') {
        console.log(`[Timer] ${name}: ${duration.toFixed(2)}ms`);
      }
      return duration;
    }
  };
}

/**
 * Request idle callback wrapper
 */
export function requestIdleCallback(callback, options = {}) {
  if (typeof window !== 'undefined' && window.requestIdleCallback) {
    return window.requestIdleCallback(callback, options);
  }

  // Fallback for Safari
  return setTimeout(() => callback({ didTimeout: false, timeRemaining: () => 50 }), 1);
}

/**
 * Cancel idle callback
 */
export function cancelIdleCallback(id) {
  if (typeof window !== 'undefined' && window.cancelIdleCallback) {
    return window.cancelIdleCallback(id);
  }
  return clearTimeout(id);
}

// ============================================================================
// BUNDLE SIZE HELPERS
// ============================================================================

/**
 * Dynamic import with retry
 */
export async function dynamicImport(importFn, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      return await importFn();
    } catch (error) {
      if (i === retries - 1) throw error;
      await new Promise(r => setTimeout(r, 1000 * (i + 1)));
    }
  }
}

/**
 * Preload component
 */
export function preload(importFn) {
  requestIdleCallback(() => {
    importFn().catch(() => {
      // Ignore preload errors
    });
  });
}

export default {
  // Memoization
  memoize,
  debounce,
  throttle,

  // React hooks
  useDebounce,
  useThrottle,
  useIntersectionObserver,
  useLazyLoad,
  useVirtualList,

  // Virtualization
  getVisibleRange,

  // Performance monitoring
  performanceMark,
  performanceMeasure,
  createTimer,
  requestIdleCallback,
  cancelIdleCallback,

  // Bundle
  dynamicImport,
  preload
};
