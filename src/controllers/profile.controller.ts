import { Response } from 'express';
import { AuthRequest } from '../types';
import { TopicProgress } from '../models/TopicProgress';

export class ProfileController {
  async getProfile(req: AuthRequest, res: Response) {
    try {
      const user = req.user!;

      res.json({
        success: true,
        data: { user },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'PROFILE_ERROR',
        message: error.message,
      });
    }
  }

  async updatePreferences(req: AuthRequest, res: Response) {
    try {
      const user = req.user!;
      const updates = req.body;

      if (updates.explanationDepth) {
        user.preferences.explanationDepth = updates.explanationDepth;
      }
      if (updates.analogyTypes) {
        user.preferences.analogyTypes = updates.analogyTypes;
      }
      if (updates.learningStyle) {
        user.preferences.learningStyle = updates.learningStyle;
      }
      if (updates.sessionDuration) {
        user.preferences.sessionDuration = updates.sessionDuration;
      }

      await user.save();

      res.json({
        success: true,
        data: { preferences: user.preferences },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'UPDATE_PREFERENCES_ERROR',
        message: error.message,
      });
    }
  }

  async getProgress(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.userId;

      const progress = await TopicProgress.find({ userId })
        .populate('topicId', 'name slug domain difficulty')
        .sort({ lastInteraction: -1 });

      res.json({
        success: true,
        data: { progress },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'PROGRESS_ERROR',
        message: error.message,
      });
    }
  }
}

export const profileController = new ProfileController();
