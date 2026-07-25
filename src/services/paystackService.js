// ==============================================
// PAYSTACK SERVICE
// ==============================================

const axios = require("axios");
require("dotenv").config();

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
const PAYSTACK_BASE_URL = "https://api.paystack.co";

const paystackService = {
  // Initialize Payment
  initializePayment: async (email, amount, metadata = {}) => {
    try {
      const response = await axios.post(
        `${PAYSTACK_BASE_URL}/transaction/initialize`,
        {
          email,
          amount: amount * 100, // PayStack uses kobo (cents)
          metadata,
          callback_url: `${process.env.FRONTEND_URL}/payment/verify`,
        },
        {
          headers: {
            Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
            "Content-Type": "application/json",
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error(
        "PayStack initialize error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  // Verify Payment
  verifyPayment: async (reference) => {
    try {
      const response = await axios.get(
        `${PAYSTACK_BASE_URL}/transaction/verify/${reference}`,
        {
          headers: {
            Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error(
        "PayStack verify error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  // Handle Webhook
  handleWebhook: (payload, signature) => {
    const crypto = require("crypto");
    const hash = crypto
      .createHmac("sha512", process.env.PAYSTACK_WEBHOOK_SECRET)
      .update(JSON.stringify(payload))
      .digest("hex");

    if (hash !== signature) {
      throw new Error("Invalid webhook signature");
    }

    return payload;
  },
};

module.exports = paystackService;
