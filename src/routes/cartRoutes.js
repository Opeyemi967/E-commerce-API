// Import express
// We need express Router to create route endpoints

const express = require("express");

// Create router object
// This helps us organize all cart routes separately

const router = express.Router();

// ===============================================
// IMPORT CONTROLLERS
// ===============================================

// We are now importing BOTH:
//
// 1. addToCart   → POST /api/v1/cart
// 2. getMyCart   → GET  /api/v1/cart
// 3. updateCartQuantity → PUT  /api/v1/cart/:productId

const {
  addToCart,
  getMyCart,
  updateCartQuantity,
  removeFromCart,
} = require("../controllers/cartController");

// ===============================================
// IMPORT AUTH MIDDLEWARE
// ===============================================

// protect middleware checks:
//
// Is user logged in?
//
// If NO → block access
//
// If YES → allow request

const { protect } = require("../middleware/authMiddleware");

// ===============================================
// CART ROUTES
// ===============================================

// .route("/") helps us use:
//
// GET
// POST
//
// on the SAME route:
//
// /api/v1/cart

router
  .route("/")

  // =========================================
  // GET /api/v1/cart
  // =========================================

  // This route helps frontend fetch
  // the current logged-in user's cart

  .get(
    // Step 1 → verify JWT token
    protect,

    // Step 2 → run get cart controller
    getMyCart,
  )

  // =========================================
  // POST /api/v1/cart
  // =========================================

  // This route helps user add product
  // into their cart

  .post(
    // Step 1 → verify JWT token
    protect,

    // Step 2 → run add to cart controller
    addToCart,
  );

// ===============================================
// UPDATE CART QUANTITY ROUTE
// ===============================================

// PUT /api/v1/cart/:productId
//
// This route updates quantity of a specific
// product already inside the cart

router.put(
  "/:productId",

  // Step 1 → verify logged-in user
  protect,

  // Step 2 → run update controller
  updateCartQuantity,
);

// ===============================================
// PRODUCT-SPECIFIC CART ROUTES
// ===============================================

// PUT    → Update quantity
// DELETE → Remove product

router
  .route("/:productId")

  // =========================================
  // PUT /api/v1/cart/:productId
  // =========================================

  .put(
    // Step 1 → verify logged-in user
    protect,

    // Step 2 → update quantity
    updateCartQuantity,
  )

  // =========================================
  // DELETE /api/v1/cart/:productId
  // =========================================

  .delete(
    // Step 1 → verify logged-in user
    protect,

    // Step 2 → remove item from cart
    removeFromCart,
  );

// ===============================================
// EXPORT ROUTER
// ===============================================

// This allows server.js to use this file

module.exports = router;
