#!/usr/bin/env node
// Test: Does the generate API produce SVG code for structure_diagram?

import Anthropic from '@anthropic-ai/sdk';
import { config } from 'dotenv';

config();

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function testStructureDiagramGeneration() {
  console.log('Testing structure_diagram SVG generation integration...\n');

  // Simulate the prompt that generate.js uses for structure_diagram
  const prompt = `You are generating a SPECIFICATION for a scientific visualization panel.

Paper: Mitochondrial Dynamics in Cell Biology
Panel 1: Mitochondrial Structure
Focus: Show the key structural features of a mitochondrion
Visualization Type: cell_diagram - Cross-section or structure of cell/organelle
SVG Description: Cross-section of a mitochondrion showing outer membrane, inner membrane with cristae folds, and matrix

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
  },
  "panelId": 1,
  "title": "Mitochondrial Structure",
  "vizType": "structure_diagram",
  "paperFigure": "Figure 1"
}

SVG REQUIREMENTS:
1. ViewBox: MUST be "0 0 400 300" for consistency
2. Use SVG <path> elements with bezier curves for organic/biological shapes
3. Use appropriate colors for biology (browns/tans for membranes, yellows for matrix)
4. Add id="region-id" attributes to major SVG elements that should be interactive
5. Make it RECOGNIZABLE - a student should identify the structure at a glance

Return ONLY valid JSON.`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }]
    });

    const text = response.content[0].text;

    // Try to parse the JSON
    let parsed;
    try {
      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.error('JSON parse error:', e.message);
      console.log('\nRaw response:', text.substring(0, 500));
      return;
    }

    console.log('='.repeat(60));
    console.log('RESULTS');
    console.log('='.repeat(60));

    // Check if SVG code exists
    if (parsed?.data?.svgCode) {
      console.log('\n✅ SVG Code Generated!');
      console.log(`   Length: ${parsed.data.svgCode.length} chars`);
      console.log(`   Has viewBox: ${parsed.data.svgCode.includes('viewBox')}`);
      console.log(`   Has paths: ${parsed.data.svgCode.includes('<path')}`);
      console.log(`   Has IDs: ${parsed.data.svgCode.includes('id=')}`);

      // Check interactive regions
      const regions = parsed.data.interactiveRegions || [];
      console.log(`\n✅ Interactive Regions: ${regions.length}`);
      regions.forEach(r => {
        console.log(`   - ${r.id}: ${r.label}`);
      });

      // Show a snippet of the SVG
      console.log('\n📦 SVG Preview (first 500 chars):');
      console.log(parsed.data.svgCode.substring(0, 500) + '...');

    } else {
      console.log('\n❌ No SVG code in response');
      console.log('Response structure:', Object.keys(parsed || {}));
      if (parsed?.data) {
        console.log('Data keys:', Object.keys(parsed.data));
      }
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

testStructureDiagramGeneration();
