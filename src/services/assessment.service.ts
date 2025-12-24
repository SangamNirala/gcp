import { Message } from '../models/Message';
import { Assessment } from '../models/Assessment';
import { TopicProgress } from '../models/TopicProgress';
import { Topic } from '../models/Topic';
import { geminiService } from './gemini.service';
import { ASSESSMENT_ANALYSIS_PROMPT } from '../prompts/assessment';
import { AssessmentResult, KnowledgeLevel } from '../types';
import mongoose from 'mongoose';

export class AssessmentService {
  async assessKnowledgeLevel(
    userId: string,
    topicId: mongoose.Types.ObjectId,
    sessionId: mongoose.Types.ObjectId
  ): Promise<AssessmentResult> {
    const messages = await Message.find({
      sessionId,
      role: 'user',
    }).sort({ timestamp: 1 });

    if (messages.length < 3) {
      return {
        overallLevel: 0,
        levelCategory: 'beginner',
        dimensions: {
          vocabulary: 0,
          questionComplexity: 0,
          conceptualDepth: 0,
          connectionsMade: 0,
        },
        confidence: 0,
        sampleSize: messages.length,
      };
    }

    const topic = await Topic.findById(topicId);
    if (!topic) {
      throw new Error('Topic not found');
    }

    const userMessages = messages.map(m => m.content).join('\n\n');
    
    const prompt = ASSESSMENT_ANALYSIS_PROMPT
      .replace('{topicName}', topic.name)
      .replace('{beginnerKeywords}', topic.assessmentKeywords.beginner.join(', '))
      .replace('{intermediateKeywords}', topic.assessmentKeywords.intermediate.join(', '))
      .replace('{advancedKeywords}', topic.assessmentKeywords.advanced.join(', '))
      .replace('{userMessages}', userMessages);

    const analysis = await geminiService.analyzeForAssessment(prompt);

    const dimensions = analysis.dimensions;
    const overallLevel = 
      dimensions.vocabulary * 0.25 +
      dimensions.questionComplexity * 0.25 +
      dimensions.conceptualDepth * 0.30 +
      dimensions.connectionsMade * 0.20;

    const levelCategory: KnowledgeLevel = 
      overallLevel < 34 ? 'beginner' :
      overallLevel < 67 ? 'intermediate' : 'advanced';

    const confidence = Math.min(100, (messages.length / 10) * 100);

    const assessment = await Assessment.create({
      userId,
      topicId,
      sessionId,
      overallLevel,
      levelCategory,
      dimensions,
      analyzedMessages: messages.slice(0, 5).map(m => ({
        messageId: m._id,
        excerpt: m.content.substring(0, 100),
        weight: 1,
      })),
      confidence,
      sampleSize: messages.length,
    });

    await TopicProgress.findOneAndUpdate(
      { userId, topicId },
      {
        $set: {
          knowledgeLevel: overallLevel,
          levelCategory,
          confidence,
          lastInteraction: new Date(),
        },
        $inc: { interactionCount: 1 },
      },
      { upsert: true }
    );

    return {
      overallLevel,
      levelCategory,
      dimensions,
      confidence,
      sampleSize: messages.length,
    };
  }

  async getLatestAssessment(
    userId: string,
    topicId: mongoose.Types.ObjectId
  ): Promise<AssessmentResult | null> {
    const assessment = await Assessment.findOne({ userId, topicId })
      .sort({ timestamp: -1 });

    if (!assessment) {
      return null;
    }

    return {
      overallLevel: assessment.overallLevel,
      levelCategory: assessment.levelCategory,
      dimensions: assessment.dimensions,
      confidence: assessment.confidence,
      sampleSize: assessment.sampleSize,
    };
  }

  async getAssessmentHistory(
    userId: string,
    topicId: mongoose.Types.ObjectId
  ) {
    return Assessment.find({ userId, topicId })
      .sort({ timestamp: 1 })
      .select('timestamp overallLevel levelCategory confidence');
  }
}

export const assessmentService = new AssessmentService();
