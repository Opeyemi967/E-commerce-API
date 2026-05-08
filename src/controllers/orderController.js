// Import mongoose to work with MongoDB
const mongoose = require("mongoose");

// Import Product model → needed to count all products
const Product = require("../models/Product");

// Import Order model → used to create new order in database
const Order = require("../models/Order");

// Import User model → used to fetch user and their cart
const User = require("../models/User");

// Create order (checkout)
// @route   POST /api/v1/orders
// @access  Private (only logged-in users can create order)
// =========================================
// CREATE ORDER WITH MONGODB TRANSACTION
// =========================================

const createOrder = async (req, res) => {
  // =========================================
  // STEP 1 → START MONGODB SESSION
  // =========================================

  // A session is like opening a protected database workspace

  // Think of it like:
  //
  // "Start recording everything I do.
  // If something fails, undo everything."

  const session = await mongoose.startSession();

  try {
    // =========================================
    // STEP 2 → START TRANSACTION
    // =========================================

    // This officially starts the transaction

    session.startTransaction();

    // =========================================
    // STEP 3 → GET USER + CART
    // =========================================

    // IMPORTANT:
    // .session(session)
    //
    // tells MongoDB:
    //
    // "This query belongs inside this transaction"

    const user = await User.findById(req.user._id)
      .populate("cart.product", "name price stock")
      .session(session);

    // If user does not exist → stop everything

    if (!user) {
      await session.abortTransaction();

      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // =========================================
    // STEP 4 → CHECK EMPTY CART
    // =========================================

    if (!user.cart || user.cart.length === 0) {
      await session.abortTransaction();

      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    // =========================================
    // STEP 5 → CONVERT CART TO ORDER ITEMS
    // =========================================

    const orderItems = user.cart.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
    }));

    // =========================================
    // STEP 6 → CALCULATE TOTAL PRICE
    // =========================================

    const totalPrice = orderItems.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0,
    );

    // =========================================
    // STEP 7 → ATOMIC STOCK REDUCTION
    // =========================================

    for (const item of orderItems) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.product,
          stock: {
            $gte: item.quantity,
          },
        },
        {
          $inc: {
            stock: -item.quantity,
          },
        },
        {
          new: true,
          session, // VERY IMPORTANT → inside transaction
        },
      );

      // If stock update fails → rollback everything

      if (!updatedProduct) {
        await session.abortTransaction();

        return res.status(400).json({
          success: false,
          message: `Not enough stock for ${item.name}`,
        });
      }
    }

    // =========================================
    // STEP 8 → CREATE ORDER
    // =========================================

    const order = await Order.create(
      [
        {
          user: user._id,
          orderItems,
          totalPrice,
        },
      ],
      {
        session,
      },
    );

    // =========================================
    // STEP 9 → CLEAR USER CART
    // =========================================

    user.cart = [];

    await user.save({ session });

    // =========================================
    // STEP 10 → COMMIT TRANSACTION
    // =========================================

    // If everything succeeds →
    // permanently save all changes

    await session.commitTransaction();

    // =========================================
    // STEP 11 → END SESSION
    // =========================================

    session.endSession();

    // =========================================
    // STEP 12 → SUCCESS RESPONSE
    // =========================================

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order[0],
    });
  } catch (error) {
    // =========================================
    // STEP 13 → IF ANY ERROR HAPPENS
    // =========================================

    // Undo EVERYTHING

    await session.abortTransaction();

    session.endSession();

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get logged-in user's orders
// @route   GET /api/v1/orders/my-orders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    // ===============================
    // 1. FIND ORDERS BY USER ID
    // ===============================

    // req.user._id comes from auth middleware
    // It identifies the currently logged-in user
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 }); // newest orders first

    // ===============================
    // 2. RETURN RESPONSE
    // ===============================

    return res.status(200).json({
      success: true,
      count: orders.length,
      message: "Orders fetched successfully",

      // Return all user orders
      data: orders,
    });
  } catch (error) {
    // ===============================
    // 3. HANDLE SERVER ERRORS
    // ===============================

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all orders (Admin only)
// @route   GET /api/v1/orders
// @access  Private/Admin
const getAllOrders = async (req, res) => {
  try {
    // ===============================
    // 1. FIND ALL ORDERS
    // ===============================

    // Fetch every order from database
    // populate("user") replaces user ID with actual user info
    const orders = await Order.find({})
      .populate("user", "name email")
      .sort({ createdAt: -1 }); // newest first

    // ===============================
    // 2. CALCULATE TOTAL SALES
    // ===============================

    // reduce() adds totalPrice from all orders
    const totalSales = orders.reduce((acc, order) => acc + order.totalPrice, 0);

    // ===============================
    // 3. RETURN RESPONSE
    // ===============================

    return res.status(200).json({
      success: true,

      // Number of all orders
      count: orders.length,

      // Total revenue from all orders
      totalSales,

      message: "All orders fetched successfully",

      // Return full orders list
      data: orders,
    });
  } catch (error) {
    // ===============================
    // 4. HANDLE SERVER ERRORS
    // ===============================

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get dashboard statistics (Admin only)
// @route   GET /api/v1/orders/dashboard/stats
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    // =========================================
    // 1. COUNT TOTAL USERS
    // =========================================

    // Count every document inside users collection
    // Example:
    // users = 15 users registered
    const totalUsers = await User.countDocuments();

    // =========================================
    // 2. COUNT TOTAL PRODUCTS
    // =========================================

    // Count every product in products collection
    // Example:
    // products = 120 clothing items
    const totalProducts = await Product.countDocuments();

    // =========================================
    // 3. GET ALL ORDERS
    // =========================================

    // Fetch all orders from database
    // We need this for:
    // - counting orders
    // - calculating revenue
    // - showing recent orders
    const orders = await Order.find({})
      .populate("user", "name email") // Replace user ID with readable info
      .sort({ createdAt: -1 }); // Newest orders first

    // =========================================
    // 4. COUNT TOTAL ORDERS
    // =========================================

    // Total number of orders in system
    const totalOrders = orders.length;

    // =========================================
    // 5. CALCULATE TOTAL REVENUE
    // =========================================

    // reduce() combines all order totals into one final amount
    // Example:
    // Order 1 = 300
    // Order 2 = 500
    // Final revenue = 800
    const totalRevenue = orders.reduce(
      // acc = accumulator (running total)
      // order = current order being processed
      (acc, order) => acc + order.totalPrice,

      // Start counting from zero
      0,
    );

    // =========================================
    // 6. GET RECENT ORDERS
    // =========================================

    // Only return latest 5 orders for dashboard quick view
    const recentOrders = orders.slice(0, 5);

    // =========================================
    // 7. RETURN SUCCESS RESPONSE
    // =========================================

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics fetched successfully",

      data: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue,
        recentOrders,
      },
    });
  } catch (error) {
    // =========================================
    // 8. HANDLE SERVER ERRORS
    // =========================================

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Mark order as paid
// @route   PUT /api/v1/orders/:id/pay
// @access  Private
const markOrderAsPaid = async (req, res) => {
  try {
    // ===============================
    // 1. FIND ORDER BY ID
    // ===============================

    // req.params.id comes from URL
    // Example: /orders/123/pay → id = 123
    const order = await Order.findById(req.params.id);

    // If order does not exist → stop
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // ===============================
    // 2. UPDATE PAYMENT STATUS
    // ===============================

    // Change payment status to true
    order.isPaid = true;

    // Save exact payment time
    // This is useful for records and future reference
    // Date.now() returns current timestamp in milliseconds
    //This is important for: accounting, refunds
    //admin tracking
    //customer support
    order.paidAt = Date.now();

    // Optional: also update order status
    order.status = "paid";

    // ===============================
    // 3. SAVE UPDATED ORDER
    // ===============================

    const updatedOrder = await order.save();

    // ===============================
    // 4. RETURN SUCCESS RESPONSE
    // ===============================

    return res.status(200).json({
      success: true,
      message: "Order marked as paid successfully",
      data: updatedOrder,
    });
  } catch (error) {
    // ===============================
    // 5. HANDLE SERVER ERRORS
    // ===============================

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Mark order as delivered
// @route   PUT /api/v1/orders/:id/deliver
// @access  Private (usually Admin)
const markOrderAsDelivered = async (req, res) => {
  try {
    // ===============================
    // 1. FIND ORDER BY ID
    // ===============================

    // Get order using ID from URL params
    const order = await Order.findById(req.params.id);

    // If order does not exist → stop
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // ===============================
    // 2. UPDATE DELIVERY STATUS
    // ===============================

    // Mark delivery as completed
    order.isDelivered = true;

    // Save exact delivery time
    order.deliveredAt = Date.now();

    // Move lifecycle forward
    order.status = "delivered";

    // ===============================
    // 3. SAVE UPDATED ORDER
    // ===============================

    const updatedOrder = await order.save();

    // ===============================
    // 4. RETURN SUCCESS RESPONSE
    // ===============================

    return res.status(200).json({
      success: true,
      message: "Order marked as delivered successfully",
      data: updatedOrder,
    });
  } catch (error) {
    // ===============================
    // 5. HANDLE SERVER ERRORS
    // ===============================

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Export function so it can be used in routes
module.exports = {
  createOrder,
  getMyOrders,
  markOrderAsPaid,
  markOrderAsDelivered,
  getAllOrders,
  getDashboardStats,
};
