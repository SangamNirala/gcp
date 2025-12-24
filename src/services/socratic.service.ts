import { Session } from '../models/Session';
import { Message } from '../models/Message';
import { geminiService } from './gemini.service';
import { SOCRATIC_QUESTIONING_PROMPT } from '../prompts/system';
import { SocraticResponse, SocraticState } from '../types';
import mongoose from 'mongoose';

export class SocraticService {
  private socraticStates = new Map<string, SocraticState>();

  async startSocraticDialogue(
    sessionId: mongoose.Types.ObjectId,
    targetConcept: string
  ) {
    const session = await Session.findById(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    session.currentMode = 'socratic';
    await session.save();

    const state: SocraticState = {
      targetConcept,
      questionsAsked: [],
      userResponses: [],
      proximityScores: [0],
      startTime: new Date(),
    };

    this.socraticStates.set(sessionId.toString(), state);

    const openingPrompt = `You are starting a Socratic dialogue to help the user discover: "${targetConcept}". 

Generate 2-3 opening questions that will begin guiding them toward this discovery without revealing the answer. Make the questions thought-provoking and appropriate for their level.

Return as JSON:
{
  "questions": [{"question": "...", "purpose": "...", "hint": "..."}],
  "proximityScore": 0,
  "shouldReveal": false,
  "encouragement": "Let's explore this concept together through some questions..."
}`;

    const response = await geminiService.generateStructuredResponse(openingPrompt);

    const message = await Message.create({
      sessionId,
      role: 'assistant',
      content: response.questions.map((q: any) => q.question).join('\n\n'),
      type: 'socratic-question',
    });

    return {
      questions: response.questions,
      proximityScore: 0,
      encouragement: response.encouragement,
      messageId: message._id,
    };
  }

  async respondToUser(
    sessionId: mongoose.Types.ObjectId,
    userResponse: string
  ): Promise<SocraticResponse> {
    const state = this.socraticStates.get(sessionId.toString());
    if (!state) {
      throw new Error('Socratic dialogue not initialized');
    }

    state.userResponses.push(userResponse);

    await Message.create({
      sessionId,
      role: 'user',
      content: userResponse,
      type: 'text',
    });

    const dialogueHistory = state.questionsAsked
      .map((q, i) => `Q: ${q}\nA: ${state.userResponses[i] || '(no response yet)'}`)
      .join('\n\n');

    const prompt = SOCRATIC_QUESTIONING_PROMPT
      .replace('{targetConcept}', state.targetConcept)
      .replace('{dialogueHistory}', dialogueHistory)
      .replace('{userResponse}', userResponse);

    const response = await geminiService.generateStructuredResponse(prompt, true);

    state.proximityScores.push(response.proximityScore);
    state.questionsAsked.push(response.questions.map((q: any) => q.question).join(' '));

    const message = await Message.create({
      sessionId,
      role: 'assistant',
      content: response.shouldReveal 
        ? `Excellent! You've discovered it: ${state.targetConcept}. ${response.encouragement}`
        : response.questions.map((q: any) => q.question).join('\n\n'),
      type: 'socratic-question',
    });

    if (response.shouldReveal) {
      this.socraticStates.delete(sessionId.toString());
      const session = await Session.findById(sessionId);
      if (session) {
        session.currentMode = 'learning';
        await session.save();
      }
    }

    return {
      questions: response.questions,
      proximityScore: response.proximityScore,
      shouldReveal: response.shouldReveal,
      encouragement: response.encouragement,
    };
  }

  async provideHint(
    sessionId: mongoose.Types.ObjectId,
    hintLevel: 'subtle' | 'moderate' | 'strong'
  ) {
    const state = this.socraticStates.get(sessionId.toString());
    if (!state) {
      throw new Error('Socratic dialogue not initialized');
    }

    const hintPrompts = {
      subtle: 'Provide a subtle hint that reframes the question without giving away the answer.',
      moderate: 'Provide a moderate hint that points toward the right direction explicitly, like "consider what happens when..."',
      strong: 'Provide a strong hint that gives partial explanation, leaving only the key insight for the user to complete.',
    };

    const prompt = `Target concept: ${state.targetConcept}
Recent dialogue: ${state.userResponses.slice(-2).join(' ')}

${hintPrompts[hintLevel]}

Return just the hint text, not JSON.`;

    const hint = await geminiService.generateResponse('', [], prompt);

    await Message.create({
      sessionId,
      role: 'assistant',
      content: `Hint: ${hint}`,
      type: 'feedback',
    });

    return { hint };
  }

  async revealAnswer(sessionId: mongoose.Types.ObjectId) {
    const state = this.socraticStates.get(sessionId.toString());
    if (!state) {
      throw new Error('Socratic dialogue not initialized');
    }

    const prompt = `The user was trying to discover: "${state.targetConcept}"

Their responses were:
${state.userResponses.join('\n')}

Provide a complete explanation of the concept, acknowledging what they understood correctly and filling in what they missed. Be encouraging about their effort.`;

    const explanation = await geminiService.generateResponse('', [], prompt);

    await Message.create({
      sessionId,
      role: 'assistant',
      content: explanation,
      type: 'explanation',
    });

    this.socraticStates.delete(sessionId.toString());

    const session = await Session.findById(sessionId);
    if (session) {
      session.currentMode = 'learning';
      await session.save();
    }

    return {
      explanation,
      discovered: state.userResponses,
      missed: 'See explanation above',
    };
  }
}

export const socraticService = new SocraticService();
