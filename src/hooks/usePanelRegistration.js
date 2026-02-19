// =============================================================================
// usePanelRegistration - Hook for registering new panels
// =============================================================================
//
// When creating a new panel, use this hook to register it with the system.
// The knowledge graph will automatically compute connections.
//
// Usage:
//   const { DefTerm, glossary } = usePanelRegistration({
//     id: 12,
//     name: 'New Panel',
//     terms: ['term1', 'term2'],
//     // ... other config
//   })
// =============================================================================

import { useEffect, useMemo } from 'react'
import { usePanelContext } from './usePanelContext'
import knowledgeGraph from '../knowledge/KnowledgeGraph'

export function usePanelRegistration(panelConfig) {
  // Validate config
  useEffect(() => {
    if (!panelConfig.id) {
      console.error('Panel registration requires an id')
    }
    if (!panelConfig.name) {
      console.error('Panel registration requires a name')
    }
    if (!panelConfig.terms || panelConfig.terms.length === 0) {
      console.warn(`Panel ${panelConfig.id} has no terms defined`)
    }
    
    // Log registration (could be used for dynamic registration in future)
    console.log(`Panel ${panelConfig.id} (${panelConfig.name}) registered with ${panelConfig.terms?.length || 0} terms`)
  }, [panelConfig])
  
  // Get panel context
  const context = usePanelContext(panelConfig.id)
  
  // Add any panel-specific helpers
  const helpers = useMemo(() => ({
    // Check if a term is part of this panel
    hasTerm: (termId) => panelConfig.terms?.includes(termId),
    
    // Get panel metadata
    getMeta: () => ({
      id: panelConfig.id,
      name: panelConfig.name,
      experiment: panelConfig.experimentType,
      pathways: panelConfig.pathways,
      keyFinding: panelConfig.keyFinding,
    }),
    
    // Get terms introduced by this panel
    getIntroducedTerms: () => panelConfig.introduces || [],
    
    // Get equation if any
    getEquation: () => panelConfig.equation,
  }), [panelConfig])
  
  return {
    ...context,
    ...helpers,
  }
}

export default usePanelRegistration
