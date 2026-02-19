import { useState, useRef, useCallback } from 'react'

const UploadIcon = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/>
    <line x1="12" y1="3" x2="12" y2="15"/>
  </svg>
)

const FileIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
    <polyline points="10 9 9 9 8 9"/>
  </svg>
)

const LinkIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
  </svg>
)

export default function PaperUpload({ onUpload, onDemo }) {
  const [activeTab, setActiveTab] = useState('pdf')
  const [isDragging, setIsDragging] = useState(false)
  const [file, setFile] = useState(null)
  const [textContent, setTextContent] = useState('')
  const [urlContent, setUrlContent] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const fileInputRef = useRef(null)

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile && droppedFile.type === 'application/pdf') {
      setFile(droppedFile)
    }
  }, [])

  const handleFileChange = useCallback((e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      setFile(selectedFile)
    }
  }, [])

  const handleSubmit = async () => {
    setIsLoading(true)
    try {
      if (activeTab === 'pdf' && file) {
        const reader = new FileReader()
        reader.onload = async (e) => {
          const base64 = e.target.result.split(',')[1]
          onUpload({ type: 'pdf', content: base64, filename: file.name })
        }
        reader.readAsDataURL(file)
      } else if (activeTab === 'text' && textContent.trim()) {
        onUpload({ type: 'text', content: textContent })
      } else if (activeTab === 'url' && urlContent.trim()) {
        onUpload({ type: 'url', content: urlContent })
      }
    } catch (error) {
      console.error('Upload error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const canSubmit = (activeTab === 'pdf' && file) ||
                    (activeTab === 'text' && textContent.trim()) ||
                    (activeTab === 'url' && urlContent.trim())

  const tabs = [
    { id: 'pdf', label: 'PDF Upload', icon: '📄' },
    { id: 'text', label: 'Paste Text', icon: '📝' },
    { id: 'url', label: 'URL', icon: '🔗' }
  ]

  return (
    <div style={{
      maxWidth: '600px',
      margin: '0 auto',
      padding: '32px',
      fontFamily: 'system-ui, sans-serif'
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{
          fontSize: '28px',
          fontWeight: '700',
          color: '#1e293b',
          marginBottom: '8px'
        }}>
          Paper to Visualization
        </h1>
        <p style={{ fontSize: '14px', color: '#64748b' }}>
          Transform any research paper into an interactive educational experience
        </p>
      </div>

      {/* Tab selector */}
      <div style={{
        display: 'flex',
        gap: '4px',
        background: '#f1f5f9',
        padding: '4px',
        borderRadius: '12px',
        marginBottom: '24px'
      }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              flex: 1,
              padding: '10px 16px',
              border: 'none',
              borderRadius: '8px',
              background: activeTab === tab.id ? 'white' : 'transparent',
              boxShadow: activeTab === tab.id ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              color: activeTab === tab.id ? '#1e293b' : '#64748b',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* PDF Upload Tab */}
      {activeTab === 'pdf' && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: `2px dashed ${isDragging ? '#3b82f6' : file ? '#22c55e' : '#cbd5e1'}`,
            borderRadius: '16px',
            padding: '48px 24px',
            textAlign: 'center',
            cursor: 'pointer',
            background: isDragging ? '#eff6ff' : file ? '#f0fdf4' : '#fafafa',
            transition: 'all 0.2s ease'
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />

          {file ? (
            <div>
              <div style={{
                width: '64px',
                height: '64px',
                background: '#dcfce7',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
                color: '#22c55e'
              }}>
                <FileIcon />
              </div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#166534', marginBottom: '4px' }}>
                {file.name}
              </div>
              <div style={{ fontSize: '13px', color: '#64748b' }}>
                {(file.size / 1024 / 1024).toFixed(2)} MB • Click to change
              </div>
            </div>
          ) : (
            <div>
              <div style={{
                width: '80px',
                height: '80px',
                background: isDragging ? '#dbeafe' : '#f1f5f9',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
                color: isDragging ? '#3b82f6' : '#94a3b8',
                transition: 'all 0.2s ease'
              }}>
                <UploadIcon />
              </div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#374151', marginBottom: '4px' }}>
                Drop your PDF here
              </div>
              <div style={{ fontSize: '13px', color: '#64748b' }}>
                or click to browse • Max 10MB
              </div>
            </div>
          )}
        </div>
      )}

      {/* Text Paste Tab */}
      {activeTab === 'text' && (
        <div>
          <textarea
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            placeholder="Paste your paper text here... Include the title, abstract, methods, results, and any figure captions for best results."
            style={{
              width: '100%',
              height: '200px',
              padding: '16px',
              border: '2px solid #e2e8f0',
              borderRadius: '12px',
              fontSize: '14px',
              fontFamily: 'inherit',
              resize: 'vertical',
              outline: 'none',
              transition: 'border-color 0.2s ease'
            }}
            onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
            onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
          />
          <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '8px', textAlign: 'right' }}>
            {textContent.length.toLocaleString()} characters
          </div>
        </div>
      )}

      {/* URL Tab */}
      {activeTab === 'url' && (
        <div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '4px',
            border: '2px solid #e2e8f0',
            borderRadius: '12px',
            background: 'white'
          }}>
            <div style={{ paddingLeft: '12px', color: '#94a3b8' }}>
              <LinkIcon />
            </div>
            <input
              type="url"
              value={urlContent}
              onChange={(e) => setUrlContent(e.target.value)}
              placeholder="https://doi.org/10.1091/mbc.E25-06-0302"
              style={{
                flex: 1,
                padding: '12px 0',
                border: 'none',
                fontSize: '14px',
                outline: 'none'
              }}
            />
          </div>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '8px' }}>
            Enter a DOI, PubMed, or direct PDF URL
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
        <button
          onClick={onDemo}
          style={{
            flex: 1,
            padding: '14px 20px',
            border: '2px solid #e2e8f0',
            borderRadius: '12px',
            background: 'white',
            color: '#64748b',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.borderColor = '#3b82f6'
            e.target.style.color = '#3b82f6'
          }}
          onMouseLeave={(e) => {
            e.target.style.borderColor = '#e2e8f0'
            e.target.style.color = '#64748b'
          }}
        >
          🔬 Try Demo (Mito Paper)
        </button>

        <button
          onClick={handleSubmit}
          disabled={!canSubmit || isLoading}
          style={{
            flex: 1,
            padding: '14px 20px',
            border: 'none',
            borderRadius: '12px',
            background: canSubmit && !isLoading
              ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
              : '#e2e8f0',
            color: canSubmit && !isLoading ? 'white' : '#94a3b8',
            fontSize: '14px',
            fontWeight: '600',
            cursor: canSubmit && !isLoading ? 'pointer' : 'not-allowed',
            boxShadow: canSubmit && !isLoading ? '0 4px 12px rgba(59, 130, 246, 0.3)' : 'none',
            transition: 'all 0.2s ease'
          }}
        >
          {isLoading ? 'Processing...' : 'Generate Visualization →'}
        </button>
      </div>

      {/* Info footer */}
      <div style={{
        marginTop: '32px',
        padding: '16px',
        background: '#f8fafc',
        borderRadius: '12px',
        fontSize: '12px',
        color: '#64748b',
        lineHeight: '1.6'
      }}>
        <strong>How it works:</strong> We extract key findings, figures, and data from your paper,
        then generate interactive visualizations with three complexity levels (Simple, Standard, Expert)
        to match your audience.
      </div>
    </div>
  )
}
