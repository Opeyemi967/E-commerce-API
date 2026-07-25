// backend/src/middleware/asyncHandler.js

/**
 * ✅ Async Handler Middleware
 * Wraps async route handlers to avoid try/catch repetition
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
