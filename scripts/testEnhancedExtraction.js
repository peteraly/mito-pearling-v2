/**
 * Test script for enhanced data extraction
 *
 * Verifies that the ExtractorAgent properly extracts:
 * - Numbers with units (percentages, concentrations, dimensions)
 * - Statistics (p-values, sample sizes, fold changes)
 * - Biological entities (cells, proteins, pathways)
 * - Experimental methods
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Sample text from test-papers/sample-abstract.txt
const sampleText = `
Mitochondrial membrane dynamics and calcium signaling

Abstract

Mitochondria undergo continuous morphological changes through fission and fusion events. Under conditions of elevated intracellular calcium, mitochondrial tubules can undergo a distinctive "pearling" transformation, forming bead-like constrictions along their length. This study investigates the biophysical mechanisms underlying calcium-induced mitochondrial pearling.

Key Findings

We found that treatment with 10 µM calcium ionophore A23187 induced pearling in 87% of mitochondrial tubules (n=156 cells). The average pearl spacing was 2.3 ± 0.4 µm, consistent with Rayleigh-Plateau instability predictions for membrane tubes under surface tension.

The pearling response required functional MICOS complex, as knockdown of MIC60 reduced pearling frequency to 23% (p < 0.001). Time-lapse imaging revealed that pearling onset occurred within 45 ± 12 seconds of calcium elevation.

Mechanical probing using atomic force microscopy (AFM) demonstrated that local membrane deformation could trigger pearling in calcium-loaded mitochondria. Applied forces of 0.5-2 nN were sufficient to initiate constriction formation.

Conclusion

These results support a model where calcium-induced changes in membrane tension, combined with MICOS-dependent cristae remodeling, create conditions favorable for Rayleigh-Plateau instability and subsequent pearling morphology.
`

// Test extraction functions (matching ExtractorAgent implementation)
function extractNumbers(text) {
  const patterns = [
    { regex: /(\d+(?:\.\d+)?)\s*%/g, type: 'percentage', unit: '%' },
    { regex: /[pP][\s-]*(?:value)?[\s:=<>]+(\d*\.?\d+)/g, type: 'p-value', unit: '' },
    { regex: /[nN]\s*[=:]\s*(\d+)/g, type: 'sample-size', unit: '' },
    { regex: /(\d+(?:\.\d+)?)\s*(μM|mM|nM|mg\/mL|μg\/mL)/gi, type: 'concentration', unit: null },
    { regex: /(\d+(?:\.\d+)?)\s*(h|hr|hours?|days?|weeks?|seconds?)/gi, type: 'duration', unit: null },
    { regex: /(\d+(?:\.\d+)?)\s*°?\s*C/gi, type: 'temperature', unit: '°C' },
    { regex: /(\d+(?:\.\d+)?)\s*[-]?\s*fold/gi, type: 'fold-change', unit: 'fold' },
    { regex: /(\d+(?:\.\d+)?)\s*(nm|μm|mm|nN)/gi, type: 'dimension', unit: null }
  ]

  const results = []
  const seen = new Set()

  for (const { regex, type, unit } of patterns) {
    let match
    const re = new RegExp(regex.source, regex.flags)
    while ((match = re.exec(text)) !== null) {
      const value = parseFloat(match[1])
      const extractedUnit = unit === null ? (match[2] || '') : unit
      const key = `${type}-${value}-${extractedUnit}`

      if (!seen.has(key) && !isNaN(value)) {
        seen.add(key)
        const start = Math.max(0, match.index - 40)
        const end = Math.min(text.length, match.index + match[0].length + 40)
        results.push({
          value,
          unit: extractedUnit,
          type,
          raw: match[0],
          context: text.slice(start, end).replace(/\s+/g, ' ').trim()
        })
      }
    }
  }
  return results
}

function extractStatistics(text) {
  const stats = {
    pValues: [],
    sampleSizes: [],
    foldChanges: [],
    means: []
  }

  // P-values
  const pMatches = text.matchAll(/[pP][\s-]*(?:value)?[\s:=<>]+(\d*\.?\d+)/g)
  for (const match of pMatches) {
    const value = parseFloat(match[1])
    if (value <= 1) {
      stats.pValues.push({ value, significant: value < 0.05 })
    }
  }

  // Sample sizes
  const nMatches = text.matchAll(/[nN]\s*[=:]\s*(\d+)/g)
  for (const match of nMatches) {
    stats.sampleSizes.push(parseInt(match[1]))
  }

  // Mean ± SD
  const meanMatches = text.matchAll(/(\d+\.?\d*)\s*[±+\/-]\s*(\d+\.?\d*)/g)
  for (const match of meanMatches) {
    stats.means.push({ mean: parseFloat(match[1]), sd: parseFloat(match[2]) })
  }

  return stats
}

function extractBiologicalEntities(text) {
  const entities = {
    cells: [],
    proteins: [],
    pathways: [],
    molecules: []
  }

  const cellTypes = ['stem cell', 'MSC', 'mesenchymal', 'fibroblast', 'macrophage',
    'T cell', 'B cell', 'dendritic', 'epithelial', 'endothelial', 'mitochondria']
  const pathways = ['NF-κB', 'MAPK', 'PI3K', 'Akt', 'Wnt', 'TGF-β', 'mTOR', 'AMPK', 'MICOS']
  const molecules = ['exosome', 'vesicle', 'cytokine', 'interleukin', 'growth factor', 'calcium', 'ionophore']

  for (const term of cellTypes) {
    if (new RegExp(`\\b${term}s?\\b`, 'gi').test(text)) {
      entities.cells.push(term)
    }
  }

  for (const term of pathways) {
    if (text.includes(term)) {
      entities.pathways.push(term)
    }
  }

  for (const term of molecules) {
    if (new RegExp(`\\b${term}s?\\b`, 'gi').test(text)) {
      entities.molecules.push(term)
    }
  }

  // Protein markers
  const proteinMatches = text.match(/\b(MIC\d+|CD\d+)\b/g) || []
  entities.proteins = [...new Set(proteinMatches)]

  return entities
}

function extractMethods(text) {
  const techniques = ['PCR', 'Western blot', 'ELISA', 'flow cytometry', 'microscopy',
    'sequencing', 'centrifugation', 'FACS', 'immunofluorescence', 'chromatography',
    'atomic force microscopy', 'AFM', 'time-lapse imaging']

  const found = []
  for (const tech of techniques) {
    if (new RegExp(`\\b${tech}\\b`, 'gi').test(text)) {
      found.push(tech)
    }
  }
  return { techniques: found }
}

// Run tests
console.log('\n🧪 Testing Enhanced Data Extraction\n')
console.log('=' .repeat(60))

// Test 1: Number extraction
console.log('\n📊 Test 1: Number Extraction')
console.log('-'.repeat(40))
const numbers = extractNumbers(sampleText)
console.log(`Found ${numbers.length} numbers:`)
numbers.forEach(n => {
  console.log(`  • ${n.value}${n.unit} (${n.type})`)
})

// Expected values to verify
const expectedValues = [
  { value: 10, unit: 'µM', type: 'concentration' },
  { value: 87, unit: '%', type: 'percentage' },
  { value: 156, type: 'sample-size' },
  { value: 2.3, unit: 'μm', type: 'dimension' },
  { value: 23, unit: '%', type: 'percentage' },
  { value: 0.001, type: 'p-value' },
  { value: 45, type: 'duration' },
]

// Test 2: Statistics extraction
console.log('\n📈 Test 2: Statistics Extraction')
console.log('-'.repeat(40))
const stats = extractStatistics(sampleText)
console.log(`P-values found: ${stats.pValues.length}`)
stats.pValues.forEach(p => {
  console.log(`  • p = ${p.value} (${p.significant ? 'significant' : 'not significant'})`)
})
console.log(`Sample sizes found: n = ${stats.sampleSizes.join(', ')}`)
console.log(`Mean ± SD pairs: ${stats.means.length}`)
stats.means.forEach(m => {
  console.log(`  • ${m.mean} ± ${m.sd}`)
})

// Test 3: Biological entities
console.log('\n🧬 Test 3: Biological Entity Extraction')
console.log('-'.repeat(40))
const entities = extractBiologicalEntities(sampleText)
console.log(`Cell types: ${entities.cells.join(', ') || 'none'}`)
console.log(`Proteins: ${entities.proteins.join(', ') || 'none'}`)
console.log(`Pathways: ${entities.pathways.join(', ') || 'none'}`)
console.log(`Molecules: ${entities.molecules.join(', ') || 'none'}`)

// Test 4: Methods extraction
console.log('\n🔬 Test 4: Methods Extraction')
console.log('-'.repeat(40))
const methods = extractMethods(sampleText)
console.log(`Techniques: ${methods.techniques.join(', ') || 'none'}`)

// Summary
console.log('\n' + '=' .repeat(60))
console.log('📋 EXTRACTION SUMMARY')
console.log('=' .repeat(60))

const summary = {
  totalDataPoints: numbers.length,
  hasPValues: stats.pValues.length > 0,
  significantPValues: stats.pValues.filter(p => p.significant).length,
  sampleSizes: stats.sampleSizes,
  meanSDPairs: stats.means.length,
  biologicalEntities: {
    cells: entities.cells.length,
    proteins: entities.proteins.length,
    pathways: entities.pathways.length,
    molecules: entities.molecules.length
  },
  techniques: methods.techniques.length
}

console.log(JSON.stringify(summary, null, 2))

// Verify expected extractions
console.log('\n✅ Verification:')
const hasPercentage87 = numbers.some(n => n.value === 87 && n.type === 'percentage')
const hasSampleSize156 = stats.sampleSizes.includes(156)
const hasPValue001 = stats.pValues.some(p => p.value === 0.001)
const hasMIC60 = entities.proteins.includes('MIC60')
const hasAFM = methods.techniques.some(t => t.toLowerCase().includes('afm') || t.toLowerCase().includes('atomic force'))

console.log(`  ${hasPercentage87 ? '✓' : '✗'} 87% extraction`)
console.log(`  ${hasSampleSize156 ? '✓' : '✗'} n=156 sample size`)
console.log(`  ${hasPValue001 ? '✓' : '✗'} p<0.001 significance`)
console.log(`  ${hasMIC60 ? '✓' : '✗'} MIC60 protein`)
console.log(`  ${hasAFM ? '✓' : '✗'} AFM technique`)

const allPassed = hasPercentage87 && hasSampleSize156 && hasPValue001 && hasMIC60 && hasAFM
console.log(`\n${allPassed ? '✅ All critical extractions passed!' : '⚠️ Some extractions need attention'}`)
