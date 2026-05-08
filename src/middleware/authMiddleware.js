// Import JWT package for verifying tokens
const jwt = require("jsonwebtoken");

// Import User model for finding logged-in user
const User = require("../models/User");

// Protect routes middleware
const protect = async (req, res, next) => {
  let token;

  try {
    // Check if request has Authorization header
    // Example:
    // Authorization: Bearer eyJhbGci...
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      // Extract token only
      token = req.headers.authorization.split(" ")[1];

      // Verify token using JWT secret
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find user from token ID
      // Exclude password from returned data
      req.user = await User.findById(decoded.id).select("-password");

      // Continue to next controller
      next();
    } else {
      return res.status(401).json({
        success: false,
        message: "Not authorized, no token provided",
      });
    }
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Not authorized, token failed",
    });
  }
};

// Admin authorization middleware
const adminOnly = (req, res, next) => {
  // Check if logged-in user exists
  // and confirm role is admin or super_admin
  if (
    req.user &&
    (req.user.role === "admin" || req.user.role === "super_admin")
  ) {
    // Allow access
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admins only.",
    });
  }
};

// Export middleware
module.exports = {
  protect,
  adminOnly,
};
