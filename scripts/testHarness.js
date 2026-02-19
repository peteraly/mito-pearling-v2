#!/usr/bin/env node
// Test Harness CLI
// Batch testing tool for paper-to-visualization pipeline

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

// Configuration
const CONFIG = {
  testPapersDir: path.join(PROJECT_ROOT, 'test-papers'),
  outputDir: path.join(PROJECT_ROOT, 'test-results'),
  apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:3000',
  timeout: 180000, // 3 minutes per paper (generation can take ~90s)
  retries: 1
};

// Colors for terminal output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  dim: '\x1b[2m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logResult(status, message) {
  const symbol = status === 'pass' ? '✓' : status === 'fail' ? '✗' : '⚠';
  const color = status === 'pass' ? 'green' : status === 'fail' ? 'red' : 'yellow';
  log(`  ${symbol} ${message}`, color);
}

/**
 * Test result structure
 */
class TestResult {
  constructor(paperId) {
    this.paperId = paperId;
    this.startTime = Date.now();
    this.endTime = null;
    this.status = 'pending'; // pending, pass, fail, error
    this.stages = {
      extract: { status: 'pending', duration: 0, error: null },
      generate: { status: 'pending', duration: 0, error: null, panelCount: 0 },
      validate: { status: 'pending', duration: 0, validPanels: 0, totalPanels: 0, errors: [], warnings: [] }
    };
    this.panels = [];
    this.errors = [];
  }

  complete(status) {
    this.status = status;
    this.endTime = Date.now();
  }

  get duration() {
    return (this.endTime || Date.now()) - this.startTime;
  }

  toJSON() {
    return {
      paperId: this.paperId,
      status: this.status,
      duration: this.duration,
      stages: this.stages,
      panelCount: this.panels.length,
      panels: this.panels, // Include full panel data for verification
      errors: this.errors
    };
  }
}

/**
 * Load test paper content
 */
async function loadTestPaper(paperPath) {
  const content = await fs.readFile(paperPath, 'utf-8');
  const ext = path.extname(paperPath).toLowerCase();

  return {
    id: path.basename(paperPath, ext),
    path: paperPath,
    type: ext === '.pdf' ? 'pdf' : 'text',
    content
  };
}

/**
 * Call extract API (handles SSE response format)
 */
async function callExtractAPI(paper) {
  const response = await fetch(`${CONFIG.apiBaseUrl}/api/extract`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: paper.type,
      content: paper.type === 'pdf' ? Buffer.from(paper.content).toString('base64') : paper.content
    }),
    signal: AbortSignal.timeout(CONFIG.timeout)
  });

  if (!response.ok) {
    throw new Error(`Extract API error: ${response.status} ${response.statusText}`);
  }

  // Handle SSE response format
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let extractedData = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    // Parse SSE events
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('data: ')) {
        try {
          const jsonStr = trimmed.slice(6); // Strip "data: " prefix
          if (jsonStr) {
            const data = JSON.parse(jsonStr);
            if (data.status === 'error') {
              throw new Error(data.message || 'Extract failed');
            }
            if (data.status === 'complete' && data.data) {
              extractedData = data.data;
            }
          }
        } catch (e) {
          if (e.message && !e.message.includes('JSON')) {
            throw e; // Re-throw non-JSON errors (like our error messages)
          }
          // Ignore JSON parse errors
        }
      }
    }
  }

  // Process any remaining content in buffer
  if (buffer.trim()) {
    const trimmed = buffer.trim();
    if (trimmed.startsWith('data: ')) {
      try {
        const jsonStr = trimmed.slice(6);
        if (jsonStr) {
          const data = JSON.parse(jsonStr);
          if (data.status === 'error') {
            throw new Error(data.message || 'Extract failed');
          }
          if (data.status === 'complete' && data.data) {
            extractedData = data.data;
          }
        }
      } catch (e) {
        if (e.message && !e.message.includes('JSON')) {
          throw e;
        }
      }
    }
  }

  if (!extractedData) {
    throw new Error('No data extracted from response');
  }

  return extractedData;
}

/**
 * Call generate API with streaming
 */
async function callGenerateAPI(extractedContent, onPanel) {
  const response = await fetch(`${CONFIG.apiBaseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      extractedData: extractedContent,
      panelCount: 6
    }),
    signal: AbortSignal.timeout(CONFIG.timeout)
  });

  if (!response.ok) {
    throw new Error(`Generate API error: ${response.status} ${response.statusText}`);
  }

  // Handle streaming response
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  const panels = [];

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    // Parse SSE events
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('data: ')) {
        try {
          const jsonStr = trimmed.slice(6); // Strip "data: " prefix
          if (jsonStr) {
            const data = JSON.parse(jsonStr);
            // API sends status: 'panel_complete' with panel data
            if (data.status === 'panel_complete' && data.panel) {
              panels.push(data.panel);
              if (onPanel) onPanel(data.panel);
            }
          }
        } catch (e) {
          // Ignore parse errors in stream
        }
      }
    }
  }

  // Process any remaining content in buffer after stream ends
  if (buffer.trim()) {
    const trimmed = buffer.trim();
    if (trimmed.startsWith('data: ')) {
      try {
        const jsonStr = trimmed.slice(6);
        if (jsonStr) {
          const data = JSON.parse(jsonStr);
          if (data.status === 'panel_complete' && data.panel) {
            panels.push(data.panel);
            if (onPanel) onPanel(data.panel);
          }
        }
      } catch (e) {
        // Ignore parse errors in final buffer
      }
    }
  }

  return panels;
}

/**
 * Validate panel against schema
 */
function validatePanel(panel) {
  const errors = [];
  const warnings = [];

  // Required fields
  if (panel.panelId === undefined) errors.push('Missing panelId');
  if (!panel.title) errors.push('Missing title');
  if (!panel.content) errors.push('Missing content');

  // Content structure
  if (panel.content) {
    if (!panel.content.simple) warnings.push('Missing simple content');
    if (!panel.content.standard) warnings.push('Missing standard content');
    if (!panel.content.expert) warnings.push('Missing expert content');
  }

  // VizType validation
  if (panel.vizType) {
    const validTypes = [
      'process_diagram', 'structure_diagram', 'mechanism_animation',
      'parameter_explorer', 'comparison', 'timeline', 'network',
      'localization', 'data_chart'
    ];
    if (!validTypes.includes(panel.vizType)) {
      warnings.push(`Unknown vizType: ${panel.vizType}`);
    }
  }

  // Data points should have sources
  if (panel.concept?.dataPoints) {
    panel.concept.dataPoints.forEach((dp, i) => {
      if (!dp.source) warnings.push(`Data point ${i} missing source`);
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    score: 100 - (errors.length * 20) - (warnings.length * 5)
  };
}

/**
 * Run test for a single paper
 */
async function testPaper(paper) {
  const result = new TestResult(paper.id);
  log(`\nTesting: ${paper.id}`, 'cyan');
  let extractedContent = null; // Store extracted content for generate stage

  try {
    // Stage 1: Extract
    log('  Extracting content...', 'dim');
    const extractStart = Date.now();
    try {
      extractedContent = await callExtractAPI(paper);
      result.stages.extract = {
        status: 'pass',
        duration: Date.now() - extractStart,
        contentLength: extractedContent.content?.length || 0,
        sections: extractedContent.sections?.length || 0,
        figures: extractedContent.figures?.length || 0
      };
      logResult('pass', `Extract: ${result.stages.extract.contentLength} chars, ${result.stages.extract.sections} sections`);
    } catch (e) {
      result.stages.extract = { status: 'fail', duration: Date.now() - extractStart, error: e.message };
      result.errors.push({ stage: 'extract', error: e.message });
      logResult('fail', `Extract: ${e.message}`);
      result.complete('fail');
      return result;
    }

    // Stage 2: Generate
    log('  Generating panels...', 'dim');
    const generateStart = Date.now();
    try {
      const panels = await callGenerateAPI(extractedContent, (panel) => {
        log(`    Panel ${panel.panelId || '?'}: ${panel.title || 'Untitled'}`, 'dim');
      });
      result.panels = panels;
      result.stages.generate = {
        status: 'pass',
        duration: Date.now() - generateStart,
        panelCount: panels.length
      };
      logResult('pass', `Generate: ${panels.length} panels in ${result.stages.generate.duration}ms`);
    } catch (e) {
      result.stages.generate = { status: 'fail', duration: Date.now() - generateStart, error: e.message };
      result.errors.push({ stage: 'generate', error: e.message });
      logResult('fail', `Generate: ${e.message}`);
      result.complete('fail');
      return result;
    }

    // Stage 3: Validate
    log('  Validating panels...', 'dim');
    const validateStart = Date.now();
    let validCount = 0;
    const allErrors = [];
    const allWarnings = [];

    for (const panel of result.panels) {
      const validation = validatePanel(panel);
      if (validation.valid) validCount++;
      allErrors.push(...validation.errors.map(e => ({ panel: panel.panelId, error: e })));
      allWarnings.push(...validation.warnings.map(w => ({ panel: panel.panelId, warning: w })));
    }

    result.stages.validate = {
      status: validCount === result.panels.length ? 'pass' : validCount > 0 ? 'warn' : 'fail',
      duration: Date.now() - validateStart,
      validPanels: validCount,
      totalPanels: result.panels.length,
      errors: allErrors,
      warnings: allWarnings
    };

    if (result.stages.validate.status === 'pass') {
      logResult('pass', `Validate: ${validCount}/${result.panels.length} panels valid`);
    } else if (result.stages.validate.status === 'warn') {
      logResult('warn', `Validate: ${validCount}/${result.panels.length} panels valid, ${allWarnings.length} warnings`);
    } else {
      logResult('fail', `Validate: ${validCount}/${result.panels.length} panels valid, ${allErrors.length} errors`);
    }

    // Overall status
    const hasFailure = Object.values(result.stages).some(s => s.status === 'fail');
    const hasWarning = Object.values(result.stages).some(s => s.status === 'warn');
    result.complete(hasFailure ? 'fail' : hasWarning ? 'warn' : 'pass');

  } catch (e) {
    result.errors.push({ stage: 'unknown', error: e.message });
    result.complete('error');
    logResult('fail', `Error: ${e.message}`);
  }

  return result;
}

/**
 * Generate summary report
 */
function generateReport(results) {
  const summary = {
    timestamp: new Date().toISOString(),
    total: results.length,
    passed: results.filter(r => r.status === 'pass').length,
    warned: results.filter(r => r.status === 'warn').length,
    failed: results.filter(r => r.status === 'fail' || r.status === 'error').length,
    avgDuration: Math.round(results.reduce((sum, r) => sum + r.duration, 0) / results.length),
    results: results.map(r => r.toJSON())
  };

  // Stage breakdown
  summary.stageStats = {
    extract: {
      passed: results.filter(r => r.stages.extract.status === 'pass').length,
      avgDuration: Math.round(results.reduce((sum, r) => sum + (r.stages.extract.duration || 0), 0) / results.length)
    },
    generate: {
      passed: results.filter(r => r.stages.generate.status === 'pass').length,
      avgPanels: (results.reduce((sum, r) => sum + (r.stages.generate.panelCount || 0), 0) / results.length).toFixed(1),
      avgDuration: Math.round(results.reduce((sum, r) => sum + (r.stages.generate.duration || 0), 0) / results.length)
    },
    validate: {
      totalValid: results.reduce((sum, r) => sum + (r.stages.validate.validPanels || 0), 0),
      totalPanels: results.reduce((sum, r) => sum + (r.stages.validate.totalPanels || 0), 0),
      totalWarnings: results.reduce((sum, r) => sum + (r.stages.validate.warnings?.length || 0), 0)
    }
  };

  return summary;
}

/**
 * Main test runner
 */
async function runTests(options = {}) {
  const { papers = null, verbose = false } = options;

  log('\n╔════════════════════════════════════════╗', 'blue');
  log('║   Paper-to-Viz Test Harness            ║', 'blue');
  log('╚════════════════════════════════════════╝\n', 'blue');

  // Ensure output directory exists
  await fs.mkdir(CONFIG.outputDir, { recursive: true });

  // Load test papers
  let testPapers = [];

  if (papers && papers.length > 0) {
    // Load specific papers
    for (const p of papers) {
      const paperPath = path.isAbsolute(p) ? p : path.join(CONFIG.testPapersDir, p);
      try {
        testPapers.push(await loadTestPaper(paperPath));
      } catch (e) {
        log(`Failed to load ${p}: ${e.message}`, 'red');
      }
    }
  } else {
    // Load all papers from test-papers directory
    try {
      const files = await fs.readdir(CONFIG.testPapersDir);
      for (const file of files) {
        if (file.endsWith('.txt') || file.endsWith('.pdf') || file.endsWith('.md')) {
          try {
            testPapers.push(await loadTestPaper(path.join(CONFIG.testPapersDir, file)));
          } catch (e) {
            log(`Failed to load ${file}: ${e.message}`, 'yellow');
          }
        }
      }
    } catch (e) {
      log(`No test papers found in ${CONFIG.testPapersDir}`, 'yellow');
      log('Add .txt or .pdf files to test-papers/ directory', 'dim');
      return;
    }
  }

  if (testPapers.length === 0) {
    log('No test papers to process.', 'yellow');
    log('\nTo add test papers:', 'dim');
    log('  1. Create files in test-papers/ directory', 'dim');
    log('  2. Run: node scripts/testHarness.js', 'dim');
    return;
  }

  log(`Found ${testPapers.length} test paper(s)\n`, 'cyan');

  // Run tests
  const results = [];
  for (const paper of testPapers) {
    const result = await testPaper(paper);
    results.push(result);
  }

  // Generate report
  const report = generateReport(results);

  // Print summary
  log('\n════════════════════════════════════════', 'blue');
  log('                SUMMARY', 'blue');
  log('════════════════════════════════════════\n', 'blue');

  log(`Total:    ${report.total} papers`, 'reset');
  log(`Passed:   ${report.passed}`, 'green');
  log(`Warnings: ${report.warned}`, 'yellow');
  log(`Failed:   ${report.failed}`, 'red');
  log(`Avg Time: ${report.avgDuration}ms`, 'dim');

  log('\nStage Statistics:', 'cyan');
  log(`  Extract:  ${report.stageStats.extract.passed}/${report.total} passed (avg ${report.stageStats.extract.avgDuration}ms)`, 'dim');
  log(`  Generate: ${report.stageStats.generate.passed}/${report.total} passed (avg ${report.stageStats.generate.avgPanels} panels)`, 'dim');
  log(`  Validate: ${report.stageStats.validate.totalValid}/${report.stageStats.validate.totalPanels} panels valid`, 'dim');

  // Save report
  const reportPath = path.join(CONFIG.outputDir, `report-${Date.now()}.json`);
  await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
  log(`\nReport saved: ${reportPath}`, 'dim');

  // Exit code based on results
  const exitCode = report.failed > 0 ? 1 : 0;
  return exitCode;
}

// CLI handling
const args = process.argv.slice(2);
const options = {
  papers: [],
  verbose: false
};

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--verbose' || args[i] === '-v') {
    options.verbose = true;
  } else if (args[i] === '--help' || args[i] === '-h') {
    console.log(`
Paper-to-Visualization Test Harness

Usage:
  node scripts/testHarness.js [options] [papers...]

Options:
  -v, --verbose    Show detailed output
  -h, --help       Show this help message

Examples:
  node scripts/testHarness.js                    # Test all papers in test-papers/
  node scripts/testHarness.js paper1.txt         # Test specific paper
  node scripts/testHarness.js --verbose          # Verbose output

Setup:
  1. Add test papers (.txt, .pdf, .md) to test-papers/ directory
  2. Start the dev server: vercel dev
  3. Run: node scripts/testHarness.js
`);
    process.exit(0);
  } else {
    options.papers.push(args[i]);
  }
}

runTests(options)
  .then(exitCode => process.exit(exitCode || 0))
  .catch(e => {
    console.error('Test harness error:', e);
    process.exit(1);
  });
