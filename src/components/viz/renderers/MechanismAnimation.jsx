// Mechanism animation renderer for animated scientific processes
// Shows step-by-step or continuous animations of biological/physical processes

import { useState, useEffect, useCallback, useRef } from 'react';

export const MechanismAnimation = ({
  config,        // { frames, duration, loop, autoPlay }
  elements,      // Static elements to render
  width = 500,
  height = 300,
  controls = true,
  source
}) => {
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(config?.autoPlay ?? true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const animationRef = useRef(null);

  const frames = config?.frames || [];
  const duration = config?.duration || 3000;
  const loop = config?.loop ?? true;
  const frameCount = frames.length || 1;
  const frameDuration = duration / frameCount;

  // Animation loop
  useEffect(() => {
    if (!isPlaying || frameCount <= 1) return;

    animationRef.current = setInterval(() => {
      setCurrentFrame(prev => {
        const next = prev + 1;
        if (next >= frameCount) {
          if (loop) return 0;
          setIsPlaying(false);
          return prev;
        }
        return next;
      });
    }, frameDuration / playbackSpeed);

    return () => clearInterval(animationRef.current);
  }, [isPlaying, frameCount, frameDuration, loop, playbackSpeed]);

  const togglePlay = useCallback(() => {
    if (currentFrame >= frameCount - 1 && !loop) {
      setCurrentFrame(0);
    }
    setIsPlaying(prev => !prev);
  }, [currentFrame, frameCount, loop]);

  const goToFrame = useCallback((frame) => {
    setCurrentFrame(Math.max(0, Math.min(frame, frameCount - 1)));
  }, [frameCount]);

  const currentFrameData = frames[currentFrame] || {};

  // Render animated elements
  const renderAnimatedElement = (element, frameData) => {
    const position = frameData?.positions?.[element.id] || element.position || { x: 0, y: 0 };
    const state = frameData?.states?.[element.id] || element.state || 'default';
    const opacity = frameData?.opacity?.[element.id] ?? 1;

    const stateColors = {
      default: element.color || '#3b82f6',
      active: '#22c55e',
      stressed: '#ef4444',
      transitioning: '#f59e0b'
    };

    const color = stateColors[state] || stateColors.default;

    return (
      <g
        key={element.id}
        className="animated-element"
        style={{
          transform: `translate(${position.x}px, ${position.y}px)`,
          transition: `transform ${frameDuration / 1000 / playbackSpeed}s ease-in-out, opacity ${frameDuration / 1000 / playbackSpeed}s`
        }}
        opacity={opacity}
      >
        {element.type === 'circle' && (
          <circle
            cx={0}
            cy={0}
            r={element.size || 20}
            fill={color}
            fillOpacity={0.3}
            stroke={color}
            strokeWidth={2}
          />
        )}

        {element.type === 'pearl' && (
          <>
            <ellipse
              cx={0}
              cy={0}
              rx={element.size || 15}
              ry={(element.size || 15) * 0.8}
              fill={color}
              fillOpacity={0.4}
              stroke={color}
              strokeWidth={2}
            />
            {/* Inner detail for pearls */}
            <ellipse
              cx={-3}
              cy={-3}
              rx={4}
              ry={3}
              fill="#fff"
              fillOpacity={0.3}
            />
          </>
        )}

        {element.type === 'tube' && (
          <rect
            x={-(element.width || 100) / 2}
            y={-(element.height || 20) / 2}
            width={element.width || 100}
            height={element.height || 20}
            rx={10}
            fill={color}
            fillOpacity={0.3}
            stroke={color}
            strokeWidth={2}
          />
        )}

        {element.type === 'ion' && (
          <>
            <circle cx={0} cy={0} r={8} fill={color} />
            <text
              x={0}
              y={4}
              textAnchor="middle"
              fill="#fff"
              fontSize={10}
              fontWeight="bold"
            >
              {element.symbol || '+'}
            </text>
          </>
        )}

        {element.label && (
          <text
            x={0}
            y={(element.size || 20) + 15}
            textAnchor="middle"
            fill="#9ca3af"
            fontSize={11}
          >
            {element.label}
          </text>
        )}
      </g>
    );
  };

  return (
    <div className="mechanism-animation">
      {/* Animation viewport */}
      <div className="animation-viewport bg-gray-900 rounded-lg overflow-hidden relative">
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {/* Background elements (static) */}
          {elements?.filter(e => e.layer === 'background').map(el => renderAnimatedElement(el, currentFrameData))}

          {/* Main animated elements */}
          {elements?.filter(e => e.layer !== 'background').map(el => renderAnimatedElement(el, currentFrameData))}

          {/* Frame-specific annotations */}
          {currentFrameData.annotations?.map((ann, i) => (
            <g key={`ann-${i}`}>
              <text
                x={ann.x}
                y={ann.y}
                fill={ann.color || '#fff'}
                fontSize={ann.size || 12}
                textAnchor={ann.anchor || 'start'}
              >
                {ann.text}
              </text>
            </g>
          ))}
        </svg>

        {/* Frame description overlay */}
        {currentFrameData.description && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-gray-900 to-transparent p-4">
            <p className="text-white text-sm">{currentFrameData.description}</p>
          </div>
        )}
      </div>

      {/* Playback controls */}
      {controls && frameCount > 1 && (
        <div className="animation-controls mt-4 flex items-center gap-4">
          {/* Play/Pause button */}
          <button
            onClick={togglePlay}
            className="w-10 h-10 flex items-center justify-center bg-blue-500 hover:bg-blue-600 rounded-full text-white transition-colors"
          >
            {isPlaying ? '⏸' : '▶'}
          </button>

          {/* Progress bar */}
          <div className="flex-1 relative">
            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 transition-all duration-200"
                style={{ width: `${((currentFrame + 1) / frameCount) * 100}%` }}
              />
            </div>

            {/* Frame markers */}
            <div className="absolute top-0 left-0 right-0 h-2 flex">
              {frames.map((_, i) => (
                <button
                  key={i}
                  className="flex-1 h-full"
                  onClick={() => goToFrame(i)}
                  title={frames[i]?.title || `Frame ${i + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Frame counter */}
          <span className="text-gray-400 text-sm font-mono min-w-[60px] text-right">
            {currentFrame + 1} / {frameCount}
          </span>

          {/* Speed control */}
          <select
            value={playbackSpeed}
            onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
            className="bg-gray-700 text-gray-300 rounded px-2 py-1 text-sm"
          >
            <option value="0.5">0.5x</option>
            <option value="1">1x</option>
            <option value="1.5">1.5x</option>
            <option value="2">2x</option>
          </select>
        </div>
      )}

      {/* Step descriptions */}
      {currentFrameData.title && (
        <div className="frame-info mt-4 bg-gray-800 rounded-lg p-4">
          <h4 className="text-white font-medium">{currentFrameData.title}</h4>
          {currentFrameData.details && (
            <p className="text-gray-400 text-sm mt-1">{currentFrameData.details}</p>
          )}
        </div>
      )}

      {/* Source */}
      {source && (
        <div className="text-xs text-gray-500 mt-2 flex items-center gap-1">
          <span>📄</span>
          <span>{source}</span>
        </div>
      )}
    </div>
  );
};

// Preset for pearling animation
export const PearlingAnimation = ({ source }) => (
  <MechanismAnimation
    config={{
      duration: 4000,
      loop: true,
      autoPlay: true,
      frames: [
        {
          title: 'Normal tubular state',
          description: 'Mitochondrial tube with uniform diameter',
          positions: { tube: { x: 250, y: 150 } },
          states: { tube: 'default' }
        },
        {
          title: 'Calcium influx',
          description: 'Ca²⁺ enters the mitochondria, increasing membrane tension',
          positions: { tube: { x: 250, y: 150 }, ca1: { x: 100, y: 150 }, ca2: { x: 400, y: 150 } },
          states: { tube: 'stressed' },
          annotations: [{ x: 250, y: 50, text: 'Ca²⁺ influx', color: '#ef4444' }]
        },
        {
          title: 'Instability onset',
          description: 'Tension exceeds threshold, Rayleigh-Plateau instability begins',
          positions: { tube: { x: 250, y: 150 } },
          states: { tube: 'transitioning' }
        },
        {
          title: 'Pearl formation',
          description: 'Tube transforms into connected spheres (pearls)',
          positions: { pearl1: { x: 150, y: 150 }, pearl2: { x: 250, y: 150 }, pearl3: { x: 350, y: 150 } },
          states: { pearl1: 'active', pearl2: 'active', pearl3: 'active' }
        }
      ]
    }}
    elements={[
      { id: 'tube', type: 'tube', width: 200, height: 30, color: '#22c55e', layer: 'main' },
      { id: 'pearl1', type: 'pearl', size: 25, color: '#22c55e', layer: 'main' },
      { id: 'pearl2', type: 'pearl', size: 30, color: '#22c55e', layer: 'main' },
      { id: 'pearl3', type: 'pearl', size: 25, color: '#22c55e', layer: 'main' },
      { id: 'ca1', type: 'ion', symbol: 'Ca²⁺', color: '#ef4444', layer: 'main' },
      { id: 'ca2', type: 'ion', symbol: 'Ca²⁺', color: '#ef4444', layer: 'main' }
    ]}
    source={source || "Figure 1, Sturm et al."}
  />
);

export default MechanismAnimation;
