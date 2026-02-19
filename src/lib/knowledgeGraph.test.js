// Unit tests for knowledgeGraph.js
import { describe, it, expect, beforeEach } from 'vitest';
import {
  ConceptTypes,
  RelationshipTypes,
  createConcept,
  createRelationship,
  KnowledgeGraph,
  getGlobalGraph,
  setGlobalGraph
} from './knowledgeGraph';

describe('ConceptTypes', () => {
  it('should have all expected types', () => {
    expect(ConceptTypes.ENTITY).toBe('entity');
    expect(ConceptTypes.PROCESS).toBe('process');
    expect(ConceptTypes.PROPERTY).toBe('property');
    expect(ConceptTypes.METHOD).toBe('method');
    expect(ConceptTypes.FINDING).toBe('finding');
    expect(ConceptTypes.DISEASE).toBe('disease');
    expect(ConceptTypes.LOCATION).toBe('location');
    expect(ConceptTypes.CONDITION).toBe('condition');
  });
});

describe('RelationshipTypes', () => {
  it('should have all expected types', () => {
    expect(RelationshipTypes.CAUSES).toBe('causes');
    expect(RelationshipTypes.INHIBITS).toBe('inhibits');
    expect(RelationshipTypes.ACTIVATES).toBe('activates');
    expect(RelationshipTypes.INTERACTS_WITH).toBe('interacts_with');
  });
});

describe('createConcept', () => {
  it('should create a concept with required fields', () => {
    const concept = createConcept({
      name: 'Mitochondria',
      type: ConceptTypes.ENTITY
    });

    expect(concept.name).toBe('Mitochondria');
    expect(concept.type).toBe(ConceptTypes.ENTITY);
    expect(concept.id).toBe('mitochondria');
    expect(concept.aliases).toEqual([]);
    expect(concept.papers).toEqual([]);
    expect(concept.confidence).toBe(1.0);
  });

  it('should use custom id if provided', () => {
    const concept = createConcept({
      id: 'custom-id',
      name: 'Mitochondria'
    });

    expect(concept.id).toBe('custom-id');
  });

  it('should generate id from name with special characters', () => {
    const concept = createConcept({
      name: 'Ca2+ Ion Channel'
    });

    expect(concept.id).toBe('ca2-ion-channel');
  });

  it('should include metadata and aliases', () => {
    const concept = createConcept({
      name: 'DRP1',
      aliases: ['Drp1', 'dynamin-related protein 1'],
      metadata: { genId: 'GeneID:1234' }
    });

    expect(concept.aliases).toContain('Drp1');
    expect(concept.metadata.genId).toBe('GeneID:1234');
  });
});

describe('createRelationship', () => {
  it('should create a relationship with required fields', () => {
    const rel = createRelationship({
      source: 'calcium',
      target: 'pearling',
      type: RelationshipTypes.CAUSES
    });

    expect(rel.source).toBe('calcium');
    expect(rel.target).toBe('pearling');
    expect(rel.type).toBe(RelationshipTypes.CAUSES);
    expect(rel.id).toBe('calcium-causes-pearling');
    expect(rel.strength).toBe(1.0);
  });

  it('should include evidence array', () => {
    const rel = createRelationship({
      source: 'calcium',
      target: 'pearling',
      type: RelationshipTypes.CAUSES,
      evidence: [
        { paperId: 'paper-1', quote: 'Calcium induces pearling', page: 5 }
      ]
    });

    expect(rel.evidence).toHaveLength(1);
    expect(rel.evidence[0].paperId).toBe('paper-1');
  });
});

describe('KnowledgeGraph', () => {
  let graph;

  beforeEach(() => {
    graph = new KnowledgeGraph();
  });

  describe('addConcept', () => {
    it('should add a new concept', () => {
      const concept = createConcept({ name: 'Mitochondria' });
      graph.addConcept(concept);

      expect(graph.concepts.size).toBe(1);
      expect(graph.concepts.get('mitochondria')).toBeDefined();
    });

    it('should merge concepts with same name', () => {
      const concept1 = createConcept({
        name: 'Mitochondria',
        papers: ['paper-1']
      });
      const concept2 = createConcept({
        name: 'Mitochondria',
        papers: ['paper-2'],
        aliases: ['mito']
      });

      graph.addConcept(concept1);
      graph.addConcept(concept2);

      expect(graph.concepts.size).toBe(1);
      const merged = graph.concepts.get('mitochondria');
      expect(merged.papers).toContain('paper-1');
      expect(merged.papers).toContain('paper-2');
      expect(merged.aliases).toContain('mito');
    });

    it('should index concept by name and aliases', () => {
      const concept = createConcept({
        name: 'DRP1',
        aliases: ['Drp1', 'dynamin-related protein 1']
      });
      graph.addConcept(concept);

      expect(graph.findConceptByName('DRP1')).toBeDefined();
      expect(graph.findConceptByName('drp1')).toBeDefined();
      expect(graph.findConceptByName('dynamin-related protein 1')).toBeDefined();
    });
  });

  describe('addRelationship', () => {
    beforeEach(() => {
      graph.addConcept(createConcept({ name: 'Calcium' }));
      graph.addConcept(createConcept({ name: 'Pearling' }));
    });

    it('should add a valid relationship', () => {
      const rel = createRelationship({
        source: 'calcium',
        target: 'pearling',
        type: RelationshipTypes.CAUSES
      });
      graph.addRelationship(rel);

      expect(graph.relationships.size).toBe(1);
    });

    it('should reject relationship with missing source', () => {
      const rel = createRelationship({
        source: 'unknown',
        target: 'pearling',
        type: RelationshipTypes.CAUSES
      });
      const result = graph.addRelationship(rel);

      expect(result).toBeNull();
      expect(graph.relationships.size).toBe(0);
    });

    it('should merge duplicate relationships', () => {
      const rel1 = createRelationship({
        source: 'calcium',
        target: 'pearling',
        type: RelationshipTypes.CAUSES,
        evidence: [{ paperId: 'paper-1' }]
      });
      const rel2 = createRelationship({
        source: 'calcium',
        target: 'pearling',
        type: RelationshipTypes.CAUSES,
        evidence: [{ paperId: 'paper-2' }]
      });

      graph.addRelationship(rel1);
      graph.addRelationship(rel2);

      expect(graph.relationships.size).toBe(1);
      const merged = graph.relationships.get('calcium-causes-pearling');
      expect(merged.evidence).toHaveLength(2);
    });
  });

  describe('getConceptsForPaper', () => {
    it('should return all concepts for a paper', () => {
      graph.addConcept(createConcept({ name: 'Mitochondria', papers: ['paper-1'] }));
      graph.addConcept(createConcept({ name: 'Calcium', papers: ['paper-1', 'paper-2'] }));
      graph.addConcept(createConcept({ name: 'DRP1', papers: ['paper-2'] }));

      const concepts = graph.getConceptsForPaper('paper-1');
      expect(concepts).toHaveLength(2);
      expect(concepts.map(c => c.name)).toContain('Mitochondria');
      expect(concepts.map(c => c.name)).toContain('Calcium');
    });

    it('should return empty array for unknown paper', () => {
      const concepts = graph.getConceptsForPaper('unknown');
      expect(concepts).toEqual([]);
    });
  });

  describe('getRelationshipsForConcept', () => {
    beforeEach(() => {
      graph.addConcept(createConcept({ name: 'Calcium' }));
      graph.addConcept(createConcept({ name: 'Pearling' }));
      graph.addConcept(createConcept({ name: 'Fission' }));

      graph.addRelationship(createRelationship({
        source: 'calcium',
        target: 'pearling',
        type: RelationshipTypes.CAUSES
      }));
      graph.addRelationship(createRelationship({
        source: 'calcium',
        target: 'fission',
        type: RelationshipTypes.ACTIVATES
      }));
    });

    it('should return all relationships for a concept', () => {
      const rels = graph.getRelationshipsForConcept('calcium');
      expect(rels).toHaveLength(2);
    });

    it('should include relationships where concept is target', () => {
      const rels = graph.getRelationshipsForConcept('pearling');
      expect(rels).toHaveLength(1);
      expect(rels[0].source).toBe('calcium');
    });
  });

  describe('getConnectedConcepts', () => {
    beforeEach(() => {
      graph.addConcept(createConcept({ name: 'A' }));
      graph.addConcept(createConcept({ name: 'B' }));
      graph.addConcept(createConcept({ name: 'C' }));

      graph.addRelationship(createRelationship({ source: 'a', target: 'b', type: RelationshipTypes.CAUSES }));
      graph.addRelationship(createRelationship({ source: 'b', target: 'c', type: RelationshipTypes.CAUSES }));
    });

    it('should return direct neighbors at depth 1', () => {
      const connected = graph.getConnectedConcepts('a', 1);
      expect(connected).toHaveLength(1);
      expect(connected[0].concept.name).toBe('B');
      expect(connected[0].distance).toBe(1);
    });

    it('should return extended neighbors at depth 2', () => {
      const connected = graph.getConnectedConcepts('a', 2);
      expect(connected).toHaveLength(2);
      expect(connected.some(c => c.concept.name === 'C')).toBe(true);
    });
  });

  describe('findPath', () => {
    beforeEach(() => {
      graph.addConcept(createConcept({ name: 'A' }));
      graph.addConcept(createConcept({ name: 'B' }));
      graph.addConcept(createConcept({ name: 'C' }));
      graph.addConcept(createConcept({ name: 'D' }));

      graph.addRelationship(createRelationship({ source: 'a', target: 'b', type: RelationshipTypes.CAUSES }));
      graph.addRelationship(createRelationship({ source: 'b', target: 'c', type: RelationshipTypes.CAUSES }));
      graph.addRelationship(createRelationship({ source: 'c', target: 'd', type: RelationshipTypes.CAUSES }));
    });

    it('should find path between connected concepts', () => {
      const path = graph.findPath('a', 'd');
      expect(path).toEqual(['a', 'b', 'c', 'd']);
    });

    it('should return single element for same source and target', () => {
      const path = graph.findPath('a', 'a');
      expect(path).toEqual(['a']);
    });

    it('should return null for disconnected concepts', () => {
      graph.addConcept(createConcept({ name: 'Isolated' }));
      const path = graph.findPath('a', 'isolated');
      expect(path).toBeNull();
    });
  });

  describe('findCommonConcepts', () => {
    it('should find concepts shared between papers', () => {
      graph.addConcept(createConcept({ name: 'Mitochondria', papers: ['paper-1', 'paper-2'] }));
      graph.addConcept(createConcept({ name: 'Calcium', papers: ['paper-1'] }));
      graph.addConcept(createConcept({ name: 'DRP1', papers: ['paper-2'] }));

      const common = graph.findCommonConcepts('paper-1', 'paper-2');
      expect(common).toHaveLength(1);
      expect(common[0].name).toBe('Mitochondria');
    });
  });

  describe('getStatistics', () => {
    it('should calculate graph statistics', () => {
      graph.addConcept(createConcept({ name: 'Calcium', type: ConceptTypes.ENTITY }));
      graph.addConcept(createConcept({ name: 'Pearling', type: ConceptTypes.PROCESS }));

      graph.addRelationship(createRelationship({
        source: 'calcium',
        target: 'pearling',
        type: RelationshipTypes.CAUSES
      }));

      const stats = graph.getStatistics();
      expect(stats.totalConcepts).toBe(2);
      expect(stats.totalRelationships).toBe(1);
      expect(stats.conceptsByType[ConceptTypes.ENTITY]).toBe(1);
      expect(stats.conceptsByType[ConceptTypes.PROCESS]).toBe(1);
    });
  });

  describe('toJSON / fromJSON', () => {
    it('should serialize and deserialize graph', () => {
      graph.addConcept(createConcept({ name: 'Calcium' }));
      graph.addConcept(createConcept({ name: 'Pearling' }));
      graph.addRelationship(createRelationship({
        source: 'calcium',
        target: 'pearling',
        type: RelationshipTypes.CAUSES
      }));

      const json = graph.toJSON();
      const restored = KnowledgeGraph.fromJSON(json);

      expect(restored.concepts.size).toBe(2);
      expect(restored.relationships.size).toBe(1);
    });
  });

  describe('toVisualizationFormat', () => {
    it('should convert to visualization format', () => {
      graph.addConcept(createConcept({ name: 'Calcium', papers: ['p1', 'p2'] }));
      graph.addConcept(createConcept({ name: 'Pearling' }));
      graph.addRelationship(createRelationship({
        source: 'calcium',
        target: 'pearling',
        type: RelationshipTypes.CAUSES
      }));

      const viz = graph.toVisualizationFormat();
      expect(viz.nodes).toHaveLength(2);
      expect(viz.links).toHaveLength(1);
      expect(viz.nodes.find(n => n.label === 'Calcium').size).toBe(2);
    });
  });
});

describe('Global graph', () => {
  it('should return singleton instance', () => {
    const graph1 = getGlobalGraph();
    const graph2 = getGlobalGraph();
    expect(graph1).toBe(graph2);
  });

  it('should allow setting global graph', () => {
    const customGraph = new KnowledgeGraph();
    customGraph.addConcept(createConcept({ name: 'Custom' }));

    setGlobalGraph(customGraph);
    expect(getGlobalGraph().concepts.size).toBe(1);
  });
});
