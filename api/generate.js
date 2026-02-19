// POST /api/generate
// Generates intelligent scientific visualizations using Claude
// FEATURES: Content analysis, custom SVG generation, rich interactivity
// RELIABILITY: Structured logging, safe parsing, validation, repair

export const config = {
  maxDuration: 60,
};

import Anthropic from '@anthropic-ai/sdk';

// Import reliability utilities
import { safeParseJSON as safeParse, extractPanels } from '../src/lib/safeParseJSON.js';
import { validateAndNormalize } from '../src/lib/validateAndNormalize.js';
import { quickRepair, repairPanelSpec } from '../src/lib/repairAgent.js';
import { logger, PipelineStage } from '../src/lib/logger.js';
import { createStructuredError, mapErrorToCode, getUserMessage } from '../src/lib/errorCodes.js';

/**
 * Visualization Type Taxonomy
 * Maps scientific content types to appropriate visualization approaches
 */
const VISUALIZATION_TAXONOMY = {
  // BIOLOGICAL VISUALIZATIONS
  cell_diagram: {
    description: 'Cross-section or structure of cell/organelle',
    interactive: ['hover labels', 'zoom regions', 'toggle layers'],
    examples: ['mitochondrion structure', 'membrane dynamics', 'protein localization'],
    svgRequired: true
  },
  molecular_animation: {
    description: 'Animated molecular/cellular process',
    interactive: ['play/pause', 'speed control', 'step through'],
    examples: ['protein folding', 'ion channel opening', 'vesicle fusion'],
    svgRequired: true
  },
  pathway_diagram: {
    description: 'Biochemical or signaling pathway',
    interactive: ['highlight path', 'show/hide components', 'click for details'],
    examples: ['metabolic pathway', 'signal transduction', 'gene regulation'],
    svgRequired: true
  },

  // PHYSICAL/MECHANICAL VISUALIZATIONS
  force_simulation: {
    description: 'Interactive physics simulation',
    interactive: ['drag objects', 'adjust parameters', 'see real-time response'],
    examples: ['membrane tension', 'AFM probing', 'fluid dynamics'],
    svgRequired: true
  },
  parameter_explorer: {
    description: 'Sliders to explore mathematical relationships',
    interactive: ['adjust variables', 'see equation update', 'preset conditions'],
    examples: ['Rayleigh-Plateau instability', 'dose-response curves', 'kinetic models'],
    svgRequired: true
  },

  // COMPARATIVE VISUALIZATIONS
  before_after: {
    description: 'Side-by-side or toggle comparison',
    interactive: ['slider reveal', 'toggle switch', 'highlight differences'],
    examples: ['treatment effect', 'wild-type vs mutant', 'time points'],
    svgRequired: true
  },
  condition_matrix: {
    description: 'Grid showing multiple conditions',
    interactive: ['hover details', 'filter conditions', 'sort by metric'],
    examples: ['drug screen results', 'genetic knockouts', 'environmental conditions'],
    svgRequired: false
  },

  // TEMPORAL VISUALIZATIONS
  timeline_animation: {
    description: 'Animated sequence over time',
    interactive: ['scrub timeline', 'play/pause', 'speed control'],
    examples: ['disease progression', 'developmental stages', 'experiment timeline'],
    svgRequired: true
  },
  recovery_curve: {
    description: 'FRAP-style recovery or dynamic measurement',
    interactive: ['play animation', 'show half-time', 'compare conditions'],
    examples: ['FRAP', 'calcium transients', 'fluorescence decay'],
    svgRequired: true
  },

  // STRUCTURAL VISUALIZATIONS
  anatomy_diagram: {
    description: 'Labeled anatomical structure',
    interactive: ['hover labels', 'click to zoom', 'rotate 3D'],
    examples: ['brain regions', 'organ cross-section', 'tissue layers'],
    svgRequired: true
  },
  network_graph: {
    description: 'Connected nodes showing relationships',
    interactive: ['drag nodes', 'highlight connections', 'filter by type'],
    examples: ['protein interactions', 'neural circuits', 'gene networks'],
    svgRequired: true
  },

  // QUANTITATIVE (fallback for pure data)
  bar_chart: {
    description: 'Bar chart for numerical group comparisons',
    interactive: ['hover values', 'sort bars'],
    examples: ['expression levels', 'treatment groups'],
    svgRequired: false
  },
  line_graph: {
    description: 'Line graph for time series or continuous data',
    interactive: ['hover values', 'zoom range'],
    examples: ['time course', 'dose response'],
    svgRequired: false
  }
};

/**
 * Robust JSON parser using the reliability utilities
 * Delegates to the comprehensive safeParse from safeParseJSON.js
 */
function safeParseJSON(text) {
  if (!text || typeof text !== 'string') return null;

  // First try the new comprehensive parser
  const result = safeParse(text);
  if (result.success) {
    return result.data;
  }

  // Try quick repair as fallback
  const repaired = quickRepair(text);
  if (repaired.ok) {
    logger.debug('JSON fixed via quickRepair', { fixes: repaired.fixed });
    return repaired.data;
  }

  logger.warn('JSON parsing failed', {
    error: result.error?.message,
    strategy: result.strategy,
    attempts: result.attempts?.length
  });

  return null;
}

/**
 * Extract React component code from LLM response
 */
function extractComponentCode(text) {
  if (!text) return null;

  // Look for JSX/JavaScript code blocks
  const codeBlockMatch = text.match(/```(?:jsx|javascript|js|react)?\s*([\s\S]*?)\s*```/);
  if (codeBlockMatch) {
    return codeBlockMatch[1].trim();
  }

  // Look for function component patterns
  const componentMatch = text.match(/((?:const|function)\s+\w+\s*=?\s*\([^)]*\)\s*=>\s*\{[\s\S]*\}|function\s+\w+\s*\([^)]*\)\s*\{[\s\S]*\})/);
  if (componentMatch) {
    return componentMatch[1].trim();
  }

  return null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured' });
  }

  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  // Start logging run
  const runId = logger.startRun(req.body?.extractedData?.title || 'unknown');
  logger.setStage(PipelineStage.GENERATE);

  // Enable streaming
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const sendEvent = (data) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  try {
    const { extractedData, panelCount = 8 } = req.body;

    logger.generate.start(panelCount);
    logger.info('Starting intelligent generation', { title: extractedData?.title, panelCount });

    if (!extractedData) {
      const error = createStructuredError('EXTRACT_NO_CONTENT', { reason: 'No extracted data provided' });
      sendEvent({ status: 'error', message: getUserMessage('EXTRACT_NO_CONTENT'), errorCode: error.code });
      logger.error('No extracted data', null, error);
      return res.end();
    }

    sendEvent({
      status: 'generating',
      progress: 5,
      message: 'Analyzing scientific content...'
    });

    // STEP 1: Content Analysis - Understand the science
    const contentAnalysis = await analyzeContent(client, extractedData);

    sendEvent({
      status: 'generating',
      progress: 15,
      message: `Identified ${contentAnalysis.scienceType} content. Planning ${panelCount} visualizations...`
    });

    // STEP 2: Plan Panel Structure with intelligent viz type selection
    const panelStructure = await planPanels(client, extractedData, contentAnalysis, panelCount);

    sendEvent({
      status: 'generating',
      progress: 25,
      message: `Generating ${panelStructure.length} custom visualizations...`,
      totalPanels: panelStructure.length
    });

    // STEP 3: Generate panels in parallel batches
    const batchSize = 3;
    const generatedPanels = [];

    for (let i = 0; i < panelStructure.length; i += batchSize) {
      const batch = panelStructure.slice(i, Math.min(i + batchSize, panelStructure.length));

      sendEvent({
        status: 'generating',
        progress: 25 + (i / panelStructure.length) * 70,
        message: `Generating panels ${i + 1}-${Math.min(i + batchSize, panelStructure.length)}...`,
        panelsGenerated: generatedPanels.length,
        totalPanels: panelStructure.length
      });

      const batchPromises = batch.map((panelSpec, batchIndex) =>
        generateIntelligentPanel(client, extractedData, panelSpec, i + batchIndex, contentAnalysis)
      );

      try {
        const batchResults = await Promise.all(batchPromises);

        for (const panel of batchResults) {
          if (panel) {
            // Validate and normalize each panel
            logger.setStage(PipelineStage.VALIDATE);
            const { ok, spec: validatedPanel, validation } = validateAndNormalize(panel);

            if (ok) {
              generatedPanels.push(validatedPanel);
              logger.generate.panel(validatedPanel.panelId, 'success');
              sendEvent({
                status: 'panel_complete',
                panel: validatedPanel,
                panelsGenerated: generatedPanels.length,
                totalPanels: panelStructure.length,
                validation: { warnings: validation.warnings }
              });
            } else {
              // Validation failed - still include panel but flag it
              logger.validate.warning(panel.panelId, validation.errors);
              const panelWithError = {
                ...panel,
                error: {
                  code: 'SCHEMA_VALIDATION_FAILED',
                  message: validation.errors.join('; '),
                  recoverable: true
                },
                validationErrors: validation.errors,
                validationWarnings: validation.warnings
              };
              generatedPanels.push(panelWithError);
              sendEvent({
                status: 'panel_complete',
                panel: panelWithError,
                panelsGenerated: generatedPanels.length,
                totalPanels: panelStructure.length,
                validation: { errors: validation.errors, warnings: validation.warnings }
              });
            }
          }
        }
        logger.setStage(PipelineStage.GENERATE);
      } catch (batchError) {
        const errorCode = mapErrorToCode(batchError);
        logger.error('Batch generation failed', batchError, { errorCode });
        sendEvent({
          status: 'warning',
          message: `Batch error: ${batchError.message}. Continuing...`,
          errorCode
        });
      }
    }

    logger.generate.complete({ panelCount: generatedPanels.length });

    // Calculate validation stats
    const validPanels = generatedPanels.filter(p => !p.error && !p.validationErrors);
    const panelsWithWarnings = generatedPanels.filter(p => p.validationWarnings?.length > 0);
    const failedPanels = generatedPanels.filter(p => p.error || p.validationErrors);

    sendEvent({
      status: 'complete',
      progress: 100,
      message: `Generated ${generatedPanels.length} visualizations (${validPanels.length} valid)`,
      panels: generatedPanels,
      stats: {
        total: generatedPanels.length,
        valid: validPanels.length,
        warnings: panelsWithWarnings.length,
        failed: failedPanels.length
      }
    });

    logger.endRun('complete');
    res.end();
  } catch (error) {
    const errorCode = mapErrorToCode(error);
    logger.error('Generation pipeline failed', error, { errorCode });
    logger.endRun('error');
    sendEvent({
      status: 'error',
      message: getUserMessage(errorCode) || error.message,
      errorCode
    });
    res.end();
  }
}

/**
 * STEP 1: Analyze the scientific content to determine visualization needs
 */
async function analyzeContent(client, extractedData) {
  const prompt = `You are a scientific visualization expert. Analyze this research paper to understand what types of visualizations would best communicate the science.

Paper Title: ${extractedData.title}
Abstract: ${extractedData.abstract}
Figures mentioned: ${extractedData.figures?.map(f => f.id + ': ' + f.caption).join('\n') || 'None'}
Key Statistics: ${extractedData.statistics?.join(', ') || 'None'}

Analyze and return JSON:
{
  "scienceType": "cell biology | neuroscience | physics | chemistry | clinical | ecology | genetics | biophysics | other",
  "keyConcepts": [
    {
      "concept": "Name of key concept",
      "type": "structure | process | comparison | dynamics | mechanism | quantitative",
      "visualizationApproach": "How this should be visualized"
    }
  ],
  "primaryStructures": ["List of biological/physical structures mentioned"],
  "processes": ["List of dynamic processes that could be animated"],
  "comparisons": ["List of comparisons made (treatment vs control, etc.)"],
  "quantitativeData": ["List of numerical measurements reported"],
  "suggestedVizTypes": ["List of visualization types from: cell_diagram, molecular_animation, pathway_diagram, force_simulation, parameter_explorer, before_after, timeline_animation, recovery_curve, network_graph, condition_matrix, bar_chart, line_graph"]
}

Return ONLY valid JSON.`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1500,
      messages: [{ role: 'user', content: prompt }]
    });

    const parsed = safeParseJSON(response.content[0].text);
    return parsed || {
      scienceType: 'biology',
      keyConcepts: [],
      primaryStructures: [],
      processes: [],
      comparisons: [],
      quantitativeData: [],
      suggestedVizTypes: ['cell_diagram', 'comparison']
    };
  } catch (error) {
    console.error('[analyzeContent] Error:', error.message);
    return {
      scienceType: 'biology',
      keyConcepts: [],
      suggestedVizTypes: ['comparison']
    };
  }
}

/**
 * STEP 2: Plan panel structure with intelligent visualization type selection
 */
async function planPanels(client, extractedData, contentAnalysis, panelCount) {
  const vizTypeDescriptions = Object.entries(VISUALIZATION_TAXONOMY)
    .map(([type, info]) => `- ${type}: ${info.description} (e.g., ${info.examples.join(', ')})`)
    .join('\n');

  const prompt = `You are planning an interactive scientific visualization. Based on the content analysis, create ${panelCount} panels that tell the story of this research.

Paper: ${extractedData.title}
Abstract: ${extractedData.abstract?.substring(0, 800)}

Content Analysis:
- Science Type: ${contentAnalysis.scienceType}
- Key Concepts: ${JSON.stringify(contentAnalysis.keyConcepts)}
- Structures: ${contentAnalysis.primaryStructures?.join(', ') || 'N/A'}
- Processes: ${contentAnalysis.processes?.join(', ') || 'N/A'}
- Comparisons: ${contentAnalysis.comparisons?.join(', ') || 'N/A'}

AVAILABLE VISUALIZATION TYPES:
${vizTypeDescriptions}

IMPORTANT RULES:
1. DO NOT just use bar_chart/line_graph unless the data is purely quantitative comparisons
2. For biological structures → use cell_diagram, anatomy_diagram
3. For processes/mechanisms → use molecular_animation, pathway_diagram, timeline_animation
4. For physical phenomena → use force_simulation, parameter_explorer
5. For before/after or treatment comparisons → use before_after
6. For recovery/dynamic measurements → use recovery_curve
7. For interconnected elements → use network_graph

Return JSON array:
[
  {
    "panelId": 1,
    "title": "Descriptive panel title",
    "focus": "What aspect of the paper this covers",
    "paperFigure": "Figure X" or null,
    "visualizationType": "one of the types above",
    "svgDescription": "Detailed description of what the custom SVG should show - be SPECIFIC about shapes, colors, positions, animations",
    "interactiveElements": ["what users can do"],
    "keyData": ["specific data points to include"]
  }
]

Return ONLY valid JSON.`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }]
    });

    const parsed = safeParseJSON(response.content[0].text);

    if (parsed && Array.isArray(parsed)) {
      return parsed;
    }

    // Fallback structure
    return Array.from({ length: panelCount }, (_, i) => ({
      panelId: i + 1,
      title: `Panel ${i + 1}: ${extractedData.title?.substring(0, 30) || 'Analysis'}`,
      focus: 'Key findings from the paper',
      visualizationType: contentAnalysis.suggestedVizTypes?.[i % contentAnalysis.suggestedVizTypes.length] || 'cell_diagram',
      svgDescription: 'Scientific visualization of key findings',
      interactiveElements: ['hover for details'],
      keyData: ['Key data point']
    }));
  } catch (error) {
    console.error('[planPanels] Error:', error.message);
    return Array.from({ length: panelCount }, (_, i) => ({
      panelId: i + 1,
      title: `Panel ${i + 1}`,
      visualizationType: 'cell_diagram',
      svgDescription: 'Default visualization'
    }));
  }
}

/**
 * STEP 3: Generate a single panel with custom SVG visualization
 * NOW WITH: VizSchema format + traceability requirements
 */
async function generateIntelligentPanel(client, extractedData, panelSpec, index, contentAnalysis) {
  const vizInfo = VISUALIZATION_TAXONOMY[panelSpec.visualizationType] || VISUALIZATION_TAXONOMY.cell_diagram;

  // Map legacy viz types to new schema types
  const schemaVizTypeMap = {
    'cell_diagram': 'structure_diagram',
    'anatomy_diagram': 'structure_diagram',
    'molecular_animation': 'mechanism_animation',
    'pathway_diagram': 'process_diagram',
    'force_simulation': 'parameter_explorer',
    'parameter_explorer': 'parameter_explorer',
    'before_after': 'comparison',
    'timeline_animation': 'timeline',
    'recovery_curve': 'data_chart',
    'network_graph': 'network',
    'condition_matrix': 'data_chart',
    'bar_chart': 'data_chart',
    'line_graph': 'data_chart'
  };

  const schemaVizType = schemaVizTypeMap[panelSpec.visualizationType] || 'structure_diagram';

  const prompt = `You are generating a SPECIFICATION for a scientific visualization panel, NOT pixels.

Paper: ${extractedData.title}
Panel ${index + 1}: ${panelSpec.title}
Focus: ${panelSpec.focus}
Visualization Type: ${panelSpec.visualizationType} - ${vizInfo.description}
SVG Description: ${panelSpec.svgDescription}
Interactive Elements: ${panelSpec.interactiveElements?.join(', ') || 'hover for details'}
Key Data: ${panelSpec.keyData?.join(', ') || 'N/A'}

Abstract context: ${extractedData.abstract?.substring(0, 500) || 'N/A'}
Paper figures: ${extractedData.figures?.map(f => f.id + ': ' + f.caption).join('; ') || 'N/A'}

OUTPUT REQUIREMENTS - Follow the VizSchema EXACTLY:

1. Include SOURCE REFERENCES for ALL data points (page, figure, table)
2. Choose appropriate vizType: process_diagram, structure_diagram, mechanism_animation, parameter_explorer, comparison, timeline, network, localization, data_chart
3. Every data point MUST have a "source" field for traceability
4. Interactive elements should let users EXPLORE the science

${schemaVizType === 'structure_diagram' ? `
STRUCTURE DIAGRAM - SVG GENERATION MODE:

You MUST generate actual SVG code for anatomically/scientifically accurate visualizations.

OUTPUT FORMAT for structure_diagram:
{
  "data": {
    "svgCode": "<svg viewBox='0 0 400 300' xmlns='http://www.w3.org/2000/svg'>...actual SVG paths...</svg>",
    "interactiveRegions": [
      {
        "id": "region-id-matching-svg-element-id",
        "label": "Human readable name",
        "description": "What this structure does/represents",
        "source": { "locator": "Figure X", "quote": "relevant quote from paper" }
      }
    ]
  }
}

SVG REQUIREMENTS:
1. ViewBox: MUST be "0 0 400 300" for consistency
2. Use SVG <path> elements with bezier curves for organic/biological shapes
3. Use appropriate colors for the scientific domain (biology: greens/blues, chemistry: varied, physics: blues/purples)
4. Add id="region-id" attributes to major SVG elements that should be interactive
5. Make it RECOGNIZABLE - a student should identify the structure at a glance
6. Keep it clean and diagrammatic (not photorealistic)
7. Include comments in SVG to label sections (helps with debugging)

SHAPE TECHNIQUES:
- For organic shapes (cells, organs, brain regions): Use <path> with Q/C bezier curves
- For membranes: Use wavy <path> lines
- For internal folds (cristae, villi): Use repeated curved paths
- For round structures: Use <ellipse> or <circle>
- For channels/pores: Use concentric shapes

COLOR CONVENTIONS:
- Cell membranes: browns, tans (#8B4513, #D2691E)
- Cytoplasm/matrix: light yellows (#FFE4B5, #F0E68C)
- Nucleus: purple/blue (#4169E1, #8b5cf6)
- Mitochondria: green (#22c55e)
- Proteins: varied bright colors
- DNA: blue backbone, colored base pairs

EXAMPLE for mitochondrion:
"data": {
  "svgCode": "<svg viewBox='0 0 400 300' xmlns='http://www.w3.org/2000/svg'><!-- Outer membrane --><ellipse id='outer-membrane' cx='200' cy='150' rx='160' ry='90' fill='#8B4513' stroke='#654321' stroke-width='3'/><!-- Inner membrane space --><ellipse id='inner-membrane' cx='200' cy='150' rx='145' ry='75' fill='#FFE4B5'/><!-- Cristae folds --><path id='cristae' d='M 80 150 Q 120 100 160 150 Q 200 200 240 150 Q 280 100 320 150' fill='none' stroke='#8B4513' stroke-width='4'/><!-- Matrix --><ellipse id='matrix' cx='200' cy='150' rx='100' ry='50' fill='#F0E68C' opacity='0.6'/></svg>",
  "interactiveRegions": [
    {"id": "outer-membrane", "label": "Outer Membrane", "description": "Smooth outer boundary, permeable to small molecules", "source": {"locator": "Figure 1A"}},
    {"id": "cristae", "label": "Cristae", "description": "Inner membrane folds that increase surface area for ATP synthesis", "source": {"locator": "Figure 1B"}}
  ]
}
` : ''}
OUTPUT THIS EXACT JSON STRUCTURE:
{
  "panelId": ${index + 1},
  "title": "${panelSpec.title}",
  "paperFigure": "<Figure X from paper - REQUIRED for traceability>",
  "vizType": "${schemaVizType}",
  "color": "#hexcolor (green=#22c55e for healthy, red=#ef4444 for stress, blue=#3b82f6 for neutral, purple=#8b5cf6 for genetics)",
  "icon": "relevant emoji",

  "concept": {
    "summary": "<1-2 sentence explanation of what this panel shows>",
    "keyConcepts": ["<concept1>", "<concept2>", "<concept3>"],
    "dataPoints": [
      {
        "label": "<measurement name>",
        "value": <number or "string">,
        "unit": "<unit>",
        "source": "<REQUIRED: Figure X, Table Y, Page Z from paper>"
      }
    ]
  },

  "elements": [
    {
      "id": "<unique_id>",
      "label": "<display label>",
      "shape": "oval|circle|rect|rounded|irregular|tubular",
      "position": { "x": <0.0-1.0>, "y": <0.0-1.0> },
      "size": { "width": <0.0-1.0>, "height": <0.0-1.0> },
      "color": "#hexcolor",
      "description": "<what this element represents>",
      "tooltip": "<hover text>",
      "source": "<paper reference>"
    }
  ],

  "connections": [
    {
      "from": "<element_id>",
      "to": "<element_id>",
      "style": "solid|dashed|arrow",
      "label": "<optional relationship label>"
    }
  ],

  "interactions": [
    {
      "trigger": "hover|click|slider",
      "target": "<element id>",
      "action": "<what happens>"
    }
  ],

  "content": {
    "simple": {
      "headline": "<One engaging sentence for general audience>",
      "analogy": "<Relatable real-world comparison>",
      "showElements": ["<element ids to show in simple mode>"],
      "hideStats": true
    },
    "standard": {
      "mechanism": "<2-3 sentence scientific explanation>",
      "findings": ["<Finding 1>", "<Finding 2>", "<Finding 3>"],
      "showElements": ["<more element ids>"],
      "showStats": "basic"
    },
    "expert": {
      "technicalDetail": "<Technical explanation with proper terminology>",
      "statistics": "<p-values, n values, confidence intervals with sources>",
      "caveats": "<Limitations and considerations>",
      "showElements": ["<all element ids>"],
      "showStats": "full"
    }
  },

  "explorationPath": [
    {
      "step": 1,
      "action": "<what to do: hover, click, adjust slider, read>",
      "target": "<element id or 'panel'>",
      "why": "<what user will learn from this action>",
      "nextPanel": null
    },
    {
      "step": 2,
      "action": "<next action>",
      "target": "<element id>",
      "why": "<learning outcome>",
      "nextPanel": "<panel id to continue to, or null>"
    }
  ]
}

EXPLORATION PATH RULES:
- Create 2-4 steps that guide users through THIS panel's key insights
- Each step should reveal something new about the science
- Use actual element IDs from your elements array
- "why" should explain what the user learns, not just what they see
- Last step can suggest which panel to explore next (nextPanel)

CRITICAL TRACEABILITY RULES:
- Every dataPoint MUST have a "source" field citing the paper (e.g., "Figure 4G, Sturm et al.")
- paperFigure field is REQUIRED - cite which figure this panel visualizes
- Include specific measurements with units from the paper
- Statistics must include n values and p values where available

Return ONLY valid JSON matching this schema.`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }]
    });

    const responseText = response.content[0].text;

    // Parse the VizSchema-formatted JSON
    const schemaData = safeParseJSON(responseText);

    if (schemaData) {
      // Build panel using new schema format with traceability
      return {
        // Core identifiers
        panelId: schemaData.panelId || index + 1,
        title: schemaData.title || panelSpec.title,
        paperFigure: schemaData.paperFigure || panelSpec.paperFigure || 'See paper',

        // Schema-based visualization type
        vizType: schemaData.vizType || 'structure_diagram',
        visualizationType: panelSpec.visualizationType, // Keep legacy for compatibility

        // Appearance
        color: schemaData.color || '#3b82f6',
        icon: schemaData.icon || '🔬',

        // New schema fields - scientific content with traceability
        concept: {
          summary: schemaData.concept?.summary || panelSpec.focus || '',
          keyConcepts: schemaData.concept?.keyConcepts || [],
          dataPoints: (schemaData.concept?.dataPoints || []).map(dp => ({
            label: dp.label || 'Data point',
            value: dp.value,
            unit: dp.unit || '',
            source: dp.source || schemaData.paperFigure || 'See paper' // Ensure source exists
          }))
        },

        // Interactive elements with sources
        elements: (schemaData.elements || []).map((el, i) => ({
          id: el.id || `element-${i}`,
          type: el.type || 'shape',
          label: el.label || '',
          position: el.position || { x: 0, y: 0 },
          size: el.size || { width: 50, height: 50 },
          color: el.color || schemaData.color || '#3b82f6',
          interactive: el.interactive !== false,
          tooltip: el.tooltip || '',
          source: el.source || schemaData.paperFigure || ''
        })),

        // Interactions
        interactions: schemaData.interactions || [],

        // For parameter_explorer type
        equation: schemaData.equation,
        variables: schemaData.variables,
        thresholds: schemaData.thresholds,

        // For comparison type
        conditions: schemaData.conditions,
        comparisonMode: schemaData.comparisonMode,

        // For animation type
        animation: schemaData.animation,

        // Legacy data for backwards compatibility with old renderers
        svgDescription: panelSpec.svgDescription,
        interactiveElements: panelSpec.interactiveElements,

        // Data object - use Claude-generated SVG if available, otherwise fallback
        data: schemaData.data?.svgCode ? {
          svgCode: schemaData.data.svgCode,
          interactiveRegions: (schemaData.data.interactiveRegions || []).map(r => ({
            id: r.id || '',
            label: r.label || r.id || '',
            description: r.description || '',
            source: r.source || { locator: schemaData.paperFigure || 'See paper' }
          }))
        } : generateFallbackData(panelSpec.visualizationType, panelSpec),

        // Content for all complexity levels
        content: {
          simple: {
            emoji: schemaData.icon || '🔬',
            headline: schemaData.content?.simple?.headline || panelSpec.title,
            analogy: schemaData.content?.simple?.analogy || schemaData.concept?.summary || 'Key findings from the research.',
            keyNumber: schemaData.content?.simple?.keyNumber || extractKeyNumber(schemaData.concept?.dataPoints),
            showElements: schemaData.content?.simple?.showElements || [],
            hideStats: schemaData.content?.simple?.hideStats !== false
          },
          standard: {
            mechanism: schemaData.content?.standard?.mechanism || schemaData.concept?.summary || 'Analysis based on research methodology.',
            findings: schemaData.content?.standard?.findings || [],
            methods: schemaData.content?.standard?.methods || '',
            showElements: schemaData.content?.standard?.showElements || [],
            showStats: schemaData.content?.standard?.showStats || 'basic'
          },
          expert: {
            technicalDetail: schemaData.content?.expert?.technicalDetail || 'See paper for details.',
            statistics: schemaData.content?.expert?.statistics || formatStatistics(schemaData.concept?.dataPoints),
            caveats: schemaData.content?.expert?.caveats || '',
            citation: schemaData.content?.expert?.citation || schemaData.paperFigure || '',
            showElements: schemaData.content?.expert?.showElements || [],
            showStats: schemaData.content?.expert?.showStats || 'full'
          }
        },

        // Guided exploration path - "world model" navigation
        explorationPath: (schemaData.explorationPath || []).map((step, i) => ({
          step: step.step || i + 1,
          action: step.action || 'explore',
          target: step.target || 'panel',
          why: step.why || 'Discover key insights',
          nextPanel: step.nextPanel || null
        }))
      };
    }

    return createFallbackPanel(panelSpec, index, 'Schema parsing failed');
  } catch (error) {
    console.error(`[generateIntelligentPanel] Error for panel ${index + 1}:`, error.message);
    return createFallbackPanel(panelSpec, index, error.message);
  }
}

/**
 * Extract a key number from data points for simple mode display
 */
function extractKeyNumber(dataPoints) {
  if (!dataPoints || dataPoints.length === 0) {
    return { value: 'See paper', label: 'for details' };
  }
  const dp = dataPoints[0];
  return {
    value: dp.value !== undefined ? `${dp.value}${dp.unit ? ' ' + dp.unit : ''}` : 'N/A',
    label: dp.label || ''
  };
}

/**
 * Format statistics from data points for expert mode
 */
function formatStatistics(dataPoints) {
  if (!dataPoints || dataPoints.length === 0) {
    return 'See paper for statistics';
  }
  return dataPoints
    .filter(dp => dp.value !== undefined)
    .map(dp => `${dp.label}: ${dp.value}${dp.unit ? ' ' + dp.unit : ''} (${dp.source || 'see paper'})`)
    .join('; ');
}

/**
 * Generate fallback data structure for template rendering
 */
function generateFallbackData(visualizationType, panelSpec) {
  const baseData = {
    description: panelSpec.svgDescription || 'Scientific visualization',
    elements: panelSpec.keyData || [],
    interactive: panelSpec.interactiveElements || []
  };

  switch (visualizationType) {
    case 'cell_diagram':
    case 'anatomy_diagram':
      return {
        ...baseData,
        type: 'biological_structure',
        structures: [
          { id: 'main', label: 'Main Structure', color: '#3b82f6' },
          { id: 'component1', label: 'Component 1', color: '#22c55e' },
          { id: 'component2', label: 'Component 2', color: '#f59e0b' }
        ]
      };

    case 'molecular_animation':
    case 'timeline_animation':
      return {
        ...baseData,
        type: 'animation',
        frames: ['Initial State', 'Intermediate', 'Final State'],
        duration: 3000
      };

    case 'pathway_diagram':
    case 'network_graph':
      return {
        ...baseData,
        type: 'network',
        nodes: [
          { id: 'start', label: 'Start', x: 50, y: 100 },
          { id: 'process', label: 'Process', x: 200, y: 100 },
          { id: 'end', label: 'End', x: 350, y: 100 }
        ],
        edges: [
          { from: 'start', to: 'process' },
          { from: 'process', to: 'end' }
        ]
      };

    case 'force_simulation':
    case 'parameter_explorer':
      return {
        ...baseData,
        type: 'interactive_simulation',
        parameters: [
          { name: 'Parameter 1', min: 0, max: 100, default: 50 },
          { name: 'Parameter 2', min: 0, max: 100, default: 50 }
        ]
      };

    case 'before_after':
      return {
        ...baseData,
        type: 'comparison',
        before: { label: 'Before', description: 'Initial state' },
        after: { label: 'After', description: 'Final state' }
      };

    case 'recovery_curve':
      return {
        ...baseData,
        type: 'dynamic_curve',
        timepoints: [0, 1, 2, 3, 4, 5],
        values: [100, 20, 45, 65, 80, 90],
        halfTime: 2.5
      };

    case 'condition_matrix':
      return {
        ...baseData,
        type: 'matrix',
        conditions: ['Condition A', 'Condition B', 'Condition C'],
        measurements: ['Measure 1', 'Measure 2']
      };

    case 'bar_chart':
      return {
        labels: panelSpec.keyData?.slice(0, 5) || ['Group 1', 'Group 2', 'Group 3'],
        values: [30, 50, 40]
      };

    case 'line_graph':
      return {
        labels: ['T1', 'T2', 'T3', 'T4', 'T5'],
        values: [20, 35, 28, 45, 52]
      };

    default:
      return baseData;
  }
}

/**
 * Create a fallback panel when generation fails
 */
function createFallbackPanel(panelSpec, index, errorMessage) {
  const vizType = panelSpec.visualizationType || 'cell_diagram';
  return {
    panelId: index + 1,
    title: panelSpec.title || `Panel ${index + 1}`,
    paperFigure: panelSpec.paperFigure || '',
    visualizationType: vizType,
    color: '#3b82f6',
    icon: '📊',
    error: errorMessage,
    svgDescription: panelSpec.svgDescription,
    data: generateFallbackData(vizType, panelSpec),
    content: {
      simple: {
        emoji: '⚠️',
        headline: panelSpec.title || `Panel ${index + 1}`,
        analogy: 'This panel encountered an issue during generation.',
        keyNumber: { value: 'Retry', label: 'recommended' }
      },
      standard: {
        mechanism: 'Panel generation encountered an error. Please try regenerating.',
        findings: ['Generation error - retry recommended'],
        methods: 'N/A'
      },
      expert: {
        technicalDetail: `Generation error: ${errorMessage}`,
        statistics: 'N/A',
        caveats: 'Panel needs regeneration',
        citation: panelSpec.paperFigure || 'N/A'
      }
    }
  };
}
