// Domain Detection
// Automatically identifies the scientific field of a paper
// and provides domain-specific visualization recommendations

/**
 * Scientific domains with keywords and visualization preferences
 */
export const DOMAINS = {
  biology: {
    name: 'Biology',
    keywords: [
      'cell', 'protein', 'gene', 'dna', 'rna', 'mitochondr', 'membrane', 'organelle',
      'tissue', 'organism', 'species', 'evolution', 'mutation', 'expression',
      'pathway', 'signaling', 'receptor', 'enzyme', 'metabolism', 'apoptosis',
      'differentiation', 'proliferation', 'microscopy', 'fluorescen'
    ],
    vizTypes: ['cell_diagram', 'process_flow', 'structure', 'mechanism'],
    color: '#22c55e', // green
    icon: '🧬'
  },

  neuroscience: {
    name: 'Neuroscience',
    keywords: [
      'neuron', 'brain', 'synapse', 'cortex', 'hippocampus', 'axon', 'dendrite',
      'neurotransmitter', 'cognition', 'neural', 'eeg', 'fmri', 'action potential',
      'plasticity', 'memory', 'learning', 'dopamine', 'serotonin', 'gaba'
    ],
    vizTypes: ['network', 'process_flow', 'time_series', 'heatmap'],
    color: '#8b5cf6', // purple
    icon: '🧠'
  },

  chemistry: {
    name: 'Chemistry',
    keywords: [
      'molecule', 'reaction', 'compound', 'synthesis', 'catalyst', 'bond',
      'oxidation', 'reduction', 'equilibrium', 'spectroscopy', 'chromatography',
      'nmr', 'crystallography', 'polymer', 'ionic', 'covalent', 'solvent'
    ],
    vizTypes: ['structure', 'reaction_diagram', 'comparison', 'process_flow'],
    color: '#f59e0b', // amber
    icon: '⚗️'
  },

  physics: {
    name: 'Physics',
    keywords: [
      'quantum', 'particle', 'wave', 'energy', 'force', 'momentum', 'entropy',
      'thermodynamic', 'electromagnetic', 'relativity', 'photon', 'electron',
      'laser', 'optics', 'magnetic', 'field', 'oscillation', 'frequency'
    ],
    vizTypes: ['parameter_explorer', 'equation', 'diagram', 'animation'],
    color: '#3b82f6', // blue
    icon: '⚛️'
  },

  medicine: {
    name: 'Medicine',
    keywords: [
      'patient', 'clinical', 'trial', 'treatment', 'therapy', 'diagnosis',
      'disease', 'symptom', 'drug', 'dosage', 'efficacy', 'placebo',
      'cohort', 'mortality', 'survival', 'adverse', 'pharmaceutical'
    ],
    vizTypes: ['comparison', 'timeline', 'statistics', 'process_flow'],
    color: '#ef4444', // red
    icon: '🏥'
  },

  ecology: {
    name: 'Ecology',
    keywords: [
      'ecosystem', 'population', 'habitat', 'biodiversity', 'climate',
      'environment', 'species', 'conservation', 'extinction', 'migration',
      'food web', 'predator', 'prey', 'community', 'succession'
    ],
    vizTypes: ['network', 'map', 'time_series', 'comparison'],
    color: '#10b981', // emerald
    icon: '🌍'
  },

  engineering: {
    name: 'Engineering',
    keywords: [
      'design', 'system', 'performance', 'efficiency', 'optimization',
      'material', 'stress', 'strain', 'load', 'simulation', 'model',
      'prototype', 'manufacturing', 'control', 'feedback'
    ],
    vizTypes: ['diagram', 'parameter_explorer', 'comparison', 'process_flow'],
    color: '#6366f1', // indigo
    icon: '⚙️'
  },

  computerScience: {
    name: 'Computer Science',
    keywords: [
      'algorithm', 'neural network', 'machine learning', 'deep learning',
      'data', 'model', 'training', 'accuracy', 'precision', 'recall',
      'database', 'distributed', 'parallel', 'complexity', 'optimization'
    ],
    vizTypes: ['network', 'comparison', 'time_series', 'architecture'],
    color: '#06b6d4', // cyan
    icon: '💻'
  }
};

/**
 * Detect the scientific domain of a paper
 * @param {string} text - The paper text content
 * @returns {object} Domain detection result
 */
export function detectDomain(text) {
  const lowerText = text.toLowerCase();
  const scores = {};

  // Calculate score for each domain based on keyword matches
  for (const [domainId, domain] of Object.entries(DOMAINS)) {
    let score = 0;
    const matchedKeywords = [];

    for (const keyword of domain.keywords) {
      // Count occurrences of each keyword
      const regex = new RegExp(keyword, 'gi');
      const matches = lowerText.match(regex);
      if (matches) {
        score += matches.length;
        matchedKeywords.push({ keyword, count: matches.length });
      }
    }

    scores[domainId] = {
      score,
      matchedKeywords: matchedKeywords.sort((a, b) => b.count - a.count).slice(0, 10)
    };
  }

  // Find the domain with highest score
  const sortedDomains = Object.entries(scores)
    .sort((a, b) => b[1].score - a[1].score);

  const topDomain = sortedDomains[0];
  const secondDomain = sortedDomains[1];

  // Calculate confidence based on score difference
  const totalScore = Object.values(scores).reduce((sum, s) => sum + s.score, 0);
  const confidence = totalScore > 0
    ? topDomain[1].score / totalScore
    : 0;

  // Check if it's a cross-disciplinary paper
  const isCrossDisciplinary = secondDomain &&
    secondDomain[1].score > 0 &&
    secondDomain[1].score / topDomain[1].score > 0.6;

  return {
    primary: {
      id: topDomain[0],
      ...DOMAINS[topDomain[0]],
      score: topDomain[1].score,
      matchedKeywords: topDomain[1].matchedKeywords
    },
    secondary: isCrossDisciplinary ? {
      id: secondDomain[0],
      ...DOMAINS[secondDomain[0]],
      score: secondDomain[1].score,
      matchedKeywords: secondDomain[1].matchedKeywords
    } : null,
    confidence,
    isCrossDisciplinary,
    allScores: scores
  };
}

/**
 * Get domain-specific prompt additions
 * @param {string} domainId - The detected domain ID
 * @returns {object} Domain-specific prompt context
 */
export function getDomainPromptContext(domainId) {
  const contexts = {
    biology: {
      focusAreas: [
        'cellular structures and organelles',
        'molecular pathways and interactions',
        'gene expression and regulation',
        'protein structure and function'
      ],
      visualizationTips: [
        'Use cell diagrams for structural relationships',
        'Show process flows for pathways',
        'Include membrane dynamics where relevant',
        'Highlight protein interactions'
      ],
      terminology: 'biological/cellular',
      dataTypes: ['microscopy images', 'Western blots', 'flow cytometry', 'sequencing data']
    },

    neuroscience: {
      focusAreas: [
        'neural circuits and connectivity',
        'brain regions and their functions',
        'neurotransmitter systems',
        'cognitive processes'
      ],
      visualizationTips: [
        'Use network diagrams for neural connections',
        'Show brain region localizations',
        'Include temporal dynamics of neural activity',
        'Highlight synaptic mechanisms'
      ],
      terminology: 'neuroscientific',
      dataTypes: ['fMRI/EEG data', 'electrophysiology', 'behavioral data', 'imaging']
    },

    chemistry: {
      focusAreas: [
        'molecular structures and bonds',
        'reaction mechanisms',
        'synthesis pathways',
        'spectroscopic data'
      ],
      visualizationTips: [
        'Show molecular structures clearly',
        'Use reaction arrows for mechanisms',
        'Include energy diagrams where relevant',
        'Highlight key functional groups'
      ],
      terminology: 'chemical',
      dataTypes: ['spectra', 'chromatograms', 'crystallographic data', 'kinetic data']
    },

    physics: {
      focusAreas: [
        'physical principles and laws',
        'mathematical relationships',
        'experimental setups',
        'measurement techniques'
      ],
      visualizationTips: [
        'Use parameter explorers for equations',
        'Show experimental diagrams',
        'Include scale and units prominently',
        'Animate dynamic processes'
      ],
      terminology: 'physical',
      dataTypes: ['measurements', 'spectra', 'phase diagrams', 'field maps']
    },

    medicine: {
      focusAreas: [
        'clinical outcomes and efficacy',
        'treatment protocols',
        'patient populations',
        'adverse effects and safety'
      ],
      visualizationTips: [
        'Use comparison charts for treatment groups',
        'Show timelines for clinical progression',
        'Include confidence intervals and p-values',
        'Highlight clinically significant thresholds'
      ],
      terminology: 'clinical/medical',
      dataTypes: ['survival curves', 'forest plots', 'dose-response', 'patient characteristics']
    },

    ecology: {
      focusAreas: [
        'species interactions',
        'ecosystem dynamics',
        'population changes over time',
        'environmental factors'
      ],
      visualizationTips: [
        'Use network diagrams for food webs',
        'Show geographic distributions on maps',
        'Include temporal trends',
        'Highlight biodiversity metrics'
      ],
      terminology: 'ecological',
      dataTypes: ['population counts', 'geographic data', 'climate data', 'species inventories']
    },

    engineering: {
      focusAreas: [
        'system architecture',
        'performance metrics',
        'design parameters',
        'efficiency and optimization'
      ],
      visualizationTips: [
        'Use block diagrams for systems',
        'Show parameter trade-offs',
        'Include performance comparisons',
        'Highlight design constraints'
      ],
      terminology: 'engineering',
      dataTypes: ['performance data', 'simulation results', 'design specifications', 'test results']
    },

    computerScience: {
      focusAreas: [
        'algorithm performance',
        'model architecture',
        'data processing pipelines',
        'accuracy and metrics'
      ],
      visualizationTips: [
        'Use architecture diagrams for models',
        'Show performance comparisons',
        'Include training/validation curves',
        'Highlight computational complexity'
      ],
      terminology: 'computational',
      dataTypes: ['accuracy metrics', 'confusion matrices', 'training curves', 'benchmarks']
    }
  };

  return contexts[domainId] || contexts.biology; // Default to biology
}

/**
 * Generate domain-aware prompt enhancement
 */
export function enhancePromptWithDomain(basePrompt, domainResult) {
  const context = getDomainPromptContext(domainResult.primary.id);

  const domainAddition = `
DOMAIN CONTEXT:
This paper is from the field of ${domainResult.primary.name}${domainResult.isCrossDisciplinary ? ` with elements of ${domainResult.secondary.name}` : ''}.

Focus on these areas when creating visualizations:
${context.focusAreas.map(f => `- ${f}`).join('\n')}

Visualization recommendations for this domain:
${context.visualizationTips.map(t => `- ${t}`).join('\n')}

Use ${context.terminology} terminology appropriate for the field.
Expected data types in this domain: ${context.dataTypes.join(', ')}.
`;

  return basePrompt + '\n\n' + domainAddition;
}

export default {
  DOMAINS,
  detectDomain,
  getDomainPromptContext,
  enhancePromptWithDomain
};
