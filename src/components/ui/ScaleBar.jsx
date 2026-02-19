import React from 'react';
import { MEASUREMENTS } from '../../utils/provenanceData';
import { getConfidenceBadge } from '../../utils/confidenceColors';

export function ScaleBar({ size = 'medium', orientation = 'horizontal', className = '' }) {
  const sizeConfig = {
    small: { barHeight: 4, fontSize: 'text-xs', padding: 'p-2' },
    medium: { barHeight: 6, fontSize: 'text-sm', padding: 'p-3' },
  };
  const config = sizeConfig[size];

  if (orientation === 'vertical') {
    return (
      <div className={`flex flex-col gap-3 ${config.padding} bg-gray-800/50 rounded-lg border border-gray-700 ${className}`}>
        <div className={`${config.fontSize} text-gray-400 font-medium`}>Scale Reference</div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className="bg-green-500 rounded" style={{ width: '40px', height: config.barHeight }} />
            <span className={`${config.fontSize} text-white`}>{MEASUREMENTS.pearlWidth.value}</span>
          </div>
          <span className={`${config.fontSize} text-gray-500`}>Pearl width</span>
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className="bg-blue-500 rounded" style={{ width: '80px', height: config.barHeight }} />
            <span className={`${config.fontSize} text-white`}>{MEASUREMENTS.peakSpacing.value}</span>
          </div>
          <span className={`${config.fontSize} text-gray-500`}>Peak spacing</span>
        </div>
        <div className={`${config.fontSize} text-gray-600 italic`}>Fig 1F-G, Sturm et al.</div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-4 ${config.padding} bg-gray-800/50 rounded-lg border border-gray-700 ${className}`}>
      <div className={`${config.fontSize} text-gray-400 font-medium`}>Scale:</div>
      <div className="flex items-center gap-2">
        <div className="bg-green-500 rounded" style={{ width: '40px', height: config.barHeight }} />
        <span className={`${config.fontSize} text-white`}>{MEASUREMENTS.pearlWidth.value}</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="bg-blue-500 rounded" style={{ width: '80px', height: config.barHeight }} />
        <span className={`${config.fontSize} text-white`}>{MEASUREMENTS.peakSpacing.value}</span>
      </div>
    </div>
  );
}

export default ScaleBar;
