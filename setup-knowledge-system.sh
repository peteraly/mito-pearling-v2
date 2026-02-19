#!/bin/bash
echo "🧠 Setting up Knowledge Graph System..."
echo ""

cd ~/mito-pearling-viz

echo "Step 1/4: Creating seed data..."
./create-knowledge-data.sh

echo ""
echo "Step 2/4: Creating KnowledgeGraph class..."
./create-knowledge-graph.sh

echo ""
echo "Step 3/4: Creating React components..."
./create-knowledge-components.sh

echo ""
echo "Step 4/4: Creating panel registration system..."
./create-panel-registration.sh

echo ""
echo "=============================================="
echo "✅ KNOWLEDGE SYSTEM SETUP COMPLETE!"
echo "=============================================="
echo ""
echo "Files created:"
echo "  src/knowledge/"
echo "    ├── knowledgeData.js     (seed data: ~60 terms, 11 panels)"
echo "    ├── KnowledgeGraph.js    (algorithmic engine)"
echo "    └── EXAMPLE_NEW_PANEL.md (documentation)"
echo ""
echo "  src/components/knowledge/"
echo "    ├── DefTerm.jsx          (enhanced term component)"
echo "    ├── DeepDiveModal.jsx    (why this matters modal)"
echo "    ├── ConnectionGraph.jsx  (visual connection map)"
echo "    └── index.js"
echo ""
echo "  src/hooks/"
echo "    ├── useKnowledgeGraph.js (main graph access)"
echo "    ├── usePanelContext.js   (panel-specific context)"
echo "    ├── usePanelRegistration.js (new panel hook)"
echo "    └── index.js"
echo ""
echo "Next steps:"
echo "  1. Update panels to use new DefTerm:"
echo "     import { DefTerm } from './components/knowledge'"
echo ""
echo "  2. Or use the hook for full integration:"
echo "     import { usePanelContext } from './hooks'"
echo "     const { DefTerm, glossary } = usePanelContext(9)"
echo ""
echo "  3. Test: npm run dev"
