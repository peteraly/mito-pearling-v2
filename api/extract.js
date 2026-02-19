// POST /api/extract
// Extracts and parses scientific text from PDF, text, or URL

export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const { type, content } = req.body || {};

    // Input validation
    if (!type || !content) {
      res.write(`data: {"status":"error","message":"Missing required fields: type and content"}\n\n`);
      return res.end();
    }

    if (!['pdf', 'text', 'url'].includes(type)) {
      res.write(`data: {"status":"error","message":"Invalid type. Must be: pdf, text, or url"}\n\n`);
      return res.end();
    }

    res.write(`data: {"status":"extracting","progress":10}\n\n`);

    let text = '';

    if (type === 'pdf') {
      try {
        // pdf-parse uses a default export function
        const pdfParse = (await import('pdf-parse')).default;
        const buffer = Buffer.from(content, 'base64');
        const result = await pdfParse(buffer, {
          // Suppress verbosity warnings
          verbosityLevel: 0
        });
        text = result.text || '';
      } catch (pdfError) {
        console.error('PDF parsing error:', pdfError.message);
        // Fallback: try to extract readable text from binary
        try {
          const buffer = Buffer.from(content, 'base64');
          text = buffer.toString('utf8').replace(/[^\x20-\x7E\n\r\t]/g, ' ');
          if (text.length < 100) {
            res.write(`data: {"status":"error","message":"PDF parsing failed. Please try pasting text directly."}\n\n`);
            return res.end();
          }
        } catch (e) {
          res.write(`data: {"status":"error","message":"PDF parsing failed. Please try pasting text directly."}\n\n`);
          return res.end();
        }
      }
    } else if (type === 'text') {
      text = content;
    } else if (type === 'url') {
      const response = await fetch(content);
      text = await response.text();
    }

    res.write(`data: {"status":"extracting","progress":50}\n\n`);

    const extractedData = parseScientificText(text);

    res.write(`data: {"status":"complete","data":${JSON.stringify(extractedData)}}\n\n`);
    res.end();
  } catch (error) {
    // Escape error message for JSON safety
    const safeMessage = (error.message || 'Unknown error')
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r')
      .replace(/\t/g, '\\t');
    res.write(`data: {"status":"error","message":"${safeMessage}"}\n\n`);
    res.end();
  }
}

function parseScientificText(text) {
  const lines = text.split('\n').filter(l => l.trim());
  const confidenceScores = {};

  // Extract title (usually first non-empty line)
  const title = lines[0] || 'Untitled';
  // Title confidence based on length and format
  confidenceScores.title = calculateTitleConfidence(title, lines);

  // Find abstract
  let abstract = '';
  let abstractConfidence = 0;
  const abstractIndex = lines.findIndex(l => l.toLowerCase().includes('abstract'));
  if (abstractIndex !== -1) {
    abstract = lines.slice(abstractIndex + 1, abstractIndex + 8).join(' ');
    abstractConfidence = 0.9; // High confidence if "abstract" keyword found
  } else {
    // Use first paragraph as abstract
    abstract = lines.slice(1, 6).join(' ');
    abstractConfidence = 0.5; // Lower confidence for inferred abstract
  }
  confidenceScores.abstract = abstractConfidence;

  // Extract sections by looking for headers
  const sections = [];
  const sectionHeaders = ['introduction', 'methods', 'results', 'discussion', 'conclusion'];

  for (const header of sectionHeaders) {
    const idx = lines.findIndex(l => l.toLowerCase().includes(header));
    if (idx !== -1) {
      const content = lines.slice(idx + 1, idx + 10).join(' ');
      sections.push({
        heading: lines[idx],
        content,
        confidence: calculateSectionConfidence(lines[idx], content)
      });
    }
  }
  confidenceScores.sections = sections.length > 0
    ? sections.reduce((sum, s) => sum + s.confidence, 0) / sections.length
    : 0;

  // Extract figure references
  const figures = [];
  const figureRegex = /figure\s*(\d+[a-z]?)/gi;
  let match;
  const seenFigures = new Set();
  while ((match = figureRegex.exec(text)) !== null) {
    const figId = `fig${match[1].toLowerCase()}`;
    if (!seenFigures.has(figId)) {
      seenFigures.add(figId);
      // Extract context around the figure reference
      const contextStart = Math.max(0, match.index - 100);
      const contextEnd = Math.min(text.length, match.index + 100);
      const context = text.substring(contextStart, contextEnd);
      figures.push({
        id: figId,
        caption: `Figure ${match[1]}`,
        context: context.trim(),
        confidence: 0.95 // High confidence for explicit figure references
      });
    }
  }
  confidenceScores.figures = figures.length > 0 ? 0.95 : 0;

  // Extract statistics with confidence scores
  const statistics = [];

  // P-values (high confidence - very specific format)
  const pValueRegex = /p\s*([<>=])\s*([\d.]+)/gi;
  let pMatch;
  while ((pMatch = pValueRegex.exec(text)) !== null) {
    statistics.push({
      type: 'p-value',
      value: pMatch[0],
      operator: pMatch[1],
      numericValue: parseFloat(pMatch[2]),
      confidence: 0.95 // High confidence for explicit p-values
    });
  }

  // N values (high confidence - specific format)
  const nValueRegex = /n\s*=\s*(\d+)/gi;
  let nMatch;
  while ((nMatch = nValueRegex.exec(text)) !== null) {
    statistics.push({
      type: 'n',
      value: nMatch[0],
      numericValue: parseInt(nMatch[1]),
      confidence: 0.9 // High confidence for explicit n values
    });
  }

  // Percentages (medium confidence)
  const percentRegex = /(\d+(?:\.\d+)?)\s*%/g;
  let percentMatch;
  while ((percentMatch = percentRegex.exec(text)) !== null) {
    statistics.push({
      type: 'percentage',
      value: percentMatch[0],
      numericValue: parseFloat(percentMatch[1]),
      confidence: 0.7 // Medium confidence - could be various things
    });
  }

  // Confidence intervals (high confidence)
  const ciRegex = /(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)\s*(?:%|CI)/gi;
  let ciMatch;
  while ((ciMatch = ciRegex.exec(text)) !== null) {
    statistics.push({
      type: 'confidence-interval',
      value: ciMatch[0],
      range: [parseFloat(ciMatch[1]), parseFloat(ciMatch[2])],
      confidence: 0.85
    });
  }

  confidenceScores.statistics = statistics.length > 0
    ? statistics.reduce((sum, s) => sum + s.confidence, 0) / statistics.length
    : 0;

  // Calculate overall extraction quality score
  const overallConfidence = calculateOverallConfidence(confidenceScores, text, lines);

  return {
    title,
    abstract,
    sections,
    figures,
    statistics,
    tables: [],
    references: [],
    // Confidence metadata
    confidence: {
      overall: overallConfidence,
      fields: confidenceScores,
      extractionQuality: getExtractionQuality(overallConfidence)
    },
    // Raw content for verification
    content: text
  };
}

/**
 * Calculate confidence score for extracted title
 */
function calculateTitleConfidence(title, lines) {
  let score = 0.5; // Base score

  // Longer titles are more likely correct
  if (title.length > 20 && title.length < 200) score += 0.2;

  // Title case or all caps suggests header
  const words = title.split(/\s+/);
  const titleCaseWords = words.filter(w => w[0] === w[0].toUpperCase()).length;
  if (titleCaseWords / words.length > 0.7) score += 0.15;

  // If title contains typical paper keywords, higher confidence
  const paperKeywords = ['study', 'analysis', 'investigation', 'role', 'effect', 'mechanism'];
  if (paperKeywords.some(k => title.toLowerCase().includes(k))) score += 0.15;

  return Math.min(score, 1.0);
}

/**
 * Calculate confidence score for a section
 */
function calculateSectionConfidence(heading, content) {
  let score = 0.6; // Base score for finding a section header

  // More content means higher confidence
  if (content.length > 200) score += 0.2;
  if (content.length > 500) score += 0.1;

  // Section has complete sentences
  if (content.includes('.')) score += 0.1;

  return Math.min(score, 1.0);
}

/**
 * Calculate overall extraction confidence
 */
function calculateOverallConfidence(scores, text, lines) {
  const weights = {
    title: 0.15,
    abstract: 0.25,
    sections: 0.25,
    figures: 0.15,
    statistics: 0.20
  };

  let weightedSum = 0;
  let totalWeight = 0;

  for (const [field, weight] of Object.entries(weights)) {
    if (scores[field] !== undefined) {
      weightedSum += scores[field] * weight;
      totalWeight += weight;
    }
  }

  let base = totalWeight > 0 ? weightedSum / totalWeight : 0.5;

  // Bonus for longer documents
  if (text.length > 5000) base += 0.05;
  if (lines.length > 100) base += 0.05;

  return Math.min(base, 1.0);
}

/**
 * Convert confidence score to quality label
 */
function getExtractionQuality(confidence) {
  if (confidence >= 0.8) return 'high';
  if (confidence >= 0.6) return 'medium';
  if (confidence >= 0.4) return 'low';
  return 'very_low';
}
