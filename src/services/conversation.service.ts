import { Session } from '../models/Session';
import { Message } from '../models/Message';
import { geminiService, ChatMessage } from './gemini.service';
import { assessmentService } from './assessment.service';
import { SYSTEM_ROLE_PROMPT } from '../prompts/system';
import mongoose from 'mongoose';

export class ConversationService {
  async processMessage(
    sessionId: mongoose.Types.ObjectId,
    userMessage: string
  ) {
    const session = await Session.findById(sessionId).populate('topicId');
    if (!session) {
      throw new Error('Session not found');
    }

    await Message.create({
      sessionId,
      role: 'user',
      content: userMessage,
      type: 'text',
    });

    session.messageCount += 1;
    session.lastMessageAt = new Date();
    await session.save();

    const shouldAssess = session.messageCount === 3 || 
                        (session.messageCount > 3 && session.messageCount % 7 === 0);

    let assessmentResult = null;
    if (shouldAssess) {
      try {
        assessmentResult = await assessmentService.assessKnowledgeLevel(
          session.userId,
          session.topicId as mongoose.Types.ObjectId,
          sessionId
        );
      } catch (error) {
        console.error('Assessment error:', error);
      }
    }

    const recentMessages = await Message.find({ sessionId })
      .sort({ timestamp: -1 })
      .limit(10);

    // Don't include conversation history for now to avoid Gemini API issues
    // The system prompt provides context
    const conversationHistory: ChatMessage[] = [];

    const aiResponse = await geminiService.generateResponse(
      SYSTEM_ROLE_PROMPT,
      conversationHistory,
      userMessage
    );

    const assistantMessage = await Message.create({
      sessionId,
      role: 'assistant',
      content: aiResponse,
      type: 'text',
      metadata: {
        explanationLevel: assessmentResult?.levelCategory,
      },
    });

    const comprehensionScore = this.calculateComprehensionScore(userMessage);
    session.comprehensionReadings.push({
      timestamp: new Date(),
      score: comprehensionScore,
    });

    const recentScores = session.comprehensionReadings.slice(-5).map(r => r.score);
    session.averageComprehension = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
    await session.save();

    return {
      message: aiResponse,
      messageId: assistantMessage._id,
      currentLevel: assessmentResult?.levelCategory,
      comprehensionScore,
      assessmentTriggered: shouldAssess,
    };
  }

  async *streamMessage(
    sessionId: mongoose.Types.ObjectId,
    userMessage: string
  ): AsyncGenerator<string> {
    const session = await Session.findById(sessionId).populate('topicId');
    if (!session) {
      throw new Error('Session not found');
    }

    await Message.create({
      sessionId,
      role: 'user',
      content: userMessage,
      type: 'text',
    });

    session.messageCount += 1;
    session.lastMessageAt = new Date();
    await session.save();

    const recentMessages = await Message.find({ sessionId })
      .sort({ timestamp: -1 })
      .limit(10);

    // Don't include conversation history for streaming to avoid Gemini API issues
    const conversationHistory: ChatMessage[] = [];

    let fullResponse = '';
    for await (const chunk of geminiService.streamResponse(
      SYSTEM_ROLE_PROMPT,
      conversationHistory,
      userMessage
    )) {
      fullResponse += chunk;
      yield chunk;
    }

    await Message.create({
      sessionId,
      role: 'assistant',
      content: fullResponse,
      type: 'text',
    });

    const comprehensionScore = this.calculateComprehensionScore(userMessage);
    session.comprehensionReadings.push({
      timestamp: new Date(),
      score: comprehensionScore,
    });
    await session.save();
  }

  private calculateComprehensionScore(userMessage: string): number {
    let score = 70;

    const confusionPhrases = ['don\'t understand', 'confused', 'what do you mean', 'i\'m lost', 'unclear'];
    const understandingPhrases = ['i see', 'makes sense', 'got it', 'understand', 'clear', 'interesting'];

    const lowerMessage = userMessage.toLowerCase();

    for (const phrase of confusionPhrases) {
      if (lowerMessage.includes(phrase)) {
        score -= 15;
      }
    }

    for (const phrase of understandingPhrases) {
      if (lowerMessage.includes(phrase)) {
        score += 10;
      }
    }

    if (userMessage.includes('?')) {
      score += 5;
    }

    return Math.max(0, Math.min(100, score));
  }

  async submitFeedback(
    messageId: mongoose.Types.ObjectId,
    helpful: boolean,
    text?: string
  ) {
    const message = await Message.findById(messageId);
    if (!message) {
      throw new Error('Message not found');
    }

    message.feedback = {
      helpful,
      text,
      submittedAt: new Date(),
    };
    await message.save();

    return { success: true };
  }
}

export const conversationService = new ConversationService();
