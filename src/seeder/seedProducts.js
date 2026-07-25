// ================================================================
// SEED PRODUCTS - PROFESSIONAL
// ================================================================
// src/seeder/seedProducts.js

const mongoose = require("mongoose");
const Product = require("../models/Product");
const User = require("../models/User");
const products = require("./products");
const bcrypt = require("bcryptjs");
require("dotenv").config();

// ================================================================
// SEED PRODUCTS
// ================================================================

const seedProducts = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Get or create admin
    const admin = await getOrCreateAdmin();
    console.log(`Using admin: ${admin.email} (${admin._id})`);

    // Add createdBy to each product
    const productsWithAdmin = products.map((product) => ({
      ...product,
      createdBy: admin._id,
    }));

    // Delete existing products
    const deleted = await Product.deleteMany({});
    console.log(`Deleted ${deleted.deletedCount} existing products`);

    // Insert new products
    const inserted = await Product.insertMany(productsWithAdmin);
    console.log(`Imported ${inserted.length} products`);

    // Disconnect
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");

    process.exit(0);
  } catch (error) {
    console.error("Error seeding products:", error);
    process.exit(1);
  }
};

seedProducts();
