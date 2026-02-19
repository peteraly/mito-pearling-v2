// =============================================================================
// PAPER CONTENT AUDIT SCRIPT
// Extracts all right-panel text from all panels and compares to full paper
// =============================================================================

import fs from 'fs';
import path from 'path';

// Panel files to check
const panelFiles = [
  'OverviewPanelEnhanced.jsx',
  'CellTypesPanelEnhanced.jsx', 
  'TwoClassesPanelEnhanced.jsx',
  'OsmoticPanelEnhanced.jsx',
  'LaserPanelEnhanced.jsx',
  'FRAPPanelEnhanced.jsx',
  'ETCPanelWithText.jsx',
  'GeneticsPanelEnhanced.jsx',
  'AFMPanelEnhanced.jsx',
  'ModelPanelEnhanced.jsx',
  'FissionPanelEnhanced.jsx'
];

// Key paper sections that MUST appear somewhere
const requiredPaperContent = {
  // ABSTRACT & INTRO
  abstract: [
    "beads-on-a-string",
    "Rayleigh-Plateau instability",
    "ionic flux producing internal osmotic pressure",
    "membrane packing lowering bending elasticity", 
    "external mechanical force increasing membrane tension"
  ],
  
  // PANEL 1 - Overview
  panel1_intro: [
    "first observed in 1915 by Margaret and Warren Lewis",
    "DRP1 knockout cells have increased rather than decreased pearling",
    "Helfrich model of elastic membranes",
    "elastic modulus an order of magnitude greater"
  ],
  
  // PANEL 2 - Cell Types
  panel2_cells: [
    "U2OS, HEK293, COS7",
    "RPE1, Jurkat cells",
    "primary human CD8 T-cells",
    "primary human fibroblasts",
    "iPSC-derived neurons",
    "budding yeast",
    "2 Hz (i.e., 2 vol/s)",
    "as little as 2 s",
    "miss up to 27% of pearling events",
    "1.4% of mitochondria in iPSC-derived neurons",
    "22.3% of mitochondria in U2OS",
    "320–480 nm",
    "0.8–1.3 μm"
  ],
  
  // PANEL 3 - Two Classes
  panel3_classes: [
    "class I consisted of those preceded by a rise in calcium",
    "class II events were those not preceded by a detectable increase in calcium",
    "accompanied by elongation of the tubule",
    "180–300 nm in width",
    "projecting outwards 1–6 μm",
    "primary fibroblasts (8:2)",
    "U2OS (7:4)",
    "HEK (1:5)"
  ],
  
  // PANEL 4 - Osmotic
  panel4_osmotic: [
    "280 mOsm, isotonic",
    "28 mOsm",
    "2800 mOsm",
    "ionomycin",
    "thapsigargin",
    "valinomycin",
    "NS1619",
    "bongkrekic acid",
    "phomoxanthone A",
    "digitonin",
    "paraformaldehyde",
    "1.5× PBS (420 mOsm/L)",
    "direct evidence that osmotic pressure mediated the effect"
  ],
  
  // PANEL 5 - Laser
  panel5_laser: [
    "0.3 mW for 200 ms",
    "<1 μm diameter",
    "as far as 140 μm away",
    "recovered a cylindrical morphology on average 15 s",
    "revert to a pearl morphology within 60 s"
  ],
  
  // PANEL 6 - FRAP
  panel6_frap: [
    "9.6 s and 7.1 s",
    "p = 0.98",
    "More than 70%",
    ">70%",
    "tips of mitochondrial tubules",
    "maintain matrix flow"
  ],
  
  // PANEL 7 - ETC
  panel7_etc: [
    "FCCP reduced pearl formation after laser stimulation by 94%",
    "rotenone",
    "antimycin A",
    "oligomycin",
    "76%, 79%, and 59%",
    "baseline curvature by two-fold",
    "10 s to recover",
    "35 s (p < 0.01)",
    "latrunculin B",
    "permanent transition to pearl morphology",
    "nocodazole",
    "taxol",
    "TMRE",
    "70% of laser-induced pearling events"
  ],
  
  // PANEL 8 - Genetics
  panel8_genetics: [
    "MIC10, MIC12, MIC19, and MIC60",
    "13.6% to 18.4%",
    "TAZ1",
    "CRD1",
    "+9.4%",
    "+6.7%",
    "DNM1 and FIS1",
    "+3.3%",
    "+1.5%",
    "atorvastatin",
    "cholesterol"
  ],
  
  // PANEL 9 - Ultrastructure
  panel9_ultrastructure: [
    "STED imaging",
    "helicoidal ramp structures",
    "Mic60 complex",
    "20.4% increase in cross-sectional area",
    "70.7% increase in inter-cristae distance",
    "FIB-SEM",
    "8-nm isotropic",
    "high-electron dense",
    "condensed"
  ],
  
  // PANEL 10 - Model
  panel10_model: [
    "network of membranes under tension",
    "critical threshold of instability",
    "osmotic pressure resulting from ionic flux",
    "changes to the elasticity of the membrane",
    "external forces pulling on the membrane",
    "membrane polarization maintained by the IMM",
    "electrochemical gradient",
    "20 kT"
  ],
  
  // PANEL 11 - Mechanical
  panel11_mechanical: [
    "glass microneedle",
    "56 nm step-motor",
    "within a micron",
    "Latrunculin B",
    "1 μM for 30–60 min",
    "force-induced pearling preceded a rise in calcium",
    "DRP1 knockout cells have an increased rate of pearling",
    "hyperfused network"
  ]
};

// Check if paperContent.js exists and has content
const paperContentPath = './src/paper/paperContent.js';

console.log('='.repeat(80));
console.log('MITOCHONDRIAL PEARLING - PAPER CONTENT AUDIT');
console.log('='.repeat(80));
console.log('');

// Read paperContent.js
let paperContent = '';
try {
  paperContent = fs.readFileSync(paperContentPath, 'utf8');
  console.log('✅ Found paperContent.js (' + paperContent.length + ' characters)');
} catch (e) {
  console.log('❌ ERROR: paperContent.js not found at', paperContentPath);
  process.exit(1);
}

console.log('');
console.log('-'.repeat(80));
console.log('CHECKING REQUIRED CONTENT IN paperContent.js');
console.log('-'.repeat(80));

let totalRequired = 0;
let totalFound = 0;
let missingItems = [];

for (const [section, items] of Object.entries(requiredPaperContent)) {
  console.log(`\n📋 ${section.toUpperCase()}`);
  for (const item of items) {
    totalRequired++;
    if (paperContent.toLowerCase().includes(item.toLowerCase())) {
      console.log(`   ✅ "${item.substring(0, 50)}${item.length > 50 ? '...' : ''}"`);
      totalFound++;
    } else {
      console.log(`   ❌ MISSING: "${item}"`);
      missingItems.push({ section, item });
    }
  }
}

console.log('');
console.log('-'.repeat(80));
console.log('CHECKING PANEL FILES FOR PaperTab COMPONENT');
console.log('-'.repeat(80));

let panelsWithPaperTab = 0;
let panelsWithHardcoded = 0;

for (const file of panelFiles) {
  const filePath = `./src/${file}`;
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const hasPaperTabImport = content.includes("import PaperTab from");
    const hasPaperTabUsage = content.includes("<PaperTab");
    const hasHardcodedPaper = content.includes("tab === 'paper'") && !hasPaperTabUsage;
    
    if (hasPaperTabImport && hasPaperTabUsage) {
      console.log(`✅ ${file} - Uses PaperTab component`);
      panelsWithPaperTab++;
    } else if (hasHardcodedPaper) {
      console.log(`⚠️  ${file} - Has HARDCODED paper tab (needs update)`);
      panelsWithHardcoded++;
    } else {
      console.log(`❓ ${file} - No paper tab found`);
    }
  } catch (e) {
    console.log(`❌ ${file} - File not found`);
  }
}

console.log('');
console.log('-'.repeat(80));
console.log('CHECKING getPanelContent FUNCTION COVERAGE');
console.log('-'.repeat(80));

// Check if all 11 panels have content
for (let i = 1; i <= 11; i++) {
  const panelVar = `PANEL_${i}_CONTENT`;
  if (paperContent.includes(panelVar)) {
    console.log(`✅ Panel ${i} - ${panelVar} defined`);
  } else {
    console.log(`❌ Panel ${i} - ${panelVar} MISSING`);
  }
}

console.log('');
console.log('='.repeat(80));
console.log('AUDIT SUMMARY');
console.log('='.repeat(80));
console.log(`Paper content coverage: ${totalFound}/${totalRequired} items (${Math.round(totalFound/totalRequired*100)}%)`);
console.log(`Panels using PaperTab: ${panelsWithPaperTab}/${panelFiles.length}`);
console.log(`Panels with hardcoded text: ${panelsWithHardcoded}/${panelFiles.length}`);
console.log('');

if (missingItems.length > 0) {
  console.log('❌ MISSING ITEMS TO ADD:');
  for (const m of missingItems) {
    console.log(`   - [${m.section}] "${m.item}"`);
  }
}

if (panelsWithHardcoded > 0) {
  console.log('');
  console.log('⚠️  PANELS NEEDING PaperTab UPDATE:');
  for (const file of panelFiles) {
    const filePath = `./src/${file}`;
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      if (content.includes("tab === 'paper'") && !content.includes("<PaperTab")) {
        console.log(`   - ${file}`);
      }
    } catch (e) {}
  }
}

console.log('');
console.log('='.repeat(80));
