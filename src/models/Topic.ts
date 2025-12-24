import mongoose, { Document, Schema } from 'mongoose';

export interface IConcept {
  conceptId: string;
  name: string;
  description: string;
  order: number;
}

export interface ITopic extends Document {
  name: string;
  slug: string;
  description: string;
  domain: string;
  difficulty: number;
  estimatedHours: number;
  prerequisites: mongoose.Types.ObjectId[];
  concepts: IConcept[];
  assessmentKeywords: {
    beginner: string[];
    intermediate: string[];
    advanced: string[];
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const conceptSchema = new Schema<IConcept>({
  conceptId: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  order: { type: Number, required: true },
});

const topicSchema = new Schema<ITopic>({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true, index: true },
  description: { type: String, required: true },
  domain: { type: String, required: true, index: true },
  difficulty: { type: Number, required: true, min: 1, max: 10 },
  estimatedHours: { type: Number, required: true },
  prerequisites: [{ type: Schema.Types.ObjectId, ref: 'Topic' }],
  concepts: [conceptSchema],
  assessmentKeywords: {
    beginner: [{ type: String }],
    intermediate: [{ type: String }],
    advanced: [{ type: String }],
  },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

export const Topic = mongoose.model<ITopic>('Topic', topicSchema);
