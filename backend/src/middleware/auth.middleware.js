const jwt = require('jsonwebtoken');
const config = require('../config/env.config');
const ApiError = require('../utils/ApiError');
const User = require('../models/user.model');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Authentication Middleware
 * Verifies Bearer JWT token in Authorization header
 */
const authenticate = asyncHandler(async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw ApiError.unauthorized('Authentication token required');
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    const user = await User.findById(decoded.id).select('-password').lean();

    if (!user) {
      throw ApiError.unauthorized('User belonging to this token no longer exists');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw ApiError.unauthorized('Invalid or expired token');
  }
});

module.exports = { authenticate };
