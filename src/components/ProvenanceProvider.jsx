import React, { createContext, useContext, useState, useCallback } from 'react';
import { getProvenance, PAPER_CITATION } from '../utils/provenanceData';
import { confidenceColors } from '../utils/confidenceColors';

const ProvenanceContext = createContext(null);

export function ProvenanceProvider({ children }) {
  const [selectedElement, setSelectedElement] = useState(null);
  const [auditMode, setAuditMode] = useState(false);

  const selectElement = useCallback((elementId) => {
    const provenance = getProvenance(elementId);
    if (provenance) setSelectedElement(provenance);
  }, []);

  const clearSelection = useCallback(() => setSelectedElement(null), []);
  const toggleAuditMode = useCallback(() => setAuditMode(prev => !prev), []);

  return (
    <ProvenanceContext.Provider value={{ selectedElement, auditMode, selectElement, clearSelection, toggleAuditMode, citation: PAPER_CITATION }}>
      {children}
    </ProvenanceContext.Provider>
  );
}

export function useProvenance() {
  const context = useContext(ProvenanceContext);
  if (!context) throw new Error('useProvenance must be used within ProvenanceProvider');
  return context;
}

export function SourceQuotePanel({ className = '' }) {
  const { selectedElement, clearSelection, auditMode, toggleAuditMode } = useProvenance();

  if (!selectedElement) {
    return (
      <div className={`p-4 bg-gray-800/50 rounded-lg border border-gray-700 ${className}`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">Source Provenance</span>
          <button onClick={toggleAuditMode} className={`text-xs px-2 py-1 rounded ${auditMode ? 'bg-amber-500/20 text-amber-400' : 'bg-gray-700 text-gray-400'}`}>
            {auditMode ? 'Audit ON' : 'Audit OFF'}
          </button>
        </div>
        <p className="text-xs text-gray-500 italic">Click any visual element to see its source</p>
      </div>
    );
  }

  const config = confidenceColors[selectedElement.confidence];
  return (
    <div className={`p-4 bg-gray-800 rounded-lg border ${config.border} ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <span className={`text-sm font-medium ${config.text}`}>{config.label}</span>
        <button onClick={clearSelection} className="text-gray-400 hover:text-white text-sm">✕</button>
      </div>
      <blockquote className={`text-white text-sm mb-3 pl-3 border-l-2 ${config.border}`}>"{selectedElement.sourceText}"</blockquote>
      <div className="flex flex-wrap gap-2 text-xs text-gray-400">
        {selectedElement.figure && <span className="bg-gray-700 px-2 py-0.5 rounded">Figure {selectedElement.figure}</span>}
        {selectedElement.value && <span className="bg-gray-700 px-2 py-0.5 rounded">{selectedElement.value}</span>}
      </div>
    </div>
  );
}

export function PhysicsDisclaimer({ className = '' }) {
  return (
    <div className={`p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg ${className}`}>
      <div className="flex items-start gap-2">
        <span className="text-amber-500">⚠</span>
        <div className="text-xs text-amber-200">
          <strong>Physics-Inspired Visualization</strong>
          <p className="mt-1 text-amber-300/80">
            This animation is inspired by Rayleigh-Plateau instability principles.
            For validated computational simulation, see Gonzalez-Rodriguez et al., 2015.
          </p>
        </div>
      </div>
    </div>
  );
}

export default ProvenanceProvider;
