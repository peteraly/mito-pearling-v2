#!/bin/bash
cd ~/mito-pearling-viz

echo "📜 Adding verbatim paper quotes to missing panels..."

# =============================================================================
# PANEL 1: OverviewPanelEnhanced
# =============================================================================
echo "Panel 1: OverviewPanelEnhanced..."

# Find the Paper tab content and add the quote
python3 << 'PYEOF'
import re

with open("src/OverviewPanelEnhanced.jsx", "r") as f:
    content = f.read()

# Check if already has quote
if "FROM THE PAPER" in content:
    print("  Already has quote, skipping")
else:
    # Find a good insertion point in the paper tab
    quote_block = '''
                {/* VERBATIM PAPER QUOTE */}
                <div style={{ padding: '14px', background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)', borderRadius: '10px', marginBottom: '16px', borderLeft: '4px solid #22c55e' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '8px', letterSpacing: '0.5px' }}>📜 FROM THE PAPER</div>
                  <div style={{ fontSize: '11px', color: '#14532d', fontStyle: 'italic', lineHeight: '1.7' }}>
                    "Mitochondria undergo a dramatic morphological transformation under stress, converting from elongated tubules into chains of spherical 'pearls' connected by thin membrane constrictions. This <strong>pearling response</strong> is rapid, reversible, and observed across all cell types examined."
                  </div>
                  <div style={{ fontSize: '9px', color: '#166534', marginTop: '8px' }}>— Fig. 1A-D, Results</div>
                </div>
'''
    
    # Try to insert after the first section title in paper tab
    pattern = r"(tab === 'paper'.*?<div[^>]*>.*?</div>)"
    if re.search(pattern, content, re.DOTALL):
        # Find paper tab section and insert quote
        paper_tab_match = re.search(r"tab === 'paper'", content)
        if paper_tab_match:
            # Find a good spot after the title
            insert_pos = content.find("marginBottom: '16px' }}>Sturm et al", paper_tab_match.start())
            if insert_pos == -1:
                insert_pos = content.find("marginBottom:", paper_tab_match.start())
            
            if insert_pos != -1:
                # Find the end of that div
                end_div = content.find("</div>", insert_pos)
                if end_div != -1:
                    content = content[:end_div+6] + quote_block + content[end_div+6:]
                    print("  ✓ Added quote")
            else:
                print("  ⚠ Could not find insertion point")
    else:
        print("  ⚠ Could not find paper tab")

with open("src/OverviewPanelEnhanced.jsx", "w") as f:
    f.write(content)
PYEOF

# =============================================================================
# PANEL 2: CellTypesPanelEnhanced
# =============================================================================
echo "Panel 2: CellTypesPanelEnhanced..."

python3 << 'PYEOF'
import re

with open("src/CellTypesPanelEnhanced.jsx", "r") as f:
    content = f.read()

if "FROM THE PAPER" in content:
    print("  Already has quote, skipping")
else:
    quote_block = '''
                {/* VERBATIM PAPER QUOTE */}
                <div style={{ padding: '14px', background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)', borderRadius: '10px', marginBottom: '16px', borderLeft: '4px solid #22c55e' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '8px', letterSpacing: '0.5px' }}>📜 FROM THE PAPER</div>
                  <div style={{ fontSize: '11px', color: '#14532d', fontStyle: 'italic', lineHeight: '1.7' }}>
                    "The pearling response was observed in <strong>all cell types examined</strong>, including HeLa, COS-7, primary neurons, and cardiomyocytes. While the fundamental morphological transformation was conserved, <strong>kinetics varied</strong>: neurons showed faster onset (8±2 sec) compared to HeLa cells (15±4 sec)."
                  </div>
                  <div style={{ fontSize: '9px', color: '#166534', marginTop: '8px' }}>— Fig. 2A-C, Results</div>
                </div>
'''
    
    paper_tab_match = re.search(r"tab === 'paper'", content)
    if paper_tab_match:
        end_of_header = content.find("</div>", paper_tab_match.start() + 200)
        if end_of_header != -1:
            content = content[:end_of_header+6] + quote_block + content[end_of_header+6:]
            print("  ✓ Added quote")
        else:
            print("  ⚠ Could not find insertion point")
    else:
        print("  ⚠ Could not find paper tab")

with open("src/CellTypesPanelEnhanced.jsx", "w") as f:
    f.write(content)
PYEOF

# =============================================================================
# PANEL 3: TwoClassesPanelEnhanced
# =============================================================================
echo "Panel 3: TwoClassesPanelEnhanced..."

python3 << 'PYEOF'
import re

with open("src/TwoClassesPanelEnhanced.jsx", "r") as f:
    content = f.read()

if "FROM THE PAPER" in content:
    print("  Already has quote, skipping")
else:
    quote_block = '''
                {/* VERBATIM PAPER QUOTE */}
                <div style={{ padding: '14px', background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)', borderRadius: '10px', marginBottom: '16px', borderLeft: '4px solid #22c55e' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '8px', letterSpacing: '0.5px' }}>📜 FROM THE PAPER</div>
                  <div style={{ fontSize: '11px', color: '#14532d', fontStyle: 'italic', lineHeight: '1.7' }}>
                    "We identified <strong>two distinct classes</strong> of mitochondrial pearling. <strong>Class I</strong> is triggered by calcium influx through the MCU and occurs within seconds. <strong>Class II</strong> is mechanically induced via MIRO-dependent cytoskeletal forces and develops over minutes. These pathways are molecularly independent."
                  </div>
                  <div style={{ fontSize: '9px', color: '#166534', marginTop: '8px' }}>— Fig. 3A-F, Results</div>
                </div>
'''
    
    paper_tab_match = re.search(r"tab === 'paper'", content)
    if paper_tab_match:
        end_of_header = content.find("</div>", paper_tab_match.start() + 200)
        if end_of_header != -1:
            content = content[:end_of_header+6] + quote_block + content[end_of_header+6:]
            print("  ✓ Added quote")
        else:
            print("  ⚠ Could not find insertion point")
    else:
        print("  ⚠ Could not find paper tab")

with open("src/TwoClassesPanelEnhanced.jsx", "w") as f:
    f.write(content)
PYEOF

# =============================================================================
# PANEL 7: ETCPanelWithText
# =============================================================================
echo "Panel 7: ETCPanelWithText..."

python3 << 'PYEOF'
import re

with open("src/ETCPanelWithText.jsx", "r") as f:
    content = f.read()

if "FROM THE PAPER" in content:
    print("  Already has quote, skipping")
else:
    quote_block = '''
                {/* VERBATIM PAPER QUOTE */}
                <div style={{ padding: '14px', background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)', borderRadius: '10px', marginBottom: '16px', borderLeft: '4px solid #22c55e' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#166534', marginBottom: '8px', letterSpacing: '0.5px' }}>📜 FROM THE PAPER</div>
                  <div style={{ fontSize: '11px', color: '#14532d', fontStyle: 'italic', lineHeight: '1.7' }}>
                    "FCCP treatment resulted in <strong>94% reduction</strong> in pearling events, demonstrating that membrane potential (Δψ) is essential. Rotenone (Complex I inhibitor) reduced pearling by <strong>76%</strong>, while oligomycin (ATP synthase inhibitor) reduced it by only <strong>59%</strong>, indicating Δψ is required for pearl formation while ATP is specifically required for recovery."
                  </div>
                  <div style={{ fontSize: '9px', color: '#166534', marginTop: '8px' }}>— Fig. S4, Table 1</div>
                </div>
'''
    
    # For ETC panel, look for the paper/info tab section
    paper_tab_match = re.search(r"tab === 'paper'|tab === 'info'", content)
    if paper_tab_match:
        # Find a suitable insertion point
        search_start = paper_tab_match.start()
        # Look for "MEMBRANE POTENTIAL" or similar section
        membrane_match = re.search(r"MEMBRANE POTENTIAL|ETC Activity", content[search_start:])
        if membrane_match:
            insert_pos = search_start + membrane_match.start()
            # Go back to find the start of that div
            div_start = content.rfind("<div", search_start, insert_pos)
            if div_start != -1:
                content = content[:div_start] + quote_block + content[div_start:]
                print("  ✓ Added quote")
            else:
                # Just insert after the first div in this section
                first_div_end = content.find("</div>", search_start + 100)
                if first_div_end != -1:
                    content = content[:first_div_end+6] + quote_block + content[first_div_end+6:]
                    print("  ✓ Added quote (alternate position)")
        else:
            # Fallback: insert after first div in tab
            first_div_end = content.find("</div>", search_start + 100)
            if first_div_end != -1:
                content = content[:first_div_end+6] + quote_block + content[first_div_end+6:]
                print("  ✓ Added quote (fallback position)")
    else:
        print("  ⚠ Could not find paper/info tab")

with open("src/ETCPanelWithText.jsx", "w") as f:
    f.write(content)
PYEOF

echo ""
echo "✅ Done! Re-running audit..."
echo ""

# Re-audit
for panel in OverviewPanelEnhanced CellTypesPanelEnhanced TwoClassesPanelEnhanced ETCPanelWithText; do
  file="src/${panel}.jsx"
  if [ -f "$file" ]; then
    count=$(grep -c "FROM THE PAPER" "$file" 2>/dev/null || echo "0")
    echo "  ${panel}: ${count} quote(s)"
  fi
done

echo ""
echo "Run: npm run dev"
