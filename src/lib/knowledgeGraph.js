// Knowledge Graph Module
// Phase 8: Cross-paper concept linking and relationship mapping
// Enables discovery of connections between scientific concepts across papers

/**
 * Concept types in the knowledge graph
 */
export const ConceptTypes = {
  ENTITY: 'entity',           // Proteins, genes, molecules, organisms
  PROCESS: 'process',         // Biological processes, reactions
  PROPERTY: 'property',       // Measurements, characteristics
  METHOD: 'method',           // Techniques, assays, protocols
  FINDING: 'finding',         // Results, conclusions
  DISEASE: 'disease',         // Conditions, disorders
  LOCATION: 'location',       // Cellular compartments, tissues
  CONDITION: 'condition'      // Experimental conditions
};

/**
 * Relationship types between concepts
 */
export const RelationshipTypes = {
  CAUSES: 'causes',
  INHIBITS: 'inhibits',
  ACTIVATES: 'activates',
  REGULATES: 'regulates',
  LOCALIZES_TO: 'localizes_to',
  PART_OF: 'part_of',
  INTERACTS_WITH: 'interacts_with',
  MEASURED_BY: 'measured_by',
  ASSOCIATED_WITH: 'associated_with',
  PRECEDES: 'precedes',
  PRODUCES: 'produces',
  REQUIRES: 'requires'
};

/**
 * Create a new concept node
 */
export function createConcept({
  id,
  name,
  type = ConceptTypes.ENTITY,
  aliases = [],
  description = '',
  papers = [],
  confidence = 1.0,
  metadata = {}
}) {
  return {
    id: id || generateConceptId(name),
    name,
    type,
    aliases,
    description,
    papers,        // Array of paper IDs where this concept appears
    confidence,
    metadata,
    createdAt: new Date().toISOString()
  };
}

/**
 * Create a relationship between concepts
 */
export function createRelationship({
  source,
  target,
  type = RelationshipTypes.ASSOCIATED_WITH,
  strength = 1.0,
  evidence = [],
  bidirectional = false
}) {
  return {
    id: `${source}-${type}-${target}`,
    source,
    target,
    type,
    strength,      // 0-1 confidence/importance
    evidence,      // Array of { paperId, quote, page }
    bidirectional,
    createdAt: new Date().toISOString()
  };
}

/**
 * Generate concept ID from name
 */
function generateConceptId(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Knowledge Graph class
 */
export class KnowledgeGraph {
  constructor() {
    this.concepts = new Map();      // id -> concept
    this.relationships = new Map(); // id -> relationship
    this.paperIndex = new Map();    // paperId -> Set of concept IDs
    this.nameIndex = new Map();     // normalized name -> concept ID
  }

  /**
   * Add a concept to the graph
   */
  addConcept(concept) {
    const existing = this.findConceptByName(concept.name);
    if (existing) {
      // Merge with existing concept
      return this.mergeConcepts(existing, concept);
    }

    this.concepts.set(concept.id, concept);
    this.indexConcept(concept);
    return concept;
  }

  /**
   * Index a concept for fast lookup
   */
  indexConcept(concept) {
    // Index by normalized name
    const normalizedName = this.normalizeName(concept.name);
    this.nameIndex.set(normalizedName, concept.id);

    // Index aliases
    concept.aliases.forEach(alias => {
      this.nameIndex.set(this.normalizeName(alias), concept.id);
    });

    // Index by paper
    concept.papers.forEach(paperId => {
      if (!this.paperIndex.has(paperId)) {
        this.paperIndex.set(paperId, new Set());
      }
      this.paperIndex.get(paperId).add(concept.id);
    });
  }

  /**
   * Normalize name for matching
   */
  normalizeName(name) {
    return name.toLowerCase().trim().replace(/\s+/g, ' ');
  }

  /**
   * Find concept by name or alias
   */
  findConceptByName(name) {
    const normalized = this.normalizeName(name);
    const id = this.nameIndex.get(normalized);
    return id ? this.concepts.get(id) : null;
  }

  /**
   * Merge two concepts
   */
  mergeConcepts(existing, newConcept) {
    const merged = {
      ...existing,
      aliases: [...new Set([...existing.aliases, ...newConcept.aliases, newConcept.name])],
      papers: [...new Set([...existing.papers, ...newConcept.papers])],
      confidence: Math.max(existing.confidence, newConcept.confidence),
      description: existing.description || newConcept.description,
      metadata: { ...existing.metadata, ...newConcept.metadata }
    };

    this.concepts.set(existing.id, merged);
    this.indexConcept(merged);
    return merged;
  }

  /**
   * Add a relationship
   */
  addRelationship(relationship) {
    // Validate source and target exist
    if (!this.concepts.has(relationship.source)) {
      console.warn(`Source concept not found: ${relationship.source}`);
      return null;
    }
    if (!this.concepts.has(relationship.target)) {
      console.warn(`Target concept not found: ${relationship.target}`);
      return null;
    }

    // Check for existing relationship
    const existing = this.relationships.get(relationship.id);
    if (existing) {
      // Merge evidence
      return this.mergeRelationships(existing, relationship);
    }

    this.relationships.set(relationship.id, relationship);
    return relationship;
  }

  /**
   * Merge relationships
   */
  mergeRelationships(existing, newRel) {
    const merged = {
      ...existing,
      strength: Math.max(existing.strength, newRel.strength),
      evidence: [...existing.evidence, ...newRel.evidence]
    };
    this.relationships.set(existing.id, merged);
    return merged;
  }

  /**
   * Get all concepts for a paper
   */
  getConceptsForPaper(paperId) {
    const conceptIds = this.paperIndex.get(paperId) || new Set();
    return Array.from(conceptIds).map(id => this.concepts.get(id));
  }

  /**
   * Get relationships for a concept
   */
  getRelationshipsForConcept(conceptId) {
    return Array.from(this.relationships.values()).filter(
      rel => rel.source === conceptId || rel.target === conceptId
    );
  }

  /**
   * Get connected concepts (neighbors)
   */
  getConnectedConcepts(conceptId, depth = 1) {
    const visited = new Set([conceptId]);
    const result = [];
    let currentLevel = [conceptId];

    for (let d = 0; d < depth; d++) {
      const nextLevel = [];

      for (const id of currentLevel) {
        const relationships = this.getRelationshipsForConcept(id);

        for (const rel of relationships) {
          const neighborId = rel.source === id ? rel.target : rel.source;

          if (!visited.has(neighborId)) {
            visited.add(neighborId);
            nextLevel.push(neighborId);
            result.push({
              concept: this.concepts.get(neighborId),
              relationship: rel,
              distance: d + 1
            });
          }
        }
      }

      currentLevel = nextLevel;
    }

    return result;
  }

  /**
   * Find path between two concepts
   */
  findPath(sourceId, targetId, maxDepth = 5) {
    if (sourceId === targetId) return [sourceId];

    const visited = new Set([sourceId]);
    const queue = [[sourceId]];

    while (queue.length > 0) {
      const path = queue.shift();
      const current = path[path.length - 1];

      if (path.length > maxDepth) continue;

      const relationships = this.getRelationshipsForConcept(current);

      for (const rel of relationships) {
        const neighborId = rel.source === current ? rel.target : rel.source;

        if (neighborId === targetId) {
          return [...path, neighborId];
        }

        if (!visited.has(neighborId)) {
          visited.add(neighborId);
          queue.push([...path, neighborId]);
        }
      }
    }

    return null; // No path found
  }

  /**
   * Find common concepts between papers
   */
  findCommonConcepts(paperId1, paperId2) {
    const concepts1 = this.paperIndex.get(paperId1) || new Set();
    const concepts2 = this.paperIndex.get(paperId2) || new Set();

    const common = new Set([...concepts1].filter(x => concepts2.has(x)));
    return Array.from(common).map(id => this.concepts.get(id));
  }

  /**
   * Get graph statistics
   */
  getStatistics() {
    const conceptsByType = {};
    for (const concept of this.concepts.values()) {
      conceptsByType[concept.type] = (conceptsByType[concept.type] || 0) + 1;
    }

    const relationshipsByType = {};
    for (const rel of this.relationships.values()) {
      relationshipsByType[rel.type] = (relationshipsByType[rel.type] || 0) + 1;
    }

    return {
      totalConcepts: this.concepts.size,
      totalRelationships: this.relationships.size,
      totalPapers: this.paperIndex.size,
      conceptsByType,
      relationshipsByType,
      avgRelationshipsPerConcept: this.relationships.size / Math.max(1, this.concepts.size)
    };
  }

  /**
   * Export graph to JSON
   */
  toJSON() {
    return {
      concepts: Array.from(this.concepts.values()),
      relationships: Array.from(this.relationships.values()),
      statistics: this.getStatistics()
    };
  }

  /**
   * Import graph from JSON
   */
  static fromJSON(data) {
    const graph = new KnowledgeGraph();

    for (const concept of data.concepts || []) {
      graph.addConcept(concept);
    }

    for (const rel of data.relationships || []) {
      graph.addRelationship(rel);
    }

    return graph;
  }

  /**
   * Convert to visualization format (for D3, etc.)
   */
  toVisualizationFormat() {
    const nodes = Array.from(this.concepts.values()).map(c => ({
      id: c.id,
      label: c.name,
      type: c.type,
      size: c.papers.length,
      confidence: c.confidence
    }));

    const links = Array.from(this.relationships.values()).map(r => ({
      source: r.source,
      target: r.target,
      type: r.type,
      strength: r.strength
    }));

    return { nodes, links };
  }
}

/**
 * Global knowledge graph instance
 */
let globalGraph = null;

export function getGlobalGraph() {
  if (!globalGraph) {
    globalGraph = new KnowledgeGraph();
  }
  return globalGraph;
}

export function setGlobalGraph(graph) {
  globalGraph = graph;
}

export default {
  ConceptTypes,
  RelationshipTypes,
  createConcept,
  createRelationship,
  KnowledgeGraph,
  getGlobalGraph,
  setGlobalGraph
};
