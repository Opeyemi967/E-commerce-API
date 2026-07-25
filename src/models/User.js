const mongoose = require("mongoose");

// ================================================================
// USER SCHEMA - NO PRE-SAVE HOOK
// ================================================================

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
    },
    role: {
      type: String,
      enum: ["customer", "admin", "super_admin"],
      default: "customer",
    },
    addresses: [
      {
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        zipCode: { type: String, required: true },
        country: { type: String, required: true },
        isDefault: { type: Boolean, default: false },
        phone: { type: String },
        label: {
          type: String,
          enum: ["Home", "Work", "Other"],
          default: "Home",
        },
      },
    ],
    resetPasswordToken: {
      type: String,
      default: null,
    },
    resetPasswordExpire: {
      type: Date,
      default: null,
    },
    cart: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
          default: 1,
        },
        selectedColor: { type: String, default: "" },
        selectedSize: { type: String, default: "" },
      },
    ],
    wishlist: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        addedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    isVerified: {
      type: Boolean,
      default: false,
    },
    phone: {
      type: String,
      default: "",
    },
    avatar: {
      type: String,
      default: "",
    },
    lastLogin: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// ================================================================
// NO PRE-SAVE HOOK - Password hashing done in controller
// ================================================================

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  const bcrypt = require("bcrypt");
  return await bcrypt.compare(enteredPassword, this.password);
};

// Reset token validation
userSchema.methods.isResetTokenValid = function () {
  return this.resetPasswordExpire && this.resetPasswordExpire > Date.now();
};

// Remove sensitive data
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  delete user.resetPasswordToken;
  delete user.resetPasswordExpire;
  delete user.__v;
  return user;
};

const User = mongoose.model("User", userSchema);
module.exports = User;
