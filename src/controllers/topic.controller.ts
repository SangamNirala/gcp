import { Response } from 'express';
import { AuthRequest } from '../types';
import { Topic } from '../models/Topic';
import { TopicProgress } from '../models/TopicProgress';
import mongoose from 'mongoose';

export class TopicController {
  async listTopics(req: AuthRequest, res: Response) {
    try {
      const { domain, includeProgress } = req.query;
      const userId = req.user!.userId;

      const filter: any = { isActive: true };
      if (domain) {
        filter.domain = domain;
      }

      const topics = await Topic.find(filter).sort({ difficulty: 1 });

      if (includeProgress === 'true') {
        const topicIds = topics.map(t => t._id);
        const progressRecords = await TopicProgress.find({
          userId,
          topicId: { $in: topicIds },
        });

        const progressMap = new Map(
          progressRecords.map(p => [p.topicId.toString(), p])
        );

        const topicsWithProgress = topics.map(topic => ({
          ...topic.toObject(),
          progress: progressMap.get(topic._id.toString()) || null,
        }));

        return res.json({
          success: true,
          data: { topics: topicsWithProgress },
        });
      }

      res.json({
        success: true,
        data: { topics },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'TOPICS_ERROR',
        message: error.message,
      });
    }
  }

  async getTopic(req: AuthRequest, res: Response) {
    try {
      const { topicId } = req.params;
      const userId = req.user!.userId;

      const topic = await Topic.findById(topicId).populate('prerequisites', 'name slug difficulty');
      if (!topic) {
        return res.status(404).json({
          success: false,
          error: 'TOPIC_NOT_FOUND',
          message: 'Topic not found',
        });
      }

      const progress = await TopicProgress.findOne({
        userId,
        topicId: new mongoose.Types.ObjectId(topicId),
      });

      res.json({
        success: true,
        data: {
          topic,
          progress,
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'TOPIC_ERROR',
        message: error.message,
      });
    }
  }

  async getPrerequisites(req: AuthRequest, res: Response) {
    try {
      const { topicId } = req.params;
      const userId = req.user!.userId;

      const topic = await Topic.findById(topicId).populate('prerequisites');
      if (!topic) {
        return res.status(404).json({
          success: false,
          error: 'TOPIC_NOT_FOUND',
          message: 'Topic not found',
        });
      }

      const prerequisiteIds = topic.prerequisites;
      const progressRecords = await TopicProgress.find({
        userId,
        topicId: { $in: prerequisiteIds },
      });

      const progressMap = new Map(
        progressRecords.map(p => [p.topicId.toString(), p])
      );

      const prerequisitesWithStatus = (topic.prerequisites as any[]).map(prereq => {
        const progress = progressMap.get(prereq._id.toString());
        return {
          ...prereq.toObject(),
          completed: progress ? progress.knowledgeLevel >= 60 : false,
          progress,
        };
      });

      res.json({
        success: true,
        data: { prerequisites: prerequisitesWithStatus },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'PREREQUISITES_ERROR',
        message: error.message,
      });
    }
  }
}

export const topicController = new TopicController();
