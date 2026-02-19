#!/bin/bash

# Panel configurations: file, panelId, panelName, figureName
declare -a PANELS=(
  "OsmoticPanelEnhanced.jsx|4|Osmotic Stress|Figure 2"
  "LaserPanelEnhanced.jsx|5|Laser Stimulation|Figure 3A-F"
  "FRAPPanelEnhanced.jsx|6|FRAP Analysis|Figure 3G-I"
  "ModelPanelEnhanced.jsx|10|Biophysical Model|Figure 7"
  "FissionPanelEnhanced.jsx|11|Mechanical Force|Figure 6"
)

for panel in "${PANELS[@]}"; do
  IFS='|' read -r file panelId panelName figureName <<< "$panel"
  echo "Processing $file (Panel $panelId)..."
  
  # Add import if not present
  if ! grep -q "import PaperTab" "src/$file" 2>/dev/null; then
    sed -i '' "1a\\
import PaperTab from './components/PaperTab'
" "src/$file"
    echo "  Added PaperTab import"
  fi
done

echo ""
echo "Done adding imports. Run 'npm run dev' to test."
echo ""
echo "NOTE: The paper tab CONTENT still needs manual replacement."
echo "For each file, find the {tab === 'paper' && ...} section and replace with:"
echo ""
echo '{tab === "paper" && ('
echo '  <PaperTab'
echo '    panelId={N}'
echo '    panelName="Panel Name"'
echo '    figureName="Figure X"'
echo '    figureNumber="X"'
echo '  />'
echo ')}'
