// Import express → gives us routing functionality
const express = require("express");

// Create router instance → used to define endpoints
const router = express.Router();

// Import protect middleware → ensures only logged-in users can access route
const { protect, adminOnly } = require("../middleware/authMiddleware");

// Import createOrder controller → contains checkout logic
const {
  createOrder,
  getMyOrders,
  markOrderAsPaid,
  markOrderAsDelivered,
  getAllOrders,
  getDashboardStats,
} = require("../controllers/orderController");

// ===============================
// CREATE ORDER ROUTE
// ===============================

// Get all orders (admin only)
// GET /api/v1/orders
// Access: Private/Admin
// This route is defined at the end of this file because it uses adminOnly middleware
// which should be applied after protect middleware
// Define GET route at "/"
// Since this router will be mounted on "/api/v1/orders",
// final endpoint becomes:
// GET /api/v1/orders
router.get("/", protect, adminOnly, getAllOrders);

// Define GET route at "/my-orders"
// Since this router will be mounted on "/api/v1/orders",
// final endpoint becomes:
// GET /api/v1/orders/my-orders
// This route allows logged-in users to see their own orders
router.get(
  "/my-orders",

  // First middleware → verify user identity (authentication)
  protect,

  // Second → execute getMyOrders logic
  getMyOrders,
);

// Get admin dashboard statistics
// GET /api/v1/orders/dashboard/stats
// Access: Private/Admin
// This route is defined at the end of this file because it uses adminOnly middleware
// which should be applied after protect middleware
// Define GET route at "/dashboard/stats"
// Since this router will be mounted on "/api/v1/orders",
// final endpoint becomes:
// GET /api/v1/orders/dashboard/stats
router.get("/dashboard/stats", protect, adminOnly, getDashboardStats);

// Define PUT route at "/:id/pay"
// Since this router will be mounted on "/api/v1/orders",
// final endpoint becomes:
// PUT /api/v1/orders/:id/pay
// This route allows users to mark their order as paid after successful payment
router.put(
  "/:id/pay",

  // First middleware → verify user identity (authentication)
  protect,

  // Second → execute markOrderAsPaid logic
  markOrderAsPaid,
);

// Define PUT route at "/:id/deliver"
// Since this router will be mounted on "/api/v1/orders",
// final endpoint becomes:
// PUT /api/v1/orders/:id/deliver
// This route allows admins to mark an order as delivered after shipping
router.put(
  "/:id/deliver",

  // First middleware → verify user identity (authentication)
  protect,

  // Second → execute markOrderAsDelivered logic
  markOrderAsDelivered,
);

// Define POST route at "/"
// Since this router will be mounted on "/api/v1/orders",
// final endpoint becomes:
// POST /api/v1/orders
// This route allows logged-in users to create a new order (checkout)
router.post(
  "/",

  // First middleware → verify user identity (authentication)
  protect,

  // Second → execute order creation logic
  createOrder,
);

// Export router so server.js can use it
module.exports = router;
