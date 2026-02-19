/**
 * useGenerationV2 - React hook for the v2 agent pipeline
 *
 * Wraps the new 5-agent ecosystem for use in React components.
 * Drop-in replacement for useGeneration with the same interface.
 */

import { useState, useCallback, useRef, useEffect } from 'react'
import { createPipeline } from '../agents/v2'

/**
 * Pipeline states (matching v1 interface)
 */
export const PipelineState = {
  IDLE: 'idle',
  EXTRACTING: 'extracting',
  CHUNKING: 'chunking',
  ARCHITECTING: 'architecting',
  ASSEMBLING: 'assembling',
  VERIFYING: 'verifying',
  COMPLETE: 'complete',
  ERROR: 'error'
}

/**
 * Map v2 stages to step names for ProcessingStatus
 */
const stageToStep = {
  extraction: 'extract',
  chunking: 'chunk',
  architecture: 'design',
  assembly: 'assemble',
  verification: 'verify'
}

/**
 * Get color for visualization type
 */
function getColorForType(vizType) {
  const colorMap = {
    'cell_diagram': '#3b82f6',      // Blue
    'anatomy_diagram': '#22c55e',   // Green
    'molecular_animation': '#8b5cf6', // Purple
    'pathway_diagram': '#f59e0b',   // Amber
    'force_simulation': '#ef4444',  // Red
    'parameter_explorer': '#06b6d4', // Cyan
    'before_after': '#10b981',      // Emerald
    'timeline_animation': '#6366f1', // Indigo
    'recovery_curve': '#ec4899',    // Pink
    'network_graph': '#14b8a6',     // Teal
    'condition_matrix': '#f97316',  // Orange
    'bar_chart': '#3b82f6',         // Blue
    'line_graph': '#22c55e'         // Green
  }
  return colorMap[vizType] || '#3b82f6'
}

/**
 * Extract visualization-specific data from primitive and beat
 */
function extractVisualizationData(primitive, beat, vizType) {
  const props = primitive?.props || {}
  const content = beat?.content || {}
  const simple = content.simple || {}
  const standard = content.standard || {}

  // Base data structure with content
  const baseData = {
    title: props.title || simple.headline || beat?.primaryClaim || '',
    description: props.description || standard.explanation || '',
    claim: beat?.primaryClaim || ''
  }

  switch (vizType) {
    case 'cell_diagram':
    case 'anatomy_diagram':
      return {
        ...baseData,
        structures: props.components || [
          { id: 'main', label: simple.headline || 'Structure', color: '#3b82f6', description: standard.explanation || '' }
        ]
      }

    case 'pathway_diagram':
      return {
        ...baseData,
        nodes: props.steps?.map((step, i) => ({
          id: step.id || `step-${i}`,
          label: step.label || `Step ${i + 1}`,
          x: 50 + i * 80,
          y: 100,
          description: step.description || ''
        })) || [
          { id: 'input', label: 'Input', x: 50, y: 100, description: 'Starting point' },
          { id: 'process', label: 'Process', x: 200, y: 100, description: 'Main action' },
          { id: 'output', label: 'Output', x: 350, y: 100, description: 'Result' }
        ],
        edges: props.steps?.slice(0, -1).map((_, i) => ({
          from: `step-${i}`,
          to: `step-${i + 1}`
        })) || [
          { from: 'input', to: 'process' },
          { from: 'process', to: 'output' }
        ]
      }

    case 'before_after':
      return {
        ...baseData,
        before: props.conditions?.[0] || { label: 'Before', description: 'Initial state', color: '#3b82f6' },
        after: props.conditions?.[1] || { label: 'After', description: 'Final state', color: '#22c55e' }
      }

    case 'bar_chart':
      return {
        ...baseData,
        labels: props.data?.map(d => d.label) || ['Control', 'Treatment'],
        values: props.data?.map(d => d.value) || [100, 150]
      }

    case 'line_graph':
      return {
        ...baseData,
        labels: props.data?.map(d => d.label) || ['T0', 'T1', 'T2', 'T3', 'T4'],
        values: props.data?.map(d => d.value) || [10, 25, 45, 70, 85]
      }

    case 'timeline_animation':
      return {
        ...baseData,
        frames: props.steps || [
          { label: 'Initial', description: 'Starting state' },
          { label: 'Phase 1', description: 'Early changes' },
          { label: 'Phase 2', description: 'Progression' },
          { label: 'Final', description: 'End state' }
        ]
      }

    case 'network_graph':
      return {
        ...baseData,
        nodes: props.nodes || [
          { id: 'A', label: 'Node A', x: 100, y: 80, size: 'large' },
          { id: 'B', label: 'Node B', x: 200, y: 50, size: 'medium' },
          { id: 'C', label: 'Node C', x: 200, y: 110, size: 'medium' },
          { id: 'D', label: 'Node D', x: 300, y: 80, size: 'small' }
        ],
        edges: props.edges || [
          { from: 'A', to: 'B', weight: 2 },
          { from: 'A', to: 'C', weight: 1 },
          { from: 'B', to: 'D', weight: 2 },
          { from: 'C', to: 'D', weight: 1 }
        ]
      }

    case 'molecular_animation':
      return {
        ...baseData,
        frames: ['Initial', 'Transition', 'Final'],
        duration: 3000
      }

    case 'parameter_explorer':
      return {
        ...baseData,
        parameters: [
          { name: 'Parameter A', min: 0, max: 100, default: 50, unit: '' },
          { name: 'Parameter B', min: 0, max: 100, default: 30, unit: '' }
        ]
      }

    case 'condition_matrix':
      return {
        ...baseData,
        conditions: ['Control', 'Treatment A', 'Treatment B'],
        measurements: ['Metric 1', 'Metric 2', 'Metric 3']
      }

    default:
      return baseData
  }
}

/**
 * Initial stage state for pipeline debug view
 */
const initialStageState = {
  extractor: { status: 'pending', input: null, output: null, error: null },
  chunker: { status: 'pending', input: null, output: null, error: null },
  architect: { status: 'pending', input: null, output: null, error: null },
  assembler: { status: 'pending', input: null, output: null, error: null },
  verifier: { status: 'pending', input: null, output: null, error: null }
}

/**
 * Hook for managing the v2 paper-to-visualization pipeline
 */
export function useGenerationV2(options = {}) {
  const { model = 'claude-sonnet' } = options

  // State
  const [state, setState] = useState(PipelineState.IDLE)
  const [progress, setProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState('upload')
  const [currentStage, setCurrentStage] = useState(null)
  const [error, setError] = useState(null)
  const [message, setMessage] = useState('')

  // Stage tracking for debug view
  const [stages, setStages] = useState(initialStageState)

  // Data
  const [extractedData, setExtractedData] = useState(null)
  const [storyboard, setStoryboard] = useState(null)
  const [vizSpecs, setVizSpecs] = useState(null)
  const [finalConfig, setFinalConfig] = useState(null)
  const [validation, setValidation] = useState(null)
  const [panels, setPanels] = useState([])

  // Progress tracking
  const [panelsGenerated, setPanelsGenerated] = useState(0)
  const [totalPanels, setTotalPanels] = useState(8)

  // Pipeline ref
  const pipelineRef = useRef(null)
  const abortRef = useRef(false)

  /**
   * Initialize pipeline
   */
  useEffect(() => {
    pipelineRef.current = createPipeline({
      model,
      enableRepair: true,
      maxRetries: 2,
      onProgress: (stage, pct, msg) => {
        if (abortRef.current) return

        setCurrentStage(stage)
        setCurrentStep(stageToStep[stage] || stage)
        setMessage(msg)

        // Map stage progress to overall progress
        const stageWeights = {
          extraction: { start: 0, end: 20 },
          chunking: { start: 20, end: 40 },
          architecture: { start: 40, end: 60 },
          assembly: { start: 60, end: 80 },
          verification: { start: 80, end: 100 }
        }

        const weight = stageWeights[stage]
        if (weight) {
          const stageProgress = weight.start + (pct / 100) * (weight.end - weight.start)
          setProgress(stageProgress)
        }
      }
    })

    // Subscribe to pipeline events
    pipelineRef.current.on('*', (event, data) => {
      console.log(`[Pipeline] ${event}:`, data)
    })

    return () => {
      abortRef.current = true
    }
  }, [model])

  /**
   * Update a specific stage's state
   */
  const updateStage = useCallback((stageName, updates) => {
    setStages(prev => ({
      ...prev,
      [stageName]: { ...prev[stageName], ...updates }
    }))
  }, [])

  /**
   * Reset to initial state
   */
  const reset = useCallback(() => {
    abortRef.current = true
    setState(PipelineState.IDLE)
    setProgress(0)
    setCurrentStep('upload')
    setCurrentStage(null)
    setError(null)
    setMessage('')
    setStages(initialStageState)
    setExtractedData(null)
    setStoryboard(null)
    setVizSpecs(null)
    setFinalConfig(null)
    setValidation(null)
    setPanels([])
    setPanelsGenerated(0)
    setTotalPanels(8)

    // Reset abort flag after a tick
    setTimeout(() => {
      abortRef.current = false
    }, 0)
  }, [])

  /**
   * Run the full pipeline
   */
  const generate = useCallback(async (uploadData) => {
    reset()

    // Wait for reset to complete
    await new Promise(resolve => setTimeout(resolve, 10))

    if (!pipelineRef.current) {
      setError('Pipeline not initialized')
      setState(PipelineState.ERROR)
      return null
    }

    // Prepare input for tracking
    const pipelineInput = {
      type: uploadData.type,
      content: uploadData.content,
      metadata: {
        title: uploadData.filename || 'Uploaded Paper'
      }
    }

    try {
      setState(PipelineState.EXTRACTING)
      setMessage('Starting extraction...')

      // Mark extractor as running with input
      updateStage('extractor', {
        status: 'running',
        input: {
          type: uploadData.type,
          contentLength: typeof uploadData.content === 'string' ? uploadData.content.length : 'binary',
          filename: uploadData.filename
        }
      })

      const result = await pipelineRef.current.run(pipelineInput)

      if (abortRef.current) return null

      // Store all intermediate results and update stage tracking
      if (result.stages.extraction) {
        setExtractedData(result.stages.extraction)
        updateStage('extractor', {
          status: 'complete',
          output: result.stages.extraction
        })
        // Mark chunker as running
        updateStage('chunker', {
          status: 'running',
          input: result.stages.extraction
        })
      }
      if (result.stages.storyboard) {
        setStoryboard(result.stages.storyboard)
        setTotalPanels(result.stages.storyboard.beats?.length || 8)
        updateStage('chunker', {
          status: 'complete',
          output: result.stages.storyboard
        })
        // Mark architect as running
        updateStage('architect', {
          status: 'running',
          input: result.stages.storyboard
        })
      }
      if (result.stages.vizSpecs) {
        setVizSpecs(result.stages.vizSpecs)
        updateStage('architect', {
          status: 'complete',
          output: result.stages.vizSpecs
        })
        // Mark assembler as running
        updateStage('assembler', {
          status: 'running',
          input: result.stages.vizSpecs
        })
      }
      if (result.stages.finalConfig) {
        setFinalConfig(result.stages.finalConfig)
        updateStage('assembler', {
          status: 'complete',
          output: result.stages.finalConfig
        })
        // Mark verifier as running
        updateStage('verifier', {
          status: 'running',
          input: result.stages.finalConfig
        })

        // Convert finalConfig panels to the format expected by DynamicPanel UI
        const uiPanels = result.stages.finalConfig.panels.map((panel, index) => {
          const beat = result.stages.storyboard?.beats?.[index] || {}
          const primaryPrimitive = panel.primitives?.[0] || {}
          const props = primaryPrimitive.props || {}

          // Map primitive type to visualization type
          const vizTypeMap = {
            'CellDiagram': 'cell_diagram',
            'Membrane': 'cell_diagram',
            'ProcessFlow': 'pathway_diagram',
            'ComparisonToggle': 'before_after',
            'BarChart': 'bar_chart',
            'LineGraph': 'line_graph',
            'NetworkGraph': 'network_graph',
            'Timeline': 'timeline_animation',
            'ForceVector': 'force_simulation',
            'EquationExplorer': 'parameter_explorer',
            'ShapeTransition': 'molecular_animation',
            'InfoCard': 'cell_diagram',  // Fallback with rich content
            'Heatmap': 'condition_matrix',
            'ParameterSlider': 'parameter_explorer'
          }

          const visualizationType = vizTypeMap[primaryPrimitive.type] || 'cell_diagram'

          // Extract content from primitive props or beat
          const simpleContent = props.simpleContent || beat.content?.simple || {}
          const standardContent = props.standardContent || beat.content?.standard || {}
          const expertContent = props.expertContent || beat.content?.expert || {}

          return {
            panelId: panel.id,
            id: panel.id,
            title: props.title || simpleContent.headline || beat.primaryClaim || `Panel ${index + 1}`,
            icon: simpleContent.emoji || '🔬',
            description: props.description || beat.primaryClaim || '',
            visualizationType,
            color: getColorForType(visualizationType),
            paperFigure: beat.relatedFigures?.[0] || null,
            content: {
              simple: {
                emoji: simpleContent.emoji || '🔬',
                headline: simpleContent.headline || props.title || beat.primaryClaim || '',
                analogy: simpleContent.body || '',
                keyNumber: simpleContent.keyNumber || { value: '', label: '' }
              },
              standard: {
                headline: standardContent.headline || simpleContent.headline || '',
                mechanism: standardContent.explanation || standardContent.mechanism || '',
                findings: standardContent.findings || [],
                methods: standardContent.methods || ''
              },
              expert: {
                headline: expertContent.headline || standardContent.headline || '',
                technicalDetail: expertContent.technicalDetail || '',
                statistics: expertContent.statistics || '',
                caveats: expertContent.caveats || '',
                citation: Array.isArray(expertContent.citations) ? expertContent.citations.join('; ') : ''
              }
            },
            // Data for visualization component
            data: extractVisualizationData(primaryPrimitive, beat, visualizationType),
            primitives: panel.primitives,
            interactions: panel.interactions,
            scrollStart: panel.scrollStart,
            scrollEnd: panel.scrollEnd
          }
        })

        setPanels(uiPanels)
        setPanelsGenerated(uiPanels.length)
      }
      if (result.validation) {
        setValidation(result.validation)
        updateStage('verifier', {
          status: result.validation.passed ? 'complete' : 'error',
          output: result.validation,
          error: result.validation.passed ? null : result.validation.errors?.map(e => e.message).join(', ')
        })
      }

      if (result.success) {
        setState(PipelineState.COMPLETE)
        setProgress(100)
        setMessage(`Generated ${result.stages.finalConfig?.panels?.length || 0} panels`)
        return result
      } else {
        setState(PipelineState.ERROR)
        // Better error reporting
        const errorMsg = result.errors?.[0]?.message ||
                        result.validation?.errors?.map(e => e.message).join(', ') ||
                        (result.validation?.passed === false ? 'Validation failed - check console for details' : 'Pipeline failed')
        console.error('[Pipeline] Failed with result:', JSON.stringify(result, null, 2))
        setError(errorMsg)

        // Update stage with error if we know which stage failed
        if (currentStage) {
          const stageMap = {
            'extraction': 'extractor',
            'chunking': 'chunker',
            'architecture': 'architect',
            'assembly': 'assembler',
            'verification': 'verifier'
          }
          const failedStage = stageMap[currentStage]
          if (failedStage) {
            updateStage(failedStage, { status: 'error', error: errorMsg })
          }
        }
        return null
      }
    } catch (err) {
      if (abortRef.current) return null

      setState(PipelineState.ERROR)
      setError(err.message)
      setMessage(`Error: ${err.message}`)

      // Update current stage with error
      if (currentStage) {
        const stageMap = {
          'extraction': 'extractor',
          'chunking': 'chunker',
          'architecture': 'architect',
          'assembly': 'assembler',
          'verification': 'verifier'
        }
        const failedStage = stageMap[currentStage]
        if (failedStage) {
          updateStage(failedStage, { status: 'error', error: err.message })
        }
      }
      return null
    }
  }, [reset, updateStage, currentStage])

  /**
   * Cancel current operation
   */
  const cancel = useCallback(() => {
    abortRef.current = true
    reset()
  }, [reset])

  /**
   * Regenerate a single panel (placeholder - would need individual agent call)
   */
  const regeneratePanel = useCallback(async (panelIndex) => {
    // TODO: Implement single panel regeneration using Architect agent
    console.warn('regeneratePanel not yet implemented for v2')
    return null
  }, [])

  return {
    // State
    state,
    progress,
    currentStep,
    currentStage,
    error,
    message,

    // Stage tracking for debug view
    stages,

    // Data
    extractedData,
    storyboard,
    vizSpecs,
    finalConfig,
    validation,
    panels,
    panelsGenerated,
    totalPanels,

    // Computed
    isIdle: state === PipelineState.IDLE,
    isProcessing: ![PipelineState.IDLE, PipelineState.COMPLETE, PipelineState.ERROR].includes(state),
    isComplete: state === PipelineState.COMPLETE,
    isError: state === PipelineState.ERROR,

    // Actions
    generate,
    regeneratePanel,
    cancel,
    reset
  }
}

export default useGenerationV2
