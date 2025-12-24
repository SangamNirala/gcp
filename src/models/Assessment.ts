import mongoose, { Document, Schema } from 'mongoose';
import { KnowledgeLevel, AssessmentDimensions } from '../types';

export interface IAnalyzedMessage {
  messageId: mongoose.Types.ObjectId;
  excerpt: string;
  weight: number;
}

export interface IAssessment extends Document {
  userId: string;
  topicId: mongoose.Types.ObjectId;
  sessionId: mongoose.Types.ObjectId;
  timestamp: Date;
  overallLevel: number;
  levelCategory: KnowledgeLevel;
  dimensions: AssessmentDimensions;
  analyzedMessages: IAnalyzedMessage[];
  confidence: number;
  sampleSize: number;
}

const analyzedMessageSchema = new Schema<IAnalyzedMessage>({
  messageId: { type: Schema.Types.ObjectId, ref: 'Message', required: true },
  excerpt: { type: String, required: true },
  weight: { type: Number, required: true },
});

const assessmentSchema = new Schema<IAssessment>({
  userId: { type: String, required: true, index: true },
  topicId: { type: Schema.Types.ObjectId, ref: 'Topic', required: true, index: true },
  sessionId: { type: Schema.Types.ObjectId, ref: 'Session', required: true },
  timestamp: { type: Date, default: Date.now },
  overallLevel: { type: Number, required: true, min: 0, max: 100 },
  levelCategory: { type: String, enum: ['beginner', 'intermediate', 'advanced'], required: true },
  dimensions: {
    vocabulary: { type: Number, required: true, min: 0, max: 100 },
    questionComplexity: { type: Number, required: true, min: 0, max: 100 },
    conceptualDepth: { type: Number, required: true, min: 0, max: 100 },
    connectionsMade: { type: Number, required: true, min: 0, max: 100 },
  },
  analyzedMessages: [analyzedMessageSchema],
  confidence: { type: Number, required: true, min: 0, max: 100 },
  sampleSize: { type: Number, required: true },
});

export const Assessment = mongoose.model<IAssessment>('Assessment', assessmentSchema);
