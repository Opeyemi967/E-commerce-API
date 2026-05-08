// Import mongoose for creating schema and model
const mongoose = require("mongoose");

// Import bcryptjs for hashing passwords before saving
const bcrypt = require("bcryptjs");

// Create User Schema
// This defines the structure of user data in MongoDB
const userSchema = new mongoose.Schema(
  {
    // Full name of the user
    name: {
      type: String,

      // Name is required for every user
      required: [true, "Name is required"],

      // Remove unnecessary spaces before/after text
      trim: true,
    },

    // User email address
    email: {
      type: String,

      // Email must exist
      required: [true, "Email is required"],

      // Prevent duplicate emails
      unique: true,

      // Remove spaces
      trim: true,

      // Convert email to lowercase for consistency
      lowercase: true,
    },

    // User password
    password: {
      type: String,

      // Password is required
      required: [true, "Password is required"],

      // Minimum password length
      minlength: 6,
    },

    // User role for authorization
    role: {
      type: String,

      // Allowed values only
      enum: ["customer", "admin", "super_admin"],

      // Default role when user registers
      default: "customer",
    },

    // ===============================
    // CART SYSTEM (NEW 🔥)
    // ===============================

    cart: [
      {
        // Reference to product
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },

        // Quantity of the product
        quantity: {
          type: Number,
          required: true,
          min: 1,
          default: 1,
        },
      },
    ],

    // Email verification status
    isVerified: {
      type: Boolean,

      // Default = false until email is verified
      default: false,
    },

    // Optional phone number
    phone: {
      type: String,
      default: "",
    },

    // Optional profile image
    avatar: {
      type: String,
      default: "",
    },
  },

  // Automatically create createdAt and updatedAt
  {
    timestamps: true,
  },
);

// Pre-save middleware
// This runs BEFORE saving user to database
userSchema.pre("save", async function (next) {
  // Only hash password if password was modified
  if (!this.isModified("password")) {
    return;
  }

  // Generate salt for stronger password hashing
  const salt = await bcrypt.genSalt(10);

  // Hash the password using bcrypt
  this.password = await bcrypt.hash(this.password, salt);
});

// Method for comparing entered password during login
userSchema.methods.matchPassword = async function (enteredPassword) {
  // Compare entered password with hashed DB password
  return await bcrypt.compare(enteredPassword, this.password);
};

// Create User model from schema
const User = mongoose.model("User", userSchema);

// Export model so controllers can use it
module.exports = User;
