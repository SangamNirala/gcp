import { geminiService } from './gemini.service';
import { TopicProgress } from '../models/TopicProgress';
import { User } from '../models/User';
import { 
  SYSTEM_ROLE_PROMPT, 
  BEGINNER_EXPLANATION_PROMPT, 
  INTERMEDIATE_EXPLANATION_PROMPT, 
  ADVANCED_EXPLANATION_PROMPT 
} from '../prompts/system';
import { KnowledgeLevel, ExplanationResponse } from '../types';
import mongoose from 'mongoose';

export class ExplanationService {
  async generateExplanation(
    userId: string,
    topicId: mongoose.Types.ObjectId,
    question: string,
    overrideLevel?: KnowledgeLevel
  ): Promise<ExplanationResponse> {
    const user = await User.findOne({ userId });
    const progress = await TopicProgress.findOne({ userId, topicId });

    const level = overrideLevel || progress?.levelCategory || 'beginner';
    
    const levelPrompt = this.getLevelPrompt(level);
    const preferencePrompt = this.getPreferencePrompt(user);
    
    const fullPrompt = `${SYSTEM_ROLE_PROMPT}\n\n${levelPrompt}\n\n${preferencePrompt}\n\nUser Question: ${question}\n\nProvide a structured explanation in JSON format:
{
  "explanation": "main explanation text",
  "analogies": ["analogy 1", "analogy 2"],
  "keyTakeaways": ["takeaway 1", "takeaway 2", "takeaway 3"],
  "visualDescriptions": ["description of helpful visual 1", "description 2"],
  "followUpQuestions": ["question 1", "question 2", "question 3"],
  "conceptsCovered": ["concept 1", "concept 2"]
}`;

    const response = await geminiService.generateStructuredResponse(fullPrompt);
    
    return {
      explanation: response.explanation || '',
      analogies: response.analogies || [],
      keyTakeaways: response.keyTakeaways || [],
      visualDescriptions: response.visualDescriptions || [],
      followUpQuestions: response.followUpQuestions || [],
      conceptsCovered: response.conceptsCovered || [],
    };
  }

  async regenerateExplanation(
    userId: string,
    topicId: mongoose.Types.ObjectId,
    question: string,
    avoidApproaches: string[]
  ): Promise<ExplanationResponse> {
    const user = await User.findOne({ userId });
    const progress = await TopicProgress.findOne({ userId, topicId });

    const level = progress?.levelCategory || 'beginner';
    const levelPrompt = this.getLevelPrompt(level);
    const preferencePrompt = this.getPreferencePrompt(user);
    
    const avoidanceNote = avoidApproaches.length > 0 
      ? `\n\nIMPORTANT: Avoid these approaches: ${avoidApproaches.join(', ')}. Use a different angle or analogy.`
      : '';
    
    const fullPrompt = `${SYSTEM_ROLE_PROMPT}\n\n${levelPrompt}\n\n${preferencePrompt}${avoidanceNote}\n\nUser Question: ${question}\n\nProvide a structured explanation in JSON format:
{
  "explanation": "main explanation text",
  "analogies": ["analogy 1", "analogy 2"],
  "keyTakeaways": ["takeaway 1", "takeaway 2", "takeaway 3"],
  "visualDescriptions": ["description of helpful visual 1", "description 2"],
  "followUpQuestions": ["question 1", "question 2", "question 3"],
  "conceptsCovered": ["concept 1", "concept 2"]
}`;

    const response = await geminiService.generateStructuredResponse(fullPrompt);
    
    return {
      explanation: response.explanation || '',
      analogies: response.analogies || [],
      keyTakeaways: response.keyTakeaways || [],
      visualDescriptions: response.visualDescriptions || [],
      followUpQuestions: response.followUpQuestions || [],
      conceptsCovered: response.conceptsCovered || [],
    };
  }

  private getLevelPrompt(level: KnowledgeLevel): string {
    switch (level) {
      case 'beginner':
        return BEGINNER_EXPLANATION_PROMPT;
      case 'intermediate':
        return INTERMEDIATE_EXPLANATION_PROMPT;
      case 'advanced':
        return ADVANCED_EXPLANATION_PROMPT;
      default:
        return BEGINNER_EXPLANATION_PROMPT;
    }
  }

  private getPreferencePrompt(user: any): string {
    if (!user) return '';

    const prefs = user.preferences;
    let prompt = '\nUser Preferences:\n';

    if (prefs.learningStyle) {
      prompt += `- Learning style: ${prefs.learningStyle}\n`;
    }

    if (prefs.analogyTypes && prefs.analogyTypes.length > 0) {
      prompt += `- Preferred analogies: ${prefs.analogyTypes.join(', ')}\n`;
    }

    return prompt;
  }
}

export const explanationService = new ExplanationService();
