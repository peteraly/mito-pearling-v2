// Structure diagram renderer - GENERIC shape-based rendering
// Draws shapes based on specifications, NO domain-specific knowledge
// Supports: oval, circle, rect, rounded, irregular, tubular

import { useState, useMemo } from 'react';
import { SourceTrace } from '../SourceTrace';

/**
 * Generate SVG path for irregular/blob shapes
 * Creates organic-looking shapes using bezier curves
 */
function generateIrregularPath(cx, cy, w, h) {
  // Create a blob-like shape with slight irregularities
  const points = 8;
  const angleStep = (Math.PI * 2) / points;
  const variation = 0.15; // How much to vary from perfect ellipse

  let path = '';
  const pathPoints = [];

  for (let i = 0; i <= points; i++) {
    const angle = i * angleStep - Math.PI / 2;
    const radiusVariation = 1 + (Math.sin(i * 2.5) * variation);
    const rx = (w / 2) * radiusVariation;
    const ry = (h / 2) * radiusVariation;
    const x = cx + rx * Math.cos(angle);
    const y = cy + ry * Math.sin(angle);
    pathPoints.push({ x, y });
  }

  // Build smooth path using quadratic curves
  path = `M ${pathPoints[0].x} ${pathPoints[0].y}`;
  for (let i = 1; i < pathPoints.length; i++) {
    const prev = pathPoints[i - 1];
    const curr = pathPoints[i];
    const cpx = (prev.x + curr.x) / 2;
    const cpy = (prev.y + curr.y) / 2;
    path += ` Q ${prev.x} ${prev.y} ${cpx} ${cpy}`;
  }
  path += ' Z';

  return path;
}

/**
 * Generate path for tubular/elongated shapes
 * Like a pill shape or elongated oval
 */
function generateTubularPath(cx, cy, w, h) {
  const rx = w / 2;
  const ry = h / 2;
  const capRadius = Math.min(rx, ry * 0.8);

  // Elongated pill shape
  return `
    M ${cx - rx + capRadius} ${cy - ry}
    L ${cx + rx - capRadius} ${cy - ry}
    Q ${cx + rx} ${cy - ry} ${cx + rx} ${cy - ry + capRadius}
    L ${cx + rx} ${cy + ry - capRadius}
    Q ${cx + rx} ${cy + ry} ${cx + rx - capRadius} ${cy + ry}
    L ${cx - rx + capRadius} ${cy + ry}
    Q ${cx - rx} ${cy + ry} ${cx - rx} ${cy + ry - capRadius}
    L ${cx - rx} ${cy - ry + capRadius}
    Q ${cx - rx} ${cy - ry} ${cx - rx + capRadius} ${cy - ry}
    Z
  `;
}

export const StructureDiagram = ({
  elements,      // [{ id, label, shape, position, size, color, description, source, tooltip }]
  connections,   // [{ from, to, style, label }]
  width = 500,
  height = 400,
  interactive = true,
  showLabels = true,
  complexity = 'standard'
}) => {
  const [selectedElement, setSelectedElement] = useState(null);
  const [hoveredElement, setHoveredElement] = useState(null);

  // Convert percentage position to pixel coordinates
  const toPixels = (pos, size) => {
    // Handle both percentage (0-1) and absolute pixel values
    const x = pos?.x ?? 0.5;
    const y = pos?.y ?? 0.5;
    const w = size?.width ?? 0.1;
    const h = size?.height ?? 0.1;

    // If values are > 1, assume they're already pixels (legacy support)
    const isPercentage = x <= 1 && y <= 1 && w <= 1 && h <= 1;

    if (isPercentage) {
      return {
        cx: x * width,
        cy: y * height,
        w: w * width,
        h: h * height
      };
    }

    // Legacy pixel values
    return {
      cx: x,
      cy: y,
      w: w,
      h: h
    };
  };

  // Filter elements based on complexity
  const visibleElements = useMemo(() => {
    if (!elements) return [];
    return elements.filter(el => {
      if (complexity === 'simple') return el.complexity !== 'expert';
      if (complexity === 'standard') return el.complexity !== 'expert' || el.important;
      return true;
    });
  }, [elements, complexity]);

  const renderShape = (element, cx, cy, w, h, fillOpacity, strokeWidth) => {
    const baseColor = element.color || '#3b82f6';
    const shape = element.shape || element.type || 'rect';

    switch (shape) {
      case 'oval':
        return (
          <ellipse
            cx={cx}
            cy={cy}
            rx={w / 2}
            ry={h / 2}
            fill={baseColor}
            fillOpacity={fillOpacity}
            stroke={baseColor}
            strokeWidth={strokeWidth}
          />
        );

      case 'circle':
        const radius = Math.min(w, h) / 2;
        return (
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill={baseColor}
            fillOpacity={fillOpacity}
            stroke={baseColor}
            strokeWidth={strokeWidth}
          />
        );

      case 'rounded':
        return (
          <rect
            x={cx - w / 2}
            y={cy - h / 2}
            width={w}
            height={h}
            rx={Math.min(w, h) * 0.2}
            ry={Math.min(w, h) * 0.2}
            fill={baseColor}
            fillOpacity={fillOpacity}
            stroke={baseColor}
            strokeWidth={strokeWidth}
          />
        );

      case 'irregular':
        return (
          <path
            d={generateIrregularPath(cx, cy, w, h)}
            fill={baseColor}
            fillOpacity={fillOpacity}
            stroke={baseColor}
            strokeWidth={strokeWidth}
          />
        );

      case 'tubular':
        return (
          <path
            d={generateTubularPath(cx, cy, w, h)}
            fill={baseColor}
            fillOpacity={fillOpacity}
            stroke={baseColor}
            strokeWidth={strokeWidth}
          />
        );

      // Legacy type support
      case 'organelle':
        return (
          <ellipse
            cx={cx}
            cy={cy}
            rx={w / 2}
            ry={h / 2}
            fill={baseColor}
            fillOpacity={fillOpacity}
            stroke={baseColor}
            strokeWidth={strokeWidth}
          />
        );

      case 'membrane':
        return (
          <path
            d={`M ${cx - w/2} ${cy} Q ${cx} ${cy - h/2} ${cx + w/2} ${cy}`}
            fill="none"
            stroke={baseColor}
            strokeWidth={strokeWidth + 1}
            strokeLinecap="round"
          />
        );

      case 'rect':
      default:
        return (
          <rect
            x={cx - w / 2}
            y={cy - h / 2}
            width={w}
            height={h}
            fill={baseColor}
            fillOpacity={fillOpacity}
            stroke={baseColor}
            strokeWidth={strokeWidth}
          />
        );
    }
  };

  const renderElement = (element) => {
    const isSelected = selectedElement === element.id;
    const isHovered = hoveredElement === element.id;

    const { cx, cy, w, h } = toPixels(element.position, element.size);
    const fillOpacity = isSelected ? 0.5 : isHovered ? 0.4 : 0.25;
    const strokeWidth = isSelected ? 3 : isHovered ? 2.5 : 1.5;

    return (
      <g
        key={element.id}
        className="structure-element cursor-pointer transition-all duration-200"
        onClick={() => interactive && setSelectedElement(isSelected ? null : element.id)}
        onMouseEnter={() => setHoveredElement(element.id)}
        onMouseLeave={() => setHoveredElement(null)}
      >
        {renderShape(element, cx, cy, w, h, fillOpacity, strokeWidth)}

        {/* Label */}
        {showLabels && element.label && (
          <text
            x={cx}
            y={cy + 4}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#fff"
            fontSize={Math.max(10, Math.min(14, w / 8))}
            fontWeight={isSelected ? 'bold' : 'normal'}
            style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}
          >
            {element.label}
          </text>
        )}

        {/* Icon if provided */}
        {element.icon && (
          <text
            x={cx}
            y={cy - h / 3}
            textAnchor="middle"
            fontSize={Math.max(14, w / 5)}
          >
            {element.icon}
          </text>
        )}

        {/* Tooltip on hover */}
        {isHovered && (element.tooltip || element.description) && (
          <foreignObject
            x={Math.min(cx + w/2 + 10, width - 210)}
            y={Math.max(cy - 40, 10)}
            width={200}
            height={120}
          >
            <div
              xmlns="http://www.w3.org/1999/xhtml"
              className="bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-xl text-sm"
            >
              <div className="text-white font-medium">{element.label}</div>
              <div className="text-gray-300 mt-1 text-xs">
                {element.tooltip || element.description}
              </div>
              {element.source && (
                <div className="text-gray-500 text-xs mt-2 flex items-center gap-1">
                  <span>📄</span>
                  <span>{element.source}</span>
                </div>
              )}
            </div>
          </foreignObject>
        )}
      </g>
    );
  };

  const renderConnection = (conn, i) => {
    const fromEl = visibleElements.find(e => e.id === conn.from);
    const toEl = visibleElements.find(e => e.id === conn.to);
    if (!fromEl || !toEl) return null;

    const from = toPixels(fromEl.position, fromEl.size);
    const to = toPixels(toEl.position, toEl.size);

    const style = conn.style || 'solid';
    const color = conn.color || '#6b7280';
    const isDashed = style === 'dashed';
    const hasArrow = style === 'arrow';

    // Calculate edge points (not center to center)
    const dx = to.cx - from.cx;
    const dy = to.cy - from.cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const nx = dx / dist;
    const ny = dy / dist;

    // Start from edge of source element
    const x1 = from.cx + nx * (from.w / 2);
    const y1 = from.cy + ny * (from.h / 2);

    // End at edge of target element
    const x2 = to.cx - nx * (to.w / 2);
    const y2 = to.cy - ny * (to.h / 2);

    return (
      <g key={`conn-${i}`} className="structure-connection">
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={color}
          strokeWidth={1.5}
          strokeDasharray={isDashed ? '6,4' : 'none'}
          markerEnd={hasArrow ? 'url(#arrowhead)' : undefined}
        />
        {conn.label && (
          <text
            x={(x1 + x2) / 2}
            y={(y1 + y2) / 2 - 8}
            textAnchor="middle"
            fill="#9ca3af"
            fontSize={10}
            style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}
          >
            {conn.label}
          </text>
        )}
      </g>
    );
  };

  return (
    <div className="structure-diagram">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#6b7280" />
          </marker>

          {/* Gradient for depth effect */}
          <linearGradient id="depthGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="white" stopOpacity="0.1" />
            <stop offset="100%" stopColor="black" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Background */}
        <rect width={width} height={height} fill="transparent" />

        {/* Render connections first (behind elements) */}
        {connections?.map(renderConnection)}

        {/* Render elements sorted by size (larger first, so smaller appear on top) */}
        {[...visibleElements]
          .sort((a, b) => {
            const aSize = (a.size?.width || 0.1) * (a.size?.height || 0.1);
            const bSize = (b.size?.width || 0.1) * (b.size?.height || 0.1);
            return bSize - aSize;
          })
          .map(renderElement)}
      </svg>

      {/* Selected element details */}
      {selectedElement && (
        <div className="selected-details bg-gray-800 rounded-lg p-4 mt-4 border border-gray-600">
          {(() => {
            const el = visibleElements.find(e => e.id === selectedElement);
            if (!el) return null;
            return (
              <SourceTrace source={el.source}>
                <div className="text-white font-medium text-lg">{el.label}</div>
                {(el.description || el.tooltip) && (
                  <div className="text-gray-300 text-sm mt-2">
                    {el.description || el.tooltip}
                  </div>
                )}
                {el.data && (
                  <div className="text-gray-400 text-xs mt-2 font-mono bg-gray-900 p-2 rounded">
                    {typeof el.data === 'string' ? el.data : JSON.stringify(el.data, null, 2)}
                  </div>
                )}
              </SourceTrace>
            );
          })()}
        </div>
      )}
    </div>
  );
};

// Preset for cell structure (legacy support)
export const CellDiagram = ({ elements, ...props }) => (
  <StructureDiagram
    elements={elements || [
      { id: 'cell', shape: 'oval', label: 'Cell', position: { x: 0.5, y: 0.5 }, size: { width: 0.7, height: 0.6 }, color: '#374151' },
      { id: 'nucleus', shape: 'circle', label: 'Nucleus', position: { x: 0.5, y: 0.5 }, size: { width: 0.2, height: 0.2 }, color: '#8b5cf6' },
      { id: 'mito', shape: 'tubular', label: 'Mitochondria', position: { x: 0.3, y: 0.35 }, size: { width: 0.15, height: 0.08 }, color: '#22c55e' },
    ]}
    {...props}
  />
);

export default StructureDiagram;
