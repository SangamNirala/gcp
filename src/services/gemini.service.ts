import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config';

const genAI = new GoogleGenerativeAI(config.gemini.apiKey);

export interface ChatMessage {
  role: 'user' | 'model';
  parts: string;
}

export class GeminiService {
  private model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  private proModel = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  async generateResponse(
    systemPrompt: string,
    conversationHistory: ChatMessage[],
    userMessage: string,
    usePro: boolean = false
  ): Promise<string> {
    const model = usePro ? this.proModel : this.model;
    
    const fullPrompt = `${systemPrompt}\n\n${userMessage}`;
    
    try {
      const chat = model.startChat({
        history: conversationHistory.map(msg => ({
          role: msg.role,
          parts: [{ text: msg.parts }],
        })),
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 8192,
        },
      });

      const result = await chat.sendMessage(fullPrompt);
      const response = await result.response;
      return response.text();
    } catch (error: any) {
      console.error('Gemini API error:', error);
      throw this.handleGeminiError(error);
    }
  }

  async *streamResponse(
    systemPrompt: string,
    conversationHistory: ChatMessage[],
    userMessage: string
  ): AsyncGenerator<string> {
    const fullPrompt = `${systemPrompt}\n\n${userMessage}`;
    
    try {
      const chat = this.model.startChat({
        history: conversationHistory.map(msg => ({
          role: msg.role,
          parts: [{ text: msg.parts }],
        })),
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 8192,
        },
      });

      const result = await chat.sendMessageStream(fullPrompt);
      
      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) {
          yield text;
        }
      }
    } catch (error: any) {
      console.error('Gemini streaming error:', error);
      throw this.handleGeminiError(error);
    }
  }

  async analyzeForAssessment(
    prompt: string,
    usePro: boolean = true
  ): Promise<any> {
    const model = usePro ? this.proModel : this.model;
    
    try {
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 4096,
        },
      });

      const response = await result.response;
      const text = response.text();
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return JSON.parse(text);
    } catch (error: any) {
      console.error('Gemini assessment error:', error);
      throw this.handleGeminiError(error);
    }
  }

  async generateStructuredResponse(
    prompt: string,
    usePro: boolean = false
  ): Promise<any> {
    const model = usePro ? this.proModel : this.model;
    
    try {
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 8192,
        },
      });

      const response = await result.response;
      const text = response.text();
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return JSON.parse(text);
    } catch (error: any) {
      console.error('Gemini structured response error:', error);
      throw this.handleGeminiError(error);
    }
  }

  private handleGeminiError(error: any): Error {
    if (error.message?.includes('rate limit')) {
      const err: any = new Error('Rate limit exceeded. Please try again in a moment.');
      err.statusCode = 429;
      err.code = 'RATE_LIMIT_EXCEEDED';
      return err;
    }

    if (error.message?.includes('safety')) {
      const err: any = new Error('Content was blocked by safety filters.');
      err.statusCode = 400;
      err.code = 'CONTENT_FILTERED';
      return err;
    }

    const err: any = new Error('AI service temporarily unavailable. Please try again.');
    err.statusCode = 502;
    err.code = 'AI_SERVICE_ERROR';
    return err;
  }
}

export const geminiService = new GeminiService();
