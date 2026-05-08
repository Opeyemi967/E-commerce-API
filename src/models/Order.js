const mongoose = require("mongoose");

// Create Order Schema
const orderSchema = new mongoose.Schema(
  {
    // User who placed the order
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // List of products in the order
    orderItems: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },

        name: {
          type: String,
          required: true,
        },

        price: {
          type: Number,
          required: true,
        },

        quantity: {
          type: Number,
          required: true,
        },
      },
    ],

    // Total price of all items
    totalPrice: {
      type: Number,
      required: true,
      default: 0,
    },

    // Order status
    status: {
      type: String,
      enum: ["pending", "paid", "shipped", "delivered"],
      default: "pending",
    },

    // Payment status
    isPaid: {
      type: Boolean,
      default: false,
    },

    paidAt: {
      type: Date,
    },

    // Delivery status
    isDelivered: {
      type: Boolean,

      // Default = not delivered yet
      default: false,
    },

    // Delivery completion time
    deliveredAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

// Create model
const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
