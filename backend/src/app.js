const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoose = require('mongoose');

const config = require('./config/env.config');
const requestLogger = require('./middleware/logger.middleware');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');

const authRoutes = require('./routes/auth.routes');
const postRoutes = require('./routes/post.routes');

const app = express();

// 1. Security Headers (Helmet)
app.use(helmet());

// 2. CORS Configuration
app.use(
  cors({
    origin: config.corsOrigin,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// 3. Request Payload Size Limits & JSON Parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// 4. Request Logging Middleware
if (config.nodeEnv !== 'test') {
  app.use(requestLogger);
}

// 5. Health Check & Monitoring Endpoint (Best Practice 5)
app.get('/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatus = ['disconnected', 'connected', 'connecting', 'disconnecting'][dbState] || 'unknown';

  res.status(200).json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
    database: {
      status: dbStatus,
      connected: dbState === 1
    }
  });
});

// 6. Application Routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);

// 7. 404 Route Not Found Middleware
app.use(notFoundHandler);

// 8. Global Error Handler Middleware
app.use(errorHandler);

module.exports = app;
