// ================================================================
// CATEGORIES & STYLES - Single Source of Truth
// ================================================================
// src/data/categories.js

const categories = {
  CLOTHING: "Clothing",
  OUTERWEAR: "Outerwear",
  FOOTWEAR: "Footwear",
  ACCESSORIES: "Accessories",
  BAGS: "Bags",
  ELECTRONICS: "Electronics",
};

const styles = {
  CASUAL: "Casual",
  FORMAL: "Formal",
  PARTY: "Party",
  GYM: "Gym",
};

// Helper functions
const getCategory = (key) => categories[key] || key;
const getStyle = (key) => styles[key] || key;

module.exports = {
  categories,
  styles,
  getCategory,
  getStyle,
};
