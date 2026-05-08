// Import User model for creating new users
const User = require("../models/User");

// Import JWT token generator
const generateToken = require("../utils/generateToken");

// Register new user
// @route   POST /api/v1/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    // Get user input from request body
    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, and password",
      });
    }

    // Check if user already exists using email
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(409).json({
        success: false,
        message: "User already exists with this email",
      });
    }

    // Create new user in database
    // Password hashing happens automatically in pre-save middleware
    const user = await User.create({
      name,
      email,
      password,
    });

    // If user creation is successful
    if (user) {
      return res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,

          // Generate secure JWT token
          token: generateToken(user._id),
        },
      });
    }

    // Fallback error if creation fails unexpectedly
    return res.status(400).json({
      success: false,
      message: "Invalid user data",
    });
  } catch (error) {
    // Catch unexpected backend/server errors
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Login existing user
// @route   POST /api/v1/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    // Get login data from request body
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    // Find user using email
    const user = await User.findOne({ email });

    // Check if user exists AND password matches
    if (user && (await user.matchPassword(password))) {
      return res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,

          // Generate fresh JWT token
          token: generateToken(user._id),
        },
      });
    }

    // If login fails
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  } catch (error) {
    // Catch unexpected backend errors
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Export controller so routes can use it
module.exports = {
  registerUser,
  loginUser,
};
