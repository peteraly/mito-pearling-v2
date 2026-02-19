/**
 * ExtractorAgent - Handles PDF/text extraction and parsing
 *
 * Responsibilities:
 * - Parse PDF/text into structured data
 * - Identify sections (abstract, methods, results)
 * - Detect figure references
 * - Extract tables and statistics
 */

import { BaseAgent, AgentState } from './BaseAgent.js'
import { AgentEvents } from '../lib/eventBus.js'

export class ExtractorAgent extends BaseAgent {
  constructor(options = {}) {
    super('Extractor', {
      maxRetries: 2,
      timeout: 60000,
      ...options
    })
  }

  /**
   * Execute extraction
   * @param {Object} input - { type: 'pdf'|'text'|'url', content: string }
   * @returns {Promise<Object>} Extracted data
   */
  async execute(input) {
    if (!input || !input.type || !input.content) {
      throw new Error('Invalid input: requires type and content')
    }

    this.currentTask = `Extracting ${input.type} content`
    this.setProgress(10)

    this.emit(AgentEvents.EXTRACTION_STARTED, {
      type: input.type,
      contentLength: input.content.length
    })

    try {
      // Call the extraction API
      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input)
      })

      if (!response.ok) {
        throw new Error(`Extraction failed: ${response.statusText}`)
      }

      this.setProgress(30)

      // Parse SSE stream
      const extractedData = await this.parseSSEStream(response)

      if (!extractedData) {
        throw new Error('No data extracted from document')
      }

      this.setProgress(80)

      // Enhance extraction with additional parsing
      const enhancedData = this.enhanceExtraction(extractedData)

      this.setProgress(100)

      this.emit(AgentEvents.EXTRACTION_COMPLETE, {
        title: enhancedData.title,
        sectionCount: enhancedData.sections?.length || 0,
        figureCount: enhancedData.figures?.length || 0
      })

      return enhancedData
    } catch (error) {
      this.emit(AgentEvents.EXTRACTION_ERROR, {
        error: error.message
      })
      throw error
    }
  }

  /**
   * Parse SSE stream from extraction API
   */
  async parseSSEStream(response) {
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let extractedData = null

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6))

            if (data.progress) {
              this.setProgress(30 + data.progress * 0.5)
            }

            if (data.status === 'complete' && data.data) {
              extractedData = data.data
            }

            if (data.status === 'error') {
              throw new Error(data.message || 'Extraction failed')
            }
          } catch (parseError) {
            console.warn('[ExtractorAgent] Failed to parse SSE:', parseError.message)
          }
        }
      }
    }

    return extractedData
  }

  /**
   * Enhance extraction with additional parsing
   */
  enhanceExtraction(data) {
    const enhanced = { ...data }

    // Extract statistics from text
    if (!enhanced.statistics) {
      enhanced.statistics = this.extractStatistics(data)
    }

    // Identify key concepts
    enhanced.keyConcepts = this.identifyKeyConcepts(data)

    // Estimate paper type
    enhanced.paperType = this.classifyPaperType(data)

    // Extract quantitative data
    enhanced.quantitativeData = this.extractQuantitativeData(data)

    return enhanced
  }

  /**
   * Extract statistical values from text
   */
  extractStatistics(data) {
    const stats = []
    const text = [
      data.abstract,
      ...(data.sections?.map(s => s.content) || [])
    ].join(' ')

    // P-values
    const pValues = text.match(/p\s*[<>=]\s*[\d.]+/gi) || []
    pValues.forEach(p => stats.push({ type: 'p-value', value: p }))

    // N values
    const nValues = text.match(/n\s*=\s*\d+/gi) || []
    nValues.forEach(n => stats.push({ type: 'n', value: n }))

    // Percentages
    const percentages = text.match(/\d+(?:\.\d+)?%/g) || []
    percentages.forEach(p => stats.push({ type: 'percentage', value: p }))

    // Confidence intervals
    const cis = text.match(/95%\s*CI[:\s]*[\d.\-–,\s]+/gi) || []
    cis.forEach(ci => stats.push({ type: 'confidence-interval', value: ci }))

    return stats
  }

  /**
   * Identify key concepts from text
   */
  identifyKeyConcepts(data) {
    const concepts = []
    const text = (data.title + ' ' + data.abstract).toLowerCase()

    // Scientific concept patterns
    const patterns = [
      { pattern: /mitochondri/i, concept: 'mitochondria' },
      { pattern: /calcium|ca2?\+/i, concept: 'calcium signaling' },
      { pattern: /membrane/i, concept: 'membrane dynamics' },
      { pattern: /protein/i, concept: 'protein function' },
      { pattern: /gene|genetic|dna|rna/i, concept: 'genetics' },
      { pattern: /neuron|neural|brain/i, concept: 'neuroscience' },
      { pattern: /cell\s+death|apoptosis/i, concept: 'cell death' },
      { pattern: /metabolism|metabolic/i, concept: 'metabolism' },
      { pattern: /stress|damage/i, concept: 'cellular stress' },
      { pattern: /fission|fusion/i, concept: 'organelle dynamics' }
    ]

    patterns.forEach(({ pattern, concept }) => {
      if (pattern.test(text)) {
        concepts.push(concept)
      }
    })

    return [...new Set(concepts)]
  }

  /**
   * Classify paper type based on content
   */
  classifyPaperType(data) {
    const text = (data.title + ' ' + data.abstract).toLowerCase()

    if (/clinical|patient|trial/i.test(text)) return 'clinical'
    if (/neuron|brain|neural/i.test(text)) return 'neuroscience'
    if (/physics|force|tension|mechanics/i.test(text)) return 'biophysics'
    if (/gene|genetic|mutation|knockout/i.test(text)) return 'genetics'
    if (/cell|mitochondri|membrane/i.test(text)) return 'cell_biology'
    if (/ecology|environment|population/i.test(text)) return 'ecology'
    if (/chemistry|molecule|compound/i.test(text)) return 'chemistry'

    return 'biology'
  }

  /**
   * Extract quantitative data from text
   */
  extractQuantitativeData(data) {
    const quant = []
    const text = [
      data.abstract,
      ...(data.sections?.map(s => s.content) || [])
    ].join(' ')

    // Numbers with units
    const withUnits = text.match(/\d+(?:\.\d+)?\s*(?:nm|μm|mm|cm|ms|s|min|h|Hz|kDa|mM|μM|nM|mV|pA|nN)/gi) || []
    withUnits.forEach(v => quant.push({ value: v.trim(), type: 'measurement' }))

    // Fold changes
    const folds = text.match(/\d+(?:\.\d+)?-?fold/gi) || []
    folds.forEach(f => quant.push({ value: f, type: 'fold-change' }))

    // Ratios
    const ratios = text.match(/\d+:\d+/g) || []
    ratios.forEach(r => quant.push({ value: r, type: 'ratio' }))

    return quant
  }
}

export default ExtractorAgent
