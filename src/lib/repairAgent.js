// Repair Agent
// Mini-agent that attempts to fix broken panel specs using Claude

import { safeParseJSON } from './safeParseJSON.js';
import { validateVizSpec, VizTypes } from './vizSchema.js';
import { logger } from './logger.js';
import { createStructuredError, getUserMessage } from './errorCodes.js';

/**
 * Build the repair prompt for Claude
 */
function buildRepairPrompt(rawOutput, errorCode, originalError) {
  const validVizTypes = Object.values(VizTypes).join(', ');

  return `You are a JSON repair specialist. Fix this broken panel specification.

ORIGINAL OUTPUT (has errors):
"""
${rawOutput?.slice(0, 3000) || 'No output provided'}
"""

ERROR CODE: ${errorCode}
ERROR DETAILS: ${originalError}

REQUIRED SCHEMA:
{
  "panelId": <number>,
  "title": "<string>",
  "vizType": "<one of: ${validVizTypes}>",
  "paperFigure": "<string, e.g., 'Figure 3A'>",
  "icon": "<emoji>",
  "color": "<hex color>",
  "concept": {
    "summary": "<one paragraph summary>",
    "keyConcepts": ["<concept 1>", "<concept 2>"],
    "dataPoints": [
      {
        "label": "<string>",
        "value": <number or string>,
        "unit": "<string>",
        "source": "<paper reference>"
      }
    ]
  },
  "content": {
    "simple": {
      "headline": "<one sentence summary>",
      "analogy": "<optional simple analogy>",
      "keyNumber": { "value": "<string>", "label": "<string>" }
    },
    "standard": {
      "mechanism": "<technical explanation>",
      "findings": ["<key finding 1>", "<key finding 2>"]
    },
    "expert": {
      "technicalDetail": "<full technical detail>",
      "statistics": "<stats if any>",
      "caveats": "<limitations if any>"
    }
  },
  "data": {
    // Data appropriate for the vizType
  },
  "elements": [],
  "interactions": []
}

INSTRUCTIONS:
1. Fix any JSON syntax errors (missing quotes, trailing commas, etc.)
2. Ensure all required fields are present (panelId, title, vizType, content, data)
3. Use realistic placeholder data if original data is missing
4. Match the vizType to appropriate data structure
5. Preserve any valid data from the original

OUTPUT ONLY THE CORRECTED JSON. No explanation, no markdown code blocks, just valid JSON.`;
}

/**
 * Attempt to repair a broken panel spec using Claude
 * @param {string} rawOutput - Original raw output from Claude
 * @param {string} errorCode - Error code from parsing/validation
 * @param {string} originalError - Original error message
 * @param {object} options - Options including API key
 * @returns {Promise<{ ok: boolean, data: any, attempts: number }>}
 */
export async function repairPanelSpec(rawOutput, errorCode, originalError, options = {}) {
  const maxAttempts = options.maxAttempts || 2;
  const apiKey = options.apiKey || process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    logger.error('Repair agent: No API key available');
    return { ok: false, data: null, attempts: 0, error: 'No API key' };
  }

  let attempts = 0;
  let lastError = originalError;

  logger.info('Starting repair', { errorCode, originalError: originalError?.slice(0, 100) });

  while (attempts < maxAttempts) {
    attempts++;

    try {
      const repairPrompt = buildRepairPrompt(rawOutput, errorCode, lastError);

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4000,
          messages: [{
            role: 'user',
            content: repairPrompt
          }]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API error: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      const repairedText = result.content?.[0]?.text;

      if (!repairedText) {
        throw new Error('No content in repair response');
      }

      // Parse the repaired JSON
      const parsed = safeParseJSON(repairedText);

      if (parsed.success) {
        // Validate the repaired spec
        const validation = validateVizSpec(parsed.data);

        if (validation.valid) {
          logger.info('Repair successful', { panelId: parsed.data.panelId, attempt: attempts });
          return { ok: true, data: parsed.data, attempts };
        } else {
          // Validation failed, update error for next attempt
          lastError = validation.errors.join('; ');
          logger.warn('Repair validation failed', { attempt: attempts, errors: validation.errors });
        }
      } else {
        lastError = parsed.error?.message || 'Parse failed';
        logger.warn('Repair parse failed', { attempt: attempts, error: lastError });
      }
    } catch (e) {
      lastError = e.message;
      logger.error('Repair attempt failed', e, { attempt: attempts });
    }
  }

  logger.warn('Repair exhausted all attempts', { attempts, lastError });
  return { ok: false, data: null, attempts, error: lastError };
}

/**
 * Wrapper that retries generation, then attempts repair
 * @param {Function} generateFn - Async function that generates panel
 * @param {object} options - Options
 * @returns {Promise<{ ok: boolean, data: any, attempts: number, repaired?: boolean }>}
 */
export async function withRepair(generateFn, options = {}) {
  const { maxRetries = 2, maxRepairAttempts = 2, apiKey } = options;

  let lastError = null;
  let lastRaw = null;

  // First, try normal generation with retries
  for (let i = 0; i < maxRetries; i++) {
    try {
      const result = await generateFn();
      const raw = result.raw || result;

      // Parse the result
      const parsed = safeParseJSON(typeof raw === 'string' ? raw : JSON.stringify(raw));

      if (parsed.success) {
        // Validate
        const validation = validateVizSpec(parsed.data);

        if (validation.valid) {
          return { ok: true, data: parsed.data, attempts: i + 1 };
        }

        lastError = validation.errors.join('; ');
        lastRaw = typeof raw === 'string' ? raw : JSON.stringify(raw);
      } else {
        lastError = parsed.error?.message || 'Parse failed';
        lastRaw = typeof raw === 'string' ? raw : JSON.stringify(raw);
      }
    } catch (e) {
      lastError = e.message;
      logger.warn('Generation attempt failed', { attempt: i + 1, error: lastError });
    }
  }

  // All retries failed, try repair
  if (lastRaw && maxRepairAttempts > 0) {
    logger.info('Attempting repair after generation failures');

    const repaired = await repairPanelSpec(
      lastRaw,
      'PARSE_JSON_INVALID',
      lastError,
      { maxAttempts: maxRepairAttempts, apiKey }
    );

    if (repaired.ok) {
      return {
        ok: true,
        data: repaired.data,
        attempts: maxRetries + repaired.attempts,
        repaired: true
      };
    }
  }

  return { ok: false, error: lastError, attempts: maxRetries };
}

/**
 * Quick repair for simple JSON issues without calling Claude
 * @param {string} rawJSON - Raw JSON string with potential issues
 * @returns {{ ok: boolean, data: any, fixed: string[] }}
 */
export function quickRepair(rawJSON) {
  if (!rawJSON || typeof rawJSON !== 'string') {
    return { ok: false, data: null, fixed: [] };
  }

  const fixed = [];
  let repaired = rawJSON;

  // Fix 1: Remove markdown code block wrappers
  if (repaired.includes('```')) {
    repaired = repaired.replace(/```json\s*/gi, '').replace(/```\s*/g, '');
    fixed.push('Removed markdown code blocks');
  }

  // Fix 2: Remove leading/trailing non-JSON text
  const jsonStart = repaired.search(/[\[{]/);
  const jsonEnd = Math.max(repaired.lastIndexOf('}'), repaired.lastIndexOf(']'));
  if (jsonStart > 0 || jsonEnd < repaired.length - 1) {
    if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
      repaired = repaired.slice(jsonStart, jsonEnd + 1);
      fixed.push('Trimmed non-JSON text');
    }
  }

  // Fix 3: Trailing commas
  const beforeCommas = repaired;
  repaired = repaired.replace(/,\s*([}\]])/g, '$1');
  if (repaired !== beforeCommas) {
    fixed.push('Removed trailing commas');
  }

  // Fix 4: Single quotes to double quotes (careful with content)
  // Only for key names, not values
  const beforeQuotes = repaired;
  repaired = repaired.replace(/([{,]\s*)'([^']+)'(\s*:)/g, '$1"$2"$3');
  if (repaired !== beforeQuotes) {
    fixed.push('Fixed single-quoted keys');
  }

  // Fix 5: Missing quotes around keys
  const beforeKeys = repaired;
  repaired = repaired.replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '$1"$2":');
  if (repaired !== beforeKeys) {
    fixed.push('Added quotes to unquoted keys');
  }

  // Fix 6: undefined/NaN values
  const beforeUndef = repaired;
  repaired = repaired
    .replace(/:\s*undefined\b/g, ': null')
    .replace(/:\s*NaN\b/g, ': null');
  if (repaired !== beforeUndef) {
    fixed.push('Replaced undefined/NaN with null');
  }

  // Try to parse
  try {
    const data = JSON.parse(repaired);
    return { ok: true, data, fixed };
  } catch (e) {
    return { ok: false, data: null, fixed, error: e.message };
  }
}

export default {
  repairPanelSpec,
  withRepair,
  quickRepair
};
