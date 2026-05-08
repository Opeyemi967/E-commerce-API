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
// ADD TO CART
// @route   POST /api/v1/cart
// @access  Private (only logged-in users)
// ===============================================

const addToCart = async (req, res) => {
  try {
    // =========================================
    // STEP 1 → GET productId AND quantity
    // =========================================

    // These values come from Thunder Client body
    //
    // Example:
    //
    // {
    //   "productId": "67abc123...",
    //   "quantity": 2
    // }

    const { productId, quantity } = req.body;

    // =========================================
    // STEP 2 → VALIDATE INPUT
    // =========================================

    // If productId is missing,
    // we cannot know what product to add

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    // If quantity is missing OR less than 1
    // prevent invalid cart data

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be at least 1",
      });
    }

    // =========================================
    // STEP 3 → CHECK IF PRODUCT EXISTS
    // =========================================

    // Find the product inside database

    const product = await Product.findById(productId);

    // If product does not exist,
    // stop immediately

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // =========================================
    // STEP 4 → FIND LOGGED-IN USER
    // =========================================

    // req.user comes from auth middleware
    //
    // Example:
    //
    // req.user._id = currently logged-in user ID

    const user = await User.findById(req.user._id);

    // Safety check

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // =========================================
    // STEP 5 → CHECK IF PRODUCT ALREADY EXISTS
    // =========================================

    // We use find() to search inside user's cart
    //
    // If product already exists:
    // increase quantity
    //
    // If product does not exist:
    // add new cart item

    const existingItem = user.cart.find(
      (item) =>
        // item.product is ObjectId
        // convert both to string for accurate comparison

        item.product.toString() === productId,
    );

    // =========================================
    // STEP 6 → UPDATE OR PUSH
    // =========================================

    if (existingItem) {
      // Product already exists in cart

      // Example:
      // Existing quantity = 2
      // New quantity = 3
      //
      // Final = 5

      existingItem.quantity += quantity;
    } else {
      // Product does NOT exist in cart

      // Push new item into cart array

      user.cart.push({
        product: productId,
        quantity,
      });
    }

    // =========================================
    // STEP 7 → SAVE USER
    // =========================================

    // Save updated cart into MongoDB

    await user.save();

    // =========================================
    // STEP 8 → SUCCESS RESPONSE
    // =========================================

    return res.status(200).json({
      success: true,
      message: "Product added to cart successfully",

      // Return updated cart
      data: user.cart,
    });
  } catch (error) {
    // =========================================
    // STEP 9 → HANDLE SERVER ERRORS
    // =========================================

    return res.status(500).json({
      success: false,
      message: error.message,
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

    // =========================================
    // STEP 3 → CHECK IF USER EXISTS
    // =========================================

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // =========================================
    // STEP 4 → SUCCESS RESPONSE
    // =========================================

    return res.status(200).json({
      success: true,
      message: "Cart fetched successfully",

      // Return full cart data

      data: user.cart,
    });
  } catch (error) {
    // =========================================
    // STEP 5 → HANDLE SERVER ERROR
    // =========================================

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================================
// UPDATE CART QUANTITY
// @route   PUT /api/v1/cart/:productId
// @access  Private (only logged-in users)
// ===============================================

const updateCartQuantity = async (req, res) => {
  try {
    // =========================================
    // STEP 1 → GET productId FROM URL PARAMS
    // =========================================

    // Example route:
    //
    // PUT /api/v1/cart/67abc123
    //
    // req.params.productId = "67abc123"

    const { productId } = req.params;

    // =========================================
    // STEP 2 → GET quantity FROM REQUEST BODY
    // =========================================

    // Example body:
    //
    // {
    //   "quantity": 3
    // }

    const { quantity } = req.body;

    // =========================================
    // STEP 3 → VALIDATE QUANTITY
    // =========================================

    // Quantity must exist
    // and must be at least 1

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be at least 1",
      });
    }

    // =========================================
    // STEP 4 → FIND LOGGED-IN USER
    // =========================================

    // req.user._id comes from protect middleware

    const user = await User.findById(req.user._id);

    // Safety check

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // =========================================
    // STEP 5 → FIND PRODUCT INSIDE CART
    // =========================================

    // Search user's cart array
    // to find matching product

    const cartItem = user.cart.find(
      (item) => item.product.toString() === productId,
    );

    // If product is not inside cart

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }

    // =========================================
    // STEP 6 → UPDATE QUANTITY
    // =========================================

    // Example:
    //
    // Old quantity = 2
    // New quantity = 5

    cartItem.quantity = quantity;

    // =========================================
    // STEP 7 → SAVE UPDATED CART
    // =========================================

    await user.save();

    // =========================================
    // STEP 8 → SUCCESS RESPONSE
    // =========================================

    return res.status(200).json({
      success: true,
      message: "Cart quantity updated successfully",

      // Return updated cart

      data: user.cart,
    });
  } catch (error) {
    // =========================================
    // STEP 9 → HANDLE SERVER ERRORS
    // =========================================

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================================
// REMOVE PRODUCT FROM CART
// @route   DELETE /api/v1/cart/:productId
// @access  Private (only logged-in users)
// ===============================================

const removeFromCart = async (req, res) => {
  try {
    // =========================================
    // STEP 1 → GET productId FROM URL PARAMS
    // =========================================

    // Example route:
    //
    // DELETE /api/v1/cart/69fb001c2bae386b88ef78b2
    //
    // req.params.productId
    // = "69fb001c2bae386b88ef78b2"

    const { productId } = req.params;

    // =========================================
    // STEP 2 → FIND LOGGED-IN USER
    // =========================================

    // req.user._id comes from protect middleware
    //
    // This identifies the currently logged-in user

    const user = await User.findById(req.user._id);

    // Safety check

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // =========================================
    // STEP 3 → CHECK IF PRODUCT EXISTS IN CART
    // =========================================

    // Search for matching product first
    // before removing it

    const existingItem = user.cart.find(
      (item) => item.product.toString() === productId,
    );

    // If product is not inside cart

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }

    // =========================================
    // STEP 4 → REMOVE PRODUCT FROM CART
    // =========================================

    // filter() creates a new array
    // excluding the product we want to remove
    //
    // Example:
    //
    // Before:
    // [Rice, Beans, Phone]
    //
    // Remove:
    // Phone
    //
    // After:
    // [Rice, Beans]

    user.cart = user.cart.filter(
      (item) => item.product.toString() !== productId,
    );

    // =========================================
    // STEP 5 → SAVE UPDATED USER
    // =========================================

    // Save new cart into database

    await user.save();

    // =========================================
    // STEP 6 → SUCCESS RESPONSE
    // =========================================

    return res.status(200).json({
      success: true,
      message: "Product removed from cart successfully",

      // Return updated cart

      data: user.cart,
    });
  } catch (error) {
    // =========================================
    // STEP 7 → HANDLE SERVER ERROR
    // =========================================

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
