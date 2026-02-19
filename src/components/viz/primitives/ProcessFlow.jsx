// Animated process diagram: A → B → C
// Shows step-by-step scientific processes

import { useState } from 'react';

export const ProcessFlow = ({
  steps,  // [{ id, label, description, source, icon }]
  activeStep = null,
  onStepClick,
  animated = true,
  direction = 'horizontal', // 'horizontal' | 'vertical'
  showNumbers = true,
  compact = false
}) => {
  const [hoveredStep, setHoveredStep] = useState(null);

  const isVertical = direction === 'vertical';

  return (
    <div className={`process-flow ${isVertical ? 'flex-col' : 'flex-row'} flex items-center gap-2 ${compact ? 'gap-1' : 'gap-4'}`}>
      {steps.map((step, i) => (
        <div key={step.id} className={`flex items-center ${isVertical ? 'flex-col' : 'flex-row'}`}>
          {/* Step node */}
          <div
            className={`
              step relative flex items-center justify-center
              ${compact ? 'min-w-[80px] p-2' : 'min-w-[120px] p-4'}
              ${activeStep === i ? 'bg-blue-500/20 border-blue-500' : 'bg-gray-700/50 border-gray-600'}
              ${hoveredStep === i ? 'border-blue-400 shadow-lg shadow-blue-500/20' : ''}
              border rounded-xl cursor-pointer transition-all duration-300
            `}
            onClick={() => onStepClick?.(i)}
            onMouseEnter={() => setHoveredStep(i)}
            onMouseLeave={() => setHoveredStep(null)}
          >
            {/* Step number */}
            {showNumbers && (
              <div className={`
                step-number absolute -top-2 -left-2 w-6 h-6 rounded-full
                flex items-center justify-center text-xs font-bold
                ${activeStep === i ? 'bg-blue-500 text-white' : 'bg-gray-600 text-gray-300'}
              `}>
                {i + 1}
              </div>
            )}

            {/* Step content */}
            <div className="step-content text-center">
              {step.icon && (
                <div className="step-icon text-2xl mb-1">{step.icon}</div>
              )}
              <div className={`step-label font-medium ${compact ? 'text-xs' : 'text-sm'} text-white`}>
                {step.label}
              </div>
            </div>

            {/* Hover tooltip with description and source */}
            {hoveredStep === i && step.description && (
              <div className={`
                absolute z-10 ${isVertical ? 'left-full ml-2' : 'bottom-full mb-2'}
                w-48 p-3 bg-gray-800 border border-gray-600 rounded-lg shadow-xl
              `}>
                <div className="text-sm text-gray-300">{step.description}</div>
                {step.source && (
                  <div className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                    <span>📄</span>
                    <span>{step.source}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Arrow between steps */}
          {i < steps.length - 1 && (
            <div className={`
              arrow flex items-center justify-center
              ${isVertical ? 'h-8 flex-col' : 'w-8'}
              ${animated ? 'animate-pulse' : ''}
            `}>
              {isVertical ? (
                <svg width="24" height="32" viewBox="0 0 24 32">
                  <path
                    d="M12 0 L12 24 M6 18 L12 24 L18 18"
                    stroke={activeStep >= i ? '#3b82f6' : '#4b5563'}
                    strokeWidth="2"
                    fill="none"
                  />
                </svg>
              ) : (
                <svg width="32" height="24" viewBox="0 0 32 24">
                  <path
                    d="M0 12 L24 12 M18 6 L24 12 L18 18"
                    stroke={activeStep >= i ? '#3b82f6' : '#4b5563'}
                    strokeWidth="2"
                    fill="none"
                  />
                </svg>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

// Circular/cyclic process flow
export const CyclicProcessFlow = ({
  steps,
  activeStep = null,
  onStepClick,
  size = 200
}) => {
  const [hoveredStep, setHoveredStep] = useState(null);
  const center = size / 2;
  const radius = size / 2 - 40;
  const stepCount = steps.length;

  const getPosition = (index) => {
    const angle = (index * 2 * Math.PI) / stepCount - Math.PI / 2;
    return {
      x: center + radius * Math.cos(angle),
      y: center + radius * Math.sin(angle)
    };
  };

  return (
    <div className="cyclic-process-flow relative" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        {/* Connecting arcs */}
        {steps.map((_, i) => {
          const start = getPosition(i);
          const end = getPosition((i + 1) % stepCount);
          return (
            <path
              key={`arc-${i}`}
              d={`M ${start.x} ${start.y} Q ${center} ${center} ${end.x} ${end.y}`}
              stroke={activeStep >= i ? '#3b82f6' : '#4b5563'}
              strokeWidth="2"
              fill="none"
              strokeDasharray="4"
            />
          );
        })}
      </svg>

      {/* Step nodes */}
      {steps.map((step, i) => {
        const pos = getPosition(i);
        return (
          <div
            key={step.id}
            className={`
              absolute w-16 h-16 -ml-8 -mt-8 rounded-full
              flex items-center justify-center cursor-pointer
              transition-all duration-300
              ${activeStep === i ? 'bg-blue-500 text-white' : 'bg-gray-700 text-gray-300'}
              ${hoveredStep === i ? 'scale-110 shadow-lg' : ''}
            `}
            style={{ left: pos.x, top: pos.y }}
            onClick={() => onStepClick?.(i)}
            onMouseEnter={() => setHoveredStep(i)}
            onMouseLeave={() => setHoveredStep(null)}
            title={step.source ? `Source: ${step.source}` : undefined}
          >
            <div className="text-center">
              {step.icon && <div className="text-lg">{step.icon}</div>}
              <div className="text-xs font-medium">{step.label}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ProcessFlow;
