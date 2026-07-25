const Product = require('../models/Product');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// ============================================
// GET all reviews for a product (with pagination)
// ============================================
exports.getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Find the product and get its reviews
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Sort reviews by createdAt (newest first)
    const sortedReviews = [...product.reviews].sort(
      (a, b) => b.createdAt - a.createdAt
    );

    // Paginate
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedReviews = sortedReviews.slice(startIndex, endIndex);

    res.status(200).json({
      success: true,
      data: paginatedReviews,
      pagination: {
        total: product.reviews.length,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(product.reviews.length / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// ============================================
// CREATE a new review
// ============================================
exports.createReview = async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { productId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.id; // From auth middleware

    // Find the product
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if user already reviewed this product
    const existingReview = product.reviews.find(
      review => review.user.toString() === userId
    );
    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this product'
      });
    }

    // Get user info
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Create the review object
    const newReview = {
      user: userId,
      name: user.name || `${user.firstName} ${user.lastName}`.trim(),
      rating: Number(rating),
      comment: comment.trim(),
      createdAt: new Date()
    };

    // Add review to product
    product.reviews.push(newReview);

    // Recalculate product rating
    const totalRating = product.reviews.reduce((sum, review) => sum + review.rating, 0);
    product.rating = totalRating / product.reviews.length;
    product.numReviews = product.reviews.length;

    // Save the product
    await product.save();

    // Get the newly created review (last in array)
    const savedReview = product.reviews[product.reviews.length - 1];

    res.status(201).json({
      success: true,
      data: savedReview,
      message: 'Review submitted successfully'
    });

  } catch (error) {
    console.error('Error creating review:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// ============================================
// UPDATE a review
// ============================================
exports.updateReview = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { productId, reviewId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.id;

    // Find the product
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Find the review index
    const reviewIndex = product.reviews.findIndex(
      review => review._id.toString() === reviewId
    );
    if (reviewIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check ownership
    const review = product.reviews[reviewIndex];
    if (review.user.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own reviews'
      });
    }

    // Update the review
    if (rating) review.rating = Number(rating);
    if (comment) review.comment = comment.trim();

    // Recalculate product rating
    const totalRating = product.reviews.reduce((sum, r) => sum + r.rating, 0);
    product.rating = totalRating / product.reviews.length;
    product.numReviews = product.reviews.length;

    await product.save();

    res.status(200).json({
      success: true,
      data: review,
      message: 'Review updated successfully'
    });

  } catch (error) {
    console.error('Error updating review:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// ============================================
// DELETE a review
// ============================================
exports.deleteReview = async (req, res) => {
  try {
    const { productId, reviewId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role; // Assuming you have role in JWT

    // Find the product
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Find the review index
    const reviewIndex = product.reviews.findIndex(
      review => review._id.toString() === reviewId
    );
    if (reviewIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check ownership or admin
    const review = product.reviews[reviewIndex];
    if (review.user.toString() !== userId && userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own reviews'
      });
    }

    // Remove the review
    product.reviews.splice(reviewIndex, 1);

    // Recalculate product rating
    if (product.reviews.length === 0) {
      product.rating = 0;
      product.numReviews = 0;
    } else {
      const totalRating = product.reviews.reduce((sum, r) => sum + r.rating, 0);
      product.rating = totalRating / product.reviews.length;
      product.numReviews = product.reviews.length;
    }

    await product.save();

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// ============================================
// GET user's reviews across all products
// ============================================
exports.getUserReviews = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    // Find all products that have reviews by this user
    const products = await Product.find({
      'reviews.user': userId
    }).select('name images reviews');

    // Extract user's reviews
    const userReviews = [];
    products.forEach(product => {
      product.reviews.forEach(review => {
        if (review.user.toString() === userId) {
          userReviews.push({
            ...review.toObject(),
            productId: product._id,
            productName: product.name,
            productImage: product.images[0] || product.image
          });
        }
      });
    });

    // Sort by createdAt (newest first)
    userReviews.sort((a, b) => b.createdAt - a.createdAt);

    // Paginate
    const startIndex = (page - 1) * limit;
    const paginatedReviews = userReviews.slice(startIndex, startIndex + limit);

    res.status(200).json({
      success: true,
      data: paginatedReviews,
      pagination: {
        total: userReviews.length,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(userReviews.length / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching user reviews:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};