// ================================================================
// CLOUDINARY CONFIGURATION
// ================================================================
// src/config/cloudinary.js

const cloudinary = require("cloudinary").v2;
require("dotenv").config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Base URL for images
const CLOUDINARY_BASE = `https://res.cloudinary.com/${process.env.CLOUDINARY_NAME}/image/upload/v1/shopco/products`;

module.exports = {
  cloudinary,
  CLOUDINARY_BASE,
};
