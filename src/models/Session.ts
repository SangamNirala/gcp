import mongoose, { Document, Schema } from 'mongoose';
import { SessionStatus, DialogueMode } from '../types';

export interface IComprehensionReading {
  timestamp: Date;
  score: number;
}

export interface ISession extends Document {
  userId: string;
  topicId: mongoose.Types.ObjectId;
  startTime: Date;
  endTime?: Date;
  status: SessionStatus;
  duration: number;
  messageCount: number;
  lastMessageAt: Date;
  conversationSummary: string;
  keyPointsCovered: string[];
  knowledgeLevelStart: number;
  knowledgeLevelEnd?: number;
  knowledgeGain: number;
  currentMode: DialogueMode;
  averageComprehension: number;
  comprehensionReadings: IComprehensionReading[];
}

const comprehensionReadingSchema = new Schema<IComprehensionReading>({
  timestamp: { type: Date, default: Date.now },
  score: { type: Number, required: true, min: 0, max: 100 },
});

const sessionSchema = new Schema<ISession>({
  userId: { type: String, required: true, index: true },
  topicId: { type: Schema.Types.ObjectId, ref: 'Topic', required: true, index: true },
  startTime: { type: Date, default: Date.now },
  endTime: { type: Date },
  status: { type: String, enum: ['active', 'paused', 'completed', 'abandoned'], default: 'active' },
  duration: { type: Number, default: 0 },
  messageCount: { type: Number, default: 0 },
  lastMessageAt: { type: Date, default: Date.now },
  conversationSummary: { type: String, default: '' },
  keyPointsCovered: [{ type: String }],
  knowledgeLevelStart: { type: Number, default: 0 },
  knowledgeLevelEnd: { type: Number },
  knowledgeGain: { type: Number, default: 0 },
  currentMode: { type: String, enum: ['learning', 'socratic'], default: 'learning' },
  averageComprehension: { type: Number, default: 70 },
  comprehensionReadings: [comprehensionReadingSchema],
});

export const Session = mongoose.model<ISession>('Session', sessionSchema);
