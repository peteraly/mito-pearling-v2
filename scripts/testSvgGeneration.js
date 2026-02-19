#!/usr/bin/env node
// Test: Can Claude generate recognizable SVG paths for scientific structures?
// This evaluates the "Claude generates SVG directly" approach

import Anthropic from '@anthropic-ai/sdk';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from 'dotenv';

// Load environment variables
config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

async function testSvgGeneration(structure) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Testing: ${structure}`);
  console.log('='.repeat(60));

  const startTime = Date.now();

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{
        role: 'user',
        content: `Generate an SVG for a simplified but RECOGNIZABLE ${structure}.

REQUIREMENTS:
- ViewBox: 0 0 200 200
- Must be RECOGNIZABLE as ${structure} by someone with basic science education
- Use appropriate fill colors for biological structures
- Keep it simple but distinctive - capture the KEY VISUAL FEATURES
- Use paths, ellipses, circles, rects as needed
- No text labels (we add those separately)

OUTPUT: Only valid SVG code, no explanation. Start with <svg and end with </svg>.`
      }]
    });

    const elapsed = Date.now() - startTime;
    const svg = response.content[0].text.trim();
    const tokens = response.usage?.output_tokens || 'unknown';

    console.log(`Time: ${elapsed}ms | Tokens: ${tokens}`);
    console.log('\nGenerated SVG:');
    console.log(svg);

    return { structure, svg, elapsed, tokens, success: true };
  } catch (error) {
    console.error(`Error: ${error.message}`);
    return { structure, error: error.message, success: false };
  }
}

async function main() {
  console.log('SVG Generation Test - Evaluating Claude\'s ability to generate recognizable scientific structures\n');

  // Test cases from the exploration prompt
  const structures = [
    'hippocampus (brain region, seahorse-shaped)',
    'mitochondrion (with cristae/inner folds)',
    'neuron cell (with dendrites, cell body, and axon)',
    'DNA double helix segment',
    'cell membrane with embedded proteins'
  ];

  const results = [];

  for (const structure of structures) {
    const result = await testSvgGeneration(structure);
    results.push(result);
  }

  // Generate HTML preview file
  const html = `<!DOCTYPE html>
<html>
<head>
  <title>SVG Generation Test Results</title>
  <style>
    body { font-family: system-ui; background: #1a1a2e; color: #eee; padding: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
    .card { background: #16213e; border-radius: 12px; padding: 20px; }
    .card h3 { margin: 0 0 10px 0; color: #4ade80; }
    .svg-container { background: #0f0f1a; border-radius: 8px; padding: 20px; display: flex; justify-content: center; }
    .svg-container svg { max-width: 200px; max-height: 200px; }
    .stats { font-size: 12px; color: #888; margin-top: 10px; }
    h1 { text-align: center; color: #60a5fa; }
    .summary { text-align: center; margin: 20px 0; padding: 20px; background: #16213e; border-radius: 12px; }
  </style>
</head>
<body>
  <h1>🧬 SVG Generation Test Results</h1>
  <div class="summary">
    <p>Testing if Claude can generate recognizable SVG paths for scientific structures</p>
    <p>Generated: ${new Date().toISOString()}</p>
  </div>
  <div class="grid">
    ${results.map(r => `
      <div class="card">
        <h3>${r.structure}</h3>
        <div class="svg-container">
          ${r.success ? r.svg : `<span style="color: #f87171;">Error: ${r.error}</span>`}
        </div>
        <div class="stats">
          ${r.success ? `Time: ${r.elapsed}ms | Tokens: ${r.tokens}` : ''}
        </div>
      </div>
    `).join('')}
  </div>
</body>
</html>`;

  const outputPath = path.join(__dirname, '..', 'test-results', 'svg-generation-test.html');
  await fs.writeFile(outputPath, html);
  console.log(`\n${'='.repeat(60)}`);
  console.log('RESULTS SAVED');
  console.log('='.repeat(60));
  console.log(`Open in browser: ${outputPath}`);

  // Summary
  console.log('\n📊 SUMMARY:');
  const successful = results.filter(r => r.success);
  console.log(`Success: ${successful.length}/${results.length}`);
  if (successful.length > 0) {
    const avgTime = Math.round(successful.reduce((a, r) => a + r.elapsed, 0) / successful.length);
    const avgTokens = Math.round(successful.reduce((a, r) => a + (r.tokens || 0), 0) / successful.length);
    console.log(`Avg Time: ${avgTime}ms`);
    console.log(`Avg Tokens: ${avgTokens}`);
  }
}

main().catch(console.error);
