// ===============================================
// PAYMENT ROUTES - FIXED
// File: routes/paymentRoutes.js
// ===============================================

const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  initializePayment,
  verifyPayment,
  paystackWebhook,
} = require("../controllers/paymentController");

// ===============================================
// INITIALIZE PAYMENT ROUTE - FIXED
// ===============================================

// POST /api/v1/payments/initialize
// Body: { orderId: "..." }
router.post("/initialize", protect, initializePayment);

// ===============================================
// VERIFY PAYMENT ROUTE
// ===============================================

// GET /api/v1/payments/verify/:reference
router.get("/verify/:reference", protect, verifyPayment);

// ===============================================
// PAYSTACK WEBHOOK ROUTE
// ===============================================

// POST /api/v1/payments/webhook
router.post("/webhook", paystackWebhook);

module.exports = router;
