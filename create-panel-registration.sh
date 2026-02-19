#!/bin/bash

mkdir -p ~/mito-pearling-viz/src/hooks

# =============================================================================
# Hook: useKnowledgeGraph
# =============================================================================
cat > ~/mito-pearling-viz/src/hooks/useKnowledgeGraph.js << 'EOF'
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
EOF

# =============================================================================
# Hook: usePanelContext
# =============================================================================
cat > ~/mito-pearling-viz/src/hooks/usePanelContext.js << 'EOF'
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
EOF

# =============================================================================
# Hook: usePanelRegistration (for new panels)
# =============================================================================
cat > ~/mito-pearling-viz/src/hooks/usePanelRegistration.js << 'EOF'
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
EOF

# =============================================================================
# Example: How to use in a new panel
# =============================================================================
cat > ~/mito-pearling-viz/src/knowledge/EXAMPLE_NEW_PANEL.md << 'EOF'
# How to Create a New Panel with Auto-Integration

## Step 1: Register your panel in knowledgeData.js

Add to the `PANELS` array:
```javascript
{
  id: 12,
  name: 'Calcium Dynamics',
  title: 'Calcium Signaling in Pearling',
  concepts: ['calcium', 'signaling', 'MCU'],
  experimentType: 'imaging',
  figures: ['10A', '10B', '10C'],
  terms: ['calcium', 'MCU', 'MICU1', 'Class_I', 'ER_contact'],
  pathways: ['Class_I'],
  keyFinding: 'Calcium influx through MCU triggers Class I pearling',
  introduces: ['calcium_dynamics'],  // New concept this panel introduces
}
```

## Step 2: Add any new terms

If your panel introduces new terms not in the database, add them to `TERMS`:
```javascript
calcium_dynamics: {
  id: 'calcium_dynamics',
  name: 'Calcium Dynamics',
  category: TermCategories.PROCESS,
  aliases: ['Ca2+ dynamics', 'calcium signaling'],
  definition: 'Time-varying changes in intracellular calcium concentration',
  triggers: ['Class_I'],
}
```

## Step 3: Create your panel component
```jsx
import { usePanelRegistration } from '../hooks/usePanelRegistration'

// Panel config (should match knowledgeData.js)
const panelConfig = {
  id: 12,
  name: 'Calcium Dynamics',
  terms: ['calcium', 'MCU', 'MICU1', 'Class_I'],
  pathways: ['Class_I'],
  experimentType: 'imaging',
  keyFinding: 'Calcium influx through MCU triggers Class I pearling',
}

export default function CalciumDynamicsPanel() {
  // Auto-register and get helpers
  const { DefTerm, glossary, relatedPanels, getTermContext } = usePanelRegistration(panelConfig)
  
  return (
    <div>
      <h1>Calcium Dynamics</h1>
      
      {/* DefTerm automatically knows the panel context */}
      <p>
        <DefTerm term="calcium">Calcium</DefTerm> enters through the 
        <DefTerm term="MCU">MCU</DefTerm> channel, triggering 
        <DefTerm term="Class_I">Class I</DefTerm> pearling.
      </p>
      
      {/* Related panels are auto-computed */}
      <div>
        <h3>Related Panels:</h3>
        {relatedPanels.map(p => (
          <div key={p.panelId}>
            Panel {p.panelId}: {p.panel.name} — {p.reason}
          </div>
        ))}
      </div>
    </div>
  )
}
```

## That's it!

The knowledge graph automatically:
- Connects your panel to related panels
- Generates "Why This Matters" for all terms
- Creates the connection graph visualization
- Updates all cross-references

No hardcoding needed! 🎉
EOF

# =============================================================================
# Index for hooks
# =============================================================================
cat > ~/mito-pearling-viz/src/hooks/index.js << 'EOF'
export { useKnowledgeGraph } from './useKnowledgeGraph'
export { usePanelContext } from './usePanelContext'
export { usePanelRegistration } from './usePanelRegistration'
EOF

echo "✅ Created panel registration system:"
echo "   - useKnowledgeGraph.js (main graph access)"
echo "   - usePanelContext.js (panel-specific context)"
echo "   - usePanelRegistration.js (new panel registration)"
echo "   - EXAMPLE_NEW_PANEL.md (documentation)"
echo "   - index.js (exports)"
