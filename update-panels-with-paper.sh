#!/bin/bash
cd ~/mito-pearling-viz

echo "📄 Updating all panels to use PaperReader component..."

# First, make sure the paper integration script was run
if [ ! -f "src/paper/paperContent.js" ]; then
  echo "❌ Paper content not found. Running integrate-full-paper.sh first..."
  ./integrate-full-paper.sh
fi

# =============================================================================
# Create a universal PaperTab component that all panels can use
# =============================================================================
cat > src/components/PaperTab.jsx << 'EOF'
// =============================================================================
// UNIVERSAL PAPER TAB COMPONENT
// Drop-in replacement for paper tabs in all panels
// =============================================================================

import { useState } from 'react'
import { 
  PAPER_METADATA,
  ABSTRACT,
  getPaperContentForPanel,
  getFiguresForPanel,
} from '../paper/paperContent'

const StatBadge = ({ value, label, color = '#06b6d4' }) => (
  <span style={{
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    background: `${color}15`,
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    margin: '2px',
  }}>
    <strong style={{ color }}>{value}</strong>
    <span style={{ color: '#64748b' }}>{label}</span>
  </span>
)

const FigureLink = ({ fig, onClick }) => (
  <span
    onClick={() => onClick?.(fig)}
    style={{
      color: '#7c3aed',
      fontWeight: '600',
      cursor: 'pointer',
      textDecoration: 'underline',
      textDecorationStyle: 'dashed',
    }}
  >
    Fig. {fig}
  </span>
)

const VerbatimQuote = ({ children, source }) => (
  <div style={{
    padding: '14px',
    background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
    borderRadius: '10px',
    marginBottom: '16px',
    borderLeft: '4px solid #22c55e',
  }}>
    <div style={{ 
      fontSize: '10px', 
      fontWeight: '700', 
      color: '#166534', 
      marginBottom: '8px',
      letterSpacing: '0.5px',
    }}>
      📜 FROM THE PAPER
    </div>
    <div style={{
      fontSize: '11px',
      color: '#14532d',
      fontStyle: 'italic',
      lineHeight: '1.7',
    }}>
      {children}
    </div>
    {source && (
      <div style={{ fontSize: '9px', color: '#166534', marginTop: '8px' }}>
        — {source}
      </div>
    )}
  </div>
)

const SectionBlock = ({ title, children, icon = '📖', color = '#475569' }) => (
  <div style={{
    padding: '12px',
    background: '#f8fafc',
    borderRadius: '10px',
    marginBottom: '12px',
    border: '1px solid #e2e8f0',
  }}>
    <div style={{ 
      fontSize: '10px', 
      fontWeight: '700', 
      color, 
      marginBottom: '8px',
      letterSpacing: '0.3px',
    }}>
      {icon} {title}
    </div>
    <div style={{ fontSize: '11px', color: '#475569', lineHeight: '1.7' }}>
      {children}
    </div>
  </div>
)

const KeyFinding = ({ children }) => (
  <div style={{
    padding: '14px',
    background: 'linear-gradient(135deg, #ecfeff 0%, #cffafe 100%)',
    borderRadius: '10px',
    borderLeft: '4px solid #06b6d4',
    marginTop: '12px',
  }}>
    <div style={{ 
      fontSize: '10px', 
      fontWeight: '700', 
      color: '#0e7490', 
      marginBottom: '6px' 
    }}>
      📌 KEY FINDING
    </div>
    <div style={{ fontSize: '12px', color: '#164e63', lineHeight: '1.6' }}>
      {children}
    </div>
  </div>
)

const PaperTab = ({ 
  panelId,
  panelName,
  figureName = "Figure",
  figureNumber,
  onFigureClick,
}) => {
  const [expandedSections, setExpandedSections] = useState({})
  const [showFullText, setShowFullText] = useState(false)
  
  const content = getPaperContentForPanel(panelId)
  const figures = getFiguresForPanel(panelId)
  
  const toggleSection = (idx) => {
    setExpandedSections(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }))
  }
  
  // Get the first verbatim quote from content
  const getMainQuote = () => {
    if (!content || content.length === 0) return null
    const firstSection = content[0]?.sections?.[0]
    if (!firstSection) return null
    
    // Extract first 2-3 sentences as quote
    const text = firstSection.text?.trim() || ''
    const sentences = text.split(/(?<=[.!?])\s+/).slice(0, 3).join(' ')
    return sentences
  }
  
  const mainQuote = getMainQuote()

  return (
    <div>
      {/* Header */}
      <div style={{ fontSize: '16px', fontWeight: '700', marginBottom: '4px' }}>
        {panelName}
      </div>
      <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '16px' }}>
        Sturm et al., Mol Biol Cell 2025 • {figureNumber && (
          <FigureLink fig={figureNumber} onClick={onFigureClick} />
        )}
      </div>
      
      {/* Verbatim Quote */}
      {mainQuote && (
        <VerbatimQuote source={`${figureName}, Results`}>
          <span dangerouslySetInnerHTML={{ 
            __html: mainQuote.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') 
          }} />
        </VerbatimQuote>
      )}
      
      {/* Toggle Full Paper Text */}
      <button
        onClick={() => setShowFullText(!showFullText)}
        style={{
          width: '100%',
          padding: '10px 14px',
          marginBottom: '16px',
          background: showFullText ? '#06b6d4' : '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '11px',
          fontWeight: '600',
          color: showFullText ? 'white' : '#64748b',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span>📖 {showFullText ? 'Hide' : 'Show'} Full Paper Text</span>
        <span>{showFullText ? '▲' : '▼'}</span>
      </button>
      
      {/* Full Paper Content */}
      {showFullText && content.map((section, sectionIdx) => (
        <div key={sectionIdx} style={{ marginBottom: '20px' }}>
          {section.sections?.map((subsection, subIdx) => {
            const idx = `${sectionIdx}-${subIdx}`
            const isExpanded = expandedSections[idx] !== false // default expanded
            
            return (
              <div key={subIdx} style={{ marginBottom: '16px' }}>
                {/* Section Title */}
                <div 
                  onClick={() => toggleSection(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    cursor: 'pointer',
                    padding: '8px 0',
                    borderBottom: '1px solid #e2e8f0',
                    marginBottom: '10px',
                  }}
                >
                  <span style={{ 
                    fontSize: '10px', 
                    color: '#64748b',
                    transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s',
                  }}>
                    ▶
                  </span>
                  <span style={{ 
                    fontSize: '12px', 
                    fontWeight: '700', 
                    color: '#1e293b' 
                  }}>
                    {subsection.title}
                  </span>
                </div>
                
                {/* Section Content */}
                {isExpanded && (
                  <div style={{ paddingLeft: '18px' }}>
                    {/* Text paragraphs */}
                    {subsection.text?.trim().split('\n\n').map((para, pIdx) => (
                      <p key={pIdx} style={{
                        fontSize: '11px',
                        lineHeight: '1.8',
                        color: '#374151',
                        marginBottom: '12px',
                        textAlign: 'justify',
                      }}>
                        {para.trim()}
                      </p>
                    ))}
                    
                    {/* Stats */}
                    {subsection.stats?.length > 0 && (
                      <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '6px',
                        marginTop: '10px',
                        marginBottom: '10px',
                      }}>
                        {subsection.stats.map((stat, i) => (
                          <StatBadge key={i} value={stat.value} label={stat.label} />
                        ))}
                      </div>
                    )}
                    
                    {/* Figures */}
                    {subsection.figures?.length > 0 && (
                      <div style={{
                        display: 'flex',
                        gap: '8px',
                        fontSize: '10px',
                        color: '#64748b',
                        marginTop: '8px',
                      }}>
                        <span>Figures:</span>
                        {subsection.figures.map((fig, i) => (
                          <FigureLink key={i} fig={fig} onClick={onFigureClick} />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ))}
      
      {/* Figure List at Bottom */}
      {figures.length > 0 && (
        <div style={{ marginTop: '16px' }}>
          <div style={{ 
            fontSize: '11px', 
            fontWeight: '700', 
            color: '#64748b', 
            marginBottom: '8px' 
          }}>
            📊 FIGURES IN THIS SECTION
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {figures.map((fig) => (
              <div
                key={fig.id}
                onClick={() => onFigureClick?.(fig.id)}
                style={{
                  padding: '8px 10px',
                  background: '#faf5ff',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  border: '1px solid #e9d5ff',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                }}
              >
                <span style={{ 
                  fontSize: '10px', 
                  fontWeight: '700', 
                  color: '#7c3aed',
                  whiteSpace: 'nowrap',
                }}>
                  Fig. {fig.id}
                </span>
                <span style={{ fontSize: '10px', color: '#6b7280' }}>
                  {fig.caption}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Export helper components too
export { VerbatimQuote, SectionBlock, KeyFinding, StatBadge, FigureLink }
export default PaperTab
EOF

echo "✅ Created src/components/PaperTab.jsx"

# =============================================================================
# Update each panel to use PaperTab
# =============================================================================

# Panel configurations
declare -A PANEL_CONFIG
PANEL_CONFIG[1]="OverviewPanelEnhanced|Overview|Figure 1|1"
PANEL_CONFIG[2]="CellTypesPanelEnhanced|Cell Type Responses|Figure 2|2"
PANEL_CONFIG[3]="TwoClassesPanelEnhanced|Two Classes of Pearling|Figure 3|3"
PANEL_CONFIG[4]="OsmoticPanelEnhanced|Osmotic Stress Response|Figure 5|5"
PANEL_CONFIG[5]="LaserPanelEnhanced|Laser Ablation|Figure S2|S2"
PANEL_CONFIG[6]="FRAPPanelEnhanced|FRAP Analysis|Figure 4|4"
PANEL_CONFIG[7]="ETCPanelWithText|ETC Dependence|Figure S4|S4"
PANEL_CONFIG[8]="GeneticsPanelEnhanced|Genetic Requirements|Figure 6|6"
PANEL_CONFIG[9]="AFMPanelEnhanced|AFM Measurements|Figure 7|7"
PANEL_CONFIG[10]="ModelPanelEnhanced|Biophysical Model|Figure 8|8"
PANEL_CONFIG[11]="FissionPanelEnhanced|Fission Connection|Figure 9|9"

for panelId in {1..11}; do
  IFS='|' read -r filename panelName figureName figureNum <<< "${PANEL_CONFIG[$panelId]}"
  filepath="src/${filename}.jsx"
  
  if [ -f "$filepath" ]; then
    echo "Panel $panelId: $filename..."
    
    # Create Python script to update the panel
    python3 << PYEOF
import re

filepath = "$filepath"
panel_id = $panelId
panel_name = "$panelName"
figure_name = "$figureName"
figure_num = "$figureNum"

with open(filepath, "r") as f:
    content = f.read()

# Check if PaperTab is already imported
if "from './components/PaperTab'" in content or "from '../components/PaperTab'" in content:
    print("  Already has PaperTab import, skipping")
else:
    # Add import at the top
    import_line = "import PaperTab from './components/PaperTab'\n"
    
    # Find first import and add after
    first_import = re.search(r"^import .+$", content, re.MULTILINE)
    if first_import:
        insert_pos = first_import.end()
        content = content[:insert_pos] + "\n" + import_line + content[insert_pos:]
        print("  ✓ Added PaperTab import")
    
    # Now find the paper tab content and replace it
    # Look for tab === 'paper' and replace its content
    paper_tab_pattern = r"(\{tab === 'paper' && \()[\s\S]*?(\)\})"
    
    replacement = f'''{{tab === 'paper' && (
              <PaperTab 
                panelId={{{panel_id}}}
                panelName="{panel_name}"
                figureName="{figure_name}"
                figureNumber="{figure_num}"
              />
            )}}'''
    
    if re.search(paper_tab_pattern, content):
        content = re.sub(paper_tab_pattern, replacement, content)
        print("  ✓ Replaced paper tab content")
    else:
        print("  ⚠ Could not find paper tab pattern")

with open(filepath, "w") as f:
    f.write(content)
PYEOF
    
  else
    echo "  ⚠ $filepath not found"
  fi
done

echo ""
echo "=============================================="
echo "✅ ALL PANELS UPDATED!"
echo "=============================================="
echo ""
echo "Each panel now has:"
echo "  • 📜 FROM THE PAPER - verbatim quote at top"
echo "  • 📖 Show Full Paper Text - expandable sections"
echo "  • 📊 Figure references with captions"
echo "  • Collapsible sections for each topic"
echo ""
echo "Run: npm run dev"
