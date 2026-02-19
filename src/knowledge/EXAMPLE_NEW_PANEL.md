# How to Create a New Panel with Auto-Integration

## Step 1: Register your panel in knowledgeData.js

Add to the `PANELS` array:
```javascript
{
  id: 12,
  name: 'Calcium Dynamics',
  title: 'Calcium Signaling in Pearling',
  concepts: ['calcium', 'signaling', 'MCU'],
  experimentType: 'imaging',
  figures: ['10A', '10B', '10C'],
  terms: ['calcium', 'MCU', 'MICU1', 'Class_I', 'ER_contact'],
  pathways: ['Class_I'],
  keyFinding: 'Calcium influx through MCU triggers Class I pearling',
  introduces: ['calcium_dynamics'],  // New concept this panel introduces
}
```

## Step 2: Add any new terms

If your panel introduces new terms not in the database, add them to `TERMS`:
```javascript
calcium_dynamics: {
  id: 'calcium_dynamics',
  name: 'Calcium Dynamics',
  category: TermCategories.PROCESS,
  aliases: ['Ca2+ dynamics', 'calcium signaling'],
  definition: 'Time-varying changes in intracellular calcium concentration',
  triggers: ['Class_I'],
}
```

## Step 3: Create your panel component
```jsx
import { usePanelRegistration } from '../hooks/usePanelRegistration'

// Panel config (should match knowledgeData.js)
const panelConfig = {
  id: 12,
  name: 'Calcium Dynamics',
  terms: ['calcium', 'MCU', 'MICU1', 'Class_I'],
  pathways: ['Class_I'],
  experimentType: 'imaging',
  keyFinding: 'Calcium influx through MCU triggers Class I pearling',
}

export default function CalciumDynamicsPanel() {
  // Auto-register and get helpers
  const { DefTerm, glossary, relatedPanels, getTermContext } = usePanelRegistration(panelConfig)
  
  return (
    <div>
      <h1>Calcium Dynamics</h1>
      
      {/* DefTerm automatically knows the panel context */}
      <p>
        <DefTerm term="calcium">Calcium</DefTerm> enters through the 
        <DefTerm term="MCU">MCU</DefTerm> channel, triggering 
        <DefTerm term="Class_I">Class I</DefTerm> pearling.
      </p>
      
      {/* Related panels are auto-computed */}
      <div>
        <h3>Related Panels:</h3>
        {relatedPanels.map(p => (
          <div key={p.panelId}>
            Panel {p.panelId}: {p.panel.name} — {p.reason}
          </div>
        ))}
      </div>
    </div>
  )
}
```

## That's it!

The knowledge graph automatically:
- Connects your panel to related panels
- Generates "Why This Matters" for all terms
- Creates the connection graph visualization
- Updates all cross-references

No hardcoding needed! 🎉
