// Import express so we can create routes
const express = require("express");

// Create express router
const router = express.Router();

// Import authentication controllers
const { registerUser, loginUser } = require("../controllers/authController");

// Register route
// POST /api/v1/auth/register
router.post("/register", registerUser);

// Login route
// POST /api/v1/auth/login
router.post("/login", loginUser);

// Export router so server.js can use it
module.exports = router;
