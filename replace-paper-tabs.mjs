import fs from 'fs';

const panelUpdates = [
  { file: 'OsmoticPanelEnhanced.jsx', panelId: 4, name: 'Osmotic Stress', fig: 'Figure 2', figNum: '2' },
  { file: 'LaserPanelEnhanced.jsx', panelId: 5, name: 'Laser Stimulation', fig: 'Figure 3A-F', figNum: '3A-F' },
  { file: 'FRAPPanelEnhanced.jsx', panelId: 6, name: 'FRAP Analysis', fig: 'Figure 3G-I', figNum: '3G-I' },
  { file: 'ModelPanelEnhanced.jsx', panelId: 10, name: 'Biophysical Model', fig: 'Figure 7', figNum: '7' },
  { file: 'FissionPanelEnhanced.jsx', panelId: 11, name: 'Mechanical Force', fig: 'Figure 6', figNum: '6' },
];

for (const p of panelUpdates) {
  const path = `src/${p.file}`;
  console.log(`\nProcessing ${p.file}...`);
  
  try {
    let content = fs.readFileSync(path, 'utf8');
    const lines = content.split('\n');
    
    // Find the line with {tab === 'paper'
    let paperStart = -1;
    let paperEnd = -1;
    let braceCount = 0;
    let inPaperTab = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      if (line.includes("tab === 'paper'") || line.includes('tab === "paper"')) {
        paperStart = i;
        inPaperTab = true;
        braceCount = 0;
      }
      
      if (inPaperTab) {
        // Count braces to find matching close
        for (const char of line) {
          if (char === '{') braceCount++;
          if (char === '}') braceCount--;
        }
        
        // When we hit tab === 'data' or similar, we've gone too far
        if (i > paperStart && (line.includes("tab === 'data'") || line.includes("tab === 'legend'"))) {
          paperEnd = i - 1;
          // Back up to find the actual closing
          while (paperEnd > paperStart && lines[paperEnd].trim() === '') {
            paperEnd--;
          }
          break;
        }
      }
    }
    
    if (paperStart === -1) {
      console.log('  Could not find paper tab start');
      continue;
    }
    
    if (paperEnd === -1) {
      // Try finding by brace matching from paper start
      paperEnd = paperStart;
      braceCount = 0;
      for (let i = paperStart; i < lines.length; i++) {
        for (const char of lines[i]) {
          if (char === '{') braceCount++;
          if (char === '}') braceCount--;
        }
        if (braceCount === 0 && i > paperStart) {
          paperEnd = i;
          break;
        }
      }
    }
    
    console.log(`  Paper tab: lines ${paperStart + 1} to ${paperEnd + 1}`);
    
    // Create replacement
    const indent = '            ';
    const replacement = `${indent}{tab === 'paper' && (
${indent}  <PaperTab 
${indent}    panelId={${p.panelId}}
${indent}    panelName="${p.name}"
${indent}    figureName="${p.fig}"
${indent}    figureNumber="${p.figNum}"
${indent}  />
${indent})}`;
    
    // Replace lines
    const newLines = [
      ...lines.slice(0, paperStart),
      replacement,
      ...lines.slice(paperEnd + 1)
    ];
    
    fs.writeFileSync(path, newLines.join('\n'));
    console.log('  Replaced and saved!');
    
  } catch (e) {
    console.log(`  Error: ${e.message}`);
  }
}

console.log('\n✅ Done! Run: npm run dev');
