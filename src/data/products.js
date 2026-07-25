// ================================================================
// PRODUCTS - Generated from Definitions
// ================================================================
// src/data/products.js

const productDefinitions = require("./productDefinitions");
const { getTemplate } = require("./productTemplates");
const { getProductImages, getProductImage } = require("./images");

const generateProduct = (definition) => {
  const template = getTemplate(definition.template || "tshirt");

  return {
    name: definition.name,
    description: definition.description || template.description,
    price: definition.price,
    oldPrice: definition.oldPrice || null,
    discountPercentage: definition.discount || null,
    category: template.category,
    style: definition.style,
    stock: template.stock || 30,
    images: getProductImages(definition.slug),
    image: getProductImage(definition.slug),
    brand: definition.brand,
    rating: definition.rating || template.rating || 4.5,
    numReviews: definition.reviews || template.reviews || 100,
    material: template.material || "Cotton",
    color: "Various",
  };
};

const products = productDefinitions.map(generateProduct);

console.log(`Generated ${products.length} products`);

module.exports = products;
