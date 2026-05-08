// Import jsonwebtoken package
// This is used for creating secure JWT tokens
const jwt = require("jsonwebtoken");

// Create function for generating JWT token
const generateToken = (userId) => {
  // Create and return signed token
  return jwt.sign(
    // Payload: data we want inside token
    {
      id: userId,
    },

    // Secret key from .env file
    process.env.JWT_SECRET,

    // Token settings
    {
      // Token expires after 7 days
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    },
  );
};

// Export function so controllers can use it
module.exports = generateToken;
