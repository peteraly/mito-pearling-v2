// =============================================================================
// useKnowledgeGraph - Hook for accessing the knowledge graph
// =============================================================================

import { useMemo, useCallback } from 'react'
import knowledgeGraph from '../knowledge/KnowledgeGraph'
import { TERMS, PANELS, EQUATIONS } from '../knowledge/knowledgeData'

export function useKnowledgeGraph() {
  // Memoize the graph reference
  const graph = useMemo(() => knowledgeGraph, [])
  
  // Get why this matters for a term in a specific panel context
  const getWhyThisMatters = useCallback((termId, panelId) => {
    return graph.getWhyThisMatters(termId, panelId)
  }, [graph])
  
  // Get related panels for a term
  const getRelatedPanels = useCallback((termId, excludePanelId) => {
    const context = graph.getWhyThisMatters(termId, excludePanelId)
    return context?.connections || []
  }, [graph])
  
  // Get connection graph data for visualization
  const getConnectionGraph = useCallback((termId, panelId) => {
    return graph.getConnectionGraphData(termId, panelId)
  }, [graph])
  
  // Generate panel-specific glossary
  const getGlossary = useCallback((panelId) => {
    return graph.generateGlossaryForPanel(panelId)
  }, [graph])
  
  // Get all terms
  const getAllTerms = useCallback(() => TERMS, [])
  
  // Get all panels
  const getAllPanels = useCallback(() => PANELS, [])
  
  // Get all equations
  const getAllEquations = useCallback(() => EQUATIONS, [])
  
  return {
    graph,
    getWhyThisMatters,
    getRelatedPanels,
    getConnectionGraph,
    getGlossary,
    getAllTerms,
    getAllPanels,
    getAllEquations,
  }
}

export default useKnowledgeGraph
