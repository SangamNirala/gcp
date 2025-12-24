import express from 'express';
import cors from 'cors';
import path from 'path';
import { config } from './config';
import { userResolver } from './middleware/userResolver';
import { errorHandler } from './middleware/errorHandler';
import topicRoutes from './routes/topic.routes';
import profileRoutes from './routes/profile.routes';
import sessionRoutes from './routes/session.routes';
import conversationRoutes from './routes/conversation.routes';
import seedRoutes from './routes/seed.routes';

export const createApp = () => {
  const app = express();

  app.use(cors({
    origin: config.cors.allowedOrigins[0] === '*' ? '*' : config.cors.allowedOrigins,
    credentials: true,
  }));

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health', (req, res) => {
    res.json({
      success: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: config.env,
    });
  });

  // API Routes
  app.use('/api/topics', userResolver, topicRoutes);
  app.use('/api/profile', userResolver, profileRoutes);
  app.use('/api/sessions', userResolver, sessionRoutes);
  app.use('/api/conversation', userResolver, conversationRoutes);
  app.use('/api/seed', seedRoutes);

  // Serve frontend static files in production
  if (config.env === 'production') {
    const frontendPath = path.join(__dirname, '../frontend/dist');
    app.use(express.static(frontendPath));
    
    // Handle client-side routing - serve index.html for all non-API routes
    app.get('*', (req, res) => {
      res.sendFile(path.join(frontendPath, 'index.html'));
    });
  }

  app.use(errorHandler);

  return app;
};
