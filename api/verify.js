// POST /api/verify
// Uses Claude to verify generated visualization against source content
// Supports two modes:
// 1. Vision mode: Compare original figure image to generated screenshot
// 2. Text mode: Verify panel data against extracted paper content
// TIMEOUT STRATEGY: Single focused comparison, 30s limit

export const config = {
  maxDuration: 30,
};

import Anthropic from '@anthropic-ai/sdk';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Check for API key
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured' });
  }

  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  try {
    const {
      // Vision mode inputs
      originalFigure,      // Base64 encoded original figure image
      generatedScreenshot, // Base64 encoded screenshot of generated viz
      figureCaption,       // Caption/description of the original figure
      // Text mode inputs
      panelSpec,           // The generated panel specification
      extractedContent,    // The original extracted paper content
      // Shared inputs
      panelTitle,          // Title of the generated panel
      panelData,           // Data used to generate the panel (legacy)
      mode                 // 'vision' or 'text' (default: auto-detect)
    } = req.body;

    // Auto-detect mode if not specified
    const verifyMode = mode || (originalFigure || generatedScreenshot ? 'vision' : 'text');

    // Route to appropriate verification handler
    if (verifyMode === 'text') {
      return await handleTextVerification(client, { panelSpec, extractedContent, panelTitle }, res);
    } else {
      return await handleVisionVerification(client, {
        originalFigure, generatedScreenshot, figureCaption, panelTitle, panelData
      }, res);
    }

  } catch (error) {
    console.error('Verification error:', error);
    return res.status(500).json({
      error: error.message,
      verified: false,
      score: 0
    });
  }
}

/**
 * Text-based verification: Check panel data against extracted content
 */
async function handleTextVerification(client, { panelSpec, extractedContent, panelTitle }, res) {
  if (!panelSpec || !extractedContent) {
    return res.status(400).json({
      error: 'Text verification requires panelSpec and extractedContent'
    });
  }

  const prompt = `You are a scientific accuracy verifier. Your job is to check if a generated visualization panel accurately represents information from the source paper.

SOURCE PAPER CONTENT:
${typeof extractedContent === 'string' ? extractedContent.substring(0, 6000) : JSON.stringify(extractedContent).substring(0, 6000)}

GENERATED PANEL SPECIFICATION:
Title: ${panelTitle || panelSpec.title || 'Untitled'}
${JSON.stringify(panelSpec, null, 2).substring(0, 3000)}

VERIFICATION TASK:
1. Check if all data points in the panel can be traced to the source content
2. Verify numerical values match the paper (within rounding)
3. Check if claims and relationships are supported by the source
4. Identify any hallucinated or unsupported information
5. Assess overall scientific accuracy

Return ONLY valid JSON with this structure:
{
  "verified": boolean (true if panel is scientifically accurate),
  "score": number (0-100 overall accuracy score),
  "confidence": number (0-1 how confident you are in this assessment),
  "dataPoints": {
    "total": number,
    "verified": number,
    "unverified": number,
    "hallucinated": number
  },
  "issues": [
    {
      "type": "hallucination" | "inaccuracy" | "missing_source" | "misrepresentation",
      "field": "which field has the issue",
      "claimed": "what the panel claims",
      "actual": "what the source says (or 'not found')",
      "severity": "low" | "medium" | "high"
    }
  ],
  "verified_facts": ["list of claims that were verified against source"],
  "suggestions": ["specific corrections to improve accuracy"],
  "summary": "One paragraph assessment of the panel's accuracy"
}`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [{
      role: 'user',
      content: prompt
    }]
  });

  return parseAndReturnResponse(response.content[0].text, res);
}

/**
 * Vision-based verification: Compare images
 */
async function handleVisionVerification(client, { originalFigure, generatedScreenshot, figureCaption, panelTitle, panelData }, res) {
  // Validate inputs
  if (!originalFigure && !generatedScreenshot) {
    return res.status(400).json({
      error: 'At least one image (originalFigure or generatedScreenshot) is required'
    });
  }

  // Build message content
  const messageContent = [];

  // Add original figure if provided
  if (originalFigure) {
    messageContent.push({
      type: 'image',
      source: {
        type: 'base64',
        media_type: detectImageType(originalFigure),
        data: cleanBase64(originalFigure)
      }
    });
    messageContent.push({
      type: 'text',
      text: `ORIGINAL FIGURE: "${figureCaption || 'No caption provided'}"`
    });
  }

  // Add generated screenshot if provided
  if (generatedScreenshot) {
    messageContent.push({
      type: 'image',
      source: {
        type: 'base64',
        media_type: detectImageType(generatedScreenshot),
        data: cleanBase64(generatedScreenshot)
      }
    });
    messageContent.push({
      type: 'text',
      text: `GENERATED VISUALIZATION: "${panelTitle || 'Untitled panel'}"`
    });
  }

  // Add comparison prompt
  const comparisonPrompt = originalFigure && generatedScreenshot
    ? `Compare these two images. The first is the original scientific figure from a paper. The second is our generated interactive visualization of the same concept.

Evaluate how well the generated visualization captures the key information from the original figure.`
    : originalFigure
      ? `Analyze this scientific figure and describe what key elements should be included in an interactive visualization of this data.`
      : `Evaluate this generated visualization for scientific accuracy and clarity.`;

  messageContent.push({
    type: 'text',
    text: `${comparisonPrompt}

${panelData ? `Panel data context: ${JSON.stringify(panelData).substring(0, 500)}` : ''}

Return a JSON response with this structure:
{
  "verified": boolean (true if visualization adequately represents the original),
  "score": number (0-100, how well the visualization captures the original),
  "accuracy": {
    "dataRepresentation": number (0-100),
    "visualClarity": number (0-100),
    "scientificRigor": number (0-100)
  },
  "captured": ["list of elements correctly captured"],
  "missing": ["list of important elements missing"],
  "issues": ["list of problems or inaccuracies"],
  "suggestions": ["specific improvements to make"],
  "summary": "One paragraph assessment"
}

Return ONLY valid JSON, no markdown or explanation.`
  });

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1500,
    messages: [{
      role: 'user',
      content: messageContent
    }]
  });

  return parseAndReturnResponse(response.content[0].text, res);
}

/**
 * Parse AI response and return JSON
 */
function parseAndReturnResponse(responseText, res) {
  try {
    // Try to extract JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0]);
      return res.status(200).json(result);
    }
    throw new Error('No JSON found in response');
  } catch (parseError) {
    // Return raw response if parsing fails
    return res.status(200).json({
      verified: false,
      score: 0,
      error: 'Failed to parse verification response',
      rawResponse: responseText.substring(0, 500)
    });
  }
}

/**
 * Detect image type from base64 string
 */
function detectImageType(base64String) {
  if (base64String.startsWith('data:')) {
    const match = base64String.match(/data:([^;]+);/);
    if (match) return match[1];
  }

  // Try to detect from content
  const cleanData = cleanBase64(base64String);
  if (cleanData.startsWith('/9j/')) return 'image/jpeg';
  if (cleanData.startsWith('iVBOR')) return 'image/png';
  if (cleanData.startsWith('R0lGO')) return 'image/gif';
  if (cleanData.startsWith('UklGR')) return 'image/webp';

  // Default to PNG
  return 'image/png';
}

/**
 * Clean base64 string (remove data URL prefix if present)
 */
function cleanBase64(base64String) {
  if (base64String.startsWith('data:')) {
    return base64String.split(',')[1] || base64String;
  }
  return base64String;
}
