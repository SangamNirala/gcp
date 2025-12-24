import mongoose, { Document, Schema } from 'mongoose';
import { MessageRole, MessageType, KnowledgeLevel } from '../types';

export interface IMessage extends Document {
  sessionId: mongoose.Types.ObjectId;
  role: MessageRole;
  content: string;
  timestamp: Date;
  type: MessageType;
  metadata: {
    explanationLevel?: KnowledgeLevel;
    visualDescriptions?: string[];
    sentiment?: string;
    vocabularyScore?: number;
    questionComplexity?: number;
  };
  feedback?: {
    helpful?: boolean;
    text?: string;
    submittedAt?: Date;
  };
}

const messageSchema = new Schema<IMessage>({
  sessionId: { type: Schema.Types.ObjectId, ref: 'Session', required: true, index: true },
  role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  type: { type: String, enum: ['text', 'explanation', 'socratic-question', 'feedback'], default: 'text' },
  metadata: {
    explanationLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'] },
    visualDescriptions: [{ type: String }],
    sentiment: { type: String },
    vocabularyScore: { type: Number },
    questionComplexity: { type: Number },
  },
  feedback: {
    helpful: { type: Boolean },
    text: { type: String },
    submittedAt: { type: Date },
  },
});

export const Message = mongoose.model<IMessage>('Message', messageSchema);
