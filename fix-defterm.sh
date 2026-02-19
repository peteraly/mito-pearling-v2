#!/bin/bash
cd ~/mito-pearling-viz

echo "🔧 Replacing DefTerm in all panels to use Knowledge System..."

# For each panel, replace the DefTerm component definition
for file in src/*PanelEnhanced.jsx src/ETCPanelWithText.jsx; do
  if [ -f "$file" ]; then
    # Get panel number from filename
    case "$file" in
      *Overview*) pid=1; color="#0891b2" ;;
      *CellTypes*) pid=2; color="#0891b2" ;;
      *TwoClasses*) pid=3; color="#0891b2" ;;
      *Osmotic*) pid=4; color="#0891b2" ;;
      *Laser*) pid=5; color="#ef4444" ;;
      *FRAP*) pid=6; color="#22c55e" ;;
      *ETC*) pid=7; color="#f59e0b" ;;
      *Genetics*) pid=8; color="#8b5cf6" ;;
      *AFM*) pid=9; color="#06b6d4" ;;
      *Model*) pid=10; color="#7c3aed" ;;
      *Fission*) pid=11; color="#ec4899" ;;
      *) continue ;;
    esac
    
    echo "  Patching $file (Panel $pid)..."
    
    # Create temp file with replacements
    python3 << PYEOF
import re

with open("$file", "r") as f:
    content = f.read()

# Check if KnowledgeDefTerm import exists, if not add it
if "from './components/knowledge'" not in content:
    content = content.replace(
        "import { useState",
        "import { DefTerm as KnowledgeDefTerm } from './components/knowledge'\nimport { useState"
    )

# Replace the DefTerm component definition
old_pattern = r"const DefTerm = \(\{ term, children.*?\}\) => \{[\s\S]*?return[\s\S]*?\n\}"
new_defterm = '''const DefTerm = ({ term, children, onHover }) => {
  return (
    <KnowledgeDefTerm 
      term={term} 
      panelId={$pid}
      onHover={onHover}
      color="$color"
    >
      {children}
    </KnowledgeDefTerm>
  )
}'''

if re.search(old_pattern, content):
    content = re.sub(old_pattern, new_defterm, content)
    print("    ✓ DefTerm replaced")
else:
    print("    ⚠ DefTerm pattern not found")

with open("$file", "w") as f:
    f.write(content)
PYEOF
    
  fi
done

echo ""
echo "✅ Done! All DefTerms now use the Knowledge System."
echo ""
echo "Run: npm run dev"
echo "Then click on any underlined term to see 'Why This Matters'"
