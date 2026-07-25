// ==============================================
// ORDER CONTROLLER
// ==============================================

const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");

// ==============================================
// GENERATE ORDER NUMBER
// ==============================================
const generateOrderNumber = () => {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0");
  return `ORD-${year}-${random}`;
};

// ==============================================
// CREATE ORDER
// ==============================================
const createOrder = async (req, res) => {
  try {
    const {
      items,
      shippingAddress,
      paymentMethod,
      subtotal,
      discount,
      deliveryFee,
      total,
      promoCode,
      promoDiscount,
      notes,
    } = req.body;

    // Validate items
    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No items in order",
      });
    }

    // Get user
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Create order
    const order = new Order({
      user: req.user._id,
      orderNumber: generateOrderNumber(), // ADD THIS LINE
      items,
      shippingAddress,
      paymentMethod,
      subtotal,
      discount,
      deliveryFee,
      total,
      promoCode: promoCode || null,
      promoDiscount: promoDiscount || 0,
      notes: notes || "",
      orderStatus: "pending",
      paymentStatus: "pending",
    });

    // Save order
    await order.save();

    // Clear user's cart after order
    user.cart = [];
    await user.save();

    // Return success
    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    console.error("Create order error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to create order",
    });
  }
};

// ==============================================
// GET USER ORDERS
// ==============================================
const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch orders",
    });
  }
};

// ==============================================
// GET SINGLE ORDER
// ==============================================
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch order",
    });
  }
};

// ==============================================
// UPDATE ORDER STATUS (Admin Only)
// ==============================================
const updateOrderStatus = async (req, res) => {
  try {
    const { status, trackingNumber, estimatedDelivery } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    order.orderStatus = status || order.orderStatus;
    order.trackingNumber = trackingNumber || order.trackingNumber;
    order.estimatedDelivery = estimatedDelivery || order.estimatedDelivery;

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order status updated",
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to update order",
    });
  }
};

// ==============================================
// CANCEL ORDER
// ==============================================
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.orderStatus === "shipped" || order.orderStatus === "delivered") {
      return res.status(400).json({
        success: false,
        message: "Cannot cancel order that has been shipped",
      });
    }

    order.orderStatus = "cancelled";
    await order.save();

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to cancel order",
    });
  }
};

// ==============================================
// EXPORT
// ==============================================
module.exports = {
  createOrder,
  getUserOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
};
