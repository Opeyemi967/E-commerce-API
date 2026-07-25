// ==============================================
// ADMIN ORDER ROUTES
// ==============================================

const express = require("express");
const router = express.Router();
const {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  updatePaymentStatus,
  deleteOrder,
  getOrderStats,
} = require("../controllers/adminOrderController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// All routes require authentication AND admin role
router.use(protect);
router.use(adminOnly);

// GET /api/v1/admin/orders/stats - Order statistics
router.get("/stats", getOrderStats);

// GET /api/v1/admin/orders - Get all orders
router.get("/", getAllOrders);

// GET /api/v1/admin/orders/:id - Get single order
router.get("/:id", getOrderById);

// PUT /api/v1/admin/orders/:id/status - Update order status
router.put("/:id/status", updateOrderStatus);

// PUT /api/v1/admin/orders/:id/payment - Update payment status
router.put("/:id/payment", updatePaymentStatus);

// DELETE /api/v1/admin/orders/:id - Delete order
router.delete("/:id", deleteOrder);

module.exports = router;
