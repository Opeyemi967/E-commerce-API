// ===============================================
// PAYMENT CONTROLLER - COMPLETE FIXED VERSION
// ===============================================

const axios = require("axios");
const crypto = require("crypto");
const Order = require("../models/Order");

// ===============================================
// INITIALIZE PAYMENT
// ===============================================

const initializePayment = async (req, res) => {
  try {
    const orderId = req.params.orderId || req.body.orderId;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required",
      });
    }

    console.log("📦 Payment initialization for order:", orderId);

    const order = await Order.findById(orderId).populate("user", "email name");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.isPaid) {
      return res.status(400).json({
        success: false,
        message: "Order already paid",
      });
    }

    if (!process.env.PAYSTACK_SECRET_KEY) {
      console.error("❌ PAYSTACK_SECRET_KEY is not set in .env");
      return res.status(500).json({
        success: false,
        message: "Payment service is not configured",
      });
    }

    console.log("💰 Order total:", order.total);
    console.log(
      "💰 Amount to send to PayStack:",
      Math.round(order.total * 100),
    );

    if (!order.total || order.total <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order total amount",
      });
    }

    const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
    const PAYSTACK_BASE_URL = "https://api.paystack.co";

    const userEmail = order.user?.email || order.shippingAddress?.email;

    if (!userEmail) {
      return res.status(400).json({
        success: false,
        message: "Customer email is required",
      });
    }

    // ✅ Generate unique reference
    const reference = `order_${order._id}_${Date.now()}`;

    // ✅ FRONTEND URL - MUST be EXACTLY this format (NO trailing slash)
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const callbackUrl = `${frontendUrl}/payment/verify`;

    console.log("🔗 Callback URL:", callbackUrl);
    console.log("📝 Reference:", reference);

    // ✅ Make the Paystack API call
    const response = await axios({
      method: "post",
      url: `${PAYSTACK_BASE_URL}/transaction/initialize`,
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      data: {
        amount: Math.round(order.total * 100),
        email: userEmail,
        reference: reference,
        callback_url: callbackUrl,
        metadata: {
          orderId: order._id.toString(),
          custom_fields: [
            {
              display_name: "Order ID",
              variable_name: "order_id",
              value: order._id.toString(),
            },
          ],
        },
      },
    });

    // ✅ Log the full response for debugging
    console.log("✅ Paystack Response:", {
      status: response.status,
      data: response.data,
    });

    // ✅ Save payment reference to order
    order.paymentReference = response.data.data.reference;
    await order.save();

    console.log("✅ Payment initialized successfully");
    console.log("🔗 Authorization URL:", response.data.data.authorization_url);

    return res.status(200).json({
      success: true,
      data: {
        authorization_url: response.data.data.authorization_url,
        reference: response.data.data.reference,
      },
    });
  } catch (error) {
    console.error(
      "❌ Payment initialization error:",
      error.response?.data || error.message,
    );
    return res.status(500).json({
      success: false,
      message: error.response?.data?.message || "Failed to initialize payment",
    });
  }
};

// ===============================================
// VERIFY PAYMENT
// ===============================================

const verifyPayment = async (req, res) => {
  try {
    const { reference } = req.params;

    console.log("🔍 Verifying payment reference:", reference);

    if (!reference) {
      return res.status(400).json({
        success: false,
        message: "Payment reference is required",
      });
    }

    const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
    const PAYSTACK_BASE_URL = "https://api.paystack.co";

    const response = await axios.get(
      `${PAYSTACK_BASE_URL}/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    const paymentData = response.data.data;
    console.log("✅ Paystack verification response:", paymentData.status);

    if (paymentData.status !== "success") {
      return res.status(400).json({
        success: false,
        message: "Payment not successful",
        status: paymentData.status,
      });
    }

    // ✅ Find order by paymentReference
    let order = await Order.findOne({ paymentReference: reference });

    if (!order) {
      const referenceParts = reference.split("_");
      const orderId = referenceParts[1];
      if (orderId) {
        order = await Order.findById(orderId);
      }
    }

    if (!order) {
      console.error("❌ Order not found for reference:", reference);
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.isPaid) {
      return res.status(200).json({
        success: true,
        message: "Order already marked as paid",
        data: order,
        orderId: order._id,
      });
    }

    // ✅ Update order
    order.isPaid = true;
    order.paidAt = Date.now();
    order.paymentStatus = "paid";
    order.orderStatus = "processing";
    order.paymentReference = reference;
    await order.save();

    console.log("✅ Payment verified successfully for order:", order._id);

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      data: order,
      orderId: order._id,
    });
  } catch (error) {
    console.error("❌ Verification error:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================================
// PAYSTACK WEBHOOK
// ===============================================

const paystackWebhook = async (req, res) => {
  try {
    const hash = crypto
      .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY)
      .update(JSON.stringify(req.body))
      .digest("hex");

    if (hash !== req.headers["x-paystack-signature"]) {
      return res.status(401).json({
        success: false,
        message: "Invalid webhook signature",
      });
    }

    const event = req.body.event;
    const paymentData = req.body.data;

    if (event !== "charge.success") {
      return res.status(200).json({
        success: true,
        message: "Event ignored",
      });
    }

    const reference = paymentData.reference;

    let order = await Order.findOne({ paymentReference: reference });

    if (!order) {
      const orderId = paymentData.metadata?.orderId;
      if (orderId) {
        order = await Order.findById(orderId);
      }
    }

    if (!order) {
      console.error("❌ Order not found for reference:", reference);
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.isPaid) {
      return res.status(200).json({
        success: true,
        message: "Order already updated",
      });
    }

    order.isPaid = true;
    order.paidAt = Date.now();
    order.paymentStatus = "paid";
    order.orderStatus = "processing";
    order.paymentReference = reference;
    await order.save();

    console.log("✅ Webhook processed successfully for order:", order._id);

    return res.status(200).json({
      success: true,
      message: "Webhook processed successfully",
    });
  } catch (error) {
    console.error("❌ Webhook error:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  initializePayment,
  verifyPayment,
  paystackWebhook,
};
