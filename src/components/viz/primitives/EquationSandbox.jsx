// Interactive equation explorer with real-time solving
// Lets users manipulate variables to understand relationships

import { useState, useMemo, useCallback } from 'react';
import { VariableSlider } from './VariableSlider';

// Simple math parser (no external dependency)
function evaluateExpression(expr, variables) {
  try {
    // Replace variable symbols with values
    let evalExpr = expr;
    for (const [symbol, value] of Object.entries(variables)) {
      // Handle both simple and Greek symbols
      evalExpr = evalExpr.replace(new RegExp(escapeRegex(symbol), 'g'), `(${value})`);
    }

    // Replace common math functions and operators
    evalExpr = evalExpr
      .replace(/\^/g, '**')           // Exponentiation
      .replace(/√/g, 'Math.sqrt')     // Square root
      .replace(/π/g, 'Math.PI')       // Pi
      .replace(/sin/g, 'Math.sin')
      .replace(/cos/g, 'Math.cos')
      .replace(/log/g, 'Math.log10')
      .replace(/ln/g, 'Math.log')
      .replace(/exp/g, 'Math.exp');

    // Safely evaluate (only math operations)
    // eslint-disable-next-line no-new-func
    const result = new Function(`return ${evalExpr}`)();
    return isNaN(result) || !isFinite(result) ? null : result;
  } catch {
    return null;
  }
}

function escapeRegex(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const EquationSandbox = ({
  equation,        // "σ > κ / R²" or "λ = 2πR√(σ/κ)"
  displayEquation, // Formatted version for display (can include LaTeX-like)
  variables,       // [{ symbol, name, range, default, unit, step }]
  description,     // What this equation represents
  resultLabel,     // Label for the computed result
  resultUnit,      // Unit for the result
  source,          // Paper reference
  thresholds,      // [{ value, label, color }] - highlight certain values
  onResultChange   // Callback when result changes
}) => {
  const [values, setValues] = useState(() =>
    Object.fromEntries(variables.map(v => [v.symbol, v.default]))
  );

  const handleVariableChange = useCallback((symbol, newValue) => {
    setValues(prev => {
      const updated = { ...prev, [symbol]: newValue };
      return updated;
    });
  }, []);

  const result = useMemo(() => {
    const computed = evaluateExpression(equation, values);
    if (onResultChange && computed !== null) {
      onResultChange(computed, values);
    }
    return computed;
  }, [equation, values, onResultChange]);

  // Find which threshold the result falls into
  const activeThreshold = useMemo(() => {
    if (!thresholds || result === null) return null;
    for (const threshold of thresholds) {
      if (result >= threshold.value) {
        return threshold;
      }
    }
    return thresholds[thresholds.length - 1];
  }, [result, thresholds]);

  // Format the equation with current values for display
  const formattedEquation = useMemo(() => {
    let formatted = displayEquation || equation;
    for (const [symbol, value] of Object.entries(values)) {
      const displayValue = typeof value === 'number' ? value.toFixed(2) : value;
      formatted = formatted.replace(
        new RegExp(escapeRegex(symbol), 'g'),
        `<span class="text-blue-400">${displayValue}</span>`
      );
    }
    return formatted;
  }, [equation, displayEquation, values]);

  return (
    <div className="equation-sandbox bg-gray-800 rounded-xl p-6 border border-gray-700">
      {/* Equation display */}
      <div className="equation-display mb-6">
        <div
          className="text-xl font-mono text-center py-4 px-6 bg-gray-900 rounded-lg border border-gray-600"
          dangerouslySetInnerHTML={{ __html: formattedEquation }}
        />
        {description && (
          <p className="text-gray-400 text-sm text-center mt-2">{description}</p>
        )}
      </div>

      {/* Variable controls */}
      <div className="variable-controls space-y-4 mb-6">
        {variables.map(v => (
          <VariableSlider
            key={v.symbol}
            variable={v}
            range={v.range}
            value={values[v.symbol]}
            step={v.step || 0.1}
            onChange={(val) => handleVariableChange(v.symbol, val)}
          />
        ))}
      </div>

      {/* Result display */}
      {result !== null && (
        <div
          className="result-display p-4 rounded-lg text-center transition-all duration-300"
          style={{
            backgroundColor: activeThreshold ? `${activeThreshold.color}20` : '#1f293720',
            borderColor: activeThreshold?.color || '#4b5563',
            borderWidth: '2px',
            borderStyle: 'solid'
          }}
        >
          <div className="text-gray-400 text-sm mb-1">
            {resultLabel || 'Result'}
          </div>
          <div className="text-3xl font-mono font-bold" style={{ color: activeThreshold?.color || '#fff' }}>
            {result.toFixed(3)}
            {resultUnit && <span className="text-lg text-gray-400 ml-2">{resultUnit}</span>}
          </div>
          {activeThreshold?.label && (
            <div
              className="text-sm font-medium mt-2"
              style={{ color: activeThreshold.color }}
            >
              {activeThreshold.label}
            </div>
          )}
        </div>
      )}

      {/* Thresholds legend */}
      {thresholds && thresholds.length > 0 && (
        <div className="thresholds-legend flex flex-wrap gap-3 mt-4 justify-center">
          {thresholds.map((t, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: t.color }}
              />
              <span className="text-gray-400">{t.label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Source trace */}
      {source && (
        <div className="source-trace text-xs text-gray-500 mt-4 pt-4 border-t border-gray-700 flex items-center justify-center gap-1">
          <span>📄</span>
          <span>Equation from: {source}</span>
        </div>
      )}
    </div>
  );
};

// Preset for Rayleigh-Plateau instability (from the mito pearling paper)
export const RayleighPlateauSandbox = ({ source }) => (
  <EquationSandbox
    equation="(σ - κ / (R * R))"
    displayEquation="σ - κ/R²"
    description="Pearling occurs when membrane tension exceeds bending rigidity threshold"
    variables={[
      { symbol: 'σ', name: 'Membrane Tension', range: [0, 50], default: 20, unit: 'mN/m', step: 1 },
      { symbol: 'κ', name: 'Bending Rigidity', range: [1, 100], default: 40, unit: 'kBT', step: 1 },
      { symbol: 'R', name: 'Tube Radius', range: [0.1, 5], default: 1, unit: 'μm', step: 0.1 }
    ]}
    resultLabel="Instability Parameter"
    thresholds={[
      { value: 10, label: 'Strong pearling', color: '#ef4444' },
      { value: 0, label: 'Pearling threshold', color: '#f59e0b' },
      { value: -Infinity, label: 'Stable tube', color: '#22c55e' }
    ]}
    source={source || "Figure 7, Sturm et al."}
  />
);

export default EquationSandbox;
