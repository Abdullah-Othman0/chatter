import { Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';

@Injectable()
export class AiService {
  private openai: OpenAI;
  private readonly logger = new Logger(AiService.name);

  constructor() {
    const provider = process.env.AI_PROVIDER || 'ollama';
    const config: any = {
      apiKey: process.env.OPENAI_API_KEY || 'sk-TODO',
    };

    if (provider === 'ollama') {
      config.baseURL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434/v1';
      config.apiKey = 'ollama'; // Ollama accepts anything
    }

    this.openai = new OpenAI(config);
  }

  async getStreamingResponse(
    prompt: string, 
    personaContext: string, 
    onToken: (token: string) => void
  ) {
    try {
      const model = process.env.AI_PROVIDER === 'ollama' 
        ? (process.env.OLLAMA_MODEL || 'llama3.2')
        : 'gpt-4o';

      const stream = await this.openai.chat.completions.create({
        model,
        messages: [
          { role: 'system', content: `You are an AI Persona with the following traits: ${personaContext}` },
          { role: 'user', content: prompt }
        ],
        stream: true,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        if (content) {
          onToken(content);
        }
      }
    } catch (error) {
      this.logger.error('OpenAI Error:', error);
      throw error;
    }
  }
}
