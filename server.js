/**
 * Local development server for v2 agent pipeline
 * Proxies Anthropic API calls to avoid browser security restrictions
 */

import express from 'express'
import cors from 'cors'
import Anthropic from '@anthropic-ai/sdk'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const PORT = 3333

app.use(cors())
app.use(express.json({ limit: '10mb' }))

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
})

/**
 * Pipeline endpoint - runs a single agent step
 */
app.post('/api/agent', async (req, res) => {
  try {
    let { systemPrompt, userMessage, model = 'claude-sonnet-4-20250514' } = req.body

    if (!systemPrompt || !userMessage) {
      return res.status(400).json({ error: 'Missing systemPrompt or userMessage' })
    }

    // Fix incorrect model IDs
    if (model === 'claude-haiku-4-0-20250514') {
      model = 'claude-3-5-haiku-20241022'  // Haiku 4 doesn't exist yet
    }

    console.log(`[Agent] Running with model: ${model}`)
    console.log(`[Agent] System prompt length: ${systemPrompt.length}`)
    console.log(`[Agent] User message length: ${userMessage.length}`)

    const response = await anthropic.messages.create({
      model,
      max_tokens: 8192,
      messages: [
        { role: 'user', content: userMessage }
      ],
      system: systemPrompt
    })

    const content = response.content[0]?.text || ''
    console.log(`[Agent] Response length: ${content.length}`)

    res.json({ content })
  } catch (error) {
    console.error('[Agent] Error:', error.message)
    res.status(500).json({ error: error.message })
  }
})

/**
 * Streaming endpoint for progress updates
 */
app.post('/api/agent/stream', async (req, res) => {
  try {
    const { systemPrompt, userMessage, model = 'claude-sonnet-4-20250514' } = req.body

    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')

    const stream = await anthropic.messages.stream({
      model,
      max_tokens: 8192,
      messages: [
        { role: 'user', content: userMessage }
      ],
      system: systemPrompt
    })

    for await (const event of stream) {
      if (event.type === 'content_block_delta') {
        res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`)
      }
    }

    const finalMessage = await stream.finalMessage()
    res.write(`data: ${JSON.stringify({ done: true, content: finalMessage.content[0]?.text })}\n\n`)
    res.end()
  } catch (error) {
    console.error('[Agent Stream] Error:', error.message)
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`)
    res.end()
  }
})

/**
 * Vision endpoint - analyze images with Claude Vision
 */
app.post('/api/vision', async (req, res) => {
  try {
    let { systemPrompt, userMessage, imageBase64, images, model = 'claude-sonnet-4-20250514' } = req.body

    if (!systemPrompt || !userMessage) {
      return res.status(400).json({ error: 'Missing systemPrompt or userMessage' })
    }

    // Build content array with images
    const content = []

    // Handle single image
    if (imageBase64) {
      content.push({
        type: 'image',
        source: {
          type: 'base64',
          media_type: 'image/png',
          data: imageBase64.replace(/^data:image\/\w+;base64,/, '')
        }
      })
    }

    // Handle multiple images
    if (images && Array.isArray(images)) {
      for (const img of images) {
        content.push({
          type: 'image',
          source: {
            type: 'base64',
            media_type: 'image/png',
            data: img.replace(/^data:image\/\w+;base64,/, '')
          }
        })
      }
    }

    // Add text message
    content.push({ type: 'text', text: userMessage })

    console.log(`[Vision] Analyzing ${content.filter(c => c.type === 'image').length} image(s)`)

    const response = await anthropic.messages.create({
      model,
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{ role: 'user', content }]
    })

    const textContent = response.content.find(c => c.type === 'text')
    console.log(`[Vision] Response length: ${textContent?.text?.length || 0}`)

    res.json({ content: textContent?.text || '' })
  } catch (error) {
    console.error('[Vision] Error:', error.message)
    res.status(500).json({ error: error.message })
  }
})

/**
 * Health check
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', hasApiKey: !!process.env.ANTHROPIC_API_KEY })
})

app.listen(PORT, () => {
  console.log(`\n🤖 Agent API Server running at http://localhost:${PORT}`)
  console.log(`   API Key configured: ${!!process.env.ANTHROPIC_API_KEY}`)
  console.log(`\n   Endpoints:`)
  console.log(`   POST /api/agent - Run agent step`)
  console.log(`   POST /api/agent/stream - Stream agent response`)
  console.log(`   GET  /api/health - Health check\n`)
})
