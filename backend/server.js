const app = require('./src/app');
const config = require('./src/config/env.config');
const { connectDB, closeDB } = require('./src/config/db');
const logger = require('./src/utils/logger');

let server;

async function startServer() {
  try {
    // 1. Connect to Database
    await connectDB();

    // 2. Start HTTP Server
    server = app.listen(config.port, () => {
      logger.info(`Server running in [${config.nodeEnv}] mode on port ${config.port}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', { error: error.message });
    process.exit(1);
  }
}

/**
 * Graceful Shutdown Handler (Best Practice 9)
 * Closes HTTP server connections first, then closes MongoDB connection cleanly.
 */
async function gracefulShutdown(signal) {
  logger.warn(`Received ${signal}. Initiating graceful shutdown...`);

  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed. Stop accepting new connections.');
      await closeDB();
      logger.info('Graceful shutdown completed. Exiting process.');
      process.exit(0);
    });

    // Force exit after 10 seconds if connections fail to close
    setTimeout(() => {
      logger.error('Could not close connections in time, forcing process shutdown.');
      process.exit(1);
    }, 10000);
  } else {
    await closeDB();
    process.exit(0);
  }
}

// Handle termination signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions and unhandled rejections
process.on('uncaughtException', (error) => {
  logger.error('UNCAUGHT EXCEPTION! Shutting down...', { error: error.message, stack: error.stack });
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('UNHANDLED REJECTION! Shutting down...', { reason });
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

startServer();
