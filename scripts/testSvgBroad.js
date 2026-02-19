#!/usr/bin/env node
// Broader test: Can Claude generate SVGs for ANY scientific structure?

import Anthropic from '@anthropic-ai/sdk';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from 'dotenv';

config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function testSvg(structure) {
  console.log(`\nTesting: ${structure}`);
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
- Must be RECOGNIZABLE by someone with basic science education
- Use appropriate colors for the domain
- Capture KEY VISUAL FEATURES that make it identifiable
- No text labels

OUTPUT: Only valid SVG code. Start with <svg and end with </svg>.`
      }]
    });

    const elapsed = Date.now() - startTime;
    const svg = response.content[0].text.trim();
    const tokens = response.usage?.output_tokens || 0;
    console.log(`  ✓ ${elapsed}ms | ${tokens} tokens`);
    return { structure, svg, elapsed, tokens, success: true };
  } catch (error) {
    console.log(`  ✗ Error: ${error.message}`);
    return { structure, error: error.message, success: false };
  }
}

async function main() {
  console.log('BROAD SVG GENERATION TEST\n');
  console.log('Testing diverse scientific structures across domains...\n');

  // Diverse structures from different scientific domains
  const structures = [
    // Physics
    'atomic orbital (p-orbital, dumbbell shape)',
    'electromagnetic wave (showing E and B fields)',
    
    // Chemistry  
    'benzene ring (hexagonal aromatic structure)',
    'enzyme with active site and substrate',
    
    // Geology
    'cross-section of Earth showing layers',
    'tectonic plate subduction zone',
    
    // Astronomy
    'spiral galaxy (top-down view)',
    'solar system with planets in orbit',
    
    // More biology
    'antibody (Y-shaped immunoglobulin)',
    'ribosome with mRNA strand',
    
    // Abstract/challenging
    'action potential graph (voltage over time)',
    'phylogenetic tree with 4 species'
  ];

  const results = [];
  for (const structure of structures) {
    const result = await testSvg(structure);
    results.push(result);
  }

  // Generate HTML preview
  const html = `<!DOCTYPE html>
<html>
<head>
  <title>Broad SVG Test Results</title>
  <style>
    body { font-family: system-ui; background: #1a1a2e; color: #eee; padding: 20px; }
    h1 { text-align: center; color: #60a5fa; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; }
    .card { background: #16213e; border-radius: 12px; padding: 16px; }
    .card h3 { margin: 0 0 8px 0; color: #4ade80; font-size: 14px; }
    .svg-container { background: #0f0f1a; border-radius: 8px; padding: 16px; display: flex; justify-content: center; min-height: 200px; align-items: center; }
    .svg-container svg { max-width: 180px; max-height: 180px; }
    .stats { font-size: 11px; color: #888; margin-top: 8px; }
    .summary { text-align: center; margin: 20px 0; padding: 20px; background: #16213e; border-radius: 12px; }
    .domain { font-size: 10px; color: #888; text-transform: uppercase; margin-bottom: 4px; }
  </style>
</head>
<body>
  <h1>Broad SVG Generation Test</h1>
  <div class="summary">
    <p>Testing Claude's ability to generate SVGs for diverse scientific structures</p>
    <p><strong>${results.filter(r => r.success).length}/${results.length}</strong> successful</p>
  </div>
  <div class="grid">
    ${results.map(r => `
      <div class="card">
        <h3>${r.structure}</h3>
        <div class="svg-container">
          ${r.success ? r.svg : `<span style="color: #f87171;">Error</span>`}
        </div>
        <div class="stats">${r.success ? `${r.elapsed}ms | ${r.tokens} tokens` : ''}</div>
      </div>
    `).join('')}
  </div>
</body>
</html>`;

  await fs.writeFile(path.join(__dirname, '..', 'test-results', 'svg-broad-test.html'), html);
  
  console.log('\n' + '='.repeat(50));
  console.log('SUMMARY');
  console.log('='.repeat(50));
  const successful = results.filter(r => r.success);
  console.log(`Success: ${successful.length}/${results.length}`);
  console.log(`Avg Time: ${Math.round(successful.reduce((a, r) => a + r.elapsed, 0) / successful.length)}ms`);
  console.log(`Avg Tokens: ${Math.round(successful.reduce((a, r) => a + r.tokens, 0) / successful.length)}`);
  console.log('\nResults saved to test-results/svg-broad-test.html');
}

main().catch(console.error);
