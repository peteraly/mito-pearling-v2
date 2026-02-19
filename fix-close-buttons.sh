#!/bin/bash

cd ~/mito-pearling-viz || exit 1

echo "🔧 Fixing close buttons..."

# Backup current file
cp src/ETCPanelWithText.jsx src/ETCPanelWithText.jsx.bak

# Use sed to fix the close button onClick handlers
# Change onClick={() => setSelectedComplex(null)} to onClick={(e) => { e.stopPropagation(); setSelectedComplex(null); }}

sed -i '' 's/onClick={() => setSelectedComplex(null)}/onClick={(e) => { e.stopPropagation(); setSelectedComplex(null); }}/g' src/ETCPanelWithText.jsx

# Also fix the ✕ character which might be causing issues - replace with x
sed -i '' 's/>✕</>×</g' src/ETCPanelWithText.jsx

echo "✅ Fixed close buttons"
echo ""
echo "Changes made:"
echo "  1. Added e.stopPropagation() to close handlers"
echo "  2. Fixed × character encoding"
echo ""
echo "Run: npm run dev"
