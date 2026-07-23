const mongoose = require('mongoose');
const config = require('./env.config');
const logger = require('../utils/logger');

let memoryServer = null;

/**
 * Connect to MongoDB database
 * Supports fallback to mongodb-memory-server for local dev/testing
 */
async function connectDB(overrideUri = null) {
  try {
    let uri = overrideUri || config.mongoUri;

    // Check if in test environment or if explicit fallback needed
    if (process.env.NODE_ENV === 'test' && !overrideUri) {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create({
        instance: {
          port: 27100 + Math.floor(Math.random() * 500)
        }
      });
      uri = memoryServer.getUri();
      logger.info(`Using MongoDB In-Memory Server at ${uri}`);
    }

    mongoose.set('strictQuery', true);
    
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000
    });

    logger.info(`MongoDB Connected successfully to ${mongoose.connection.host || 'in-memory instance'}`);
  } catch (error) {
    logger.warn('Initial DB connection attempt failed, starting in-memory fallback server...', { error: error.message });
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      if (!memoryServer) {
        memoryServer = await MongoMemoryServer.create({
          instance: {
            port: 27600 + Math.floor(Math.random() * 500)
          }
        });
      }
      const fallbackUri = memoryServer.getUri();
      await mongoose.connect(fallbackUri);
      logger.info(`Connected to MongoDB In-Memory Server fallback at ${fallbackUri}`);
    } catch (fallbackError) {
      logger.error('MongoDB Connection Error:', { error: fallbackError.message });
      throw fallbackError;
    }
  }
}

/**
 * Gracefully close MongoDB connection
 */
async function closeDB() {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    if (memoryServer) {
      await memoryServer.stop();
      memoryServer = null;
    }
    logger.info('MongoDB connection closed gracefully');
  } catch (error) {
    logger.error('Error closing MongoDB connection:', { error: error.message });
  }
}

module.exports = { connectDB, closeDB };
