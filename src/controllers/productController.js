// Import Product model
const Product = require("../models/Product");

// Create new product
// @route   POST /api/v1/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    // Get product data from request body
    const { name, description, price, category, stock, image, brand } =
      req.body;

    // Validate required fields
    if (!name || !description || !price || !category || stock === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, description, price, category, and stock",
      });
    }

    // Create new product in database
    const product = await Product.create({
      name,
      description,
      price,
      category,
      stock,
      image,
      brand,

      // Logged-in admin from middleware
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Add product review
// @route   POST /api/v1/products/:id/review
// @access  Private (logged-in users)
const createProductReview = async (req, res) => {
  try {
    // 1. Get rating and comment from request body
    const { rating, comment } = req.body;

    // 2. Find the product using ID from URL
    const product = await Product.findById(req.params.id);

    // 3. If product not found → return 404
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // 4. Check if user already reviewed this product
    const alreadyReviewed = product.reviews.find(
      (review) => review.user.toString() === req.user._id.toString(),
    );

    if (alreadyReviewed) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this product",
      });
    }

    // 5. Create new review object
    const review = {
      user: req.user._id, // user ID from token
      name: req.user.name, // user name
      rating: Number(rating), // rating (1–5)
      comment, // comment text
    };

    // 6. Push review into product.reviews array
    product.reviews.push(review);

    // 7. Update total number of reviews
    product.numReviews = product.reviews.length;

    // 8. Calculate average rating
    product.rating =
      product.reviews.reduce((acc, item) => acc + item.rating, 0) /
      product.reviews.length;

    // 9. Save updated product
    await product.save();

    // 10. Send success response
    return res.status(201).json({
      success: true,
      message: "Review added successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all products with pagination, search, filter, and sorting
// @route   GET /api/v1/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    // ===============================
    // 1. GET VALUES FROM URL QUERY
    // ===============================

    // Get page number from URL query
    // Example: /products?page=2
    // If not provided, default to page 1
    const page = Number(req.query.page) || 1;

    // Get number of products per page
    // Example: /products?limit=5
    // If not provided, default to 10
    const limit = Number(req.query.limit) || 10;

    // Get search keyword (e.g. iphone)
    // If not provided, use empty string (no search)
    const keyword = req.query.keyword || "";

    // Get category filter (e.g. Electronics)
    // If not provided, no category filter
    const category = req.query.category || "";

    // Get sorting option
    // Default is newest products
    const sort = req.query.sort || "newest";

    // ===============================
    // 2. BUILD FILTER OBJECT
    // ===============================

    // Start with empty filter object
    // We will add conditions dynamically
    const filter = {};

    // If user provides a search keyword
    if (keyword) {
      // Use MongoDB regex to search product name
      filter.name = {
        $regex: keyword, // match keyword
        $options: "i", // case insensitive (iphone = iPhone)
      };
    }

    // If category is provided
    if (category) {
      // Only return products in that category
      filter.category = category;
    }

    // ===============================
    // 3. PRICE FILTER (NEW 🔥)
    // ===============================

    // If user provides minPrice or maxPrice in URL
    if (req.query.minPrice || req.query.maxPrice) {
      // Create price filter object
      filter.price = {};

      // If minimum price exists
      if (req.query.minPrice) {
        // Only include products >= minPrice
        filter.price.$gte = Number(req.query.minPrice);
      }

      // If maximum price exists
      if (req.query.maxPrice) {
        // Only include products <= maxPrice
        filter.price.$lte = Number(req.query.maxPrice);
      }
    }

    // ===============================
    // 4. SORTING LOGIC
    // ===============================

    // Default sorting = newest first
    let sortOption = { createdAt: -1 };

    // If user wants price low → high
    if (sort === "price_asc") {
      sortOption = { price: 1 };
    }

    // If user wants price high → low
    else if (sort === "price_desc") {
      sortOption = { price: -1 };
    }

    // ===============================
    // 5. PAGINATION LOGIC
    // ===============================

    // Calculate how many products to skip
    // Example:
    // page 1 → skip 0
    // page 2 → skip 10
    // page 3 → skip 20
    const skip = (page - 1) * limit;

    // ===============================
    // 6. FETCH PRODUCTS FROM DATABASE
    // ===============================

    const products = await Product.find(filter) // apply filter (search + category)
      .sort(sortOption) // apply sorting
      .skip(skip) // skip previous pages
      .limit(limit); // limit number of results

    // ===============================
    // 7. GET TOTAL NUMBER OF PRODUCTS
    // ===============================

    // Count all products that match filter
    // This is needed for pagination (total pages)
    const totalProducts = await Product.countDocuments(filter);

    // ===============================
    // 8. SEND RESPONSE
    // ===============================

    return res.status(200).json({
      success: true,

      // Current page number
      page,

      // Total number of pages
      totalPages: Math.ceil(totalProducts / limit),

      // Total number of products in DB (after filtering)
      totalProducts,

      // Number of products returned in this request
      count: products.length,

      message: "Products fetched successfully",

      // Actual product data
      data: products,
    });
  } catch (error) {
    // Handle server errors
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get single product by ID
// @route   GET /api/v1/products/:id
// @access  Public
const getSingleProduct = async (req, res) => {
  try {
    // Find product using URL parameter ID
    const product = await Product.findById(req.params.id);

    // If product does not exist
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
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update product
// @route   PUT /api/v1/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
  try {
    // Find product by ID first
    const product = await Product.findById(req.params.id);

    // If product does not exist
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Update fields only if new value exists
    product.name = req.body.name || product.name;
    product.description = req.body.description || product.description;
    product.price = req.body.price || product.price;
    product.category = req.body.category || product.category;
    product.stock = req.body.stock ?? product.stock;
    product.image = req.body.image || product.image;
    product.brand = req.body.brand || product.brand;

    // Save updated product
    const updatedProduct = await product.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: updatedProduct,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete product
// @route   DELETE /api/v1/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  try {
    // Find product by ID first
    const product = await Product.findById(req.params.id);

    // If product does not exist
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Delete the product
    await product.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Export controller
module.exports = {
  createProduct,
  getProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
};
