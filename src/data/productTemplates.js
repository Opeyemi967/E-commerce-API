// ================================================================
// PRODUCT TEMPLATES - Reusable Product Configurations
// ================================================================
// src/data/productTemplates.js

const { categories } = require("./categories");

/**
 * Product templates provide default values for common product types
 * Each template defines: description, material, category, stock, etc.
 */
const productTemplates = {
  // ================================================================
  // CASUAL WEAR TEMPLATES
  // ================================================================
  tshirt: {
    description:
      "Premium quality t-shirt with modern fit and soft comfortable fabric. Perfect for everyday wear.",
    material: "Cotton",
    category: categories.CLOTHING,
    stock: 45,
    rating: 4.5,
    reviews: 100,
  },
  jeans: {
    description:
      "Classic denim jeans with comfortable fit, durable material, and versatile style.",
    material: "Denim",
    category: categories.CLOTHING,
    stock: 25,
    rating: 4.4,
    reviews: 80,
  },
  joggers: {
    description:
      "Comfortable jogger pants with elastic waistband, tapered fit, and soft fabric.",
    material: "Cotton Blend",
    category: categories.CLOTHING,
    stock: 30,
    rating: 4.3,
    reviews: 70,
  },
  hoodie: {
    description:
      "Cozy hoodie with soft fleece lining, kangaroo pocket, and relaxed fit.",
    material: "Cotton Blend",
    category: categories.CLOTHING,
    stock: 28,
    rating: 4.6,
    reviews: 120,
  },
  jacket: {
    description:
      "Versatile jacket with premium finish, timeless design, and comfortable fit.",
    material: "Polyester Blend",
    category: categories.OUTERWEAR,
    stock: 20,
    rating: 4.7,
    reviews: 90,
  },

  // ================================================================
  // FORMAL WEAR TEMPLATES
  // ================================================================
  blazer: {
    description:
      "Premium tailored blazer with notched lapel, classic fit, and elegant finish.",
    material: "Wool",
    category: categories.CLOTHING,
    stock: 15,
    rating: 4.9,
    reviews: 150,
  },
  dressShirt: {
    description:
      "Classic dress shirt with spread collar, adjustable cuffs, and refined look.",
    material: "Cotton",
    category: categories.CLOTHING,
    stock: 30,
    rating: 4.7,
    reviews: 100,
  },
  dressPants: {
    description:
      "Modern fit dress pants with flat front, professional tailoring, and comfortable fabric.",
    material: "Polyester",
    category: categories.CLOTHING,
    stock: 22,
    rating: 4.5,
    reviews: 80,
  },
  formalShoes: {
    description:
      "Premium formal shoes with polished leather, classic design, and cushioned comfort.",
    material: "Leather",
    category: categories.FOOTWEAR,
    stock: 18,
    rating: 4.8,
    reviews: 120,
  },

  // ================================================================
  // PARTY WEAR TEMPLATES
  // ================================================================
  partyBlazer: {
    description:
      "Eye-catching party blazer with bold design, satin lapel, and fitted silhouette.",
    material: "Sequin",
    category: categories.CLOTHING,
    stock: 12,
    rating: 4.8,
    reviews: 130,
  },
  partyShirt: {
    description:
      "Bold printed shirt with artistic pattern, relaxed fit, and vibrant design.",
    material: "Polyester",
    category: categories.CLOTHING,
    stock: 20,
    rating: 4.3,
    reviews: 70,
  },
  partyAccessory: {
    description:
      "Stylish accessory with bold design, premium finish, and eye-catching details.",
    material: "Metal",
    category: categories.ACCESSORIES,
    stock: 25,
    rating: 4.5,
    reviews: 80,
  },

  // ================================================================
  // GYM WEAR TEMPLATES
  // ================================================================
  gymTop: {
    description:
      "Performance top with moisture-wicking fabric, supportive fit, and breathable design.",
    material: "Polyester",
    category: categories.CLOTHING,
    stock: 30,
    rating: 4.7,
    reviews: 110,
  },
  gymBottom: {
    description:
      "Performance bottom with quick-dry fabric, comfortable fit, and flexible design.",
    material: "Polyester",
    category: categories.CLOTHING,
    stock: 30,
    rating: 4.5,
    reviews: 90,
  },
  gymAccessory: {
    description:
      "Durable gym accessory with reinforced construction and practical design.",
    material: "Synthetic",
    category: categories.ACCESSORIES,
    stock: 25,
    rating: 4.4,
    reviews: 70,
  },
  runningShoes: {
    description:
      "Performance running shoes with responsive cushioning, breathable upper, and durable sole.",
    material: "Mesh",
    category: categories.FOOTWEAR,
    stock: 18,
    rating: 4.8,
    reviews: 160,
  },
};

// ================================================================
// HELPER: Get template by type
// ================================================================

const getTemplate = (type) => {
  return productTemplates[type] || productTemplates.tshirt;
};

module.exports = {
  productTemplates,
  getTemplate,
};
