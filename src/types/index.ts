import { Request } from 'express';
import { IUser } from '../models/User';

export interface AuthRequest extends Request {
  user?: IUser;
}

export type KnowledgeLevel = 'beginner' | 'intermediate' | 'advanced';
export type LearningStyle = 'visual' | 'analytical' | 'practical' | 'mixed';
export type AnalogyType = 'real-world' | 'mathematical' | 'visual' | 'historical';
export type ExplanationDepth = 'simple' | 'moderate' | 'detailed';
export type SessionStatus = 'active' | 'paused' | 'completed' | 'abandoned';
export type DialogueMode = 'learning' | 'socratic';
export type MessageRole = 'user' | 'assistant' | 'system';
export type MessageType = 'text' | 'explanation' | 'socratic-question' | 'feedback';

export interface AssessmentDimensions {
  vocabulary: number;
  questionComplexity: number;
  conceptualDepth: number;
  connectionsMade: number;
}

export interface AssessmentResult {
  overallLevel: number;
  levelCategory: KnowledgeLevel;
  dimensions: AssessmentDimensions;
  confidence: number;
  sampleSize: number;
}

export interface ExplanationRequest {
  topic: string;
  question: string;
  level?: KnowledgeLevel;
}

export interface ExplanationResponse {
  explanation: string;
  analogies: string[];
  keyTakeaways: string[];
  visualDescriptions: string[];
  followUpQuestions: string[];
  conceptsCovered: string[];
}

export interface SocraticState {
  targetConcept: string;
  questionsAsked: string[];
  userResponses: string[];
  proximityScores: number[];
  startTime: Date;
}

export interface SocraticResponse {
  questions: Array<{ question: string; purpose: string; hint?: string }>;
  proximityScore: number;
  shouldReveal: boolean;
  encouragement: string;
}

export interface ComprehensionSignal {
  timestamp: Date;
  score: number;
  trend: 'improving' | 'stable' | 'declining';
}
