import { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';

export const validate = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      next(error);
    }
  };
};

export const messageSchema = z.object({
  sessionId: z.string().min(1),
  content: z.string().min(1).max(5000),
  mode: z.enum(['learning', 'socratic']).optional(),
});

export const startSessionSchema = z.object({
  topicId: z.string().min(1),
  mode: z.enum(['learning', 'socratic']).optional(),
});

export const updatePreferencesSchema = z.object({
  explanationDepth: z.enum(['simple', 'moderate', 'detailed']).optional(),
  analogyTypes: z.array(z.enum(['real-world', 'mathematical', 'visual', 'historical'])).optional(),
  learningStyle: z.enum(['visual', 'analytical', 'practical', 'mixed']).optional(),
  sessionDuration: z.number().min(5).max(180).optional(),
});

export const feedbackSchema = z.object({
  messageId: z.string().min(1),
  helpful: z.boolean(),
  text: z.string().max(1000).optional(),
});
