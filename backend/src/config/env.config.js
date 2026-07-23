const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/blogging-platform',
  jwtSecret: process.env.JWT_SECRET || 'super_secret_jwt_key_default_12345',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || '*'
};

// Validate critical secrets in production environment
function validateEnv() {
  if (config.nodeEnv === 'production') {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.includes('super_secret_jwt_key')) {
      throw new Error('CRITICAL SECURITY ERROR: JWT_SECRET must be securely set in production environment.');
    }
    if (!process.env.MONGODB_URI) {
      throw new Error('CRITICAL CONFIG ERROR: MONGODB_URI is required in production environment.');
    }
  }
}

validateEnv();

module.exports = config;
