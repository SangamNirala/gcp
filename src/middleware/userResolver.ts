import { Response, NextFunction } from 'express';
import { User } from '../models/User';
import { AuthRequest } from '../types';

export const userResolver = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.headers['x-user-id'] as string || req.body.userId;

    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'MISSING_USER_ID',
        message: 'userId is required in x-user-id header or request body',
      });
    }

    let user = await User.findOne({ userId });

    if (!user) {
      user = await User.create({
        userId,
        displayName: `User ${userId.substring(0, 8)}`,
        preferences: {
          explanationDepth: 'moderate',
          analogyTypes: ['real-world', 'mathematical', 'visual', 'historical'],
          learningStyle: 'mixed',
          sessionDuration: 30,
        },
        statistics: {
          totalSessions: 0,
          totalLearningTime: 0,
          topicsMastered: 0,
          currentStreak: 0,
          longestStreak: 0,
        },
      });
    } else {
      user.lastActiveAt = new Date();
      await user.save();
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('User resolution error:', error);
    res.status(500).json({
      success: false,
      error: 'USER_RESOLUTION_ERROR',
      message: 'Failed to resolve user',
    });
  }
};
