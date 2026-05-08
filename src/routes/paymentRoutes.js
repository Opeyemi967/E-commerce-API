// ===============================================
// PAYMENT ROUTES
// File: routes/paymentRoutes.js
// ===============================================

// Import express

const express = require("express");

// Create router

const router = express.Router();

// ===============================================
// IMPORT CONTROLLER
// ===============================================

// Import initialize payment controller

const {
  initializePayment,
  verifyPayment,
  paystackWebhook,
} = require("../controllers/paymentController");

// ===============================================
// IMPORT AUTH MIDDLEWARE
// ===============================================

// Only logged-in users should pay

const { protect } = require("../middleware/authMiddleware");

// ===============================================
// INITIALIZE PAYMENT ROUTE
// ===============================================

// POST /api/v1/payment/initialize/:orderId
//
// Example:
//
// /api/v1/payment/initialize/69fdf0540f8f0870ebbd5d97

router.post(
  "/initialize/:orderId",

  // Step 1 → Verify logged-in user
  protect,

  // Step 2 → Run payment controller
  initializePayment,
);

// ===============================================
// VERIFY PAYMENT ROUTE
// ===============================================

// GET /api/v1/payment/verify/:reference
//
// Example:
//
// /api/v1/payment/verify/order_123456

router.get(
  "/verify/:reference",

  // Step 1 → Verify logged-in user
  protect,

  // Step 2 → Run payment controller
  verifyPayment,
);

// ===============================================
// PAYSTACK WEBHOOK ROUTE
// ===============================================

// POST /api/v1/payment/webhook
//
// Called by Paystack server

router.post(
  "/webhook",

  // No authentication needed for webhook
  // (Paystack server calls this)

  paystackWebhook,
);

// ===============================================
// EXPORT ROUTER
// ===============================================

module.exports = router;
