// ================================================================
// PRODUCT CONTROLLER - COMPLETE WITH ERROR HANDLING
// ================================================================

const Product = require("../models/Product");
const asyncHandler = require("../middleware/asyncHandler");

// ================================================================
// CREATE PRODUCT
// ================================================================

const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    price,
    category,
    stock,
    image,
    brand,
    style,
    images,
  } = req.body;

  // ✅ Validate required fields
  if (!name || !description || !price || !category || stock === undefined) {
    return res.status(400).json({
      success: false,
      message: "Please provide name, description, price, category, and stock",
    });
  }

  const product = await Product.create({
    name,
    description,
    price,
    category,
    stock,
    image,
    images,
    brand,
    style,
    createdBy: req.user._id,
  });

  return res.status(201).json({
    success: true,
    message: "Product created successfully",
    data: product,
  });
});

// ================================================================
// CREATE PRODUCT REVIEW
// ================================================================

const createProductReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;

  // ✅ Validate rating
  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({
      success: false,
      message: "Please provide a rating between 1 and 5",
    });
  }

  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  const alreadyReviewed = product.reviews.find(
    (review) => review.user.toString() === req.user._id.toString(),
  );

  if (alreadyReviewed) {
    return res.status(400).json({
      success: false,
      message: "You have already reviewed this product",
    });
  }

  const review = {
    user: req.user._id,
    name: req.user.name,
    rating: Number(rating),
    comment,
  };

  product.reviews.push(review);
  product.numReviews = product.reviews.length;
  product.rating =
    product.reviews.reduce((acc, item) => acc + item.rating, 0) /
    product.reviews.length;

  await product.save();

  return res.status(201).json({
    success: true,
    message: "Review added successfully",
  });
});

// ================================================================
// GET TOP SELLING PRODUCTS - ✅ FIXED
// ================================================================

const getTopSellingProducts = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 4;

  // ✅ Validate limit
  if (limit < 1 || limit > 100) {
    return res.status(400).json({
      success: false,
      message: "Limit must be between 1 and 100",
    });
  }

  const topProducts = await Product.find({})
    .sort({ rating: -1, numReviews: -1 })
    .limit(limit)
    .select(
      "name price image rating numReviews slug discountPercentage colors sizes",
    );

  // ✅ Check if products exist
  if (!topProducts || topProducts.length === 0) {
    return res.status(404).json({
      success: false,
      message: "No top selling products found",
    });
  }

  return res.status(200).json({
    success: true,
    data: topProducts,
    meta: {
      count: topProducts.length,
      limit: limit,
      timestamp: new Date().toISOString(),
    },
  });
});

// ================================================================
// GET ALL PRODUCTS
// ================================================================

const getProducts = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 12;
  const keyword = req.query.keyword || "";
  const category = req.query.category || "";
  const style = req.query.style || "";
  const sort = req.query.sort || "newest";

  const filter = {};

  if (keyword) {
    filter.name = {
      $regex: keyword,
      $options: "i",
    };
  }

  if (category) {
    filter.category = category;
  }

  if (style) {
    filter.style = { $regex: new RegExp(`^${style}$`, "i") };
  }

  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) {
      filter.price.$gte = Number(req.query.minPrice);
    }
    if (req.query.maxPrice) {
      filter.price.$lte = Number(req.query.maxPrice);
    }
  }

  let sortOption = { createdAt: -1 };

  if (sort === "price_asc") {
    sortOption = { price: 1 };
  } else if (sort === "price_desc") {
    sortOption = { price: -1 };
  }

  const skip = (page - 1) * limit;
  const products = await Product.find(filter)
    .sort(sortOption)
    .skip(skip)
    .limit(limit);
  const totalProducts = await Product.countDocuments(filter);

  return res.status(200).json({
    success: true,
    page,
    totalPages: Math.ceil(totalProducts / limit),
    totalProducts,
    count: products.length,
    message: "Products fetched successfully",
    data: products,
  });
});

// ================================================================
// GET SINGLE PRODUCT
// ================================================================

const getSingleProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Product fetched successfully",
    data: product,
  });
});

// ================================================================
// UPDATE PRODUCT
// ================================================================

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  product.name = req.body.name || product.name;
  product.description = req.body.description || product.description;
  product.price = req.body.price || product.price;
  product.category = req.body.category || product.category;
  product.stock = req.body.stock ?? product.stock;
  product.image = req.body.image || product.image;
  product.images = req.body.images || product.images;
  product.style = req.body.style || product.style;
  product.brand = req.body.brand || product.brand;

  const updatedProduct = await product.save();

  return res.status(200).json({
    success: true,
    message: "Product updated successfully",
    data: updatedProduct,
  });
});

// ================================================================
// DELETE PRODUCT
// ================================================================

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  await product.deleteOne();

  return res.status(200).json({
    success: true,
    message: "Product deleted successfully",
  });
});

// ================================================================
// EXPORT
// ================================================================

module.exports = {
  createProduct,
  createProductReview,
  getTopSellingProducts,
  getProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
};
