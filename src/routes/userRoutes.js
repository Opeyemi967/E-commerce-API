// Import express
const express = require("express");

// Create router
const router = express.Router();

// Import controller
const {
  getUserProfile,
  adminTest,
  addToCart,
  removeFromCart,
} = require("../controllers/userController");

// Import protect middleware
const { protect, adminOnly } = require("../middleware/authMiddleware");

// Protected profile route
// GET /api/v1/users/profile
router.get("/profile", protect, getUserProfile);

// Add to cart route
// POST /api/v1/users/cart
router.post("/cart", protect, addToCart);

// remove from cart route
// DELETE /api/v1/users/cart/:productId
router.delete("/cart/:productId", protect, removeFromCart);

// Admin-only test route
// GET /api/v1/users/admin-test
// Private (must be logged in) and Admin (must have admin role)
router.get("/admin-test", protect, adminOnly, adminTest);

// Export router
module.exports = router;
