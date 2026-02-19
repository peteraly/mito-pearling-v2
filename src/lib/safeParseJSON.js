// Safe JSON Parser
// Multi-strategy extraction and repair for AI-generated JSON

import { createStructuredError, getUserMessage } from './errorCodes.js';
import { logger } from './logger.js';

/**
 * Extraction strategies in order of preference
 */
const ExtractionStrategies = {
  DIRECT: 'direct',           // Try JSON.parse directly
  CODE_BLOCK: 'code_block',   // Extract from ```json blocks
  BRACKET_MATCH: 'bracket',   // Match balanced brackets
  REGEX_ARRAY: 'regex_array', // Find array patterns
  REGEX_OBJECT: 'regex_obj',  // Find object patterns
  SANITIZE: 'sanitize',       // Clean and retry
  REPAIR: 'repair'            // AI-assisted repair
};

/**
 * Result of parse attempt
 */
class ParseResult {
  constructor(success, data = null, error = null, strategy = null) {
    this.success = success;
    this.data = data;
    this.error = error;
    this.strategy = strategy;
    this.attempts = [];
  }

  addAttempt(strategy, success, error = null) {
    this.attempts.push({ strategy, success, error, timestamp: Date.now() });
  }
}

/**
 * Try direct JSON parse
 */
function tryDirectParse(text) {
  try {
    const data = JSON.parse(text);
    return { success: true, data };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

/**
 * Extract JSON from markdown code blocks
 */
function extractFromCodeBlock(text) {
  // Match ```json ... ``` or ``` ... ```
  const patterns = [
    /```json\s*([\s\S]*?)```/gi,
    /```\s*([\s\S]*?)```/gi
  ];

  for (const pattern of patterns) {
    const matches = [...text.matchAll(pattern)];
    for (const match of matches) {
      const content = match[1].trim();
      if (content.startsWith('{') || content.startsWith('[')) {
        const result = tryDirectParse(content);
        if (result.success) {
          return result;
        }
      }
    }
  }

  return { success: false, error: 'No valid JSON in code blocks' };
}

/**
 * Find balanced JSON using bracket matching
 */
function extractBalancedJSON(text, startChar = '{', endChar = '}') {
  const startIndex = text.indexOf(startChar);
  if (startIndex === -1) {
    return { success: false, error: `No ${startChar} found` };
  }

  let depth = 0;
  let inString = false;
  let escape = false;

  for (let i = startIndex; i < text.length; i++) {
    const char = text[i];

    if (escape) {
      escape = false;
      continue;
    }

    if (char === '\\') {
      escape = true;
      continue;
    }

    if (char === '"' && !escape) {
      inString = !inString;
      continue;
    }

    if (inString) continue;

    if (char === startChar) {
      depth++;
    } else if (char === endChar) {
      depth--;
      if (depth === 0) {
        const jsonStr = text.slice(startIndex, i + 1);
        return tryDirectParse(jsonStr);
      }
    }
  }

  return { success: false, error: 'Unbalanced brackets' };
}

/**
 * Extract array of objects using regex
 */
function extractArrayRegex(text) {
  // Look for array patterns
  const arrayMatch = text.match(/\[\s*\{[\s\S]*\}\s*\]/);
  if (arrayMatch) {
    return tryDirectParse(arrayMatch[0]);
  }

  // Try to find multiple objects and wrap in array
  const objectMatches = text.match(/\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g);
  if (objectMatches && objectMatches.length > 0) {
    const arrayStr = '[' + objectMatches.join(',') + ']';
    return tryDirectParse(arrayStr);
  }

  return { success: false, error: 'No array pattern found' };
}

/**
 * Sanitize common JSON issues
 */
function sanitizeJSON(text) {
  let sanitized = text;

  // Remove BOM and other invisible characters
  sanitized = sanitized.replace(/^\uFEFF/, '');
  sanitized = sanitized.replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ');

  // Fix common issues
  sanitized = sanitized
    // Remove trailing commas before closing brackets
    .replace(/,\s*([}\]])/g, '$1')
    // Fix unquoted keys (simple cases)
    .replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '$1"$2":')
    // Fix single quotes to double quotes (carefully)
    .replace(/:\s*'([^'\\]*(\\.[^'\\]*)*)'/g, ': "$1"')
    // Fix undefined/NaN values
    .replace(/:\s*undefined\b/g, ': null')
    .replace(/:\s*NaN\b/g, ': null')
    // Fix Infinity
    .replace(/:\s*Infinity\b/g, ': 1e308')
    .replace(/:\s*-Infinity\b/g, ': -1e308')
    // Remove JavaScript comments
    .replace(/\/\/[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    // Fix missing quotes around string values with special chars
    .replace(/:\s*([a-zA-Z][a-zA-Z0-9_\-\s]*[a-zA-Z0-9])(\s*[,}\]])/g, ': "$1"$2');

  return sanitized;
}

/**
 * Attempt to repair truncated JSON
 */
function repairTruncatedJSON(text) {
  // Find the last complete object or array
  let lastValidIndex = -1;
  let depth = 0;
  let inString = false;
  let escape = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (escape) {
      escape = false;
      continue;
    }

    if (char === '\\') {
      escape = true;
      continue;
    }

    if (char === '"') {
      inString = !inString;
      continue;
    }

    if (inString) continue;

    if (char === '{' || char === '[') {
      depth++;
    } else if (char === '}' || char === ']') {
      depth--;
      if (depth === 0) {
        lastValidIndex = i;
      }
    }
  }

  if (lastValidIndex > 0) {
    const truncated = text.slice(0, lastValidIndex + 1);
    return tryDirectParse(truncated);
  }

  // Try to close open structures
  let repaired = text.trimEnd();

  // Close open strings
  const quoteCount = (repaired.match(/(?<!\\)"/g) || []).length;
  if (quoteCount % 2 !== 0) {
    repaired += '"';
  }

  // Close open brackets
  const openBraces = (repaired.match(/{/g) || []).length;
  const closeBraces = (repaired.match(/}/g) || []).length;
  const openBrackets = (repaired.match(/\[/g) || []).length;
  const closeBrackets = (repaired.match(/]/g) || []).length;

  // Remove trailing comma if present
  repaired = repaired.replace(/,\s*$/, '');

  // Add missing closing brackets
  for (let i = 0; i < openBrackets - closeBrackets; i++) {
    repaired += ']';
  }
  for (let i = 0; i < openBraces - closeBraces; i++) {
    repaired += '}';
  }

  return tryDirectParse(repaired);
}

/**
 * Main safe parse function
 * @param {string} text - Raw text potentially containing JSON
 * @param {Object} options - Configuration options
 * @returns {ParseResult} - Result with success status and data or error
 */
export function safeParseJSON(text, options = {}) {
  const {
    expectArray = false,
    allowPartial = true,
    maxAttempts = 6,
    onProgress = null
  } = options;

  const result = new ParseResult(false);

  if (!text || typeof text !== 'string') {
    result.error = createStructuredError('PARSE_001', { reason: 'Input is not a string' });
    return result;
  }

  const trimmed = text.trim();

  // Strategy 1: Direct parse
  if (onProgress) onProgress('Trying direct parse...');
  const direct = tryDirectParse(trimmed);
  result.addAttempt(ExtractionStrategies.DIRECT, direct.success, direct.error);

  if (direct.success) {
    result.success = true;
    result.data = direct.data;
    result.strategy = ExtractionStrategies.DIRECT;
    logger.debug('JSON parsed directly');
    return result;
  }

  // Strategy 2: Extract from code blocks
  if (onProgress) onProgress('Checking for code blocks...');
  const codeBlock = extractFromCodeBlock(trimmed);
  result.addAttempt(ExtractionStrategies.CODE_BLOCK, codeBlock.success, codeBlock.error);

  if (codeBlock.success) {
    result.success = true;
    result.data = codeBlock.data;
    result.strategy = ExtractionStrategies.CODE_BLOCK;
    logger.debug('JSON extracted from code block');
    return result;
  }

  // Strategy 3: Bracket matching
  if (onProgress) onProgress('Matching brackets...');
  const startChar = expectArray ? '[' : '{';
  const endChar = expectArray ? ']' : '}';
  const bracket = extractBalancedJSON(trimmed, startChar, endChar);
  result.addAttempt(ExtractionStrategies.BRACKET_MATCH, bracket.success, bracket.error);

  if (bracket.success) {
    result.success = true;
    result.data = bracket.data;
    result.strategy = ExtractionStrategies.BRACKET_MATCH;
    logger.debug('JSON extracted via bracket matching');
    return result;
  }

  // Strategy 4: Array regex (if expecting array)
  if (expectArray) {
    if (onProgress) onProgress('Searching for array pattern...');
    const arrayResult = extractArrayRegex(trimmed);
    result.addAttempt(ExtractionStrategies.REGEX_ARRAY, arrayResult.success, arrayResult.error);

    if (arrayResult.success) {
      result.success = true;
      result.data = arrayResult.data;
      result.strategy = ExtractionStrategies.REGEX_ARRAY;
      logger.debug('JSON extracted via array regex');
      return result;
    }
  }

  // Strategy 5: Sanitize and retry
  if (onProgress) onProgress('Sanitizing JSON...');
  const sanitized = sanitizeJSON(trimmed);
  const sanitizeResult = tryDirectParse(sanitized);
  result.addAttempt(ExtractionStrategies.SANITIZE, sanitizeResult.success, sanitizeResult.error);

  if (sanitizeResult.success) {
    result.success = true;
    result.data = sanitizeResult.data;
    result.strategy = ExtractionStrategies.SANITIZE;
    logger.debug('JSON parsed after sanitization');
    return result;
  }

  // Try bracket matching on sanitized
  const sanitizedBracket = extractBalancedJSON(sanitized, startChar, endChar);
  if (sanitizedBracket.success) {
    result.success = true;
    result.data = sanitizedBracket.data;
    result.strategy = ExtractionStrategies.SANITIZE;
    logger.debug('JSON extracted from sanitized via bracket matching');
    return result;
  }

  // Strategy 6: Repair truncated JSON (if allowing partial)
  if (allowPartial) {
    if (onProgress) onProgress('Attempting repair...');
    const repairResult = repairTruncatedJSON(sanitized);
    result.addAttempt(ExtractionStrategies.REPAIR, repairResult.success, repairResult.error);

    if (repairResult.success) {
      result.success = true;
      result.data = repairResult.data;
      result.strategy = ExtractionStrategies.REPAIR;
      logger.warn('JSON repaired (may be incomplete)');
      return result;
    }
  }

  // All strategies failed
  result.error = createStructuredError('PARSE_001', {
    reason: 'All extraction strategies failed',
    attempts: result.attempts
  });

  logger.error('JSON parse failed', null, { attempts: result.attempts.length });
  return result;
}

/**
 * Parse with retry and exponential backoff for repair agent
 */
export async function safeParseWithRepair(text, repairFn, options = {}) {
  const { maxRepairAttempts = 2 } = options;

  // First try standard parsing
  const result = safeParseJSON(text, options);
  if (result.success) {
    return result;
  }

  // If we have a repair function and standard parsing failed, try repair
  if (repairFn && maxRepairAttempts > 0) {
    logger.info('Attempting AI-assisted repair');

    for (let attempt = 1; attempt <= maxRepairAttempts; attempt++) {
      try {
        const repaired = await repairFn(text, result.error);
        if (repaired) {
          const repairedResult = safeParseJSON(repaired, { ...options, allowPartial: false });
          repairedResult.addAttempt(`repair_attempt_${attempt}`, repairedResult.success);

          if (repairedResult.success) {
            repairedResult.strategy = 'ai_repair';
            logger.info('JSON repaired by AI', { attempt });
            return repairedResult;
          }
        }
      } catch (e) {
        logger.warn(`Repair attempt ${attempt} failed`, { error: e.message });
      }
    }
  }

  return result;
}

/**
 * Validate parsed data against expected structure
 */
export function validateParsedData(data, schema = {}) {
  const errors = [];

  if (schema.type === 'array' && !Array.isArray(data)) {
    errors.push('Expected array but got ' + typeof data);
  }

  if (schema.type === 'object' && (Array.isArray(data) || typeof data !== 'object')) {
    errors.push('Expected object but got ' + (Array.isArray(data) ? 'array' : typeof data));
  }

  if (schema.requiredFields && typeof data === 'object' && !Array.isArray(data)) {
    for (const field of schema.requiredFields) {
      if (!(field in data)) {
        errors.push(`Missing required field: ${field}`);
      }
    }
  }

  if (schema.minItems && Array.isArray(data) && data.length < schema.minItems) {
    errors.push(`Array has ${data.length} items, expected at least ${schema.minItems}`);
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Extract panels array from various response formats
 */
export function extractPanels(text) {
  // Try to parse as panels array
  const result = safeParseJSON(text, { expectArray: true });

  if (result.success) {
    // If we got an array, check if it's panels
    if (Array.isArray(result.data)) {
      return result;
    }

    // If we got an object, look for panels property
    if (result.data && typeof result.data === 'object') {
      if (Array.isArray(result.data.panels)) {
        result.data = result.data.panels;
        return result;
      }

      // Check for numbered panel properties (panel1, panel2, etc)
      const panelKeys = Object.keys(result.data).filter(k => /^panel\d+$/i.test(k));
      if (panelKeys.length > 0) {
        result.data = panelKeys.map(k => result.data[k]);
        return result;
      }
    }
  }

  return result;
}

export default {
  safeParseJSON,
  safeParseWithRepair,
  validateParsedData,
  extractPanels,
  ExtractionStrategies
};
