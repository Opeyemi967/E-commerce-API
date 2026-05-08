// ===============================================
// PAYMENT CONTROLLER
// File: controllers/paymentController.js
// ===============================================

// Import axios
// We use axios to call Paystack API

const axios = require("axios");

// Import Order model
// We need this to fetch the order details

const Order = require("../models/Order");

// ===============================================
// INITIALIZE PAYMENT
// @route   POST /api/v1/payment/initialize/:orderId
// @access  Private
// ===============================================

const initializePayment = async (req, res) => {
  try {
    // =========================================
    // STEP 1 → GET ORDER ID FROM URL PARAMS
    // =========================================

    // Example:
    //
    // POST /api/v1/payment/initialize/12345
    //
    // req.params.orderId = "12345"

    const { orderId } = req.params;

    // =========================================
    // STEP 2 → FIND ORDER IN DATABASE
    // =========================================

    const order = await Order.findById(orderId).populate("user", "email name");

    // If order does not exist

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // =========================================
    // STEP 3 → PREVENT DOUBLE PAYMENT
    // =========================================

    // If order is already paid,
    // do not allow payment again

    if (order.isPaid) {
      return res.status(400).json({
        success: false,
        message: "Order already paid",
      });
    }

    // =========================================
    // STEP 4 → CALL PAYSTACK API
    // =========================================

    // We send payment initialization request
    // to Paystack servers

    const response = await axios.post(
      "https://api.paystack.co/transaction/initialize",

      {
        // Customer email

        email: order.user.email,

        // Paystack expects amount in KOBO
        //
        // Example:
        //
        // ₦5000 → 500000

        amount: order.totalPrice * 100,

        // Unique reference for payment tracking

        reference: `order_${order._id}_${Date.now()}`,
      },

      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,

          "Content-Type": "application/json",
        },
      },
    );

    // =========================================
    // STEP 5 → SEND SUCCESS RESPONSE
    // =========================================

    return res.status(200).json({
      success: true,
      message: "Payment initialized successfully",

      // Paystack response

      data: response.data.data,
    });
  } catch (error) {
    // =========================================
    // STEP 6 → HANDLE SERVER ERRORS
    // =========================================

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================================
// PAYSTACK WEBHOOK HANDLER
// @route   POST /api/v1/payment/webhook
// @access  Public (Paystack server calls this)
// ===============================================

const paystackWebhook = async (req, res) => {
  try {
    // =========================================
    // STEP 1 → GET EVENT DATA FROM PAYSTACK
    // =========================================

    // Paystack sends data like:
    //
    // {
    //   event: "charge.success",
    //   data: {
    //     reference: "order_xxxxx",
    //     status: "success"
    //   }
    // }

    const event = req.body.event;

    const paymentData = req.body.data;

    // =========================================
    // STEP 2 → ONLY HANDLE SUCCESSFUL PAYMENT
    // =========================================

    // We only care about:
    //
    // event = "charge.success"
    //
    // because that means payment succeeded

    if (event !== "charge.success") {
      return res.status(200).json({
        success: true,
        message: "Event ignored",
      });
    }

    // =========================================
    // STEP 3 → GET PAYMENT REFERENCE
    // =========================================

    // Example:
    //
    // reference:
    // order_69fdf0540f8f0870ebbd5d97_1778252431875

    const reference = paymentData.reference;

    // =========================================
    // STEP 4 → EXTRACT ORDER ID
    // =========================================

    // Our format:
    //
    // order_ORDERID_timestamp

    const referenceParts = reference.split("_");

    const orderId = referenceParts[1];

    // =========================================
    // STEP 5 → FIND ORDER
    // =========================================

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // =========================================
    // STEP 6 → PREVENT DOUBLE PAYMENT UPDATE
    // =========================================

    // If already paid,
    // do nothing

    if (order.isPaid) {
      return res.status(200).json({
        success: true,
        message: "Order already updated",
      });
    }

    // =========================================
    // STEP 7 → UPDATE ORDER PAYMENT STATUS
    // =========================================

    order.isPaid = true;

    order.paidAt = Date.now();

    order.status = "paid";

    order.paymentReference = reference;

    await order.save();

    // =========================================
    // STEP 8 → SUCCESS RESPONSE TO PAYSTACK
    // =========================================

    // VERY IMPORTANT:
    //
    // Always return 200
    //
    // so Paystack knows webhook succeeded

    return res.status(200).json({
      success: true,
      message: "Webhook processed successfully",
    });
  } catch (error) {
    // =========================================
    // STEP 9 → HANDLE SERVER ERROR
    // =========================================

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================================
// VERIFY PAYMENT
// @route   GET /api/v1/payment/verify/:reference
// @access  Private
// ===============================================

const verifyPayment = async (req, res) => {
  try {
    // =========================================
    // STEP 1 → GET PAYMENT REFERENCE FROM URL
    // =========================================

    // Example:
    //
    // GET /api/v1/payment/verify/order_123456
    //
    // req.params.reference
    // = "order_123456"

    const { reference } = req.params;

    // =========================================
    // STEP 2 → CALL PAYSTACK VERIFY API
    // =========================================

    // We ask Paystack directly:
    //
    // "Did this payment actually succeed?"
    //
    // Never trust frontend success alone

    const response = await axios.get(
      `https://api.paystack.co/transaction/verify/${reference}`,

      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      },
    );

    // =========================================
    // STEP 3 → CHECK PAYMENT STATUS
    // =========================================

    // Paystack returns:
    //
    // status = "success"
    //
    // if payment was completed

    const paymentData = response.data.data;

    if (paymentData.status !== "success") {
      return res.status(400).json({
        success: false,
        message: "Payment not successful",
      });
    }

    // =========================================
    // STEP 4 → EXTRACT ORDER ID FROM REFERENCE
    // =========================================

    // Our reference format was:
    //
    // order_ORDERID_timestamp
    //
    // Example:
    //
    // order_69fdf0540f8f0870ebbd5d97_1778252431875
    //
    // We split it to get the real order ID

    const referenceParts = reference.split("_");

    const orderId = referenceParts[1];

    // =========================================
    // STEP 5 → FIND ORDER
    // =========================================

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // =========================================
    // STEP 6 → PREVENT DOUBLE VERIFICATION
    // =========================================

    if (order.isPaid) {
      return res.status(400).json({
        success: false,
        message: "Order already marked as paid",
      });
    }

    // =========================================
    // STEP 7 → UPDATE ORDER PAYMENT STATUS
    // =========================================

    order.isPaid = true;

    // Save payment time

    order.paidAt = Date.now();

    // Update order lifecycle

    order.status = "paid";

    // Save payment reference for records

    order.paymentReference = reference;

    await order.save();

    // =========================================
    // STEP 8 → SUCCESS RESPONSE
    // =========================================

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",

      data: order,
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
// Export controller

module.exports = {
  initializePayment,
  verifyPayment,
  paystackWebhook,
};
