const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const config = require('../config/env.config');

/**
 * 404 Route Not Found handler
 */
function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route ${req.originalUrl} not found`));
}

/**
 * Global Error Handler Middleware
 */
function errorHandler(err, req, res, next) {
  let error = err;

  // Handle Mongoose Bad ObjectId (CastError)
  if (err.name === 'CastError') {
    error = ApiError.badRequest(`Invalid resource ID format: ${err.value}`);
  }

  // Handle Mongoose Duplicate Key Error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    error = ApiError.badRequest(`Duplicate value entered for ${field}`);
  }

  // Handle Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map(e => ({
      field: e.path,
      message: e.message
    }));
    error = ApiError.badRequest('Database validation error', details);
  }

  // Ensure error is an instance of ApiError
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';
  const details = error.details || null;

  // Log server errors (500)
  if (statusCode >= 500) {
    logger.error(`[Unhandled Error] ${req.method} ${req.originalUrl}:`, {
      message: err.message,
      stack: err.stack
    });
  }

  res.status(statusCode).json({
    success: false,
    error: {
      statusCode,
      message,
      ...(details && { details }),
      ...(config.nodeEnv === 'development' && { stack: err.stack })
    }
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
