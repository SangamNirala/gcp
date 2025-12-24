import mongoose, { Document, Schema } from 'mongoose';
import { KnowledgeLevel } from '../types';

export interface IStrugglingConcept {
  conceptId: string;
  attemptCount: number;
  lastAttempt: Date;
}

export interface ITopicProgress extends Document {
  userId: string;
  topicId: mongoose.Types.ObjectId;
  topicName: string;
  knowledgeLevel: number;
  levelCategory: KnowledgeLevel;
  confidence: number;
  firstInteraction: Date;
  lastInteraction: Date;
  interactionCount: number;
  timeSpent: number;
  masteredConcepts: string[];
  strugglingConcepts: IStrugglingConcept[];
  learningVelocity: number;
  estimatedMasteryDate?: Date;
}

const strugglingConceptSchema = new Schema<IStrugglingConcept>({
  conceptId: { type: String, required: true },
  attemptCount: { type: Number, default: 1 },
  lastAttempt: { type: Date, default: Date.now },
});

const topicProgressSchema = new Schema<ITopicProgress>({
  userId: { type: String, required: true, index: true },
  topicId: { type: Schema.Types.ObjectId, ref: 'Topic', required: true, index: true },
  topicName: { type: String, required: true },
  knowledgeLevel: { type: Number, default: 0, min: 0, max: 100 },
  levelCategory: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  confidence: { type: Number, default: 0, min: 0, max: 100 },
  firstInteraction: { type: Date, default: Date.now },
  lastInteraction: { type: Date, default: Date.now },
  interactionCount: { type: Number, default: 0 },
  timeSpent: { type: Number, default: 0 },
  masteredConcepts: [{ type: String }],
  strugglingConcepts: [strugglingConceptSchema],
  learningVelocity: { type: Number, default: 0 },
  estimatedMasteryDate: { type: Date },
});

topicProgressSchema.index({ userId: 1, topicId: 1 }, { unique: true });

export const TopicProgress = mongoose.model<ITopicProgress>('TopicProgress', topicProgressSchema);
