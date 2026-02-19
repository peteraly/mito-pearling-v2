#!/bin/bash

# Update AFMPanelEnhanced to use the new knowledge system
cd ~/mito-pearling-viz

# Backup
cp src/AFMPanelEnhanced.jsx src/AFMPanelEnhanced.jsx.backup-knowledge

# Update the import at the top of the file
sed -i '' "s|import { useState, useEffect, useRef } from 'react'|import { useState, useEffect, useRef } from 'react'\nimport { DefTerm as KnowledgeDefTerm } from './components/knowledge'|" src/AFMPanelEnhanced.jsx

echo "✅ Added import for new DefTerm"
echo ""
echo "To fully integrate, manually update DefTerm usage in the panel:"
echo ""
echo "OLD: <DefTerm term=\"AFM\">AFM</DefTerm>"
echo "NEW: <KnowledgeDefTerm term=\"AFM\" panelId={9}>AFM</KnowledgeDefTerm>"
echo ""
echo "Or use the usePanelContext hook for automatic panelId:"
echo ""
echo "  import { usePanelContext } from './hooks'"
echo "  const { DefTerm } = usePanelContext(9)"
echo ""
echo "Then DefTerm automatically knows the panel context!"
