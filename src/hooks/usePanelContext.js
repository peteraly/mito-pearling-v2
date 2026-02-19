// =============================================================================
// usePanelContext - Hook for panel-specific knowledge context
// =============================================================================
//
// Use this hook in any panel to automatically get:
// - Panel-specific glossary
// - Related panels
// - DefTerm with correct panelId
// =============================================================================

import { useMemo, useCallback } from 'react'
import { useKnowledgeGraph } from './useKnowledgeGraph'
import { DefTerm as BaseDefTerm } from '../components/knowledge'

export function usePanelContext(panelId) {
  const { getGlossary, getWhyThisMatters, graph } = useKnowledgeGraph()
  
  // Generate glossary for this panel
  const glossary = useMemo(() => {
    return getGlossary(panelId)
  }, [panelId, getGlossary])
  
  // Get related panels
  const relatedPanels = useMemo(() => {
    return graph.getRelatedPanels(panelId)
  }, [panelId, graph])
  
  // Create a panel-bound DefTerm component
  const DefTerm = useCallback(({ term, children, color, onHover }) => {
    return (
      <BaseDefTerm
        term={term}
        panelId={panelId}
        color={color}
        onHover={onHover}
      >
        {children}
      </BaseDefTerm>
    )
  }, [panelId])
  
  // Get context for a specific term
  const getTermContext = useCallback((termId) => {
    return getWhyThisMatters(termId, panelId)
  }, [panelId, getWhyThisMatters])
  
  return {
    panelId,
    glossary,
    relatedPanels,
    DefTerm,
    getTermContext,
  }
}

export default usePanelContext
