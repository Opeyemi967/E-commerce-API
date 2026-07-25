// backend/src/middleware/notFound.js

/**
 * ✅ 404 Not Found Middleware
 * Handles routes that don't exist
 */
const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

module.exports = notFound;
