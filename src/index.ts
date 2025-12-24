import { createApp } from './app';
import { connectDatabase } from './database';
import { config } from './config';

const startServer = async () => {
  try {
    await connectDatabase();

    const app = createApp();

    const server = app.listen(config.port, () => {
      console.log(`🚀 AdaptiLearn Backend running on port ${config.port}`);
      console.log(`📚 Environment: ${config.nodeEnv}`);
      console.log(`🔗 Health check: http://localhost:${config.port}/api/health`);
    });

    const gracefulShutdown = () => {
      console.log('\n⏳ Shutting down gracefully...');
      server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
