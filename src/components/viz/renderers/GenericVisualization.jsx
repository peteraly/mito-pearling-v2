// Generic fallback visualization renderer
// Handles any panel spec that doesn't match a specific renderer

import { useState } from 'react';
import { SourceTrace, SourceList } from '../SourceTrace';
import { DataPoint, DataBar } from '../primitives/DataPoint';

export const GenericVisualization = ({
  panel,
  complexity = 'standard',
  showRawData = false
}) => {
  const [activeTab, setActiveTab] = useState('visual');

  const content = panel?.content?.[complexity] || panel?.content?.simple || {};
  const dataPoints = panel?.concept?.dataPoints || [];
  const elements = panel?.elements || [];

  // Collect all sources for the panel
  const sources = [
    panel?.paperFigure,
    ...dataPoints.map(dp => dp.source).filter(Boolean),
    ...elements.map(el => el.source).filter(Boolean)
  ].filter((v, i, a) => v && a.indexOf(v) === i); // unique non-empty

  // Render data points as a bar chart if numeric
  const numericDataPoints = dataPoints.filter(dp =>
    typeof dp.value === 'number' || !isNaN(parseFloat(dp.value))
  );

  const maxValue = Math.max(...numericDataPoints.map(dp =>
    typeof dp.value === 'number' ? dp.value : parseFloat(dp.value)
  ), 1);

  return (
    <div className="generic-visualization">
      {/* Tab navigation */}
      <div className="viz-tabs flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab('visual')}
          className={`px-3 py-1 rounded text-sm ${
            activeTab === 'visual'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-700 text-gray-400'
          }`}
        >
          Visual
        </button>
        <button
          onClick={() => setActiveTab('data')}
          className={`px-3 py-1 rounded text-sm ${
            activeTab === 'data'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-700 text-gray-400'
          }`}
        >
          Data
        </button>
        {showRawData && (
          <button
            onClick={() => setActiveTab('raw')}
            className={`px-3 py-1 rounded text-sm ${
              activeTab === 'raw'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-700 text-gray-400'
            }`}
          >
            Raw
          </button>
        )}
      </div>

      {/* Visual tab */}
      {activeTab === 'visual' && (
        <div className="visual-content">
          {/* Key concepts */}
          {panel?.concept?.keyConcepts?.length > 0 && (
            <div className="key-concepts flex flex-wrap gap-2 mb-4">
              {panel.concept.keyConcepts.map((concept, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm"
                >
                  {concept}
                </span>
              ))}
            </div>
          )}

          {/* Numeric data as bar chart */}
          {numericDataPoints.length > 0 && (
            <div className="data-chart mb-6">
              <svg width="100%" height={200} viewBox="0 0 500 200">
                {numericDataPoints.map((dp, i) => {
                  const barWidth = Math.min(60, 400 / numericDataPoints.length - 10);
                  const x = 50 + i * (barWidth + 20);
                  const value = typeof dp.value === 'number' ? dp.value : parseFloat(dp.value);

                  return (
                    <DataBar
                      key={i}
                      x={x}
                      y={20}
                      width={barWidth}
                      height={150}
                      maxHeight={maxValue * 1.2}
                      label={dp.label?.substring(0, 10) || `Point ${i + 1}`}
                      value={value}
                      unit={dp.unit}
                      source={dp.source}
                      color={dp.color || '#3b82f6'}
                    />
                  );
                })}
              </svg>
            </div>
          )}

          {/* Text-based data points */}
          {dataPoints.filter(dp => typeof dp.value === 'string' && isNaN(parseFloat(dp.value))).length > 0 && (
            <div className="text-data space-y-2 mb-4">
              {dataPoints
                .filter(dp => typeof dp.value === 'string' && isNaN(parseFloat(dp.value)))
                .map((dp, i) => (
                  <SourceTrace key={i} source={dp.source} inline>
                    <span className="text-gray-400">{dp.label}: </span>
                    <span className="text-white">{dp.value}</span>
                    {dp.unit && <span className="text-gray-500 ml-1">{dp.unit}</span>}
                  </SourceTrace>
                ))}
            </div>
          )}

          {/* Elements grid */}
          {elements.length > 0 && (
            <div className="elements-grid grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
              {elements.slice(0, 6).map((el, i) => (
                <SourceTrace key={el.id || i} source={el.source}>
                  <div className="element-card bg-gray-800 rounded-lg p-3 border border-gray-700">
                    {el.icon && <span className="text-2xl">{el.icon}</span>}
                    <div className="text-sm text-white mt-1">{el.label || el.id}</div>
                    {el.tooltip && (
                      <div className="text-xs text-gray-400 mt-1">{el.tooltip}</div>
                    )}
                  </div>
                </SourceTrace>
              ))}
            </div>
          )}

          {/* Complexity-specific content */}
          <div className="content-section bg-gray-800/50 rounded-lg p-4">
            {complexity === 'simple' && (
              <>
                {content.headline && (
                  <h3 className="text-lg font-medium text-white mb-2">{content.headline}</h3>
                )}
                {content.analogy && (
                  <p className="text-gray-300">
                    <span className="text-yellow-400 mr-2">💡</span>
                    {content.analogy}
                  </p>
                )}
              </>
            )}

            {complexity === 'standard' && (
              <>
                {content.mechanism && (
                  <p className="text-gray-300 mb-3">{content.mechanism}</p>
                )}
                {content.findings?.length > 0 && (
                  <ul className="list-disc list-inside text-gray-400 space-y-1">
                    {content.findings.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                )}
              </>
            )}

            {complexity === 'expert' && (
              <>
                {content.technicalDetail && (
                  <p className="text-gray-300 mb-3">{content.technicalDetail}</p>
                )}
                {content.statistics && (
                  <p className="text-blue-400 font-mono text-sm mb-2">
                    📊 {content.statistics}
                  </p>
                )}
                {content.caveats && (
                  <p className="text-amber-400 text-sm">
                    ⚠️ {content.caveats}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Data tab */}
      {activeTab === 'data' && (
        <div className="data-content">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-700">
                <th className="pb-2">Label</th>
                <th className="pb-2">Value</th>
                <th className="pb-2">Unit</th>
                <th className="pb-2">Source</th>
              </tr>
            </thead>
            <tbody>
              {dataPoints.map((dp, i) => (
                <tr key={i} className="border-b border-gray-800">
                  <td className="py-2 text-white">{dp.label}</td>
                  <td className="py-2 text-blue-400 font-mono">{dp.value}</td>
                  <td className="py-2 text-gray-400">{dp.unit || '-'}</td>
                  <td className="py-2 text-gray-500 text-xs">{dp.source || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {dataPoints.length === 0 && (
            <p className="text-gray-500 text-center py-8">No data points available</p>
          )}
        </div>
      )}

      {/* Raw JSON tab */}
      {activeTab === 'raw' && showRawData && (
        <div className="raw-content">
          <pre className="bg-gray-900 rounded-lg p-4 text-xs text-gray-400 overflow-auto max-h-96">
            {JSON.stringify(panel, null, 2)}
          </pre>
        </div>
      )}

      {/* Sources footer */}
      <SourceList sources={sources} />
    </div>
  );
};

// Wrapper that auto-selects the best renderer
export const AutoVisualization = ({
  panel,
  complexity,
  renderers = {}
}) => {
  // Map vizType to renderer
  const rendererMap = {
    process_diagram: renderers.ProcessDiagram,
    structure_diagram: renderers.StructureDiagram,
    mechanism_animation: renderers.MechanismAnimation,
    parameter_explorer: renderers.EquationSandbox,
    comparison: renderers.ComparisonToggle,
    ...renderers
  };

  const Renderer = rendererMap[panel?.vizType] || GenericVisualization;

  return <Renderer panel={panel} complexity={complexity} />;
};

export default GenericVisualization;
