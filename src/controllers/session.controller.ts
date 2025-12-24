import { Response } from 'express';
import { AuthRequest } from '../types';
import { sessionService } from '../services/session.service';
import mongoose from 'mongoose';

export class SessionController {
  async startSession(req: AuthRequest, res: Response) {
    try {
      const { topicId, mode } = req.body;
      const userId = req.user!.userId;

      const result = await sessionService.startSession(
        userId,
        new mongoose.Types.ObjectId(topicId),
        mode
      );

      res.json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'SESSION_START_ERROR',
        message: error.message,
      });
    }
  }

  async pauseSession(req: AuthRequest, res: Response) {
    try {
      const { sessionId } = req.params;

      const result = await sessionService.pauseSession(
        new mongoose.Types.ObjectId(sessionId)
      );

      res.json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'SESSION_PAUSE_ERROR',
        message: error.message,
      });
    }
  }

  async resumeSession(req: AuthRequest, res: Response) {
    try {
      const { sessionId } = req.params;

      const result = await sessionService.resumeSession(
        new mongoose.Types.ObjectId(sessionId)
      );

      res.json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'SESSION_RESUME_ERROR',
        message: error.message,
      });
    }
  }

  async endSession(req: AuthRequest, res: Response) {
    try {
      const { sessionId } = req.params;

      const result = await sessionService.endSession(
        new mongoose.Types.ObjectId(sessionId)
      );

      res.json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'SESSION_END_ERROR',
        message: error.message,
      });
    }
  }

  async getSessionHistory(req: AuthRequest, res: Response) {
    try {
      const { sessionId } = req.params;
      const limit = parseInt(req.query.limit as string) || 50;

      const messages = await sessionService.getSessionHistory(
        new mongoose.Types.ObjectId(sessionId),
        limit
      );

      res.json({
        success: true,
        data: { messages },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'HISTORY_ERROR',
        message: error.message,
      });
    }
  }

  async getUserSessions(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.userId;
      const limit = parseInt(req.query.limit as string) || 20;

      const sessions = await sessionService.getUserSessions(userId, limit);

      res.json({
        success: true,
        data: { sessions },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'SESSIONS_ERROR',
        message: error.message,
      });
    }
  }
}

export const sessionController = new SessionController();
