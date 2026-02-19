/**
 * BaseAgent - Abstract base class for all agents
 *
 * Key design principles:
 * 1. Model-agnostic: swap AI models without changing agent logic
 * 2. Schema-enforced: input/output validated against contracts
 * 3. Observable: emit events for monitoring/debugging
 * 4. Retryable: built-in exponential backoff
 * 5. Streamable: support both batch and streaming execution
 */

// ============================================================================
// Types
// ============================================================================

// API endpoint for browser-safe calls (avoids exposing API key)
const API_ENDPOINT = 'http://localhost:3333/api/agent';

// Detect browser environment
const isBrowser = typeof window !== 'undefined';

export type ModelProvider = 'anthropic' | 'openai' | 'local';
export type ModelId = 'claude-sonnet' | 'claude-opus' | 'claude-haiku' | 'gpt-4o' | 'gpt-4o-mini' | 'local';

export interface AgentConfig {
  model: ModelId;
  temperature?: number;
  maxTokens?: number;
  timeout?: number;           // ms
  maxRetries?: number;
  retryDelay?: number;        // ms, base for exponential backoff
}

export interface AgentState {
  status: 'idle' | 'running' | 'complete' | 'error' | 'retrying';
  startedAt?: string;
  completedAt?: string;
  error?: Error;
  retryCount: number;
  progress: number;           // 0-100
}

export interface ProgressUpdate {
  agent: string;
  progress: number;
  message: string;
  timestamp: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface AgentDescription {
  name: string;
  version: string;
  description: string;
  inputSchema: string;
  outputSchema: string;
  capabilities: string[];
}

export type EventCallback = (event: string, data: any) => void;

// ============================================================================
// BaseAgent Abstract Class
// ============================================================================

export abstract class BaseAgent<TInput, TOutput> {
  abstract name: string;
  abstract version: string;
  abstract description: string;
  abstract inputSchemaName: string;
  abstract outputSchemaName: string;

  protected config: AgentConfig;
  protected state: AgentState;
  protected eventListeners: Map<string, EventCallback[]> = new Map();

  // Store last raw output for repair agent access
  public lastRawOutput: any = null;

  constructor(config: Partial<AgentConfig> = {}) {
    this.config = {
      model: 'claude-sonnet',
      temperature: 0.3,
      maxTokens: 8192,
      timeout: 60000,
      maxRetries: 3,
      retryDelay: 1000,
      ...config
    };

    this.state = {
      status: 'idle',
      retryCount: 0,
      progress: 0
    };
  }

  // ============================================================================
  // Abstract Methods (must be implemented by each agent)
  // ============================================================================

  /**
   * The system prompt that defines this agent's behavior
   */
  abstract getSystemPrompt(): string;

  /**
   * Build the user message from input
   */
  abstract buildUserMessage(input: TInput): string;

  /**
   * Parse the AI response into the output schema
   */
  abstract parseResponse(response: string, input: TInput): TOutput;

  /**
   * Validate input against schema
   */
  abstract validateInput(input: TInput): ValidationResult;

  /**
   * Validate output against schema
   */
  abstract validateOutput(output: TOutput): ValidationResult;

  // ============================================================================
  // Core Execution
  // ============================================================================

  /**
   * Run the agent (batch mode)
   */
  async run(input: TInput): Promise<TOutput> {
    // Validate input
    const inputValidation = this.validateInput(input);
    if (!inputValidation.valid) {
      throw new Error(`Invalid input: ${inputValidation.errors.join(', ')}`);
    }

    this.state = {
      status: 'running',
      startedAt: new Date().toISOString(),
      retryCount: 0,
      progress: 0
    };
    this.emit('started', { agent: this.name });

    try {
      const output = await this.executeWithRetry(input);

      // Validate output
      const outputValidation = this.validateOutput(output);
      if (!outputValidation.valid) {
        throw new Error(`Invalid output: ${outputValidation.errors.join(', ')}`);
      }

      this.state.status = 'complete';
      this.state.completedAt = new Date().toISOString();
      this.state.progress = 100;
      this.emit('complete', { agent: this.name, output });

      return output;
    } catch (error) {
      this.state.status = 'error';
      this.state.error = error as Error;
      this.emit('error', { agent: this.name, error });
      throw error;
    }
  }

  /**
   * Run the agent (streaming mode)
   */
  async *stream(input: TInput): AsyncGenerator<ProgressUpdate, TOutput> {
    // Validate input
    const inputValidation = this.validateInput(input);
    if (!inputValidation.valid) {
      throw new Error(`Invalid input: ${inputValidation.errors.join(', ')}`);
    }

    this.state = {
      status: 'running',
      startedAt: new Date().toISOString(),
      retryCount: 0,
      progress: 0
    };

    yield this.createProgressUpdate(0, 'Starting...');

    try {
      // Stream the AI response
      const response = await this.callAIStreaming(input, (progress, message) => {
        this.state.progress = progress;
      });

      yield this.createProgressUpdate(80, 'Parsing response...');

      const output = this.parseResponse(response, input);

      // Validate output
      const outputValidation = this.validateOutput(output);
      if (!outputValidation.valid) {
        throw new Error(`Invalid output: ${outputValidation.errors.join(', ')}`);
      }

      yield this.createProgressUpdate(100, 'Complete');

      this.state.status = 'complete';
      this.state.completedAt = new Date().toISOString();

      return output;
    } catch (error) {
      this.state.status = 'error';
      this.state.error = error as Error;
      throw error;
    }
  }

  // ============================================================================
  // AI Interaction
  // ============================================================================

  protected async executeWithRetry(input: TInput): Promise<TOutput> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= this.config.maxRetries!; attempt++) {
      try {
        if (attempt > 0) {
          this.state.status = 'retrying';
          this.state.retryCount = attempt;
          this.emit('retry', { agent: this.name, attempt });

          // Exponential backoff
          const delay = this.config.retryDelay! * Math.pow(2, attempt - 1);
          await this.sleep(delay);
        }

        const response = await this.callAI(input);
        const output = this.parseResponse(response, input);

        // Store raw output for repair agent access (even before validation)
        this.lastRawOutput = output;

        return output;
      } catch (error) {
        lastError = error as Error;
        console.warn(`${this.name} attempt ${attempt + 1} failed:`, error);
      }
    }

    throw lastError || new Error('Unknown error');
  }

  protected async callAI(input: TInput): Promise<string> {
    const systemPrompt = this.getSystemPrompt();
    const userMessage = this.buildUserMessage(input);

    const modelMap: Record<string, string> = {
      'claude-sonnet': 'claude-sonnet-4-20250514',
      'claude-opus': 'claude-opus-4-0-20250514',
      'claude-haiku': 'claude-3-5-haiku-20241022'  // Haiku 3.5 (Haiku 4 not released yet)
    };

    // In browser, use the API proxy to avoid exposing API keys
    if (isBrowser) {
      const response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemPrompt,
          userMessage,
          model: modelMap[this.config.model] || 'claude-sonnet-4-20250514'
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'API request failed');
      }

      const data = await response.json();
      return data.content;
    }

    // Server-side: use Anthropic SDK directly
    if (this.config.model.startsWith('claude')) {
      // Dynamic import to avoid browser bundle issues
      const Anthropic = (await import('@anthropic-ai/sdk')).default;
      const anthropic = new Anthropic();

      const response = await anthropic.messages.create({
        model: modelMap[this.config.model] || 'claude-sonnet-4-20250514',
        max_tokens: this.config.maxTokens!,
        temperature: this.config.temperature,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }]
      });

      const textBlock = response.content.find(block => block.type === 'text');
      return textBlock ? textBlock.text : '';
    }

    // TODO: Add OpenAI, local model support
    throw new Error(`Unsupported model: ${this.config.model}`);
  }

  protected async callAIStreaming(
    input: TInput,
    onProgress: (progress: number, message: string) => void
  ): Promise<string> {
    const systemPrompt = this.getSystemPrompt();
    const userMessage = this.buildUserMessage(input);

    const modelMap: Record<string, string> = {
      'claude-sonnet': 'claude-sonnet-4-20250514',
      'claude-opus': 'claude-opus-4-0-20250514',
      'claude-haiku': 'claude-haiku-4-0-20250514'
    };

    // In browser, use API proxy (non-streaming for simplicity)
    if (isBrowser) {
      onProgress(10, 'Sending to API...');
      const response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemPrompt,
          userMessage,
          model: modelMap[this.config.model] || 'claude-sonnet-4-20250514'
        })
      });

      onProgress(50, 'Processing...');

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'API request failed');
      }

      const data = await response.json();
      onProgress(75, 'Complete');
      return data.content;
    }

    // Server-side: use Anthropic SDK with streaming
    if (this.config.model.startsWith('claude')) {
      const Anthropic = (await import('@anthropic-ai/sdk')).default;
      const anthropic = new Anthropic();

      let fullResponse = '';
      let tokenCount = 0;

      const stream = anthropic.messages.stream({
        model: modelMap[this.config.model] || 'claude-sonnet-4-20250514',
        max_tokens: this.config.maxTokens!,
        temperature: this.config.temperature,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }]
      });

      for await (const event of stream) {
        if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
          fullResponse += event.delta.text;
          tokenCount++;

          // Estimate progress based on expected token count
          const estimatedProgress = Math.min(75, (tokenCount / 100) * 10);
          onProgress(estimatedProgress, 'Generating...');
        }
      }

      return fullResponse;
    }

    throw new Error(`Streaming not supported for model: ${this.config.model}`);
  }

  // ============================================================================
  // Event System
  // ============================================================================

  on(event: string, callback: EventCallback): () => void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);

    // Return unsubscribe function
    return () => {
      const listeners = this.eventListeners.get(event);
      if (listeners) {
        const index = listeners.indexOf(callback);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      }
    };
  }

  protected emit(event: string, data: any): void {
    const listeners = this.eventListeners.get(event) || [];
    const wildcardListeners = this.eventListeners.get('*') || [];

    [...listeners, ...wildcardListeners].forEach(callback => {
      try {
        callback(event, data);
      } catch (error) {
        console.error('Event listener error:', error);
      }
    });
  }

  // ============================================================================
  // Utilities
  // ============================================================================

  getState(): AgentState {
    return { ...this.state };
  }

  describe(): AgentDescription {
    return {
      name: this.name,
      version: this.version,
      description: this.description,
      inputSchema: this.inputSchemaName,
      outputSchema: this.outputSchemaName,
      capabilities: this.getCapabilities()
    };
  }

  protected getCapabilities(): string[] {
    return ['batch', 'stream', 'retry'];
  }

  protected createProgressUpdate(progress: number, message: string): ProgressUpdate {
    return {
      agent: this.name,
      progress,
      message,
      timestamp: new Date().toISOString()
    };
  }

  protected sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Extract JSON from a response that may contain markdown code blocks
   */
  protected extractJSON(text: string): string {
    // Try to find JSON in code blocks first
    const jsonBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonBlockMatch) {
      return jsonBlockMatch[1].trim();
    }

    // Try to find raw JSON
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return jsonMatch[0];
    }

    return text;
  }

  /**
   * Safely parse JSON with error recovery
   */
  protected safeParseJSON<T>(text: string): T {
    const jsonStr = this.extractJSON(text);

    try {
      return JSON.parse(jsonStr);
    } catch (error) {
      // Try to fix common JSON issues
      let fixed = jsonStr
        .replace(/,\s*}/g, '}')           // trailing commas
        .replace(/,\s*]/g, ']')           // trailing commas in arrays
        .replace(/'/g, '"')               // single quotes
        .replace(/(\w+):/g, '"$1":')      // unquoted keys
        .replace(/:\s*undefined/g, ': null'); // undefined values

      try {
        return JSON.parse(fixed);
      } catch {
        throw new Error(`Failed to parse JSON: ${error}`);
      }
    }
  }
}
