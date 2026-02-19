import { useState, useCallback, useRef } from 'react'

/**
 * Robust JSON parser for SSE data that handles LLM quirks
 * Handles: markdown blocks, trailing commas, single quotes, unescaped chars
 */
function safeParseJSON(text) {
  if (!text || typeof text !== 'string') return null

  // Try direct parse first
  try {
    return JSON.parse(text)
  } catch (e) {
    // Continue to fixes
  }

  // Try to extract JSON from markdown code blocks
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
  if (codeBlockMatch) {
    try {
      return JSON.parse(codeBlockMatch[1])
    } catch (e) {
      const fixed = fixJSONString(codeBlockMatch[1])
      if (fixed) {
        try {
          return JSON.parse(fixed)
        } catch (e2) {
          // Continue
        }
      }
    }
  }

  // Extract JSON object or array
  const jsonMatch = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/)
  if (!jsonMatch) return null

  const fixed = fixJSONString(jsonMatch[0])
  if (!fixed) return null

  try {
    return JSON.parse(fixed)
  } catch (e) {
    console.error('[safeParseJSON] Failed to parse:', e.message)
    console.error('[safeParseJSON] Preview:', fixed.substring(0, 200))
    return null
  }
}

/**
 * Fix common JSON issues from LLM output
 */
function fixJSONString(jsonStr) {
  if (!jsonStr) return null

  try {
    let result = jsonStr
      // Remove trailing commas
      .replace(/,(\s*[}\]])/g, '$1')
      // Fix single-quoted strings
      .replace(/'([^']*)'(\s*[,:}\]])/g, '"$1"$2')
      // Quote unquoted keys
      .replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)(\s*:)/g, '$1"$2"$3')

    // Escape control characters in strings
    result = result.replace(/"([^"\\]*(\\.[^"\\]*)*)"/g, (match) => {
      return match
        .replace(/\n/g, '\\n')
        .replace(/\r/g, '\\r')
        .replace(/\t/g, '\\t')
    })

    // Fix escaped single quotes
    result = result.replace(/\\'/g, "'")

    return result.trim()
  } catch (e) {
    return jsonStr
  }
}

/**
 * Pipeline states
 */
export const PipelineState = {
  IDLE: 'idle',
  UPLOADING: 'uploading',
  EXTRACTING: 'extracting',
  GENERATING: 'generating',
  VERIFYING: 'verifying',
  COMPLETE: 'complete',
  ERROR: 'error'
}

/**
 * Hook for managing the paper-to-visualization generation pipeline
 * Handles SSE streaming from API endpoints
 */
export function useGeneration() {
  const [state, setState] = useState(PipelineState.IDLE)
  const [progress, setProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState('upload')
  const [error, setError] = useState(null)
  const [extractedData, setExtractedData] = useState(null)
  const [panels, setPanels] = useState([])
  const [panelsGenerated, setPanelsGenerated] = useState(0)
  const [totalPanels, setTotalPanels] = useState(8)
  const [message, setMessage] = useState('')

  // Verification state
  const [verificationResults, setVerificationResults] = useState({})
  const [panelsVerified, setPanelsVerified] = useState(0)

  const abortControllerRef = useRef(null)

  /**
   * Reset the pipeline to initial state
   */
  const reset = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    setState(PipelineState.IDLE)
    setProgress(0)
    setCurrentStep('upload')
    setError(null)
    setExtractedData(null)
    setPanels([])
    setPanelsGenerated(0)
    setTotalPanels(8)
    setMessage('')
    setVerificationResults({})
    setPanelsVerified(0)
  }, [])

  /**
   * Parse SSE stream from API
   * Returns { error: string | null } to handle errors properly
   */
  const parseSSEStream = async (response, onEvent) => {
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let errorMessage = null

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const rawData = line.slice(6)
          const data = safeParseJSON(rawData)

          if (data) {
            console.log('SSE event:', data.status, data.message || '')

            // Check for error status and capture it
            if (data.status === 'error') {
              errorMessage = data.message
              console.error('SSE error:', errorMessage)
            }

            onEvent(data)
          } else {
            console.warn('Failed to parse SSE data:', rawData.substring(0, 100))
          }
        }
      }
    }

    // Return error if one was encountered
    if (errorMessage) {
      throw new Error(errorMessage)
    }
  }

  /**
   * Start the extraction phase
   */
  const startExtraction = useCallback(async (uploadData) => {
    abortControllerRef.current = new AbortController()

    try {
      setState(PipelineState.EXTRACTING)
      setCurrentStep('extract')
      setProgress(10)
      setMessage('Starting extraction...')

      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(uploadData),
        signal: abortControllerRef.current.signal
      })

      if (!response.ok) {
        throw new Error(`Extraction failed: ${response.statusText}`)
      }

      let finalData = null

      await parseSSEStream(response, (event) => {
        // Don't throw here - let parseSSEStream handle errors

        if (event.progress) {
          setProgress(event.progress * 0.3) // Extraction is 0-30%
        }

        if (event.message) {
          setMessage(event.message)
        }

        if (event.status === 'complete' && event.data) {
          finalData = event.data
          setExtractedData(event.data)
          console.log('Extraction complete:', event.data.title)
        }
      })

      if (!finalData) {
        throw new Error('No data extracted')
      }

      return finalData
    } catch (err) {
      if (err.name === 'AbortError') {
        return null
      }
      throw err
    }
  }, [])

  /**
   * Start the generation phase
   */
  const startGeneration = useCallback(async (data, panelCount = 8) => {
    try {
      setState(PipelineState.GENERATING)
      setCurrentStep('generate')
      setProgress(30)
      setTotalPanels(panelCount)
      setPanelsGenerated(0)
      setMessage('Planning visualization structure...')

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ extractedData: data, panelCount }),
        signal: abortControllerRef.current?.signal
      })

      if (!response.ok) {
        throw new Error(`Generation failed: ${response.statusText}`)
      }

      const generatedPanels = []

      await parseSSEStream(response, (event) => {
        // Don't throw here - let parseSSEStream handle errors

        if (event.totalPanels) {
          setTotalPanels(event.totalPanels)
        }

        if (event.panelsGenerated !== undefined) {
          setPanelsGenerated(event.panelsGenerated)
          // Generation is 30-90%
          setProgress(30 + (event.panelsGenerated / (event.totalPanels || panelCount)) * 60)
        }

        if (event.message) {
          setMessage(event.message)
        }

        if (event.panel) {
          console.log('Panel received:', event.panel.title)
          generatedPanels.push(event.panel)
          setPanels([...generatedPanels])
        }

        if (event.status === 'complete' && event.panels) {
          console.log('Generation complete:', event.panels.length, 'panels')
          setPanels(event.panels)
        }
      })

      return generatedPanels
    } catch (err) {
      if (err.name === 'AbortError') {
        return null
      }
      throw err
    }
  }, [])

  /**
   * Run the full pipeline
   */
  const generate = useCallback(async (uploadData, panelCount = 8) => {
    reset()

    try {
      // Extraction phase
      const data = await startExtraction(uploadData)
      if (!data) return // Aborted

      // Generation phase
      const generatedPanels = await startGeneration(data, panelCount)
      if (!generatedPanels) return // Aborted

      // Complete
      setState(PipelineState.COMPLETE)
      setCurrentStep('render')
      setProgress(100)
      setMessage(`Generated ${generatedPanels.length} panels`)

      return generatedPanels
    } catch (err) {
      setState(PipelineState.ERROR)
      setError(err.message)
      setMessage(`Error: ${err.message}`)
      return null
    }
  }, [reset, startExtraction, startGeneration])

  /**
   * Regenerate a single panel
   */
  const regeneratePanel = useCallback(async (panelIndex) => {
    if (!extractedData || !panels[panelIndex]) return

    try {
      setMessage(`Regenerating panel ${panelIndex + 1}...`)

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          extractedData,
          panelCount: 1,
          panelIndex,
          existingPanel: panels[panelIndex]
        })
      })

      if (!response.ok) {
        throw new Error('Regeneration failed')
      }

      let newPanel = null

      await parseSSEStream(response, (event) => {
        if (event.panel) {
          newPanel = event.panel
        }
      })

      if (newPanel) {
        const updatedPanels = [...panels]
        updatedPanels[panelIndex] = newPanel
        setPanels(updatedPanels)
        setMessage(`Panel ${panelIndex + 1} regenerated`)
      }

      return newPanel
    } catch (err) {
      setError(err.message)
      return null
    }
  }, [extractedData, panels])

  /**
   * Cancel the current operation
   */
  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    reset()
  }, [reset])

  /**
   * Retry after error
   */
  const retry = useCallback((uploadData, panelCount) => {
    if (uploadData) {
      generate(uploadData, panelCount)
    }
  }, [generate])

  /**
   * Verify a single panel against extracted content
   */
  const verifyPanel = useCallback(async (panelIndex) => {
    if (!extractedData || !panels[panelIndex]) return null

    try {
      setMessage(`Verifying panel ${panelIndex + 1}...`)

      const response = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'text',
          panelSpec: panels[panelIndex],
          extractedContent: extractedData.content || extractedData.text || extractedData,
          panelTitle: panels[panelIndex].title
        })
      })

      if (!response.ok) {
        throw new Error('Verification failed')
      }

      const result = await response.json()

      // Update verification results
      setVerificationResults(prev => ({
        ...prev,
        [panelIndex]: result
      }))

      // Update the panel with verification status
      const updatedPanels = [...panels]
      updatedPanels[panelIndex] = {
        ...updatedPanels[panelIndex],
        verification: result
      }
      setPanels(updatedPanels)

      setMessage(`Panel ${panelIndex + 1} verified: ${result.score}% accuracy`)
      return result
    } catch (err) {
      console.error('Verification error:', err)
      setVerificationResults(prev => ({
        ...prev,
        [panelIndex]: { verified: false, score: 0, error: err.message }
      }))
      return null
    }
  }, [extractedData, panels])

  /**
   * Verify all panels
   */
  const verifyAllPanels = useCallback(async () => {
    if (!extractedData || panels.length === 0) return

    setState(PipelineState.VERIFYING)
    setCurrentStep('verify')
    setPanelsVerified(0)
    setMessage('Starting verification...')

    const results = {}

    for (let i = 0; i < panels.length; i++) {
      setMessage(`Verifying panel ${i + 1} of ${panels.length}...`)
      setPanelsVerified(i)
      // Progress: verification is 90-100%
      setProgress(90 + (i / panels.length) * 10)

      const result = await verifyPanel(i)
      if (result) {
        results[i] = result
      }
    }

    setPanelsVerified(panels.length)
    setState(PipelineState.COMPLETE)
    setProgress(100)

    const avgScore = Object.values(results).reduce((sum, r) => sum + (r.score || 0), 0) / panels.length
    setMessage(`Verification complete. Average accuracy: ${Math.round(avgScore)}%`)

    return results
  }, [extractedData, panels, verifyPanel])

  /**
   * Get verification status for a panel
   */
  const getVerificationStatus = useCallback((panelIndex) => {
    return verificationResults[panelIndex] || null
  }, [verificationResults])

  return {
    // State
    state,
    progress,
    currentStep,
    error,
    message,
    extractedData,
    panels,
    panelsGenerated,
    totalPanels,

    // Verification state
    verificationResults,
    panelsVerified,

    // Computed
    isIdle: state === PipelineState.IDLE,
    isProcessing: [PipelineState.UPLOADING, PipelineState.EXTRACTING, PipelineState.GENERATING, PipelineState.VERIFYING].includes(state),
    isComplete: state === PipelineState.COMPLETE,
    isError: state === PipelineState.ERROR,
    isVerifying: state === PipelineState.VERIFYING,

    // Actions
    generate,
    regeneratePanel,
    cancel,
    retry,
    reset,

    // Verification actions
    verifyPanel,
    verifyAllPanels,
    getVerificationStatus
  }
}

export default useGeneration
