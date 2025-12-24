import mongoose, { Document, Schema } from 'mongoose';
import { LearningStyle, AnalogyType, ExplanationDepth } from '../types';

export interface IUser extends Document {
  userId: string;
  displayName?: string;
  createdAt: Date;
  lastActiveAt: Date;
  preferences: {
    explanationDepth: ExplanationDepth;
    analogyTypes: AnalogyType[];
    learningStyle: LearningStyle;
    sessionDuration: number;
  };
  statistics: {
    totalSessions: number;
    totalLearningTime: number;
    topicsMastered: number;
    currentStreak: number;
    longestStreak: number;
    lastSessionDate?: Date;
  };
}

const userSchema = new Schema<IUser>({
  userId: { type: String, required: true, unique: true, index: true },
  displayName: { type: String },
  createdAt: { type: Date, default: Date.now },
  lastActiveAt: { type: Date, default: Date.now },
  preferences: {
    explanationDepth: { type: String, enum: ['simple', 'moderate', 'detailed'], default: 'moderate' },
    analogyTypes: [{ type: String, enum: ['real-world', 'mathematical', 'visual', 'historical'] }],
    learningStyle: { type: String, enum: ['visual', 'analytical', 'practical', 'mixed'], default: 'mixed' },
    sessionDuration: { type: Number, default: 30 },
  },
  statistics: {
    totalSessions: { type: Number, default: 0 },
    totalLearningTime: { type: Number, default: 0 },
    topicsMastered: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastSessionDate: { type: Date },
  },
});

userSchema.pre('save', function() {
  if (!this.preferences.analogyTypes || this.preferences.analogyTypes.length === 0) {
    this.preferences.analogyTypes = ['real-world', 'mathematical', 'visual', 'historical'];
  }
});

export const User = mongoose.model<IUser>('User', userSchema);
