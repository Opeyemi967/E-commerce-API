// Import express
const express = require("express");

// Create router
const router = express.Router();

// Import product controller
const {
  createProduct,
  getProducts,
  getTopSellingProducts, // NEW
  getSingleProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
} = require("../controllers/productController");

// Import middleware
const { protect, adminOnly } = require("../middleware/authMiddleware");

// ================================================================
// TOP SELLING ROUTE - Add this BEFORE the /:id route
// ================================================================

// GET /api/v1/products/top-selling
// Public
router.get("/top-selling", getTopSellingProducts);

// ================================================================
// EXISTING ROUTES
// ================================================================

// Add product review route
// POST /api/v1/products/:id/review
// Private (logged-in users)
router.post("/:id/review", protect, createProductReview);

// Get all products route
// GET /api/v1/products
// Public
router.get("/", getProducts);

// Get single product route
// GET /api/v1/products/:id
// Public
router.get("/:id", getSingleProduct);

// Create product route
// POST /api/v1/products
// Private/Admin
router.post("/", protect, adminOnly, createProduct);

// Update product route
// PUT /api/v1/products/:id
// Private/Admin
router.put("/:id", protect, adminOnly, updateProduct);

// Delete product route
// DELETE /api/v1/products/:id
// Private/Admin
router.delete("/:id", protect, adminOnly, deleteProduct);

// Export router
module.exports = router;
