// Knowledge Graph Visualization Component
// Phase 8: Interactive visualization of concept relationships
// Uses force-directed layout for graph display

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { ConceptTypes, RelationshipTypes } from '../../lib/knowledgeGraph';

/**
 * Color mapping for concept types
 */
const CONCEPT_COLORS = {
  [ConceptTypes.ENTITY]: '#3b82f6',      // blue
  [ConceptTypes.PROCESS]: '#22c55e',     // green
  [ConceptTypes.PROPERTY]: '#f59e0b',    // amber
  [ConceptTypes.METHOD]: '#8b5cf6',      // purple
  [ConceptTypes.FINDING]: '#ec4899',     // pink
  [ConceptTypes.DISEASE]: '#ef4444',     // red
  [ConceptTypes.LOCATION]: '#06b6d4',    // cyan
  [ConceptTypes.CONDITION]: '#6b7280'    // gray
};

/**
 * Relationship line styles
 */
const RELATIONSHIP_STYLES = {
  [RelationshipTypes.CAUSES]: { stroke: '#ef4444', dasharray: '' },
  [RelationshipTypes.INHIBITS]: { stroke: '#f59e0b', dasharray: '5,5' },
  [RelationshipTypes.ACTIVATES]: { stroke: '#22c55e', dasharray: '' },
  [RelationshipTypes.REGULATES]: { stroke: '#8b5cf6', dasharray: '3,3' },
  [RelationshipTypes.INTERACTS_WITH]: { stroke: '#6b7280', dasharray: '' },
  [RelationshipTypes.PART_OF]: { stroke: '#3b82f6', dasharray: '8,4' },
  default: { stroke: '#6b7280', dasharray: '' }
};

/**
 * Simple force simulation for graph layout
 * Returns positions and simulation state
 */
function useForceSimulation(nodes, links, width, height) {
  const [positions, setPositions] = useState(new Map());
  const [isSimulating, setIsSimulating] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!nodes.length) {
      setIsSimulating(false);
      setProgress(0);
      return;
    }

    setIsSimulating(true);
    setProgress(0);

    // Initialize positions
    const pos = new Map();
    const centerX = width / 2;
    const centerY = height / 2;

    nodes.forEach((node, i) => {
      const angle = (2 * Math.PI * i) / nodes.length;
      const radius = Math.min(width, height) * 0.35;
      pos.set(node.id, {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
        vx: 0,
        vy: 0
      });
    });

    // Simple force simulation
    const simulate = () => {
      const alpha = 0.1;
      const repulsion = 1000;
      const attraction = 0.01;

      // Apply forces
      nodes.forEach(node => {
        const p = pos.get(node.id);
        if (!p) return;

        // Repulsion from other nodes
        nodes.forEach(other => {
          if (node.id === other.id) return;
          const op = pos.get(other.id);
          if (!op) return;

          const dx = p.x - op.x;
          const dy = p.y - op.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = repulsion / (dist * dist);

          p.vx += (dx / dist) * force * alpha;
          p.vy += (dy / dist) * force * alpha;
        });

        // Attraction to center
        p.vx += (centerX - p.x) * 0.001;
        p.vy += (centerY - p.y) * 0.001;
      });

      // Attraction along links
      links.forEach(link => {
        const sp = pos.get(link.source);
        const tp = pos.get(link.target);
        if (!sp || !tp) return;

        const dx = tp.x - sp.x;
        const dy = tp.y - sp.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;

        sp.vx += dx * attraction;
        sp.vy += dy * attraction;
        tp.vx -= dx * attraction;
        tp.vy -= dy * attraction;
      });

      // Update positions
      nodes.forEach(node => {
        const p = pos.get(node.id);
        if (!p) return;

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.9; // Damping
        p.vy *= 0.9;

        // Keep in bounds
        p.x = Math.max(50, Math.min(width - 50, p.x));
        p.y = Math.max(50, Math.min(height - 50, p.y));
      });

      setPositions(new Map(pos));
    };

    // Run simulation
    let frame = 0;
    const maxFrames = 100;
    const interval = setInterval(() => {
      simulate();
      frame++;
      setProgress(Math.round((frame / maxFrames) * 100));
      if (frame >= maxFrames) {
        clearInterval(interval);
        setIsSimulating(false);
      }
    }, 16);

    return () => {
      clearInterval(interval);
      setIsSimulating(false);
    };
  }, [nodes, links, width, height]);

  return { positions, isSimulating, progress };
}

/**
 * Knowledge Graph Visualization
 */
export const KnowledgeGraphViz = ({
  data,               // { nodes: [], links: [] }
  width = 800,
  height = 600,
  onNodeClick,
  onLinkClick,
  selectedNode = null,
  highlightedNodes = [],
  loading = false,    // External loading state (e.g., fetching data)
  className = ''
}) => {
  const svgRef = useRef(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [hoveredLink, setHoveredLink] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const { nodes = [], links = [] } = data || {};
  const { positions, isSimulating, progress } = useForceSimulation(nodes, links, width, height);

  // Node size based on connections
  const nodeSizes = useMemo(() => {
    const sizes = new Map();
    nodes.forEach(node => {
      const connections = links.filter(l => l.source === node.id || l.target === node.id).length;
      sizes.set(node.id, Math.max(20, Math.min(50, 15 + connections * 5)));
    });
    return sizes;
  }, [nodes, links]);

  // Handle zoom
  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom(z => Math.max(0.5, Math.min(2, z * delta)));
  }, []);

  // Loading state - external data loading
  if (loading) {
    return (
      <div className={`knowledge-graph-loading flex items-center justify-center bg-gray-900 rounded-lg ${className}`} style={{ width, height }}>
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 border-4 border-gray-700 rounded-full" />
            <div className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin" />
          </div>
          <div className="text-gray-400">Loading knowledge graph...</div>
        </div>
      </div>
    );
  }

  // Empty state
  if (!nodes.length) {
    return (
      <div className={`knowledge-graph-empty flex items-center justify-center bg-gray-900 rounded-lg ${className}`} style={{ width, height }}>
        <div className="text-center text-gray-500">
          <div className="text-4xl mb-4">🕸️</div>
          <div>No concepts to display</div>
          <div className="text-sm text-gray-600 mt-2">
            Process a paper to build the knowledge graph
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`knowledge-graph-container relative ${className}`}>
      {/* Simulation progress indicator */}
      {isSimulating && (
        <div className="absolute top-4 left-4 z-10 bg-gray-800/90 rounded-lg px-3 py-2 flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-gray-400">
            Layouting... {progress}%
          </span>
        </div>
      )}

      {/* Controls */}
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <button
          onClick={() => setZoom(z => Math.min(2, z * 1.2))}
          className="p-2 bg-gray-800 hover:bg-gray-700 rounded text-white"
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          onClick={() => setZoom(z => Math.max(0.5, z * 0.8))}
          className="p-2 bg-gray-800 hover:bg-gray-700 rounded text-white"
          aria-label="Zoom out"
        >
          −
        </button>
        <button
          onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
          className="p-2 bg-gray-800 hover:bg-gray-700 rounded text-white text-sm"
          aria-label="Reset view"
        >
          Reset
        </button>
      </div>

      {/* SVG Graph */}
      <svg
        ref={svgRef}
        width={width}
        height={height}
        className="bg-gray-900 rounded-lg"
        onWheel={handleWheel}
        role="img"
        aria-label="Knowledge graph visualization"
      >
        <defs>
          {/* Arrow markers for directed relationships */}
          {Object.entries(RELATIONSHIP_STYLES).map(([type, style]) => (
            <marker
              key={type}
              id={`arrow-${type}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={style.stroke} />
            </marker>
          ))}
        </defs>

        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {/* Links */}
          {links.map((link, i) => {
            const sourcePos = positions.get(link.source);
            const targetPos = positions.get(link.target);
            if (!sourcePos || !targetPos) return null;

            const style = RELATIONSHIP_STYLES[link.type] || RELATIONSHIP_STYLES.default;
            const isHovered = hoveredLink === i;
            const isHighlighted = selectedNode === link.source || selectedNode === link.target;

            return (
              <g key={`link-${i}`}>
                <line
                  x1={sourcePos.x}
                  y1={sourcePos.y}
                  x2={targetPos.x}
                  y2={targetPos.y}
                  stroke={style.stroke}
                  strokeWidth={isHovered || isHighlighted ? 3 : 1.5}
                  strokeDasharray={style.dasharray}
                  opacity={isHovered || isHighlighted ? 1 : 0.6}
                  markerEnd={`url(#arrow-${link.type || 'default'})`}
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredLink(i)}
                  onMouseLeave={() => setHoveredLink(null)}
                  onClick={() => onLinkClick?.(link)}
                />
                {/* Link label on hover */}
                {isHovered && (
                  <text
                    x={(sourcePos.x + targetPos.x) / 2}
                    y={(sourcePos.y + targetPos.y) / 2 - 10}
                    textAnchor="middle"
                    fill="#fff"
                    fontSize={12}
                    className="pointer-events-none"
                  >
                    {link.type?.replace('_', ' ')}
                  </text>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {nodes.map(node => {
            const pos = positions.get(node.id);
            if (!pos) return null;

            const size = nodeSizes.get(node.id) || 20;
            const color = CONCEPT_COLORS[node.type] || CONCEPT_COLORS[ConceptTypes.ENTITY];
            const isHovered = hoveredNode === node.id;
            const isSelected = selectedNode === node.id;
            const isHighlighted = highlightedNodes.includes(node.id);

            return (
              <g
                key={node.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
                onClick={() => onNodeClick?.(node)}
                role="button"
                tabIndex={0}
                aria-label={`${node.label} - ${node.type}`}
                onKeyDown={(e) => e.key === 'Enter' && onNodeClick?.(node)}
              >
                {/* Node circle */}
                <circle
                  r={size / 2}
                  fill={color}
                  stroke={isSelected ? '#fff' : isHighlighted ? '#fbbf24' : 'transparent'}
                  strokeWidth={3}
                  opacity={isHovered || isSelected || isHighlighted ? 1 : 0.8}
                  className="transition-all"
                />

                {/* Confidence indicator */}
                {node.confidence < 1 && (
                  <circle
                    r={size / 2 + 4}
                    fill="none"
                    stroke={color}
                    strokeWidth={2}
                    strokeDasharray={`${node.confidence * 100} 100`}
                    opacity={0.5}
                  />
                )}

                {/* Node label */}
                <text
                  y={size / 2 + 14}
                  textAnchor="middle"
                  fill="#e5e7eb"
                  fontSize={11}
                  fontWeight={isHovered || isSelected ? 'bold' : 'normal'}
                  className="pointer-events-none"
                >
                  {node.label.length > 15 ? node.label.slice(0, 15) + '...' : node.label}
                </text>

                {/* Paper count badge */}
                {node.size > 1 && (
                  <g transform={`translate(${size / 2 - 5}, ${-size / 2 + 5})`}>
                    <circle r={8} fill="#1f2937" stroke={color} strokeWidth={1} />
                    <text
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="#fff"
                      fontSize={9}
                    >
                      {node.size}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-gray-800/90 rounded-lg p-3 text-xs">
        <div className="font-medium text-gray-300 mb-2">Concept Types</div>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(CONCEPT_COLORS).slice(0, 6).map(([type, color]) => (
            <div key={type} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="text-gray-400 capitalize">
                {type.replace('_', ' ')}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Tooltip */}
      {hoveredNode && (
        <NodeTooltip
          node={nodes.find(n => n.id === hoveredNode)}
          position={positions.get(hoveredNode)}
          links={links}
        />
      )}
    </div>
  );
};

/**
 * Node tooltip component
 */
const NodeTooltip = ({ node, position, links }) => {
  if (!node || !position) return null;

  const connections = links.filter(l => l.source === node.id || l.target === node.id);

  return (
    <div
      className="absolute bg-gray-800 border border-gray-700 rounded-lg p-3 shadow-xl z-20 pointer-events-none"
      style={{
        left: position.x + 30,
        top: position.y - 20,
        maxWidth: 250
      }}
    >
      <div className="font-medium text-white mb-1">{node.label}</div>
      <div className="text-xs text-gray-400 capitalize mb-2">
        {node.type?.replace('_', ' ')}
      </div>

      {node.size > 0 && (
        <div className="text-xs text-gray-500 mb-1">
          Found in {node.size} paper{node.size !== 1 ? 's' : ''}
        </div>
      )}

      {connections.length > 0 && (
        <div className="text-xs text-gray-500">
          {connections.length} connection{connections.length !== 1 ? 's' : ''}
        </div>
      )}

      {node.confidence < 1 && (
        <div className="text-xs text-amber-400 mt-1">
          {Math.round(node.confidence * 100)}% confidence
        </div>
      )}
    </div>
  );
};

/**
 * Compact knowledge graph for panel embedding
 */
export const MiniKnowledgeGraph = ({
  data,
  width = 300,
  height = 200,
  onExpand,
  className = ''
}) => {
  const { nodes = [], links = [] } = data || {};

  if (!nodes.length) {
    return null;
  }

  return (
    <div className={`mini-knowledge-graph relative ${className}`}>
      <KnowledgeGraphViz
        data={data}
        width={width}
        height={height}
      />
      {onExpand && (
        <button
          onClick={onExpand}
          className="absolute bottom-2 right-2 px-2 py-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded text-xs"
        >
          Expand Graph
        </button>
      )}
      <div className="absolute top-2 left-2 text-xs text-gray-500">
        {nodes.length} concepts • {links.length} links
      </div>
    </div>
  );
};

/**
 * Knowledge graph statistics display
 */
export const KnowledgeGraphStats = ({ statistics, loading = false }) => {
  // Loading skeleton
  if (loading) {
    return (
      <div className="knowledge-graph-stats bg-gray-800/50 rounded-lg p-4 animate-pulse">
        <div className="h-4 w-28 bg-gray-700 rounded mb-3" />
        <div className="grid grid-cols-3 gap-4 mb-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="text-center">
              <div className="h-8 w-12 bg-gray-700 rounded mx-auto mb-1" />
              <div className="h-3 w-16 bg-gray-700 rounded mx-auto" />
            </div>
          ))}
        </div>
        <div className="h-3 w-20 bg-gray-700 rounded mb-2" />
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-6 w-16 bg-gray-700 rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (!statistics) return null;

  return (
    <div className="knowledge-graph-stats bg-gray-800/50 rounded-lg p-4">
      <h4 className="text-sm font-medium text-gray-300 mb-3">Graph Statistics</h4>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-400">{statistics.totalConcepts}</div>
          <div className="text-xs text-gray-500">Concepts</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-400">{statistics.totalRelationships}</div>
          <div className="text-xs text-gray-500">Relationships</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-400">{statistics.totalPapers}</div>
          <div className="text-xs text-gray-500">Papers</div>
        </div>
      </div>

      {statistics.conceptsByType && Object.keys(statistics.conceptsByType).length > 0 && (
        <div className="mb-3">
          <div className="text-xs text-gray-500 mb-2">By Type</div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(statistics.conceptsByType).map(([type, count]) => (
              <span
                key={type}
                className="px-2 py-1 rounded text-xs"
                style={{
                  backgroundColor: `${CONCEPT_COLORS[type] || '#6b7280'}20`,
                  color: CONCEPT_COLORS[type] || '#6b7280'
                }}
              >
                {type}: {count}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default KnowledgeGraphViz;
