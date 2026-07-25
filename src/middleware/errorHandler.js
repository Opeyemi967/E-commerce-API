// backend/src/middleware/errorHandler.js

/**
 * ✅ Global Error Handler Middleware
 * Catches all errors and sends structured responses
 */
const errorHandler = (err, req, res, next) => {
  // Log the error for debugging
  console.error("❌ Error:", err.stack);

  // Default values
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";
  let errorType = err.name || "UnknownError";

  // ✅ Handle Mongoose Validation Errors
  if (errorType === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  // ✅ Handle Mongoose Cast Errors (invalid ID)
  if (errorType === "CastError") {
    statusCode = 404;
    message = "Resource not found";
  }

  // ✅ Handle Duplicate Key Errors (MongoDB)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyPattern)[0];
    message = `${field} already exists. Please use a different value.`;
  }

  // ✅ Handle JWT Errors
  if (errorType === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token. Please log in again.";
  }

  if (errorType === "TokenExpiredError") {
    statusCode = 401;
    message = "Session expired. Please log in again.";
  }

  // ✅ Send structured error response
  res.status(statusCode).json({
    success: false,
    status: statusCode,
    error: errorType,
    message: message,
    // Only show stack in development
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = errorHandler;
