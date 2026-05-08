// Import User model
const User = require("../models/User");
// Import Product model
const Product = require("../models/Product");

// Add product to user cart
// @route   POST /api/v1/users/cart
// @access  Private (user must be logged in)
const addToCart = async (req, res) => {
  try {
    // ===============================
    // 1. GET DATA FROM REQUEST BODY
    // ===============================

    // Extract productId and quantity sent from frontend
    let { productId, quantity } = req.body;

    // ===============================
    // 2. VALIDATE QUANTITY INPUT
    // ===============================

    // Convert quantity to a number
    // If undefined, null, or invalid → default to 1
    quantity = Number(quantity) || 1;

    // Prevent invalid quantity (e.g. 0 or negative values)
    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be at least 1",
      });
    }

    // ===============================
    // 3. FIND CURRENT USER
    // ===============================

    // req.user comes from auth middleware (JWT verified)
    // It contains the logged-in user's ID
    const user = await User.findById(req.user._id);

    // If user does not exist in database
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // ===============================
    // 4. VALIDATE PRODUCT EXISTS
    // ===============================

    // Check if the product exists in database
    const product = await Product.findById(productId);

    // If product not found → stop operation
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // ===============================
    // 5. CHECK IF PRODUCT ALREADY IN CART
    // ===============================

    // Search user's cart array for the same product
    const existingItem = user.cart.find(
      (item) => item.product.toString() === productId,
    );

    // ===============================
    // 6. UPDATE OR ADD PRODUCT
    // ===============================

    if (existingItem) {
      // If product already exists in cart

      // Increase the quantity
      existingItem.quantity += quantity;
    } else {
      // If product does NOT exist in cart

      // Add new product object to cart array
      user.cart.push({
        product: productId,
        quantity,
      });
    }

    // ===============================
    // 7. SAVE UPDATED USER DATA
    // ===============================

    // Save changes (cart update) to database
    await user.save();

    // ===============================
    // 8. SEND SUCCESS RESPONSE
    // ===============================

    return res.status(200).json({
      success: true,
      message: "Product added to cart successfully",

      // Return updated cart
      data: user.cart,
    });
  } catch (error) {
    // ===============================
    // 9. HANDLE SERVER ERRORS
    // ===============================

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Remove product from cart
// @route   DELETE /api/v1/users/cart/:productId
// @access  Private
const removeFromCart = async (req, res) => {
  try {
    // 1. Get productId from URL params
    const { productId } = req.params;

    // 2. Find user
    const user = await User.findById(req.user._id);

    // If user not found
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 3. Filter out the product from cart
    user.cart = user.cart.filter(
      (item) => item.product.toString() !== productId,
    );

    // 4. Save updated cart
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Product removed from cart",
      data: user.cart,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get logged-in user profile
// @route   GET /api/v1/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    // Fetch FULL user from database (fresh data)
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("cart.product", "name price image"); // 👈 optional (very powerful)

    // If user not found
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User profile fetched successfully",
      data: user, // 👈 return FULL user object (includes cart)
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin-only test route
// @route   GET /api/v1/users/admin-test
// @access  Private/Admin
const adminTest = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: "Welcome Admin. Access granted.",
      data: {
        admin: req.user.name,
        role: req.user.role,
      },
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
  getUserProfile,
  adminTest,
  addToCart,
  removeFromCart,
};
