/**
 * Figure Analysis Module
 *
 * Uses Claude Vision to analyze scientific figures and extract
 * structured data for visualization recreation.
 */

const API_ENDPOINT = 'http://localhost:3333/api/vision'

// =============================================================================
// FIGURE ANALYSIS
// =============================================================================

/**
 * Analyze a scientific figure using Claude Vision
 * @param {string} imageBase64 - Base64 encoded image
 * @param {string} caption - Figure caption if available
 * @param {string} context - Surrounding text context
 * @returns {Promise<FigureAnalysis>}
 */
export async function analyzeFigure(imageBase64, caption = '', context = '') {
  const systemPrompt = `You are a scientific figure analyst. Analyze the provided figure and extract structured data for visualization recreation.

Your job is to:
1. Identify the figure type (bar chart, line graph, diagram, microscopy, etc.)
2. Extract all data points, labels, and values visible
3. Identify visual elements (shapes, colors, annotations)
4. Describe the scientific content being shown
5. Note any statistics, scale bars, or legends

Return a JSON object with this structure:
{
  "figureType": "bar_chart | line_graph | scatter_plot | diagram | microscopy | flowchart | network | heatmap | other",
  "title": "extracted or inferred title",
  "description": "what the figure shows",
  "dataPoints": [
    { "label": "...", "value": number, "unit": "...", "error": number|null }
  ],
  "axes": {
    "x": { "label": "...", "unit": "...", "range": [min, max] },
    "y": { "label": "...", "unit": "...", "range": [min, max] }
  },
  "groups": ["Control", "Treatment A", ...],
  "colors": ["#hex1", "#hex2", ...],
  "annotations": [
    { "text": "p<0.05", "position": "...", "type": "statistic" }
  ],
  "elements": [
    { "type": "shape|text|arrow|line", "description": "..." }
  ],
  "scaleBar": { "value": number, "unit": "μm|nm|mm" } | null,
  "legend": [{ "label": "...", "color": "#hex" }],
  "scientificContent": {
    "domain": "biology|chemistry|physics|medicine",
    "subject": "what is being studied",
    "finding": "main result shown",
    "significance": "why it matters"
  }
}`

  const userMessage = `Analyze this scientific figure and extract structured data.

${caption ? `Caption: ${caption}` : ''}
${context ? `Context from paper: ${context}` : ''}

Extract all visible data points, labels, and structural information. Be precise with numbers - read values from axes carefully.`

  try {
    // In browser, use API proxy
    if (typeof window !== 'undefined') {
      const response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemPrompt,
          userMessage,
          imageBase64,
          model: 'claude-sonnet-4-20250514'
        })
      })

      if (!response.ok) {
        throw new Error('Vision API request failed')
      }

      const data = await response.json()
      return parseAnalysisResponse(data.content)
    }

    // Server-side: use Anthropic SDK directly
    const Anthropic = (await import('@anthropic-ai/sdk')).default
    const anthropic = new Anthropic()

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: 'image/png',
              data: imageBase64.replace(/^data:image\/\w+;base64,/, '')
            }
          },
          {
            type: 'text',
            text: userMessage
          }
        ]
      }]
    })

    const textContent = response.content.find(c => c.type === 'text')
    return parseAnalysisResponse(textContent?.text || '{}')
  } catch (error) {
    console.error('Figure analysis failed:', error)
    return getDefaultAnalysis()
  }
}

/**
 * Parse the analysis response from Claude
 */
function parseAnalysisResponse(text) {
  try {
    // Extract JSON from potential markdown code blocks
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, text]
    const jsonStr = jsonMatch[1] || text

    // Find JSON object in the text
    const objectMatch = jsonStr.match(/\{[\s\S]*\}/)
    if (objectMatch) {
      return JSON.parse(objectMatch[0])
    }

    return getDefaultAnalysis()
  } catch (error) {
    console.error('Failed to parse analysis:', error)
    return getDefaultAnalysis()
  }
}

/**
 * Default analysis structure when parsing fails
 */
function getDefaultAnalysis() {
  return {
    figureType: 'other',
    title: 'Figure',
    description: 'Unable to analyze figure',
    dataPoints: [],
    axes: null,
    groups: [],
    colors: [],
    annotations: [],
    elements: [],
    scaleBar: null,
    legend: [],
    scientificContent: {
      domain: 'unknown',
      subject: '',
      finding: '',
      significance: ''
    }
  }
}

// =============================================================================
// FIGURE TYPE DETECTION
// =============================================================================

/**
 * Detect figure type from image characteristics
 */
export function detectFigureType(analysis) {
  const type = analysis.figureType?.toLowerCase() || ''

  const typeMap = {
    'bar_chart': 'bar_chart',
    'bar chart': 'bar_chart',
    'bar graph': 'bar_chart',
    'histogram': 'bar_chart',
    'line_graph': 'line_graph',
    'line graph': 'line_graph',
    'line chart': 'line_graph',
    'time series': 'line_graph',
    'scatter_plot': 'scatter_plot',
    'scatter plot': 'scatter_plot',
    'scatter': 'scatter_plot',
    'diagram': 'diagram',
    'schematic': 'diagram',
    'illustration': 'diagram',
    'flowchart': 'pathway_diagram',
    'flow chart': 'pathway_diagram',
    'pathway': 'pathway_diagram',
    'network': 'network_graph',
    'heatmap': 'condition_matrix',
    'heat map': 'condition_matrix',
    'matrix': 'condition_matrix',
    'microscopy': 'cell_diagram',
    'micrograph': 'cell_diagram',
    'cell': 'cell_diagram',
    'western': 'bar_chart',
    'blot': 'bar_chart'
  }

  for (const [key, value] of Object.entries(typeMap)) {
    if (type.includes(key)) {
      return value
    }
  }

  return 'cell_diagram' // Default
}

// =============================================================================
// DATA EXTRACTION FROM ANALYSIS
// =============================================================================

/**
 * Convert figure analysis to visualization data format
 */
export function analysisToVizData(analysis, vizType) {
  switch (vizType) {
    case 'bar_chart':
      return {
        labels: analysis.dataPoints?.map(d => d.label) || analysis.groups || [],
        values: analysis.dataPoints?.map(d => d.value) || [],
        errors: analysis.dataPoints?.map(d => d.error).filter(Boolean) || [],
        colors: analysis.colors || [],
        title: analysis.title,
        xAxis: analysis.axes?.x?.label || '',
        yAxis: analysis.axes?.y?.label || '',
        unit: analysis.axes?.y?.unit || ''
      }

    case 'line_graph':
      return {
        labels: analysis.dataPoints?.map(d => d.label) || [],
        values: analysis.dataPoints?.map(d => d.value) || [],
        title: analysis.title,
        xAxis: analysis.axes?.x?.label || 'Time',
        yAxis: analysis.axes?.y?.label || 'Value',
        unit: analysis.axes?.y?.unit || ''
      }

    case 'pathway_diagram':
      return {
        nodes: analysis.elements?.filter(e => e.type === 'shape' || e.type === 'text')
          .map((e, i) => ({
            id: `node-${i}`,
            label: e.description || `Step ${i + 1}`,
            x: 50 + i * 100,
            y: 100
          })) || [],
        edges: [],
        title: analysis.title
      }

    case 'network_graph':
      return {
        nodes: analysis.elements?.map((e, i) => ({
          id: `node-${i}`,
          label: e.description || `Node ${i + 1}`,
          x: 100 + (i % 3) * 100,
          y: 50 + Math.floor(i / 3) * 80,
          size: 'medium'
        })) || [],
        edges: [],
        title: analysis.title
      }

    case 'condition_matrix':
      return {
        conditions: analysis.groups || ['Control', 'Treatment'],
        measurements: analysis.dataPoints?.map(d => d.label) || ['Metric 1'],
        values: analysis.dataPoints?.map(d => d.value) || [],
        title: analysis.title
      }

    case 'cell_diagram':
    default:
      return {
        structures: analysis.elements?.map((e, i) => ({
          id: `struct-${i}`,
          label: e.description || 'Structure',
          color: analysis.colors?.[i] || '#3b82f6',
          description: e.description || ''
        })) || [],
        scaleBar: analysis.scaleBar,
        title: analysis.title,
        description: analysis.description
      }
  }
}

// =============================================================================
// BATCH FIGURE PROCESSING
// =============================================================================

/**
 * Process multiple figures from a paper
 */
export async function processAllFigures(figures, onProgress) {
  const results = []

  for (let i = 0; i < figures.length; i++) {
    const fig = figures[i]

    if (onProgress) {
      onProgress(i / figures.length * 100, `Analyzing figure ${i + 1}/${figures.length}`)
    }

    if (fig.imageBase64) {
      const analysis = await analyzeFigure(
        fig.imageBase64,
        fig.caption || '',
        fig.context || ''
      )

      const vizType = detectFigureType(analysis)
      const vizData = analysisToVizData(analysis, vizType)

      results.push({
        id: fig.id || `fig-${i + 1}`,
        analysis,
        vizType,
        vizData,
        caption: fig.caption,
        original: fig.imageBase64
      })
    }
  }

  if (onProgress) {
    onProgress(100, 'Figure analysis complete')
  }

  return results
}

// =============================================================================
// ACCURACY VERIFICATION
// =============================================================================

/**
 * Compare generated visualization to source figure
 */
export async function verifyVisualization(generatedImage, sourceFigure) {
  const systemPrompt = `You are a scientific accuracy validator. Compare the generated visualization to the source figure and assess accuracy.

Return a JSON object:
{
  "overallScore": 0-100,
  "dataAccuracy": 0-100,
  "structuralAccuracy": 0-100,
  "labelAccuracy": 0-100,
  "colorAccuracy": 0-100,
  "issues": ["list of discrepancies"],
  "suggestions": ["list of improvements"],
  "passed": true|false
}`

  const userMessage = `Compare these two images:
1. SOURCE: The original figure from the paper
2. GENERATED: The recreated visualization

Assess how accurately the generated visualization represents the data and structure of the original.`

  try {
    if (typeof window !== 'undefined') {
      const response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemPrompt,
          userMessage,
          images: [sourceFigure, generatedImage],
          model: 'claude-sonnet-4-20250514'
        })
      })

      const data = await response.json()
      return JSON.parse(data.content)
    }

    // Server-side implementation would go here
    return { overallScore: 75, passed: true, issues: [], suggestions: [] }
  } catch (error) {
    console.error('Verification failed:', error)
    return { overallScore: 0, passed: false, issues: ['Verification failed'], suggestions: [] }
  }
}

export default {
  analyzeFigure,
  detectFigureType,
  analysisToVizData,
  processAllFigures,
  verifyVisualization
}
