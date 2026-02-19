/**
 * POST /api/process
 *
 * Unified endpoint that triggers the autonomous agent pipeline.
 * Uses Server-Sent Events (SSE) for real-time progress updates.
 *
 * Input:
 * - type: 'pdf' | 'text' | 'url'
 * - content: base64 (pdf), string (text), or URL
 * - panelCount: number (default 8)
 *
 * Output (SSE stream):
 * - status events: pipeline:started, pipeline:phase, panel:generated, pipeline:complete
 * - error events: pipeline:error
 */

export const config = {
  maxDuration: 300, // 5 minutes for full pipeline
};

import Anthropic from '@anthropic-ai/sdk';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured' });
  }

  // Enable SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const sendEvent = (event, data) => {
    res.write(`data: ${JSON.stringify({ event, ...data })}\n\n`);
  };

  try {
    const { type, content, panelCount = 8 } = req.body;

    // Validate input
    if (!type || !content) {
      sendEvent('error', { message: 'Missing required fields: type and content' });
      return res.end();
    }

    if (!['pdf', 'text', 'url'].includes(type)) {
      sendEvent('error', { message: 'Invalid type. Must be: pdf, text, or url' });
      return res.end();
    }

    sendEvent('pipeline:started', {
      type,
      contentLength: content.length,
      panelCount,
      timestamp: Date.now()
    });

    const client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    // =====================
    // PHASE 1: EXTRACTION
    // =====================
    sendEvent('pipeline:phase', { phase: 'extraction', progress: 5 });

    let extractedText = '';

    if (type === 'pdf') {
      // PDF extraction (simplified - in production use pdf-parse)
      const buffer = Buffer.from(content, 'base64');
      extractedText = `PDF content (${buffer.length} bytes)`;
      // TODO: Integrate proper PDF parsing
    } else if (type === 'text') {
      extractedText = content;
    } else if (type === 'url') {
      const response = await fetch(content);
      extractedText = await response.text();
    }

    // Parse scientific text
    const extractedData = parseScientificText(extractedText);

    sendEvent('extraction:complete', {
      title: extractedData.title,
      sectionCount: extractedData.sections?.length || 0,
      figureCount: extractedData.figures?.length || 0
    });

    // =====================
    // PHASE 2: ANALYSIS
    // =====================
    sendEvent('pipeline:phase', { phase: 'analysis', progress: 15 });

    const contentAnalysis = await analyzeContent(client, extractedData);

    sendEvent('analysis:complete', {
      scienceType: contentAnalysis.scienceType,
      conceptCount: contentAnalysis.keyConcepts?.length || 0
    });

    // =====================
    // PHASE 3: PANEL PLANNING
    // =====================
    sendEvent('pipeline:phase', { phase: 'planning', progress: 25 });

    const panelStructure = await planPanels(client, extractedData, contentAnalysis, panelCount);

    sendEvent('planning:complete', {
      panelCount: panelStructure.length
    });

    // =====================
    // PHASE 4: VISUALIZATION GENERATION
    // =====================
    sendEvent('pipeline:phase', { phase: 'visualization', progress: 30 });

    const generatedPanels = [];
    const batchSize = 3;

    for (let i = 0; i < panelStructure.length; i += batchSize) {
      const batch = panelStructure.slice(i, Math.min(i + batchSize, panelStructure.length));

      const progress = 30 + (i / panelStructure.length) * 60;
      sendEvent('pipeline:phase', {
        phase: 'visualization',
        progress,
        batchStart: i,
        batchSize: batch.length,
        total: panelStructure.length
      });

      // Process batch in parallel
      const batchPromises = batch.map((panelSpec, batchIndex) =>
        generatePanel(client, extractedData, panelSpec, i + batchIndex, contentAnalysis)
      );

      try {
        const batchResults = await Promise.all(batchPromises);

        for (const panel of batchResults) {
          if (panel) {
            generatedPanels.push(panel);
            sendEvent('panel:generated', {
              panelId: panel.panelId,
              title: panel.title,
              visualizationType: panel.visualizationType,
              totalGenerated: generatedPanels.length,
              totalPanels: panelStructure.length
            });
          }
        }
      } catch (batchError) {
        console.error('[process] Batch error:', batchError.message);
        sendEvent('warning', {
          message: `Batch error: ${batchError.message}`,
          batchStart: i
        });
      }
    }

    // =====================
    // PHASE 5: COMPLETE
    // =====================
    sendEvent('pipeline:phase', { phase: 'complete', progress: 100 });

    sendEvent('pipeline:complete', {
      panelCount: generatedPanels.length,
      panels: generatedPanels,
      metadata: {
        title: extractedData.title,
        scienceType: contentAnalysis.scienceType,
        timestamp: Date.now()
      }
    });

    res.end();

  } catch (error) {
    console.error('[process] Pipeline error:', error.message);
    sendEvent('pipeline:error', {
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
    res.end();
  }
}

/**
 * Parse scientific text into structured format
 */
function parseScientificText(text) {
  const lines = text.split('\n').filter(l => l.trim());

  // Extract title
  const title = lines[0] || 'Untitled';

  // Find abstract
  let abstract = '';
  const abstractIndex = lines.findIndex(l => l.toLowerCase().includes('abstract'));
  if (abstractIndex !== -1) {
    abstract = lines.slice(abstractIndex + 1, abstractIndex + 8).join(' ');
  } else {
    // Use first few lines as abstract
    abstract = lines.slice(1, 6).join(' ');
  }

  // Extract sections
  const sections = [];
  const sectionHeaders = ['introduction', 'methods', 'results', 'discussion', 'conclusion'];

  for (const header of sectionHeaders) {
    const idx = lines.findIndex(l => l.toLowerCase().includes(header));
    if (idx !== -1) {
      sections.push({
        heading: lines[idx],
        content: lines.slice(idx + 1, idx + 15).join(' ')
      });
    }
  }

  // Extract figure references
  const figures = [];
  const figureRegex = /figure\s*(\d+[a-z]?)/gi;
  let match;
  const figureSet = new Set();
  while ((match = figureRegex.exec(text)) !== null) {
    const figId = `fig${match[1].toLowerCase()}`;
    if (!figureSet.has(figId)) {
      figureSet.add(figId);
      figures.push({ id: figId, caption: `Figure ${match[1]}` });
    }
  }

  // Extract statistics
  const statistics = [];
  const pValues = text.match(/p\s*[<>=]\s*[\d.]+/gi) || [];
  pValues.forEach(p => statistics.push({ type: 'p-value', value: p }));

  const nValues = text.match(/n\s*=\s*\d+/gi) || [];
  nValues.forEach(n => statistics.push({ type: 'n', value: n }));

  return {
    title,
    abstract,
    sections,
    figures,
    statistics,
    tables: [],
    references: []
  };
}

/**
 * Analyze content to determine visualization needs
 */
async function analyzeContent(client, extractedData) {
  const prompt = `You are a scientific visualization expert. Analyze this research paper excerpt:

Title: ${extractedData.title}
Abstract: ${extractedData.abstract}
Figures: ${extractedData.figures?.map(f => f.caption).join(', ') || 'None'}

Return ONLY valid JSON:
{
  "scienceType": "cell biology | neuroscience | physics | genetics | clinical | other",
  "keyConcepts": [
    {"concept": "name", "type": "structure | process | comparison | mechanism"}
  ],
  "primaryStructures": ["list of structures mentioned"],
  "processes": ["list of processes/mechanisms"],
  "comparisons": ["list of comparisons made"],
  "suggestedVizTypes": ["cell_diagram", "molecular_animation", "before_after", etc]
}`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }]
    });

    const parsed = safeParseJSON(response.content[0].text);
    return parsed || {
      scienceType: 'biology',
      keyConcepts: [],
      suggestedVizTypes: ['cell_diagram']
    };
  } catch (error) {
    console.error('[analyzeContent] Error:', error.message);
    return {
      scienceType: 'biology',
      keyConcepts: [],
      suggestedVizTypes: ['cell_diagram']
    };
  }
}

/**
 * Plan panel structure
 */
async function planPanels(client, extractedData, contentAnalysis, panelCount) {
  const prompt = `Plan ${panelCount} visualization panels for this paper:

Title: ${extractedData.title}
Abstract: ${extractedData.abstract?.substring(0, 500)}
Science Type: ${contentAnalysis.scienceType}
Key Concepts: ${JSON.stringify(contentAnalysis.keyConcepts)}

VISUALIZATION TYPES:
- cell_diagram: Biological structure visualization
- molecular_animation: Animated molecular process
- pathway_diagram: Signaling/metabolic pathway
- force_simulation: Physics/mechanics simulation
- parameter_explorer: Mathematical model with sliders
- before_after: Treatment/comparison visualization
- timeline_animation: Temporal progression
- recovery_curve: FRAP-style dynamics
- network_graph: Interaction network
- bar_chart: Quantitative comparison
- line_graph: Time series

IMPORTANT: Choose visualization types that EXPLAIN THE CONCEPT, not just display numbers.

Return ONLY valid JSON array:
[
  {
    "panelId": 1,
    "title": "descriptive title",
    "focus": "what aspect this covers",
    "visualizationType": "type from list above",
    "svgDescription": "detailed description of what to draw"
  }
]`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }]
    });

    const parsed = safeParseJSON(response.content[0].text);
    if (Array.isArray(parsed)) {
      return parsed;
    }

    // Fallback
    return Array.from({ length: panelCount }, (_, i) => ({
      panelId: i + 1,
      title: `Panel ${i + 1}: ${extractedData.title?.substring(0, 30) || 'Analysis'}`,
      focus: 'Key findings',
      visualizationType: 'cell_diagram',
      svgDescription: 'Scientific visualization'
    }));
  } catch (error) {
    console.error('[planPanels] Error:', error.message);
    return Array.from({ length: panelCount }, (_, i) => ({
      panelId: i + 1,
      title: `Panel ${i + 1}`,
      visualizationType: 'cell_diagram'
    }));
  }
}

/**
 * Generate a single panel
 */
async function generatePanel(client, extractedData, panelSpec, index, contentAnalysis) {
  const prompt = `Generate a complete visualization panel:

Paper: ${extractedData.title}
Panel ${index + 1}: ${panelSpec.title}
Focus: ${panelSpec.focus}
Visualization Type: ${panelSpec.visualizationType}
Description: ${panelSpec.svgDescription}

Return ONLY valid JSON:
{
  "panelId": ${index + 1},
  "title": "${panelSpec.title}",
  "visualizationType": "${panelSpec.visualizationType}",
  "color": "#hex (green=#22c55e for healthy, red=#ef4444 for stress, blue=#3b82f6 for neutral, purple=#8b5cf6 for genetics)",
  "icon": "relevant emoji",
  "content": {
    "simple": {
      "emoji": "emoji",
      "headline": "One sentence for general audience",
      "analogy": "Relatable real-world analogy",
      "keyNumber": { "value": "key stat", "label": "what it means" }
    },
    "standard": {
      "mechanism": "2-3 sentence mechanism",
      "findings": ["Finding 1", "Finding 2"],
      "methods": "Brief methods"
    },
    "expert": {
      "technicalDetail": "Technical explanation",
      "statistics": "p-values, n values",
      "caveats": "Limitations",
      "citation": "Figure reference"
    }
  },
  "data": {
    // Visualization-specific data
  }
}`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }]
    });

    const parsed = safeParseJSON(response.content[0].text);

    if (parsed) {
      return {
        ...parsed,
        panelId: parsed.panelId || index + 1,
        visualizationType: panelSpec.visualizationType,
        data: parsed.data || generateDefaultData(panelSpec.visualizationType)
      };
    }

    return createFallbackPanel(panelSpec, index);
  } catch (error) {
    console.error(`[generatePanel] Error for panel ${index + 1}:`, error.message);
    return createFallbackPanel(panelSpec, index);
  }
}

/**
 * Generate default data for visualization type
 */
function generateDefaultData(vizType) {
  const defaults = {
    cell_diagram: {
      structures: [
        { id: 'membrane', label: 'Membrane', color: '#3b82f6' },
        { id: 'inner', label: 'Inner Structure', color: '#22c55e' }
      ]
    },
    molecular_animation: {
      frames: ['Initial', 'Transition', 'Final'],
      duration: 3000
    },
    pathway_diagram: {
      nodes: [
        { id: 'start', label: 'Start', x: 50, y: 100 },
        { id: 'end', label: 'End', x: 350, y: 100 }
      ],
      edges: [{ from: 'start', to: 'end' }]
    },
    before_after: {
      before: { label: 'Before', description: 'Initial state', color: '#3b82f6' },
      after: { label: 'After', description: 'Final state', color: '#22c55e' }
    },
    bar_chart: {
      labels: ['Group A', 'Group B', 'Group C'],
      values: [80, 100, 60]
    },
    line_graph: {
      labels: ['T1', 'T2', 'T3', 'T4'],
      values: [20, 50, 80, 70]
    }
  };

  return defaults[vizType] || defaults.bar_chart;
}

/**
 * Create fallback panel
 */
function createFallbackPanel(panelSpec, index) {
  return {
    panelId: index + 1,
    title: panelSpec.title || `Panel ${index + 1}`,
    visualizationType: panelSpec.visualizationType || 'bar_chart',
    color: '#3b82f6',
    icon: '📊',
    error: 'Generation fallback',
    data: generateDefaultData(panelSpec.visualizationType || 'bar_chart'),
    content: {
      simple: {
        emoji: '🔬',
        headline: panelSpec.title || 'Research Finding',
        analogy: 'This visualization shows key findings from the research.',
        keyNumber: { value: 'See paper', label: 'for details' }
      },
      standard: {
        mechanism: 'This panel illustrates findings from the research.',
        findings: ['Key finding from the paper'],
        methods: 'Standard scientific methods'
      },
      expert: {
        technicalDetail: 'Technical analysis of research findings.',
        statistics: 'See paper for details',
        caveats: 'Visualization simplified for clarity',
        citation: panelSpec.reference || 'Research Paper'
      }
    }
  };
}

/**
 * Safely parse JSON from LLM output
 */
function safeParseJSON(text) {
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch (e) {
    // Continue
  }

  // Try extracting from code blocks
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (codeBlockMatch) {
    try {
      return JSON.parse(codeBlockMatch[1]);
    } catch (e) {
      // Continue
    }
  }

  // Try extracting JSON object/array
  const jsonMatch = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
  if (!jsonMatch) return null;

  try {
    // Fix common issues
    let fixed = jsonMatch[0]
      .replace(/,(\s*[}\]])/g, '$1')  // Remove trailing commas
      .replace(/'([^']*)'(\s*[,:}\]])/g, '"$1"$2')  // Fix single quotes
      .replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)(\s*:)/g, '$1"$2"$3');  // Quote keys

    return JSON.parse(fixed);
  } catch (e) {
    console.error('[safeParseJSON] Failed:', e.message);
    return null;
  }
}
