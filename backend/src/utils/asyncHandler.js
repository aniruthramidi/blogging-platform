/**
 * Higher-order function to catch errors in async route handlers
 * Eliminates boilerplate try/catch blocks in controllers while maintaining strict safety
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
