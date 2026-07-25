// ================================================================
// CREATE ADMIN USER
// ================================================================
// src/seeder/createAdmin.js

const mongoose = require("mongoose");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: "admin" });
    if (existingAdmin) {
      console.log("Admin already exists:", existingAdmin.email);
      process.exit(0);
    }

    // Create admin
    const admin = new User({
      name: "Admin",
      email: "admin@shopco.com",
      password: "Admin123!",
      role: "admin",
      isVerified: true,
    });

    await admin.save();
    console.log("Admin created successfully!");
    console.log(`Email: admin@shopco.com`);
    console.log(`Password: Admin123!`);
    console.log(`User ID: ${admin._id}`);

    process.exit(0);
  } catch (error) {
    console.error("Error creating admin:", error);
    process.exit(1);
  }
};

createAdmin();
