// Import express so we can create routes
const express = require("express");

// Create express router
const router = express.Router();

// Import authentication controllers
const {
  registerUser,
  loginUser,
  getCurrentUser,
  forgotPassword,
  resetPassword,
  updateProfile,
  changePassword,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  logoutUser,
} = require("../controllers/authController");

// Import auth middleware
const { protect } = require("../middleware/authMiddleware");

// ================================================================
// PUBLIC ROUTES
// ================================================================

// Register route
// POST /api/v1/auth/register
router.post("/register", registerUser);

// Login route
// POST /api/v1/auth/login
router.post("/login", loginUser);

// Forgot password route - Sends rests email
// POST /api/v1/auth/forgot-password
router.post("/forgot-password", forgotPassword);

// Reset password route - Handles password reset with token
// POST /api/v1/auth/reset-password
router.post("/reset-password", resetPassword);


// TEST ROUTE - Add this temporarily
router.post("/test", (req, res) => {
  res.json({ success: true, message: "Test route working!" });
});

// Logout route
// POST /api/v1/auth/logout
// router.post("/logout", logoutUser);

// ================================================================
// PROTECTED ROUTES (Require Authentication)
// ================================================================

// Get current user
// GET /api/v1/auth/me
router.get("/me", protect, getCurrentUser);

// Update profile
// PUT /api/v1/auth/profile
// router.put("/profile", protect, updateProfile);

// Change password
// PUT /api/v1/auth/change-password
// router.put("/change-password", protect, changePassword);

// ================================================================
// ADDRESS ROUTES
// ================================================================

// Add address
// POST /api/v1/auth/address
// router.post("/address", protect, addAddress);

// Update address
// PUT /api/v1/auth/address/:addressId
// router.put("/address/:addressId", protect, updateAddress);

// Delete address
// DELETE /api/v1/auth/address/:addressId
// router.delete("/address/:addressId", protect, deleteAddress);

// Set default address
// PUT /api/v1/auth/address/:addressId/default
// router.put("/address/:addressId/default", protect, setDefaultAddress);

// Export router so server.js can use it
module.exports = router;
