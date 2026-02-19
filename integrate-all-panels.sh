#!/bin/bash
cd ~/mito-pearling-viz

echo "🧠 Integrating Knowledge System into all panels..."

# Backup
mkdir -p src/backup-knowledge
cp src/*PanelEnhanced.jsx src/backup-knowledge/ 2>/dev/null
cp src/ETCPanelWithText.jsx src/backup-knowledge/ 2>/dev/null

# Function to patch a panel
patch_panel() {
  local file=$1
  local panel_id=$2
  local color=$3
  
  if [ -f "src/$file" ]; then
    # Check if already patched
    if grep -q "from './components/knowledge'" "src/$file"; then
      echo "  $file - already patched"
      return
    fi
    
    # Add import after first line
    sed -i '' "1a\\
import { DefTerm as KnowledgeDefTerm } from './components/knowledge'
" "src/$file"
    
    # Add PANEL_ID constant
    sed -i '' "s/const glossary = {/const PANEL_ID = $panel_id\\
\\
const glossary = {/" "src/$file"
    
    echo "  ✓ $file (Panel $panel_id)"
  else
    echo "  ⚠ $file not found"
  fi
}

patch_panel "OverviewPanelEnhanced.jsx" 1 "#0891b2"
patch_panel "CellTypesPanelEnhanced.jsx" 2 "#0891b2"
patch_panel "TwoClassesPanelEnhanced.jsx" 3 "#0891b2"
patch_panel "OsmoticPanelEnhanced.jsx" 4 "#0891b2"
patch_panel "LaserPanelEnhanced.jsx" 5 "#ef4444"
patch_panel "FRAPPanelEnhanced.jsx" 6 "#22c55e"
patch_panel "ETCPanelWithText.jsx" 7 "#f59e0b"
patch_panel "GeneticsPanelEnhanced.jsx" 8 "#8b5cf6"
patch_panel "AFMPanelEnhanced.jsx" 9 "#06b6d4"
patch_panel "ModelPanelEnhanced.jsx" 10 "#7c3aed"
patch_panel "FissionPanelEnhanced.jsx" 11 "#ec4899"

echo ""
echo "✅ Done! Imports added to all panels."
echo ""
echo "Now restore App.jsx and run dev server:"
echo "  git checkout src/App.jsx"
echo "  npm run dev"
