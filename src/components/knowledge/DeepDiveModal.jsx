// =============================================================================
// DEEP DIVE MODAL - Full "Why This Matters" view
// =============================================================================

import { useState } from 'react'
import ConnectionGraph from './ConnectionGraph'
import { TermCategories } from '../../knowledge/knowledgeData'

const DeepDiveModal = ({ termId, panelId, context, color = '#0891b2', onClose }) => {
  const [activeTab, setActiveTab] = useState('context')
  
  if (!context) return null
  
  const categoryIcons = {
    [TermCategories.MEASUREMENT]: '📏',
    [TermCategories.METHOD]: '🔬',
    [TermCategories.PROTEIN]: '🧬',
    [TermCategories.STRUCTURE]: '🏗️',
    [TermCategories.PROCESS]: '⚡',
    [TermCategories.PATHWAY]: '🛤️',
    [TermCategories.PHYSICS]: '📐',
    [TermCategories.CELL]: '🔴',
  }
  
  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
      }}
      onClick={onClose}
    >
      <div 
        style={{
          background: 'white',
          borderRadius: '16px',
          width: '90%',
          maxWidth: '600px',
          maxHeight: '85vh',
          overflow: 'hidden',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #e2e8f0',
          background: `linear-gradient(135deg, ${color}10 0%, ${color}05 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '24px' }}>
                {categoryIcons[context.category] || '📚'}
              </span>
              <h2 style={{ margin: 0, fontSize: '20px', color: '#1e293b' }}>
                {context.term?.name || termId}
              </h2>
            </div>
            <div style={{ 
              fontSize: '12px', 
              color: '#64748b', 
              marginTop: '4px',
              textTransform: 'capitalize',
            }}>
              {context.category?.replace('_', ' ')}
              {context.keyValue && (
                <span style={{ 
                  marginLeft: '10px',
                  background: `${color}20`,
                  padding: '2px 8px',
                  borderRadius: '4px',
                  color,
                  fontWeight: '600',
                }}>
                  {context.keyValue}
                </span>
              )}
            </div>
          </div>
          <button 
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#94a3b8',
              padding: '4px',
            }}
          >
            ×
          </button>
        </div>
        
        {/* Tabs */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid #e2e8f0',
          padding: '0 24px',
        }}>
          {[
            ['context', '💡 Why It Matters'],
            ['connections', '🔗 Related Panels'],
            ['graph', '🗺️ Connection Map'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              style={{
                padding: '12px 16px',
                border: 'none',
                background: 'none',
                fontSize: '12px',
                fontWeight: '600',
                color: activeTab === id ? color : '#64748b',
                borderBottom: activeTab === id ? `2px solid ${color}` : '2px solid transparent',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {label}
            </button>
          ))}
        </div>
        
        {/* Content */}
        <div style={{ 
          padding: '24px', 
          overflowY: 'auto', 
          maxHeight: 'calc(85vh - 180px)',
        }}>
          {/* Tab: Context */}
          {activeTab === 'context' && (
            <div>
              {/* Definition */}
              <section style={{ marginBottom: '20px' }}>
                <h3 style={{ 
                  fontSize: '12px', 
                  fontWeight: '700', 
                  color: '#64748b',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>
                  📖 Definition
                </h3>
                <p style={{ 
                  fontSize: '14px', 
                  lineHeight: '1.7', 
                  color: '#374151',
                  margin: 0,
                }}>
                  {context.definition}
                </p>
              </section>
              
              {/* Why This Matters */}
              <section style={{ 
                marginBottom: '20px',
                padding: '16px',
                background: `${color}08`,
                borderRadius: '12px',
                borderLeft: `4px solid ${color}`,
              }}>
                <h3 style={{ 
                  fontSize: '12px', 
                  fontWeight: '700', 
                  color,
                  marginBottom: '10px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>
                  💡 Why This Matters
                </h3>
                <p style={{ 
                  fontSize: '13px', 
                  lineHeight: '1.7', 
                  color: '#475569',
                  margin: 0,
                }}>
                  {context.context}
                </p>
              </section>
              
              {/* Equation Role */}
              {context.equationRole && context.equationRole.length > 0 && (
                <section style={{ 
                  marginBottom: '20px',
                  padding: '16px',
                  background: '#faf5ff',
                  borderRadius: '12px',
                }}>
                  <h3 style={{ 
                    fontSize: '12px', 
                    fontWeight: '700', 
                    color: '#7c3aed',
                    marginBottom: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}>
                    📐 Role in Equation
                  </h3>
                  {context.equationRole.map((eq, i) => (
                    <div key={i} style={{ marginBottom: i < context.equationRole.length - 1 ? '12px' : 0 }}>
                      <div style={{
                        fontSize: '18px',
                        fontFamily: 'Georgia, serif',
                        color: '#7c3aed',
                        marginBottom: '6px',
                      }}>
                        {eq.formula}
                      </div>
                      <p style={{ 
                        fontSize: '12px', 
                        color: '#6d28d9',
                        margin: 0,
                      }}>
                        {eq.description}
                      </p>
                    </div>
                  ))}
                </section>
              )}
            </div>
          )}
          
          {/* Tab: Connections */}
          {activeTab === 'connections' && (
            <div>
              {context.connections.length === 0 ? (
                <p style={{ color: '#64748b', textAlign: 'center', padding: '20px' }}>
                  No other panels discuss this term.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {context.connections.map((conn, i) => (
                    <div 
                      key={i}
                      style={{
                        padding: '16px',
                        background: '#f8fafc',
                        borderRadius: '10px',
                        border: '1px solid #e2e8f0',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = color}
                      onMouseLeave={e => e.currentTarget.style.borderColor = '#e2e8f0'}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '8px',
                          background: `${color}20`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color,
                          fontWeight: '700',
                          fontSize: '14px',
                        }}>
                          {conn.panelId}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ 
                            fontWeight: '600', 
                            color: '#1e293b',
                            fontSize: '14px',
                          }}>
                            {conn.panelName}
                          </div>
                          <div style={{ 
                            fontSize: '12px', 
                            color: '#64748b',
                            marginTop: '2px',
                          }}>
                            {conn.relationship}
                          </div>
                        </div>
                        <div style={{
                          width: '40px',
                          height: '6px',
                          background: '#e2e8f0',
                          borderRadius: '3px',
                          overflow: 'hidden',
                        }}>
                          <div style={{
                            width: `${conn.relevance * 100}%`,
                            height: '100%',
                            background: color,
                            borderRadius: '3px',
                          }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {/* Tab: Graph */}
          {activeTab === 'graph' && (
            <div style={{ height: '300px' }}>
              <ConnectionGraph 
                termId={termId} 
                panelId={panelId}
                color={color}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DeepDiveModal
