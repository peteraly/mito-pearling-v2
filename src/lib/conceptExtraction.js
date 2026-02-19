// Concept Extraction Module
// Phase 8: Automatically extract scientific concepts from papers
// Uses pattern matching and NLP-like heuristics

import {
  ConceptTypes,
  RelationshipTypes,
  createConcept,
  createRelationship,
  getGlobalGraph
} from './knowledgeGraph';

/**
 * Scientific domain patterns for concept extraction
 */
const DOMAIN_PATTERNS = {
  biology: {
    entities: [
      // Proteins and genes
      /\b([A-Z][A-Z0-9]{2,}[a-z]?)\b/g,  // Gene names like MICOS, DRP1
      /\b([A-Z][a-z]+(?:in|ase|ose|ide|ate))\b/g,  // Protein names
      // Organelles and structures
      /\b(mitochondri[ao]n?|endoplasmic reticulum|golgi|nucleus|cytoplasm|membrane|cristae?)\b/gi,
      // Molecules
      /\b(ATP|ADP|GTP|GDP|NAD\+?|NADH|calcium|Ca2?\+?|potassium|K\+|sodium|Na\+)\b/gi,
    ],
    processes: [
      /\b(fission|fusion|pearling|apoptosis|autophagy|mitophagy|phosphorylation|dephosphorylation)\b/gi,
      /\b(transcription|translation|replication|signaling|transport|metabolism)\b/gi,
      /\b(oxidative phosphorylation|electron transport|glycolysis|TCA cycle)\b/gi,
    ],
    methods: [
      /\b(microscopy|spectroscopy|chromatography|electrophoresis|blotting|PCR|qPCR)\b/gi,
      /\b(immunofluorescence|confocal|electron microscopy|AFM|atomic force)\b/gi,
      /\b(CRISPR|knockdown|knockout|overexpression|transfection)\b/gi,
    ]
  },
  neuroscience: {
    entities: [
      /\b(neuron|synapse|axon|dendrite|glia|astrocyte|microglia|oligodendrocyte)\b/gi,
      /\b(dopamine|serotonin|glutamate|GABA|acetylcholine|norepinephrine)\b/gi,
      /\b(hippocampus|cortex|amygdala|striatum|cerebellum|thalamus)\b/gi,
    ],
    processes: [
      /\b(LTP|LTD|synaptic plasticity|potentiation|depression|learning|memory)\b/gi,
      /\b(action potential|depolarization|hyperpolarization|neurotransmission)\b/gi,
    ]
  },
  chemistry: {
    entities: [
      /\b([A-Z][a-z]?(?:\d+)?(?:[+-])?)\b/g,  // Chemical formulas
      /\b(molecule|compound|reagent|catalyst|substrate|product)\b/gi,
    ],
    processes: [
      /\b(reaction|synthesis|catalysis|oxidation|reduction|hydrolysis)\b/gi,
    ]
  }
};

/**
 * Relationship indicator patterns
 */
const RELATIONSHIP_PATTERNS = [
  { pattern: /(\w+)\s+(?:causes?|induces?|triggers?|leads? to)\s+(\w+)/gi, type: RelationshipTypes.CAUSES },
  { pattern: /(\w+)\s+(?:inhibits?|blocks?|prevents?|suppresses?)\s+(\w+)/gi, type: RelationshipTypes.INHIBITS },
  { pattern: /(\w+)\s+(?:activates?|stimulates?|promotes?|enhances?)\s+(\w+)/gi, type: RelationshipTypes.ACTIVATES },
  { pattern: /(\w+)\s+(?:regulates?|controls?|modulates?)\s+(\w+)/gi, type: RelationshipTypes.REGULATES },
  { pattern: /(\w+)\s+(?:localizes? to|found in|present in|located in)\s+(\w+)/gi, type: RelationshipTypes.LOCALIZES_TO },
  { pattern: /(\w+)\s+(?:is part of|component of|subunit of)\s+(\w+)/gi, type: RelationshipTypes.PART_OF },
  { pattern: /(\w+)\s+(?:interacts? with|binds? to|associates? with)\s+(\w+)/gi, type: RelationshipTypes.INTERACTS_WITH },
  { pattern: /(\w+)\s+(?:produces?|generates?|creates?|forms?)\s+(\w+)/gi, type: RelationshipTypes.PRODUCES },
  { pattern: /(\w+)\s+(?:requires?|needs?|depends? on)\s+(\w+)/gi, type: RelationshipTypes.REQUIRES },
];

/**
 * Extract concepts from text
 */
export function extractConcepts(text, options = {}) {
  const {
    domain = 'biology',
    paperId = null,
    minConfidence = 0.5
  } = options;

  const concepts = new Map();
  const patterns = DOMAIN_PATTERNS[domain] || DOMAIN_PATTERNS.biology;

  // Extract entities
  if (patterns.entities) {
    for (const pattern of patterns.entities) {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        const name = match[1] || match[0];
        if (isValidConcept(name)) {
          addOrUpdateConcept(concepts, name, ConceptTypes.ENTITY, paperId);
        }
      }
    }
  }

  // Extract processes
  if (patterns.processes) {
    for (const pattern of patterns.processes) {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        const name = match[1] || match[0];
        if (isValidConcept(name)) {
          addOrUpdateConcept(concepts, name, ConceptTypes.PROCESS, paperId);
        }
      }
    }
  }

  // Extract methods
  if (patterns.methods) {
    for (const pattern of patterns.methods) {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        const name = match[1] || match[0];
        if (isValidConcept(name)) {
          addOrUpdateConcept(concepts, name, ConceptTypes.METHOD, paperId);
        }
      }
    }
  }

  // Calculate confidence based on frequency
  const results = Array.from(concepts.values()).map(c => ({
    ...c,
    confidence: Math.min(1, c.frequency / 10) // More mentions = higher confidence
  })).filter(c => c.confidence >= minConfidence);

  return results;
}

/**
 * Check if a string is a valid concept
 */
function isValidConcept(name) {
  if (!name || name.length < 2 || name.length > 50) return false;

  // Filter out common words
  const stopWords = new Set([
    'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
    'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have',
    'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
    'may', 'might', 'must', 'this', 'that', 'these', 'those', 'it', 'its',
    'we', 'our', 'they', 'their', 'fig', 'figure', 'table', 'data', 'results'
  ]);

  return !stopWords.has(name.toLowerCase());
}

/**
 * Add or update concept in map
 */
function addOrUpdateConcept(concepts, name, type, paperId) {
  const normalized = name.toLowerCase().trim();
  const existing = concepts.get(normalized);

  if (existing) {
    existing.frequency++;
    if (paperId && !existing.papers.includes(paperId)) {
      existing.papers.push(paperId);
    }
  } else {
    concepts.set(normalized, {
      name: capitalizeFirst(name),
      type,
      frequency: 1,
      papers: paperId ? [paperId] : []
    });
  }
}

/**
 * Capitalize first letter
 */
function capitalizeFirst(str) {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Extract relationships from text
 */
export function extractRelationships(text, concepts, options = {}) {
  const { paperId = null } = options;
  const relationships = [];
  const conceptNames = new Set(concepts.map(c => c.name.toLowerCase()));

  for (const { pattern, type } of RELATIONSHIP_PATTERNS) {
    const matches = text.matchAll(pattern);

    for (const match of matches) {
      const source = match[1]?.toLowerCase();
      const target = match[2]?.toLowerCase();

      // Only create relationship if both concepts exist
      if (conceptNames.has(source) && conceptNames.has(target) && source !== target) {
        relationships.push({
          source: source,
          target: target,
          type,
          evidence: [{
            paperId,
            quote: match[0],
            context: extractContext(text, match.index)
          }]
        });
      }
    }
  }

  return relationships;
}

/**
 * Extract context around a match
 */
function extractContext(text, index, windowSize = 100) {
  const start = Math.max(0, index - windowSize);
  const end = Math.min(text.length, index + windowSize);
  return text.substring(start, end);
}

/**
 * Process a paper and add to knowledge graph
 */
export function processPaperForKnowledgeGraph(extractedContent, options = {}) {
  const {
    paperId = `paper-${Date.now()}`,
    domain = 'biology'
  } = options;

  const graph = getGlobalGraph();
  const text = extractedContent.content || '';
  const title = extractedContent.title || 'Untitled';

  // Extract concepts
  const concepts = extractConcepts(text, { domain, paperId });

  // Add concepts to graph
  const addedConcepts = concepts.map(c => {
    return graph.addConcept(createConcept({
      name: c.name,
      type: c.type,
      papers: [paperId],
      confidence: c.confidence,
      metadata: { frequency: c.frequency }
    }));
  });

  // Extract and add relationships
  const relationships = extractRelationships(text, concepts, { paperId });

  const addedRelationships = relationships.map(r => {
    const sourceConcept = graph.findConceptByName(r.source);
    const targetConcept = graph.findConceptByName(r.target);

    if (sourceConcept && targetConcept) {
      return graph.addRelationship(createRelationship({
        source: sourceConcept.id,
        target: targetConcept.id,
        type: r.type,
        evidence: r.evidence
      }));
    }
    return null;
  }).filter(Boolean);

  return {
    paperId,
    title,
    conceptsAdded: addedConcepts.length,
    relationshipsAdded: addedRelationships.length,
    concepts: addedConcepts,
    relationships: addedRelationships
  };
}

/**
 * Find related papers through shared concepts
 */
export function findRelatedPapers(paperId, minSharedConcepts = 2) {
  const graph = getGlobalGraph();
  const paperConcepts = graph.getConceptsForPaper(paperId);
  const relatedPapers = new Map();

  for (const concept of paperConcepts) {
    for (const otherPaperId of concept.papers) {
      if (otherPaperId !== paperId) {
        const current = relatedPapers.get(otherPaperId) || { count: 0, concepts: [] };
        current.count++;
        current.concepts.push(concept.name);
        relatedPapers.set(otherPaperId, current);
      }
    }
  }

  return Array.from(relatedPapers.entries())
    .filter(([, data]) => data.count >= minSharedConcepts)
    .sort((a, b) => b[1].count - a[1].count)
    .map(([id, data]) => ({
      paperId: id,
      sharedConcepts: data.count,
      conceptNames: data.concepts
    }));
}

/**
 * Get concept suggestions based on context
 */
export function getConceptSuggestions(partialText, limit = 10) {
  const graph = getGlobalGraph();
  const normalized = partialText.toLowerCase().trim();

  const matches = [];
  for (const concept of graph.concepts.values()) {
    const name = concept.name.toLowerCase();
    if (name.includes(normalized) || concept.aliases.some(a => a.toLowerCase().includes(normalized))) {
      matches.push({
        ...concept,
        score: name.startsWith(normalized) ? 2 : 1
      });
    }
  }

  return matches
    .sort((a, b) => b.score - a.score || b.papers.length - a.papers.length)
    .slice(0, limit);
}

export default {
  extractConcepts,
  extractRelationships,
  processPaperForKnowledgeGraph,
  findRelatedPapers,
  getConceptSuggestions,
  DOMAIN_PATTERNS
};
