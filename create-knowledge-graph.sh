#!/bin/bash

cat > ~/mito-pearling-viz/src/knowledge/KnowledgeGraph.js << 'EOF'
// =============================================================================
// KNOWLEDGE GRAPH - Algorithmic engine for "Why This Matters"
// =============================================================================
//
// This class computes ALL connections, context, and relationships dynamically.
// No hardcoded explanations — everything is derived from the data structure.
//
// Usage:
//   const graph = new KnowledgeGraph()
//   const context = graph.getWhyThisMatters('kappa', 9)  // term, panelId
// =============================================================================

import { 
  TERMS, 
  PANELS, 
  EQUATIONS, 
  FIGURES,
  TermCategories,
  RelationshipTypes 
} from './knowledgeData.js'

class KnowledgeGraph {
  constructor() {
    this.nodes = new Map()
    this.edges = []
    this.panelIndex = new Map()
    this.termIndex = new Map()
    
    // Build the graph
    this.initialize()
  }
  
  // ===========================================================================
  // INITIALIZATION
  // ===========================================================================
  
  initialize() {
    // Add all terms as nodes
    Object.values(TERMS).forEach(term => {
      this.addNode({
        ...term,
        nodeType: 'term',
      })
      this.termIndex.set(term.id, term)
    })
    
    // Add all panels as nodes
    PANELS.forEach(panel => {
      this.addNode({
        ...panel,
        nodeType: 'panel',
        nodeId: `panel_${panel.id}`,
      })
      this.panelIndex.set(panel.id, panel)
    })
    
    // Add equations as nodes
    Object.values(EQUATIONS).forEach(eq => {
      this.addNode({
        ...eq,
        nodeType: 'equation',
      })
    })
    
    // Build all connections algorithmically
    this.buildConnections()
  }
  
  addNode(node) {
    const id = node.nodeId || node.id
    this.nodes.set(id, node)
  }
  
  addEdge(from, to, relationship, metadata = {}) {
    this.edges.push({
      from,
      to,
      relationship,
      ...metadata,
    })
  }
  
  // ===========================================================================
  // CONNECTION BUILDING ALGORITHMS
  // ===========================================================================
  
  buildConnections() {
    this.connectPanelsToTerms()
    this.connectTermsToEquations()
    this.connectMeasurementsToMethods()
    this.connectProteinsToPathways()
    this.connectPanelsToPanels()
    this.connectKnockoutsToEffects()
  }
  
  // Algorithm 1: Connect panels to their terms
  connectPanelsToTerms() {
    PANELS.forEach(panel => {
      panel.terms.forEach(termId => {
        if (TERMS[termId]) {
          this.addEdge(`panel_${panel.id}`, termId, RelationshipTypes.DISCUSSES)
          this.addEdge(termId, `panel_${panel.id}`, RelationshipTypes.DISCUSSED_IN)
        }
      })
    })
  }
  
  // Algorithm 2: Connect terms to equations they appear in
  connectTermsToEquations() {
    Object.values(EQUATIONS).forEach(eq => {
      if (eq.variables) {
        Object.keys(eq.variables).forEach(varName => {
          // Find term that matches this variable
          const term = this.findTermByAlias(varName)
          if (term) {
            this.addEdge(term.id, eq.id, RelationshipTypes.VARIABLE_IN, {
              position: eq.variables[varName].position,
            })
            this.addEdge(eq.id, term.id, RelationshipTypes.HAS_VARIABLE)
          }
        })
      }
    })
  }
  
  // Algorithm 3: Connect measurement methods to what they measure
  connectMeasurementsToMethods() {
    Object.values(TERMS).forEach(term => {
      // If term has 'measures' property (it's a method)
      if (term.measures) {
        term.measures.forEach(measuredId => {
          if (TERMS[measuredId]) {
            this.addEdge(term.id, measuredId, RelationshipTypes.MEASURES)
            this.addEdge(measuredId, term.id, RelationshipTypes.MEASURED_BY)
          }
        })
      }
      
      // If term has 'measuredBy' property
      if (term.measuredBy) {
        term.measuredBy.forEach(methodId => {
          if (TERMS[methodId]) {
            this.addEdge(methodId, term.id, RelationshipTypes.MEASURES)
            this.addEdge(term.id, methodId, RelationshipTypes.MEASURED_BY)
          }
        })
      }
    })
    
    // Connect panels that measure variables to the equation
    PANELS.forEach(panel => {
      if (panel.measuresVariables) {
        panel.measuresVariables.forEach(varId => {
          // Find equation containing this variable
          Object.values(EQUATIONS).forEach(eq => {
            if (eq.variables && eq.variables[varId]) {
              this.addEdge(`panel_${panel.id}`, eq.id, RelationshipTypes.VALIDATES)
              this.addEdge(eq.id, `panel_${panel.id}`, RelationshipTypes.VALIDATED_BY)
            }
          })
        })
      }
    })
  }
  
  // Algorithm 4: Connect proteins to their pathways
  connectProteinsToPathways() {
    Object.values(TERMS).forEach(term => {
      if (term.pathway && TERMS[term.pathway]) {
        this.addEdge(term.id, term.pathway, RelationshipTypes.PART_OF)
        this.addEdge(term.pathway, term.id, RelationshipTypes.CONTAINS)
      }
      
      if (term.requires) {
        term.requires.forEach(reqId => {
          if (TERMS[reqId]) {
            this.addEdge(term.id, reqId, RelationshipTypes.REQUIRES)
            this.addEdge(reqId, term.id, RelationshipTypes.REQUIRED_BY)
          }
        })
      }
    })
  }
  
  // Algorithm 5: Connect related panels
  connectPanelsToPanels() {
    PANELS.forEach(panelA => {
      PANELS.forEach(panelB => {
        if (panelA.id >= panelB.id) return  // Avoid duplicates
        
        const strength = this.calculatePanelRelatedness(panelA, panelB)
        
        if (strength > 0.2) {
          this.addEdge(`panel_${panelA.id}`, `panel_${panelB.id}`, RelationshipTypes.CONNECTS_TO, {
            strength,
            reason: this.generateConnectionReason(panelA, panelB),
          })
          this.addEdge(`panel_${panelB.id}`, `panel_${panelA.id}`, RelationshipTypes.CONNECTS_TO, {
            strength,
            reason: this.generateConnectionReason(panelB, panelA),
          })
        }
      })
    })
  }
  
  // Algorithm 6: Connect knockouts to their effects
  connectKnockoutsToEffects() {
    Object.values(TERMS).forEach(term => {
      if (term.knockoutEffect) {
        // Parse effect to find what it blocks
        if (term.knockoutEffect.includes('Class I')) {
          this.addEdge(term.id, 'Class_I', RelationshipTypes.BLOCKS)
        }
        if (term.knockoutEffect.includes('Class II')) {
          this.addEdge(term.id, 'Class_II', RelationshipTypes.BLOCKS)
        }
        if (term.knockoutEffect.includes('fission')) {
          this.addEdge(term.id, 'fission', RelationshipTypes.BLOCKS)
        }
      }
    })
  }
  
  // ===========================================================================
  // RELATEDNESS CALCULATIONS
  // ===========================================================================
  
  calculatePanelRelatedness(panelA, panelB) {
    let score = 0
    
    // Shared terms (most important)
    const sharedTerms = panelA.terms.filter(t => panelB.terms.includes(t))
    score += sharedTerms.length * 0.08
    
    // Shared pathways
    if (panelA.pathways && panelB.pathways) {
      const sharedPathways = panelA.pathways.filter(p => panelB.pathways.includes(p))
      score += sharedPathways.length * 0.15
    }
    
    // Measurement → Equation validation
    if (panelA.measuresVariables && panelB.equation) {
      const eq = EQUATIONS[panelB.equation]
      if (eq && eq.variables) {
        const measured = panelA.measuresVariables.filter(v => eq.variables[v])
        score += measured.length * 0.3
      }
    }
    if (panelB.measuresVariables && panelA.equation) {
      const eq = EQUATIONS[panelA.equation]
      if (eq && eq.variables) {
        const measured = panelB.measuresVariables.filter(v => eq.variables[v])
        score += measured.length * 0.3
      }
    }
    
    // Introduction → usage relationship
    if (panelA.introduces && panelB.terms) {
      const introduced = panelA.introduces.filter(t => panelB.terms.includes(t))
      score += introduced.length * 0.2
    }
    
    // Same experiment type (weaker connection)
    if (panelA.experimentType === panelB.experimentType) {
      score += 0.05
    }
    
    return Math.min(score, 1)
  }
  
  generateConnectionReason(panelA, panelB) {
    const reasons = []
    
    // Shared terms
    const sharedTerms = panelA.terms.filter(t => panelB.terms.includes(t))
    if (sharedTerms.length > 0) {
      const termNames = sharedTerms.slice(0, 3).map(t => TERMS[t]?.name || t)
      reasons.push(`Both discuss ${termNames.join(', ')}`)
    }
    
    // Measurement validates equation
    if (panelA.measuresVariables && panelB.equation) {
      const eq = EQUATIONS[panelB.equation]
      if (eq) {
        reasons.push(`${panelA.name} measures variables in ${panelB.name}'s equation`)
      }
    }
    
    // Introduces concept used by other
    if (panelA.introduces) {
      const introduced = panelA.introduces.filter(t => panelB.terms.includes(t))
      if (introduced.length > 0) {
        reasons.push(`${panelA.name} introduces concepts used in ${panelB.name}`)
      }
    }
    
    return reasons.join('; ') || 'Related topics'
  }
  
  // ===========================================================================
  // QUERY METHODS
  // ===========================================================================
  
  findTermByAlias(alias) {
    const lowerAlias = alias.toLowerCase()
    return Object.values(TERMS).find(term => 
      term.id.toLowerCase() === lowerAlias ||
      term.name.toLowerCase() === lowerAlias ||
      term.aliases?.some(a => a.toLowerCase() === lowerAlias)
    )
  }
  
  getNode(id) {
    return this.nodes.get(id)
  }
  
  getEdgesFrom(nodeId) {
    return this.edges.filter(e => e.from === nodeId)
  }
  
  getEdgesTo(nodeId) {
    return this.edges.filter(e => e.to === nodeId)
  }
  
  getRelatedPanels(panelId) {
    const edges = this.getEdgesFrom(`panel_${panelId}`)
      .filter(e => e.relationship === RelationshipTypes.CONNECTS_TO)
      .sort((a, b) => (b.strength || 0) - (a.strength || 0))
    
    return edges.map(e => ({
      panelId: parseInt(e.to.replace('panel_', '')),
      panel: this.panelIndex.get(parseInt(e.to.replace('panel_', ''))),
      strength: e.strength,
      reason: e.reason,
    }))
  }
  
  getPanelsDiscussingTerm(termId) {
    return this.getEdgesTo(termId)
      .filter(e => e.relationship === RelationshipTypes.DISCUSSES)
      .map(e => {
        const panelId = parseInt(e.from.replace('panel_', ''))
        return this.panelIndex.get(panelId)
      })
      .filter(Boolean)
  }
  
  // ===========================================================================
  // WHY THIS MATTERS - Main API
  // ===========================================================================
  
  getWhyThisMatters(termId, currentPanelId) {
    const term = TERMS[termId]
    if (!term) return null
    
    const currentPanel = this.panelIndex.get(currentPanelId)
    
    return {
      // Layer 1: Definition
      definition: this.generateDefinition(term),
      
      // Layer 2: Context (why it matters in THIS panel)
      context: this.generateContext(term, currentPanel),
      
      // Layer 3: Connections (related panels)
      connections: this.generateConnections(term, currentPanelId),
      
      // Layer 4: Equation role (if applicable)
      equationRole: this.getEquationRole(term),
      
      // Metadata
      term: term,
      category: term.category,
      keyValue: term.typicalValue,
    }
  }
  
  // ---------------------------------------------------------------------------
  // Layer 1: Definition
  // ---------------------------------------------------------------------------
  
  generateDefinition(term) {
    let def = term.definition
    
    // Enhance with typical value if available
    if (term.typicalValue) {
      def += ` Typical value: ${term.typicalValue}.`
    }
    
    return def
  }
  
  // ---------------------------------------------------------------------------
  // Layer 2: Context (Algorithmic!)
  // ---------------------------------------------------------------------------
  
  generateContext(term, currentPanel) {
    if (!currentPanel) return term.definition
    
    const contexts = []
    
    // Check if this panel measures the term
    if (currentPanel.measures?.includes(term.id)) {
      contexts.push(`This panel directly measures ${term.name}.`)
    }
    
    // Check if this panel measures a variable that includes this term
    if (currentPanel.measuresVariables?.includes(term.id)) {
      contexts.push(
        `${term.name} is measured here and used in the pearling equation.`
      )
    }
    
    // Check if term is a variable in an equation this panel uses
    if (currentPanel.equation) {
      const eq = EQUATIONS[currentPanel.equation]
      if (eq?.variables?.[term.id]) {
        const position = eq.variables[term.id].position
        contexts.push(
          `${term.name} is a key variable (${position}) in the equation ${eq.formula}.`
        )
      }
    }
    
    // Check if term is required for a pathway this panel discusses
    if (term.pathway && currentPanel.pathways?.includes(term.pathway)) {
      contexts.push(
        `Required for ${term.pathway} pearling pathway.`
      )
    }
    
    // Check if knockout effect is relevant
    if (term.knockoutEffect && currentPanel.experimentType === 'knockout') {
      contexts.push(
        `Knockout effect: ${term.knockoutEffect}`
      )
    }
    
    // Check measurement relationship
    const measuredBy = this.getEdgesTo(term.id)
      .filter(e => e.relationship === RelationshipTypes.MEASURES)
    if (measuredBy.length > 0) {
      const methods = measuredBy.map(e => TERMS[e.from]?.name || e.from)
      contexts.push(`Measured by: ${methods.join(', ')}`)
    }
    
    // Fallback: category-based context
    if (contexts.length === 0) {
      contexts.push(this.getCategoryContext(term))
    }
    
    return contexts.join(' ')
  }
  
  getCategoryContext(term) {
    const templates = {
      [TermCategories.MEASUREMENT]: 
        `${term.name} is a quantitative parameter in the pearling model.`,
      [TermCategories.METHOD]:
        `${term.name} is an experimental technique used to study pearling.`,
      [TermCategories.PROTEIN]:
        `${term.name} is a protein involved in mitochondrial dynamics.`,
      [TermCategories.STRUCTURE]:
        `${term.name} is a structural component of mitochondria.`,
      [TermCategories.PROCESS]:
        `${term.name} is a cellular process related to mitochondrial morphology.`,
      [TermCategories.PATHWAY]:
        `${term.name} is one of the pearling pathways identified in the study.`,
      [TermCategories.PHYSICS]:
        `${term.name} is a physical principle underlying the pearling phenomenon.`,
      [TermCategories.CELL]:
        `${term.name} is a cell type used in the experiments.`,
    }
    
    return templates[term.category] || term.definition
  }
  
  // ---------------------------------------------------------------------------
  // Layer 3: Connections (Algorithmic!)
  // ---------------------------------------------------------------------------
  
  generateConnections(term, excludePanelId) {
    // Find all panels that discuss this term
    const panels = this.getPanelsDiscussingTerm(term.id)
      .filter(p => p.id !== excludePanelId)
    
    return panels.map(panel => ({
      panelId: panel.id,
      panelName: panel.name,
      relationship: this.describePanelTermRelationship(term, panel),
      relevance: this.calculateTermPanelRelevance(term, panel),
    }))
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, 5)  // Top 5 related panels
  }
  
  describePanelTermRelationship(term, panel) {
    // Generate description algorithmically based on panel properties
    
    if (panel.introduces?.includes(term.id)) {
      return `Introduces ${term.name}`
    }
    
    if (panel.measures?.includes(term.id)) {
      return `Measures ${term.name} experimentally`
    }
    
    if (panel.measuresVariables?.includes(term.id)) {
      return `Provides ${term.name} value for equation`
    }
    
    if (panel.equation) {
      const eq = EQUATIONS[panel.equation]
      if (eq?.variables?.[term.id]) {
        return `Uses ${term.name} in ${eq.formula}`
      }
    }
    
    if (panel.pathways?.includes(term.id)) {
      return `Studies the ${term.name} pathway`
    }
    
    if (term.pathway && panel.pathways?.includes(term.pathway)) {
      return `Related: ${term.pathway} pathway`
    }
    
    // Knockout relationship
    if (panel.experimentType === 'knockout' && term.knockoutEffect) {
      return `Tests ${term.name} knockout effect`
    }
    
    return `Also discusses ${term.name}`
  }
  
  calculateTermPanelRelevance(term, panel) {
    let score = 0.5  // Base relevance
    
    if (panel.introduces?.includes(term.id)) score += 0.4
    if (panel.measures?.includes(term.id)) score += 0.3
    if (panel.measuresVariables?.includes(term.id)) score += 0.35
    if (panel.equation && EQUATIONS[panel.equation]?.variables?.[term.id]) score += 0.3
    if (panel.pathways?.includes(term.id)) score += 0.2
    if (term.pathway && panel.pathways?.includes(term.pathway)) score += 0.15
    
    return Math.min(score, 1)
  }
  
  // ---------------------------------------------------------------------------
  // Layer 4: Equation Role
  // ---------------------------------------------------------------------------
  
  getEquationRole(term) {
    const equationEdges = this.getEdgesFrom(term.id)
      .filter(e => e.relationship === RelationshipTypes.VARIABLE_IN)
    
    if (equationEdges.length === 0) return null
    
    return equationEdges.map(edge => {
      const eq = EQUATIONS[edge.to]
      return {
        equationId: edge.to,
        equation: eq,
        formula: eq?.formula,
        position: edge.position,
        description: this.describeEquationRole(term, eq, edge.position),
      }
    })
  }
  
  describeEquationRole(term, equation, position) {
    if (!equation) return null
    
    const positionDescriptions = {
      'left': `${term.name} appears on the left side of ${equation.formula}`,
      'numerator': `${term.name} is in the numerator — increasing it raises the threshold`,
      'denominator': `${term.name} is in the denominator — increasing it lowers the threshold`,
      'denominator_squared': `${term.name} is squared in the denominator — small changes have big effects`,
    }
    
    return positionDescriptions[position] || `${term.name} appears in ${equation.formula}`
  }
  
  // ===========================================================================
  // PANEL-SPECIFIC GLOSSARY GENERATION
  // ===========================================================================
  
  generateGlossaryForPanel(panelId) {
    const panel = this.panelIndex.get(panelId)
    if (!panel) return {}
    
    const glossary = {}
    
    panel.terms.forEach(termId => {
      const term = TERMS[termId]
      if (!term) return
      
      // Generate context-aware definition
      glossary[termId] = this.generatePanelSpecificDefinition(term, panel)
    })
    
    return glossary
  }
  
  generatePanelSpecificDefinition(term, panel) {
    let definition = term.definition
    
    // Add panel-specific context
    const context = this.generateContext(term, panel)
    if (context && context !== term.definition) {
      definition = `${term.definition} ${context}`
    }
    
    // Add equation reference if relevant
    const eqRole = this.getEquationRole(term)
    if (eqRole && eqRole.length > 0) {
      const eq = eqRole[0]
      definition += ` Used in: ${eq.formula}`
    }
    
    return definition
  }
  
  // ===========================================================================
  // VISUALIZATION DATA
  // ===========================================================================
  
  getConnectionGraphData(termId, panelId) {
    const term = TERMS[termId]
    if (!term) return null
    
    const connections = this.generateConnections(term, panelId)
    
    // Build nodes
    const nodes = [
      { id: termId, label: term.name, type: 'center', category: term.category },
      ...connections.map(c => ({
        id: `panel_${c.panelId}`,
        label: c.panelName,
        type: 'panel',
        relevance: c.relevance,
      }))
    ]
    
    // Build edges
    const edges = connections.map(c => ({
      from: termId,
      to: `panel_${c.panelId}`,
      label: c.relationship,
      strength: c.relevance,
    }))
    
    // Add equation nodes if relevant
    const eqRole = this.getEquationRole(term)
    if (eqRole) {
      eqRole.forEach(eq => {
        nodes.push({
          id: eq.equationId,
          label: eq.formula,
          type: 'equation',
        })
        edges.push({
          from: termId,
          to: eq.equationId,
          label: 'variable in',
          strength: 0.8,
        })
      })
    }
    
    return { nodes, edges }
  }
}

// Create singleton instance
const knowledgeGraph = new KnowledgeGraph()

export default knowledgeGraph
export { KnowledgeGraph }
EOF

echo "✅ Created knowledge/KnowledgeGraph.js"
echo "   - Algorithmic connection building"
echo "   - getWhyThisMatters() API"
echo "   - Panel-specific glossary generation"
echo "   - Connection graph visualization data"
