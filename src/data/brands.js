// ================================================================
// BRANDS - Single Source of Truth
// ================================================================
// src/data/brands.js

const brands = {
  // Casual Wear
  ZARA: "Zara",
  LEVI: "Levi's",
  NIKE: "Nike",
  CHAMPION: "Champion",
  HM: "H&M",
  PUMA: "Puma",
  TOMMY: "Tommy Hilfiger",
  RALPH: "Ralph Lauren",
  CALVIN: "Calvin Klein",
  HERSHEL: "Herschel",
  NEW_BALANCE: "New Balance",

  // Formal Wear
  GUCCI: "Gucci",
  HUGO_BOSS: "Hugo Boss",
  CLARKS: "Clarks",
  FOSSIL: "Fossil",

  // Gym Wear
  UNDER_ARMOUR: "Under Armour",
  REEBOK: "Reebok",
  ADIDAS: "Adidas",
  THE_NORTH_FACE: "The North Face",
  BURBERRY: "Burberry",
  PATAGONIA: "Patagonia",
  COLUMBIA: "Columbia",
  CARHARTT: "Carhartt",
  APPLE: "Apple",
  SONY: "Sony",
};

// Get brand name by key
const getBrand = (key) => brands[key] || key;

module.exports = { brands, getBrand };
