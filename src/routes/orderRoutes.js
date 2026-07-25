// ==============================================
// ORDER ROUTES
// ==============================================

const express = require('express');
const router = express.Router();

// Import controller functions
const {
  createOrder,
  getUserOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
} = require('../controllers/orderController');

// Import middleware
const { protect, adminOnly } = require('../middleware/authMiddleware');

// ==============================================
// ROUTES
// ==============================================

// POST /api/v1/orders - Create new order
router.post('/', protect, createOrder);

// GET /api/v1/orders - Get all user orders
router.get('/', protect, getUserOrders);

// GET /api/v1/orders/:id - Get single order
router.get('/:id', protect, getOrderById);

// PUT /api/v1/orders/:id/cancel - Cancel order
router.put('/:id/cancel', protect, cancelOrder);

// PUT /api/v1/orders/:id/status - Update order status (Admin only)
router.put('/:id/status', protect, adminOnly, updateOrderStatus);

module.exports = router;
