import { Session } from '../models/Session';
import { Message } from '../models/Message';
import { TopicProgress } from '../models/TopicProgress';
import { Topic } from '../models/Topic';
import { User } from '../models/User';
import { DialogueMode } from '../types';
import mongoose from 'mongoose';

export class SessionService {
  async startSession(
    userId: string,
    topicId: mongoose.Types.ObjectId,
    mode: DialogueMode = 'learning'
  ) {
    const topic = await Topic.findById(topicId);
    if (!topic) {
      throw new Error('Topic not found');
    }

    const progress = await TopicProgress.findOne({ userId, topicId });
    const knowledgeLevelStart = progress?.knowledgeLevel || 0;

    const session = await Session.create({
      userId,
      topicId,
      currentMode: mode,
      knowledgeLevelStart,
      status: 'active',
    });

    const previousSessions = await Session.countDocuments({
      userId,
      topicId,
      _id: { $ne: session._id },
    });

    let welcomeMessage = '';
    if (previousSessions === 0) {
      welcomeMessage = `Welcome to ${topic.name}! I'm excited to help you learn about this topic. Feel free to ask any questions, and I'll adapt my explanations to match your understanding.`;
    } else {
      welcomeMessage = `Welcome back to ${topic.name}! Let's continue your learning journey. What would you like to explore today?`;
    }

    await Message.create({
      sessionId: session._id,
      role: 'assistant',
      content: welcomeMessage,
      type: 'text',
    });

    return {
      sessionId: session._id,
      welcomeMessage,
      currentLevel: progress?.levelCategory || 'beginner',
      mode,
    };
  }

  async pauseSession(sessionId: mongoose.Types.ObjectId) {
    const session = await Session.findById(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    const duration = Math.floor((Date.now() - session.startTime.getTime()) / 60000);
    
    session.status = 'paused';
    session.duration = duration;
    await session.save();

    return {
      sessionId: session._id,
      duration,
      resumeToken: session._id.toString(),
    };
  }

  async resumeSession(sessionId: mongoose.Types.ObjectId) {
    const session = await Session.findById(sessionId).populate('topicId');
    if (!session) {
      throw new Error('Session not found');
    }

    session.status = 'active';
    await session.save();

    const recentMessages = await Message.find({ sessionId })
      .sort({ timestamp: -1 })
      .limit(5);

    const contextReminder = `Welcome back! We were discussing ${(session.topicId as any).name}. ${session.conversationSummary || 'Let\'s continue where we left off.'}`;

    await Message.create({
      sessionId: session._id,
      role: 'system',
      content: contextReminder,
      type: 'text',
    });

    return {
      sessionId: session._id,
      contextReminder,
      recentMessages: recentMessages.reverse(),
    };
  }

  async endSession(sessionId: mongoose.Types.ObjectId) {
    const session = await Session.findById(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    const duration = Math.floor((Date.now() - session.startTime.getTime()) / 60000);
    const progress = await TopicProgress.findOne({
      userId: session.userId,
      topicId: session.topicId,
    });

    session.status = 'completed';
    session.endTime = new Date();
    session.duration = duration;
    session.knowledgeLevelEnd = progress?.knowledgeLevel || session.knowledgeLevelStart;
    session.knowledgeGain = (session.knowledgeLevelEnd || 0) - session.knowledgeLevelStart;
    await session.save();

    await User.findOneAndUpdate(
      { userId: session.userId },
      {
        $inc: {
          'statistics.totalSessions': 1,
          'statistics.totalLearningTime': duration,
        },
        $set: {
          'statistics.lastSessionDate': new Date(),
        },
      }
    );

    if (progress) {
      progress.timeSpent += duration;
      await progress.save();
    }

    return {
      sessionId: session._id,
      duration,
      messageCount: session.messageCount,
      knowledgeGain: session.knowledgeGain,
      conceptsCovered: session.keyPointsCovered,
    };
  }

  async getSessionHistory(sessionId: mongoose.Types.ObjectId, limit: number = 50) {
    const messages = await Message.find({ sessionId })
      .sort({ timestamp: 1 })
      .limit(limit);

    return messages;
  }

  async getUserSessions(userId: string, limit: number = 20) {
    const sessions = await Session.find({ userId })
      .sort({ startTime: -1 })
      .limit(limit)
      .populate('topicId', 'name slug');

    return sessions;
  }
}

export const sessionService = new SessionService();
