const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const reviewController = require("../controllers/reviewController");
const { protect } = require("../middleware/auth"); // Your auth middleware

// ============================================
// Validation rules
// ============================================
const reviewValidation = [
  body("rating")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be between 1 and 5"),

  body("comment")
    .trim()
    .isLength({ min: 2, max: 2000 })
    .withMessage("Comment must be between 2 and 2000 characters"),
];

// ============================================
// Public routes (no authentication needed)
// ============================================
// Get all reviews for a product
router.get("/products/:productId/reviews", reviewController.getProductReviews);

// ============================================
// Protected routes (authentication required)
// ============================================
router.use(protect);

// Create a review
router.post(
  "/products/:productId/reviews",
  reviewValidation,
  reviewController.createReview
);

// Update a review
router.put(
  "/products/:productId/reviews/:reviewId",
  reviewValidation,
  reviewController.updateReview
);

// Delete a review
router.delete(
  "/products/:productId/reviews/:reviewId",
  reviewController.deleteReview
);

// Get current user's reviews
router.get("/user/reviews", reviewController.getUserReviews);

module.exports = router;
