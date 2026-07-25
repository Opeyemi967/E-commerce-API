// Import User model
// We need this because wishlist belongs to User

const User = require("../models/User");

// Import Product model
// We verify product exists before saving

const Product = require("../models/Product");
// ===============================================
// GET USER WISHLIST
// @route   GET /api/v1/wishlist
// @access  Private
// ===============================================

const getWishlist = async (req, res) => {
  try {
    // ✅ FIX: Populate product data
    const user = await User.findById(req.user._id).populate(
      "wishlist.product",
      "name price image oldPrice discountPercentage stock category"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Wishlist fetched successfully",
      count: user.wishlist.length,
      data: user.wishlist,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================================
// ADD TO WISHLIST
// @route   POST /api/v1/wishlist
// @access  Private
// ===============================================

const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const alreadyInWishlist = user.wishlist.find(
      (item) => item.product.toString() === productId
    );

    if (alreadyInWishlist) {
      return res.status(400).json({
        success: false,
        message: "Product already in wishlist",
      });
    }

    user.wishlist.push({
      product: productId,
    });

    await user.save();

    // FIX: Populate product data before returning
    const updatedUser = await User.findById(req.user._id).populate(
      "wishlist.product",
      "name price image oldPrice discountPercentage stock category"
    );

    return res.status(200).json({
      success: true,
      message: "Product added to wishlist successfully",
      data: updatedUser.wishlist,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================================
// REMOVE FROM WISHLIST
// @route   DELETE /api/v1/wishlist/:productId
// @access  Private
// ===============================================

const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.wishlist = user.wishlist.filter(
      (item) => item.product.toString() !== productId
    );

    await user.save();

    // FIX: Populate product data before returning
    const updatedUser = await User.findById(req.user._id).populate(
      "wishlist.product",
      "name price image oldPrice discountPercentage stock category"
    );

    return res.status(200).json({
      success: true,
      message: "Product removed from wishlist successfully",
      data: updatedUser.wishlist,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Export controller
module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};
