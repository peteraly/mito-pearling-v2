const fs = require('fs');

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
    
    // Add import if missing
    if (!content.includes("import PaperTab")) {
      content = `import PaperTab from './components/PaperTab'\n` + content;
      console.log('  ✅ Added PaperTab import');
    }
    
    // Find and replace paper tab content
    // Pattern: {tab === 'paper' && (<div>...</div>)} or {tab === 'paper' && <div>...</div>}
    const paperTabRegex = /\{tab === ['"]paper['"] && \(?[\s\S]*?(?=\{tab === ['"](?:data|legend|info|qa)['"]|\}\s*\{tab)/;
    
    const replacement = `{tab === 'paper' && (
              <PaperTab 
                panelId={${p.panelId}}
                panelName="${p.name}"
                figureName="${p.fig}"
                figureNumber="${p.figNum}"
              />
            )}
            `;
    
    if (content.match(paperTabRegex)) {
      content = content.replace(paperTabRegex, replacement);
      console.log('  ✅ Replaced paper tab content');
    } else {
      console.log('  ⚠️  Could not find paper tab pattern to replace');
    }
    
    fs.writeFileSync(path, content);
    console.log('  ✅ Saved');
    
  } catch (e) {
    console.log(`  ❌ Error: ${e.message}`);
  }
}

console.log('\n✅ Done! Run: npm run dev');
