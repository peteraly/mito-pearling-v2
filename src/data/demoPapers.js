// Demo Papers
// Curated examples across different domains that work well with the platform

export const demoPapers = [
  {
    id: 'mito-pearling',
    title: 'Mitochondrial Pearling: Mechanically-induced membrane fission',
    domain: 'biology',
    description: 'Discover how mitochondria undergo a fascinating shape change called "pearling" in response to mechanical stress.',
    abstract: `Mitochondria are dynamic organelles that constantly change shape through fission and fusion.
    We discovered a new phenomenon called "pearling" where mitochondria form bead-like structures when subjected
    to mechanical force. This process is governed by the Rayleigh-Plateau instability and requires specific
    membrane proteins. Understanding pearling provides insights into how cells respond to physical stress.`,
    panelCount: 8,
    tags: ['Cell Biology', 'Biophysics', 'Mechanobiology'],
    difficulty: 'Intermediate',
    thumbnail: '/demos/mito-pearling.png'
  },
  {
    id: 'crispr-mechanisms',
    title: 'CRISPR-Cas9 Gene Editing Mechanisms',
    domain: 'biology',
    description: 'Explore the revolutionary gene editing technology that won the Nobel Prize.',
    abstract: `CRISPR-Cas9 is a revolutionary gene editing tool derived from bacterial immune systems.
    The Cas9 protein, guided by RNA, can precisely cut DNA at specific locations. This enables researchers
    to modify genes with unprecedented accuracy. We examine the molecular mechanisms, delivery methods,
    and applications of this transformative technology.`,
    panelCount: 6,
    tags: ['Genetics', 'Molecular Biology', 'Biotechnology'],
    difficulty: 'Beginner',
    thumbnail: '/demos/crispr.png'
  },
  {
    id: 'neural-plasticity',
    title: 'Synaptic Plasticity and Memory Formation',
    domain: 'neuroscience',
    description: 'Learn how our brains form and store memories through synaptic changes.',
    abstract: `Memory formation depends on changes in the strength of connections between neurons,
    a process called synaptic plasticity. Long-term potentiation (LTP) and long-term depression (LTD)
    are the primary mechanisms underlying learning and memory. This paper explores the molecular
    cascades involved in these processes and their role in cognitive function.`,
    panelCount: 7,
    tags: ['Neuroscience', 'Memory', 'Learning'],
    difficulty: 'Intermediate',
    thumbnail: '/demos/plasticity.png'
  },
  {
    id: 'protein-folding',
    title: 'Protein Folding and Misfolding Diseases',
    domain: 'biology',
    description: 'Understand how proteins achieve their 3D shapes and what happens when folding goes wrong.',
    abstract: `Proteins must fold into specific three-dimensional structures to function properly.
    Misfolded proteins can aggregate and cause diseases including Alzheimer's, Parkinson's, and
    prion diseases. We examine the thermodynamics of protein folding, chaperone-assisted folding,
    and the cellular quality control mechanisms that prevent protein aggregation.`,
    panelCount: 6,
    tags: ['Biochemistry', 'Disease', 'Structural Biology'],
    difficulty: 'Advanced',
    thumbnail: '/demos/protein.png'
  },
  {
    id: 'climate-feedback',
    title: 'Climate Feedback Loops and Tipping Points',
    domain: 'ecology',
    description: 'Visualize the interconnected feedback systems that drive climate change.',
    abstract: `Earth's climate is regulated by complex feedback loops that can either amplify or
    dampen temperature changes. Positive feedbacks like ice-albedo and permafrost carbon release
    can accelerate warming, while negative feedbacks provide stability. Understanding these systems
    is crucial for predicting climate tipping points beyond which changes become irreversible.`,
    panelCount: 5,
    tags: ['Climate Science', 'Ecology', 'Systems'],
    difficulty: 'Beginner',
    thumbnail: '/demos/climate.png'
  }
];

/**
 * Get demo paper by ID
 */
export function getDemoPaper(id) {
  return demoPapers.find(p => p.id === id) || null;
}

/**
 * Get demo papers by domain
 */
export function getDemoPapersByDomain(domain) {
  return demoPapers.filter(p => p.domain === domain);
}

/**
 * Get demo papers by difficulty
 */
export function getDemoPapersByDifficulty(difficulty) {
  return demoPapers.filter(p => p.difficulty === difficulty);
}

export default demoPapers;
