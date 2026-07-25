// ===============================================
// CART CONTROLLER
// File: controllers/cartController.js
// ===============================================

// Import User model
// We need this because cart is stored inside User model
const User = require("../models/User");

// Import Product model
// We use this to verify that the product actually exists
const Product = require("../models/Product");

// ===============================================
// ADD TO CART - FIXED with error handling
// @route   POST /api/v1/cart
// @access  Private (only logged-in users)
// ===============================================

const addToCart = async (req, res) => {
  try {
    // =========================================
    // STEP 1 → GET productId AND quantity
    // =========================================

    const { productId, quantity, selectedColor, selectedSize } = req.body;

    // =========================================
    // STEP 2 → VALIDATE INPUT
    // =========================================

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    const finalQuantity = quantity || 1;
    if (finalQuantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be at least 1",
      });
    }

    // =========================================
    // STEP 3 → CHECK IF PRODUCT EXISTS
    // =========================================

    console.log("🔍 Looking for product:", productId);
    const product = await Product.findById(productId);

    if (!product) {
      console.log("Product not found:", productId);
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }
    console.log("Product found:", product.name);

    // =========================================
    // STEP 4 → FIND LOGGED-IN USER
    // =========================================

    console.log("Looking for user:", req.user._id);
    const user = await User.findById(req.user._id);

    if (!user) {
      console.log("User not found:", req.user._id);
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    console.log("User found:", user.email);


    // STEP 5 → CHECK IF PRODUCT ALREADY EXISTS
    const existingItem = user.cart.find(
      (item) => item.product.toString() === productId,
    );

    if (existingItem) {
      console.log("Product already in cart, updating quantity");
      existingItem.quantity += finalQuantity;
      existingItem.selectedColor =
        selectedColor || existingItem.selectedColor || "";
      existingItem.selectedSize =
        selectedSize || existingItem.selectedSize || "";
    } else {
      console.log("Adding new product to cart");
      user.cart.push({
        product: productId,
        quantity: finalQuantity,
        selectedColor: selectedColor || "",
        selectedSize: selectedSize || "",
      });
    }

  
    // STEP 6 → SAVE USER
    console.log("Saving user...");
    await user.save();
    console.log("User saved successfully");

   
    // STEP 7 → POPULATE AND RETURN
    const updatedUser = await User.findById(req.user._id).populate(
      "cart.product",
      "name price image oldPrice discountPercentage stock category",
    );

    console.log("Returning updated cart");

    return res.status(200).json({
      success: true,
      message: "Product added to cart successfully",
      data: updatedUser.cart,
    });
  } catch (error) {
    // =========================================
    // STEP 8 → HANDLE SERVER ERRORS
    // =========================================

    console.error("Add to cart error:", error);
    console.error("Error stack:", error.stack);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to add to cart",
      error: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  }
};

// ===============================================
// GET MY CART
// @route   GET /api/v1/cart
// @access  Private (only logged-in users)
// ===============================================

const getMyCart = async (req, res) => {
  try {
    // =========================================
    // STEP 1 → FIND LOGGED-IN USER
    // =========================================

    // req.user._id comes from auth middleware
    //
    // It tells us who is currently logged in

    const user = await User.findById(req.user._id)

      // =========================================
      // STEP 2 → POPULATE PRODUCT DETAILS
      // =========================================

      // populate() replaces product ID with
      // full product information from Product model
      //
      // Without populate:
      //
      // product: "67abc123..."
      //
      // With populate:
      //
      // product: {
      //   name,
      //   price,
      //   image,
      //   stock
      // }

      .populate(
        "cart.product",

        // Only fetch these fields
        // to keep response clean and fast

        "name price image stock category",
      );

    // STEP 3 → CHECK IF USER EXISTS
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // STEP 4 → SUCCESS RESPONSE
    return res.status(200).json({
      success: true,
      message: "Cart fetched successfully",

      // Return full cart data
      data: user.cart,
    });
  } catch (error) {
    // STEP 5 → HANDLE SERVER ERROR
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE CART QUANTITY
// @route   PUT /api/v1/cart/:productId
// @access  Private (only logged-in users)

// UPDATE CART QUANTITY
// @route   PUT /api/v1/cart/:productId
// @access  Private (only logged-in users)

const updateCartQuantity = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be at least 1",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const cartItem = user.cart.find(
      (item) => item.product.toString() === productId,
    );

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }

    cartItem.quantity = quantity;
    await user.save();

    // FIX: Populate product data before returning
    const updatedUser = await User.findById(req.user._id).populate(
      "cart.product",
      "name price image oldPrice discountPercentage stock category",
    );

    return res.status(200).json({
      success: true,
      message: "Cart quantity updated successfully",
      data: updatedUser.cart,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// REMOVE PRODUCT FROM CART
// @route   DELETE /api/v1/cart/:productId
// @access  Private (only logged-in users)

const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const existingItem = user.cart.find(
      (item) => item.product.toString() === productId,
    );

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }

    user.cart = user.cart.filter(
      (item) => item.product.toString() !== productId,
    );

    await user.save();

    // FIX: Populate product data before returning
    const updatedUser = await User.findById(req.user._id).populate(
      "cart.product",
      "name price image oldPrice discountPercentage stock category",
    );

    return res.status(200).json({
      success: true,
      message: "Product removed from cart successfully",
      data: updatedUser.cart,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Export function
module.exports = {
  addToCart,
  getMyCart,
  updateCartQuantity,
  removeFromCart,
};
