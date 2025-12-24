import { Response } from 'express';
import { AuthRequest } from '../types';
import { conversationService } from '../services/conversation.service';
import mongoose from 'mongoose';

export class ConversationController {
  async sendMessage(req: AuthRequest, res: Response) {
    try {
      const { sessionId, content } = req.body;

      const result = await conversationService.processMessage(
        new mongoose.Types.ObjectId(sessionId),
        content
      );

      res.json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'MESSAGE_PROCESSING_ERROR',
        message: error.message,
      });
    }
  }

  async streamMessage(req: AuthRequest, res: Response) {
    try {
      const { sessionId, content } = req.body;

      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      for await (const chunk of conversationService.streamMessage(
        new mongoose.Types.ObjectId(sessionId),
        content
      )) {
        res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
      }

      res.write('data: [DONE]\n\n');
      res.end();
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'STREAMING_ERROR',
        message: error.message,
      });
    }
  }

  async submitFeedback(req: AuthRequest, res: Response) {
    try {
      const { messageId, helpful, text } = req.body;

      await conversationService.submitFeedback(
        new mongoose.Types.ObjectId(messageId),
        helpful,
        text
      );

      res.json({
        success: true,
        message: 'Feedback submitted successfully',
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'FEEDBACK_ERROR',
        message: error.message,
      });
    }
  }
}

export const conversationController = new ConversationController();
