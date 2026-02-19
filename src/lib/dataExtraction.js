/**
 * Data Extraction Utilities
 *
 * Extracts quantitative data, measurements, statistics, and structured
 * information from scientific paper text.
 */

// =============================================================================
// QUANTITATIVE EXTRACTION
// =============================================================================

/**
 * Extract all numbers with context from text
 */
export function extractNumbers(text) {
  const patterns = [
    // Percentages: 85%, 12.5%
    { regex: /(\d+(?:\.\d+)?)\s*%/g, type: 'percentage', unit: '%' },

    // P-values: p<0.05, p = 0.001, P-value: 0.01
    { regex: /[pP][\s-]*(?:value)?[\s:=<>]+(\d*\.?\d+)/g, type: 'p-value', unit: '' },

    // Sample sizes: n=50, N = 100, (n=25)
    { regex: /[nN]\s*[=:]\s*(\d+)/g, type: 'sample-size', unit: '' },

    // Concentrations: 10 μM, 5 mM, 100 nM, 50 mg/mL
    { regex: /(\d+(?:\.\d+)?)\s*(μM|mM|nM|pM|M|mg\/mL|μg\/mL|ng\/mL)/gi, type: 'concentration', unit: null },

    // Time: 24h, 48 hours, 7 days, 2 weeks
    { regex: /(\d+(?:\.\d+)?)\s*(h|hr|hour|hours|min|minutes|sec|seconds|d|day|days|week|weeks|month|months|year|years)/gi, type: 'duration', unit: null },

    // Temperature: 37°C, 4 degrees
    { regex: /(\d+(?:\.\d+)?)\s*°?\s*([CFK]|degrees?\s*[CFK]?)/gi, type: 'temperature', unit: null },

    // Cell counts: 10^6 cells, 1×10⁵
    { regex: /(\d+(?:\.\d+)?)\s*[×x]?\s*10[\^⁰¹²³⁴⁵⁶⁷⁸⁹]+\s*(cells?)?/gi, type: 'cell-count', unit: 'cells' },

    // Fold changes: 2-fold, 3.5x increase
    { regex: /(\d+(?:\.\d+)?)\s*[-]?\s*(fold|x)\s*(increase|decrease|change)?/gi, type: 'fold-change', unit: 'fold' },

    // Dimensions: 100 nm, 5 μm, 2 mm
    { regex: /(\d+(?:\.\d+)?)\s*(nm|μm|um|mm|cm|m|km)/gi, type: 'dimension', unit: null },

    // Weights: 50 kDa, 100 mg, 5 g
    { regex: /(\d+(?:\.\d+)?)\s*(kDa|Da|mg|μg|ug|ng|g|kg)/gi, type: 'weight', unit: null },

    // Speeds/rates: 400g, 100,000 rpm
    { regex: /(\d+(?:,\d+)?)\s*(g|rpm|Hz|kHz)/gi, type: 'rate', unit: null },

    // Generic numbers with context
    { regex: /(\d+(?:\.\d+)?)/g, type: 'number', unit: '' }
  ]

  const results = []
  const seen = new Set()

  for (const { regex, type, unit } of patterns) {
    let match
    const re = new RegExp(regex.source, regex.flags)

    while ((match = re.exec(text)) !== null) {
      const value = parseFloat(match[1].replace(',', ''))
      const extractedUnit = unit === null ? (match[2] || '') : unit
      const key = `${type}-${value}-${extractedUnit}`

      if (!seen.has(key) && !isNaN(value)) {
        seen.add(key)

        // Get surrounding context (30 chars before and after)
        const start = Math.max(0, match.index - 30)
        const end = Math.min(text.length, match.index + match[0].length + 30)
        const context = text.slice(start, end).replace(/\s+/g, ' ').trim()

        results.push({
          value,
          unit: extractedUnit,
          type,
          raw: match[0],
          context,
          index: match.index
        })
      }
    }
  }

  return results.sort((a, b) => a.index - b.index)
}

/**
 * Extract statistical results
 */
export function extractStatistics(text) {
  const stats = {
    pValues: [],
    sampleSizes: [],
    confidenceIntervals: [],
    means: [],
    standardDeviations: [],
    correlations: [],
    foldChanges: []
  }

  // P-values
  const pValueMatches = text.matchAll(/[pP][\s-]*(?:value)?[\s:=<>]+(\d*\.?\d+)/g)
  for (const match of pValueMatches) {
    const value = parseFloat(match[1])
    if (value <= 1) {
      stats.pValues.push({
        value,
        significant: value < 0.05,
        context: getContext(text, match.index)
      })
    }
  }

  // Sample sizes: n=50, (N=100)
  const nMatches = text.matchAll(/[nN]\s*[=:]\s*(\d+)/g)
  for (const match of nMatches) {
    stats.sampleSizes.push({
      value: parseInt(match[1]),
      context: getContext(text, match.index)
    })
  }

  // Confidence intervals: 95% CI, CI: 1.2-3.4
  const ciMatches = text.matchAll(/(\d+)%?\s*CI[\s:]+\[?(\d+\.?\d*)\s*[-–]\s*(\d+\.?\d*)\]?/gi)
  for (const match of ciMatches) {
    stats.confidenceIntervals.push({
      level: parseInt(match[1]),
      lower: parseFloat(match[2]),
      upper: parseFloat(match[3]),
      context: getContext(text, match.index)
    })
  }

  // Mean ± SD: 45.2 ± 3.1
  const meanSDMatches = text.matchAll(/(\d+\.?\d*)\s*[±+\/-]\s*(\d+\.?\d*)/g)
  for (const match of meanSDMatches) {
    stats.means.push({
      mean: parseFloat(match[1]),
      sd: parseFloat(match[2]),
      context: getContext(text, match.index)
    })
  }

  // Fold changes: 2.5-fold increase
  const foldMatches = text.matchAll(/(\d+\.?\d*)\s*[-]?\s*fold\s*(increase|decrease|change|higher|lower)?/gi)
  for (const match of foldMatches) {
    stats.foldChanges.push({
      value: parseFloat(match[1]),
      direction: match[2]?.toLowerCase() || 'change',
      context: getContext(text, match.index)
    })
  }

  return stats
}

/**
 * Get surrounding context for a match
 */
function getContext(text, index, radius = 50) {
  const start = Math.max(0, index - radius)
  const end = Math.min(text.length, index + radius)
  return text.slice(start, end).replace(/\s+/g, ' ').trim()
}

// =============================================================================
// BIOLOGICAL ENTITY EXTRACTION
// =============================================================================

/**
 * Extract biological entities from text
 */
export function extractBiologicalEntities(text) {
  const entities = {
    genes: [],
    proteins: [],
    cells: [],
    pathways: [],
    molecules: [],
    organelles: [],
    processes: []
  }

  // Gene patterns: italic format, ALL CAPS, known prefixes
  const genePatterns = [
    /\b([A-Z]{2,}[0-9]*)\b/g,  // BRCA1, TP53, MYC
    /\b([A-Z][a-z]+[0-9]+)\b/g,  // Myc1, Sox2
  ]

  // Protein markers (CD markers, common proteins)
  const proteinMarkers = text.match(/\b(CD\d+|[A-Z]{2,}-?[0-9]*[a-z]?)\b/g) || []
  entities.proteins = [...new Set(proteinMarkers)].map(p => ({
    name: p,
    context: getContextForTerm(text, p)
  }))

  // Cell types
  const cellTypes = [
    'stem cell', 'MSC', 'mesenchymal', 'fibroblast', 'macrophage', 'T cell',
    'B cell', 'NK cell', 'dendritic', 'epithelial', 'endothelial', 'neuron',
    'astrocyte', 'microglia', 'adipocyte', 'osteocyte', 'chondrocyte',
    'hepatocyte', 'cardiomyocyte', 'myocyte', 'keratinocyte'
  ]

  for (const cellType of cellTypes) {
    const regex = new RegExp(`\\b${cellType}s?\\b`, 'gi')
    if (regex.test(text)) {
      entities.cells.push({
        name: cellType,
        context: getContextForTerm(text, cellType)
      })
    }
  }

  // Pathways
  const pathwayTerms = [
    'NF-κB', 'MAPK', 'PI3K', 'Akt', 'Wnt', 'Notch', 'Hedgehog', 'TGF-β',
    'JAK-STAT', 'mTOR', 'AMPK', 'apoptosis', 'autophagy', 'senescence'
  ]

  for (const pathway of pathwayTerms) {
    const regex = new RegExp(pathway.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
    if (regex.test(text)) {
      entities.pathways.push({
        name: pathway,
        context: getContextForTerm(text, pathway)
      })
    }
  }

  // Molecules/factors
  const moleculeTerms = [
    'exosome', 'vesicle', 'cytokine', 'interleukin', 'IL-\\d+', 'TNF',
    'interferon', 'growth factor', 'chemokine', 'hormone', 'receptor',
    'antibody', 'antigen', 'enzyme', 'kinase', 'phosphatase'
  ]

  for (const molecule of moleculeTerms) {
    const regex = new RegExp(`\\b${molecule}s?\\b`, 'gi')
    const matches = text.match(regex)
    if (matches) {
      entities.molecules.push(...[...new Set(matches)].map(m => ({
        name: m,
        context: getContextForTerm(text, m)
      })))
    }
  }

  // Organelles
  const organelles = [
    'mitochondria', 'nucleus', 'endoplasmic reticulum', 'ER', 'Golgi',
    'lysosome', 'ribosome', 'cytoplasm', 'membrane', 'cytoskeleton'
  ]

  for (const organelle of organelles) {
    const regex = new RegExp(`\\b${organelle}\\b`, 'gi')
    if (regex.test(text)) {
      entities.organelles.push({
        name: organelle,
        context: getContextForTerm(text, organelle)
      })
    }
  }

  return entities
}

/**
 * Get context for a specific term
 */
function getContextForTerm(text, term) {
  const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
  const match = regex.exec(text)
  if (match) {
    return getContext(text, match.index, 80)
  }
  return ''
}

// =============================================================================
// PROCESS/METHOD EXTRACTION
// =============================================================================

/**
 * Extract experimental methods and procedures
 */
export function extractMethods(text) {
  const methods = {
    techniques: [],
    equipment: [],
    procedures: [],
    conditions: []
  }

  // Common techniques
  const techniques = [
    'PCR', 'qPCR', 'RT-PCR', 'Western blot', 'ELISA', 'flow cytometry',
    'FACS', 'immunofluorescence', 'immunohistochemistry', 'microscopy',
    'confocal', 'electron microscopy', 'mass spectrometry', 'chromatography',
    'HPLC', 'NMR', 'X-ray', 'crystallography', 'sequencing', 'RNA-seq',
    'single-cell', 'CRISPR', 'transfection', 'transduction', 'knockout',
    'knockdown', 'overexpression', 'centrifugation', 'ultracentrifugation',
    'filtration', 'extraction', 'purification', 'isolation'
  ]

  for (const technique of techniques) {
    const regex = new RegExp(`\\b${technique}\\b`, 'gi')
    if (regex.test(text)) {
      methods.techniques.push({
        name: technique,
        context: getContextForTerm(text, technique)
      })
    }
  }

  // Extract procedural steps (numbered or bulleted)
  const stepPatterns = [
    /(?:^|\n)\s*(?:\d+[.)]\s*|[-•]\s*)([A-Z][^.]+\.)/gm,
    /(?:first|second|third|then|next|finally|subsequently)[,\s]+([^.]+\.)/gi
  ]

  for (const pattern of stepPatterns) {
    const matches = text.matchAll(pattern)
    for (const match of matches) {
      if (match[1] && match[1].length > 10 && match[1].length < 200) {
        methods.procedures.push(match[1].trim())
      }
    }
  }

  // Extract conditions (temperature, time, concentration)
  const conditionMatches = text.matchAll(
    /(?:at|for|with|using)\s+(\d+(?:\.\d+)?\s*(?:°C|h|hr|min|mg\/mL|μM|mM|%|rpm|g))/gi
  )
  for (const match of conditionMatches) {
    methods.conditions.push({
      value: match[1],
      context: getContext(text, match.index)
    })
  }

  return methods
}

// =============================================================================
// RESULT/FINDING EXTRACTION
// =============================================================================

/**
 * Extract key findings and results
 */
export function extractFindings(text) {
  const findings = []

  // Patterns that indicate findings
  const findingPatterns = [
    /(?:we found|results show|data indicate|analysis reveal|demonstrate|suggest)\s+(?:that\s+)?([^.]+\.)/gi,
    /(?:significant|marked|notable|substantial)\s+(?:increase|decrease|change|difference|improvement|reduction)\s+(?:in\s+)?([^.]+\.)/gi,
    /(?:compared to|relative to|versus)\s+([^.]+\.)/gi
  ]

  for (const pattern of findingPatterns) {
    const matches = text.matchAll(pattern)
    for (const match of matches) {
      if (match[1] && match[1].length > 20) {
        findings.push({
          text: match[0].trim(),
          type: detectFindingType(match[0]),
          statistics: extractStatistics(match[0])
        })
      }
    }
  }

  return findings
}

/**
 * Detect the type of finding
 */
function detectFindingType(text) {
  const lower = text.toLowerCase()
  if (lower.includes('increase') || lower.includes('higher') || lower.includes('upregulat')) {
    return 'increase'
  }
  if (lower.includes('decrease') || lower.includes('lower') || lower.includes('downregulat') || lower.includes('reduction')) {
    return 'decrease'
  }
  if (lower.includes('no difference') || lower.includes('no change') || lower.includes('similar')) {
    return 'no-change'
  }
  if (lower.includes('correlat')) {
    return 'correlation'
  }
  return 'observation'
}

// =============================================================================
// COMPARISON EXTRACTION
// =============================================================================

/**
 * Extract comparisons between conditions/groups
 */
export function extractComparisons(text) {
  const comparisons = []

  // Patterns: "X vs Y", "compared to", "relative to"
  const comparisonPatterns = [
    /(\w+(?:\s+\w+)?)\s+(?:vs\.?|versus|compared to|relative to)\s+(\w+(?:\s+\w+)?)/gi,
    /(?:in|for)\s+(\w+)\s+(?:group|condition|treatment).*?(?:vs\.?|versus|compared to)\s+(\w+)/gi
  ]

  for (const pattern of comparisonPatterns) {
    const matches = text.matchAll(pattern)
    for (const match of matches) {
      comparisons.push({
        groupA: match[1].trim(),
        groupB: match[2].trim(),
        context: getContext(text, match.index, 100)
      })
    }
  }

  return comparisons
}

// =============================================================================
// FIGURE REFERENCE EXTRACTION
// =============================================================================

/**
 * Extract figure references and their descriptions
 */
export function extractFigureReferences(text) {
  const figures = []

  // Figure patterns: "Figure 1", "Fig. 2A", "(Fig 3B-D)"
  const figurePattern = /(?:Figure|Fig\.?)\s*(\d+[A-Za-z]?(?:\s*[-–]\s*[A-Za-z])?)/gi
  const matches = text.matchAll(figurePattern)

  for (const match of matches) {
    const figId = `fig${match[1].replace(/\s/g, '').toLowerCase()}`
    const context = getContext(text, match.index, 150)

    // Try to extract what the figure shows
    const showsMatch = context.match(/(?:shows?|demonstrates?|illustrates?|depicts?|presents?)\s+([^.]+)/i)

    figures.push({
      id: figId,
      reference: match[0],
      label: match[1],
      description: showsMatch ? showsMatch[1].trim() : '',
      context
    })
  }

  return figures
}

// =============================================================================
// MAIN EXTRACTION FUNCTION
// =============================================================================

/**
 * Extract all structured data from paper text
 */
export function extractAllData(text) {
  return {
    numbers: extractNumbers(text),
    statistics: extractStatistics(text),
    biologicalEntities: extractBiologicalEntities(text),
    methods: extractMethods(text),
    findings: extractFindings(text),
    comparisons: extractComparisons(text),
    figureReferences: extractFigureReferences(text),

    // Summary stats
    summary: {
      totalNumbers: extractNumbers(text).length,
      hasPValues: extractStatistics(text).pValues.length > 0,
      sampleSizes: extractStatistics(text).sampleSizes.map(s => s.value),
      mainCellTypes: extractBiologicalEntities(text).cells.map(c => c.name).slice(0, 5),
      mainPathways: extractBiologicalEntities(text).pathways.map(p => p.name).slice(0, 5),
      techniques: extractMethods(text).techniques.map(t => t.name).slice(0, 10)
    }
  }
}

export default {
  extractNumbers,
  extractStatistics,
  extractBiologicalEntities,
  extractMethods,
  extractFindings,
  extractComparisons,
  extractFigureReferences,
  extractAllData
}
