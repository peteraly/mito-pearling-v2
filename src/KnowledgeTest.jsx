// Quick test of the knowledge system
import { useState } from 'react'
import { DefTerm } from './components/knowledge'
import knowledgeGraph from './knowledge/KnowledgeGraph'

export default function KnowledgeTest() {
  const [testResult, setTestResult] = useState(null)
  
  const runTest = () => {
    const result = knowledgeGraph.getWhyThisMatters('kappa', 9)
    setTestResult(result)
    console.log('Knowledge Graph Test:', result)
  }
  
  return (
    <div style={{ padding: '40px', fontFamily: 'system-ui', maxWidth: '800px', margin: '0 auto' }}>
      <h1>🧠 Knowledge System Test</h1>
      
      <section style={{ marginBottom: '30px' }}>
        <h2>1. Click the terms below to test deep-dive:</h2>
        <p style={{ fontSize: '16px', lineHeight: '2' }}>
          The <DefTerm term="AFM" panelId={9}>AFM</DefTerm> technique measures{' '}
          <DefTerm term="kappa" panelId={9}>bending rigidity (κ)</DefTerm> by pressing a{' '}
          <DefTerm term="cantilever" panelId={9}>cantilever</DefTerm> into the membrane.
          This validates the equation where{' '}
          <DefTerm term="sigma" panelId={10}>σ (tension)</DefTerm> must exceed{' '}
          <DefTerm term="kappa" panelId={10}>κ</DefTerm>/R² for{' '}
          <DefTerm term="pearling" panelId={1}>pearling</DefTerm> to occur.
        </p>
      </section>
      
      <section style={{ marginBottom: '30px' }}>
        <h2>2. Test the knowledge graph API:</h2>
        <button 
          onClick={runTest}
          style={{
            padding: '12px 24px',
            fontSize: '14px',
            background: '#06b6d4',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
          }}
        >
          Test getWhyThisMatters('kappa', 9)
        </button>
        
        {testResult && (
          <pre style={{ 
            marginTop: '16px', 
            padding: '16px', 
            background: '#f1f5f9', 
            borderRadius: '8px',
            overflow: 'auto',
            fontSize: '12px',
          }}>
            {JSON.stringify(testResult, null, 2)}
          </pre>
        )}
      </section>
      
      <section>
        <h2>3. Different panel contexts:</h2>
        <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '16px' }}>
          Same term, different context. Click each to see how "Why This Matters" changes:
        </p>
        <div style={{ display: 'flex', gap: '20px' }}>
          <div style={{ flex: 1, padding: '16px', background: '#ecfeff', borderRadius: '8px' }}>
            <div style={{ fontWeight: '600', marginBottom: '8px' }}>Panel 9 (AFM)</div>
            <DefTerm term="kappa" panelId={9} color="#06b6d4">κ (kappa)</DefTerm>
          </div>
          <div style={{ flex: 1, padding: '16px', background: '#faf5ff', borderRadius: '8px' }}>
            <div style={{ fontWeight: '600', marginBottom: '8px' }}>Panel 10 (Model)</div>
            <DefTerm term="kappa" panelId={10} color="#7c3aed">κ (kappa)</DefTerm>
          </div>
        </div>
      </section>
    </div>
  )
}
