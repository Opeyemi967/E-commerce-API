// Import express

const express = require("express");

// Create router

const router = express.Router();

// ===============================================
// IMPORT CONTROLLER
// ===============================================

// Import wishlist controller

const {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} = require("../controllers/wishlistController");

// ===============================================
// IMPORT AUTH MIDDLEWARE
// ===============================================

// Only logged-in users can use wishlist

const { protect } = require("../middleware/authMiddleware");

// ===============================================
// ADD TO WISHLIST ROUTE
// ===============================================

// POST /api/v1/wishlist

router.post(
  "/",

  // Step 1 → Verify logged-in user
  protect,

  // Step 2 → Run controller
  addToWishlist,
);

// ===============================================
// GET WISHLIST ROUTE
// ===============================================

// GET /api/v1/wishlist

router.get(
  "/",

  // Step 1 → Verify logged-in user
  protect,

  // Step 2 → Run controller
  getWishlist,
);

// ===============================================
// REMOVE FROM WISHLIST ROUTE
// ===============================================
// DELETE /api/v1/wishlist/:productId
router.delete(
  "/:productId",

  // Step 1 → Verify logged-in user
  protect,

  // Step 2 → Remove from wishlist
  removeFromWishlist
);

// ===============================================
// EXPORT ROUTER
// ===============================================

module.exports = router;
