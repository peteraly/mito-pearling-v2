// Structure Diagram SVG Renderer
// Renders Claude-generated SVG with interactive regions
// Supports hover tooltips and click details with source tracing

import { useState, useRef, useEffect, useMemo } from 'react';
import DOMPurify from 'dompurify';

/**
 * Sanitize SVG code to prevent XSS while preserving structure
 */
function sanitizeSVG(svgCode) {
  if (!svgCode || typeof svgCode !== 'string') return '';

  // Configure DOMPurify for SVG
  const clean = DOMPurify.sanitize(svgCode, {
    USE_PROFILES: { svg: true, svgFilters: true },
    ADD_TAGS: ['use', 'symbol', 'defs', 'clipPath', 'mask', 'pattern', 'linearGradient', 'radialGradient', 'stop', 'filter', 'feGaussianBlur', 'feMerge', 'feMergeNode', 'feOffset', 'feBlend'],
    ADD_ATTR: ['viewBox', 'preserveAspectRatio', 'xmlns', 'xmlns:xlink', 'xlink:href', 'fill-opacity', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'marker-end', 'marker-start', 'clip-path', 'mask', 'filter', 'transform-origin']
  });

  return clean;
}

/**
 * Parse interactive regions from component props
 */
function parseRegions(interactiveRegions) {
  if (!Array.isArray(interactiveRegions)) return new Map();

  const map = new Map();
  interactiveRegions.forEach(region => {
    if (region.id) {
      map.set(region.id, {
        label: region.label || region.id,
        description: region.description || '',
        source: region.source || null
      });
    }
  });
  return map;
}

/**
 * Main component for rendering Claude-generated SVG with interactivity
 */
export const StructureDiagramSVG = ({
  svgCode,
  interactiveRegions = [],
  width = '100%',
  height = 300,
  showLabels = true,
  complexity = 'standard',
  onRegionClick,
  className = ''
}) => {
  const containerRef = useRef(null);
  const [hoveredRegion, setHoveredRegion] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // Parse regions into a lookup map
  const regionsMap = useMemo(() => parseRegions(interactiveRegions), [interactiveRegions]);

  // Sanitize SVG code
  const sanitizedSVG = useMemo(() => sanitizeSVG(svgCode), [svgCode]);

  // Set up event listeners on SVG elements after render
  useEffect(() => {
    if (!containerRef.current || regionsMap.size === 0) return;

    const svg = containerRef.current.querySelector('svg');
    if (!svg) return;

    // Find all elements with IDs that match our regions
    const interactiveElements = [];
    regionsMap.forEach((region, id) => {
      const element = svg.getElementById(id);
      if (element) {
        interactiveElements.push({ element, id, region });
      }
    });

    // Add event listeners
    const handleMouseEnter = (id, region, event) => {
      setHoveredRegion({ id, ...region });
      const rect = containerRef.current.getBoundingClientRect();
      setTooltipPos({
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
      });
    };

    const handleMouseMove = (event) => {
      if (hoveredRegion) {
        const rect = containerRef.current.getBoundingClientRect();
        setTooltipPos({
          x: event.clientX - rect.left,
          y: event.clientY - rect.top
        });
      }
    };

    const handleMouseLeave = () => {
      setHoveredRegion(null);
    };

    const handleClick = (id, region) => {
      setSelectedRegion(selectedRegion?.id === id ? null : { id, ...region });
      if (onRegionClick) {
        onRegionClick({ id, ...region });
      }
    };

    // Attach listeners
    interactiveElements.forEach(({ element, id, region }) => {
      element.style.cursor = 'pointer';
      element.style.transition = 'opacity 0.2s, filter 0.2s';

      const enterHandler = (e) => handleMouseEnter(id, region, e);
      const leaveHandler = handleMouseLeave;
      const clickHandler = () => handleClick(id, region);

      element.addEventListener('mouseenter', enterHandler);
      element.addEventListener('mouseleave', leaveHandler);
      element.addEventListener('click', clickHandler);

      // Store handlers for cleanup
      element._handlers = { enterHandler, leaveHandler, clickHandler };
    });

    // Add mousemove to container for tooltip tracking
    containerRef.current.addEventListener('mousemove', handleMouseMove);

    // Cleanup
    return () => {
      interactiveElements.forEach(({ element }) => {
        if (element._handlers) {
          element.removeEventListener('mouseenter', element._handlers.enterHandler);
          element.removeEventListener('mouseleave', element._handlers.leaveHandler);
          element.removeEventListener('click', element._handlers.clickHandler);
          delete element._handlers;
        }
      });
      if (containerRef.current) {
        containerRef.current.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, [sanitizedSVG, regionsMap, selectedRegion, onRegionClick]);

  // Apply hover/selection styles via CSS
  useEffect(() => {
    if (!containerRef.current) return;
    const svg = containerRef.current.querySelector('svg');
    if (!svg) return;

    regionsMap.forEach((region, id) => {
      const element = svg.getElementById(id);
      if (element) {
        const isHovered = hoveredRegion?.id === id;
        const isSelected = selectedRegion?.id === id;

        if (isSelected) {
          element.style.filter = 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.8))';
          element.style.opacity = '1';
        } else if (isHovered) {
          element.style.filter = 'drop-shadow(0 0 4px rgba(255, 255, 255, 0.5))';
          element.style.opacity = '1';
        } else {
          element.style.filter = 'none';
          element.style.opacity = selectedRegion ? '0.6' : '1';
        }
      }
    });
  }, [hoveredRegion, selectedRegion, regionsMap]);

  if (!svgCode) {
    return (
      <div className="flex items-center justify-center h-48 bg-gray-900/50 rounded-lg">
        <div className="text-gray-500 text-sm">No SVG data available</div>
      </div>
    );
  }

  return (
    <div className={`structure-diagram-svg relative ${className}`}>
      {/* SVG Container */}
      <div
        ref={containerRef}
        className="svg-container relative bg-gray-900/30 rounded-lg overflow-hidden"
        style={{ width, minHeight: height }}
        dangerouslySetInnerHTML={{ __html: sanitizedSVG }}
      />

      {/* Hover Tooltip */}
      {hoveredRegion && (
        <div
          className="absolute z-20 pointer-events-none"
          style={{
            left: Math.min(tooltipPos.x + 15, (typeof width === 'number' ? width : 350) - 220),
            top: Math.max(tooltipPos.y - 10, 10)
          }}
        >
          <div className="bg-gray-800/95 backdrop-blur-sm border border-gray-600 rounded-lg px-3 py-2 shadow-xl max-w-[200px]">
            <div className="text-white font-medium text-sm">{hoveredRegion.label}</div>
            {hoveredRegion.description && (
              <div className="text-gray-300 text-xs mt-1 leading-relaxed">
                {hoveredRegion.description}
              </div>
            )}
            {hoveredRegion.source && complexity !== 'simple' && (
              <div className="text-gray-500 text-xs mt-2 flex items-center gap-1">
                <span>📄</span>
                <span>{hoveredRegion.source.locator || hoveredRegion.source}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Selected Region Detail Panel */}
      {selectedRegion && (
        <div className="mt-4 bg-gray-800 rounded-lg border border-gray-600 overflow-hidden">
          <div className="px-4 py-3 bg-gray-700/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-blue-400 text-lg">🔍</span>
              <span className="text-white font-medium">{selectedRegion.label}</span>
            </div>
            <button
              onClick={() => setSelectedRegion(null)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>

          <div className="p-4 space-y-3">
            {selectedRegion.description && (
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Description</div>
                <div className="text-gray-300 text-sm">{selectedRegion.description}</div>
              </div>
            )}

            {selectedRegion.source && (
              <div className="bg-gray-900/50 rounded-lg p-3">
                <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Source</div>
                <div className="flex items-start gap-2">
                  <span className="text-blue-400">📄</span>
                  <div>
                    <div className="text-blue-300 text-sm font-medium">
                      {selectedRegion.source.locator || 'Paper reference'}
                    </div>
                    {selectedRegion.source.quote && (
                      <div className="text-gray-400 text-xs mt-1 italic">
                        "{selectedRegion.source.quote}"
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Interactive regions legend (for expert mode) */}
      {complexity === 'expert' && interactiveRegions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {interactiveRegions.slice(0, 6).map(region => (
            <button
              key={region.id}
              onClick={() => setSelectedRegion(
                selectedRegion?.id === region.id ? null : { id: region.id, ...regionsMap.get(region.id) }
              )}
              className={`px-2 py-1 text-xs rounded-full transition-colors ${
                selectedRegion?.id === region.id
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {region.label}
            </button>
          ))}
          {interactiveRegions.length > 6 && (
            <span className="px-2 py-1 text-xs text-gray-500">
              +{interactiveRegions.length - 6} more
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default StructureDiagramSVG;
