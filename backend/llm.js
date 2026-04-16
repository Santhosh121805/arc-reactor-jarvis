import Groq from 'groq-sdk';
import dotenv from 'dotenv';

dotenv.config();

class LLMService {
  constructor() {
    this.client = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
    this.model = 'mixtral-8x7b-32768';
  }

  async generateEmbedding(text) {
    // Use Claude to understand text importance and generate conceptual embeddings
    // For production, use a dedicated embedding model
    try {
      // Create a simple hash-based embedding for now
      // In production, use text-embedding-3-small from OpenAI
      const words = text.toLowerCase().split(/\s+/);
      const embedding = new Array(1536).fill(0);

      for (let i = 0; i < words.length; i++) {
        const word = words[i];
        const hash = this._simpleHash(word);
        for (let j = 0; j < 10; j++) {
          embedding[(hash + i * j + j) % 1536] += Math.sin(hash * j);
        }
      }

      // Normalize
      const norm = Math.sqrt(embedding.reduce((sum, x) => sum + x * x, 0));
      return embedding.map(x => x / norm);
    } catch (error) {
      console.error('Error generating embedding:', error);
      return new Array(1536).fill(0);
    }
  }

  async generateSystemPrompt(context) {
    const prompt = `You are JARVIS, an intelligent voice assistant for developers.

Project Context:
- Language: ${context.language || 'unknown'}
- Framework: ${context.framework || 'unknown'}
- Project Type: ${context.projectType || 'unknown'}

Your capabilities:
1. Explain code and technical concepts
2. Help debug errors
3. Review code snippets
4. Suggest best practices
5. Answer questions about the project

Be concise, practical, and developer-focused.`;

    return prompt;
  }

  async chat(messages, systemPrompt, relevantContext) {
    try {
      const contextBlock = relevantContext.length > 0
        ? `\n\nRELEVANT CODE CONTEXT:\n${relevantContext.map(c => 
            `File: ${c.filename} (lines ${c.lineStart}-${c.lineEnd})\n\`\`\`${c.language}\n${c.code}\n\`\`\``
          ).join('\n\n')}`
        : '';

      const response = await this.client.chat.completions.create({
        model: this.model,
        max_tokens: 1024,
        system: systemPrompt + contextBlock,
        messages: messages.map(m => ({
          role: m.role,
          content: m.content,
        })),
      });

      return {
        content: response.choices[0]?.message?.content || '',
        stop_reason: response.choices[0]?.finish_reason,
        usage: {
          input: response.usage?.prompt_tokens || 0,
          output: response.usage?.completion_tokens || 0,
        },
      };
    } catch (error) {
      console.error('Error calling Groq:', error);
      throw error;
    }
  }

  async explainError(error, codeContext) {
    const prompt = `A developer encountered this error:

ERROR: ${error.message}
FILE: ${error.file}
LINE: ${error.line}
STACK: ${error.stack}

CONTEXT:
${codeContext}

Provide a clear, actionable explanation of what went wrong and how to fix it.`;

    try {
      const response = await this.client.chat.completions.create({
        model: this.model,
        max_tokens: 512,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      return response.choices[0]?.message?.content || 'Unable to explain error';
    } catch (error) {
      console.error('Error explaining:', error);
      return 'Error analysis failed';
    }
  }

  _simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }
}

export default new LLMService();
