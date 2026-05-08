// Import mongoose for schema and model creation
const mongoose = require("mongoose");

// Create Product Schema
const productSchema = new mongoose.Schema(
  {
    // Product name
    name: {
      type: String,

      // Product name is required
      required: [true, "Product name is required"],

      // Remove unnecessary spaces
      trim: true,
    },

    // Product description
    description: {
      type: String,

      // Description is required
      required: [true, "Product description is required"],
    },

    // Product price
    price: {
      type: Number,

      // Price is required
      required: [true, "Product price is required"],

      // Prevent negative prices
      min: 0,
    },

    // Product category
    category: {
      type: String,

      // Category is required
      required: [true, "Product category is required"],
    },

    // Product stock quantity
    stock: {
      type: Number,

      // Stock is required
      required: [true, "Product stock is required"],

      // Prevent negative stock
      min: 0,

      // Default stock value
      default: 0,
    },

    // Product main image
    image: {
      type: String,

      // Optional for now
      default: "",
    },

    // Product brand
    brand: {
      type: String,
      default: "",
    },

    // Product rating average
    rating: {
      type: Number,

      // Default rating starts at 0
      default: 0,
    },

    // Number of reviews
    numReviews: {
      type: Number,

      // Default review count
      default: 0,
    },

    // ===============================
    // REVIEWS SYSTEM (NEW 🔥)
    // ===============================

    // Array of reviews
    reviews: [
      {
        // Reference to the user who made the review
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        // Name of the user (for quick display)
        name: {
          type: String,
          required: true,
        },

        // Rating given by user (1 to 5)
        rating: {
          type: Number,
          required: true,
          min: 1,
          max: 5,
        },

        // Review comment
        comment: {
          type: String,
          required: true,
        },

        // When the review was created
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // User (admin) who created product
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,

      // Relationship to User model
      ref: "User",

      // Required for ownership tracking
      required: true,
    },
  },

  // Automatically create timestamps
  {
    timestamps: true,
  },
);

// Create Product model
const Product = mongoose.model("Product", productSchema);

// Export model
module.exports = Product;
