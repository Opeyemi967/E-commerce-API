// Import express framework to create our backend server
const express = require("express");

// Import dotenv so we can use environment variables from .env file
const dotenv = require("dotenv");

// Import cors to allow frontend and backend communicate safely
const cors = require("cors");

// Import helmet for adding security headers to protect the app
const helmet = require("helmet");

// Import morgan for logging incoming HTTP requests
const morgan = require("morgan");

// Import compression to reduce response size and improve speed
const compression = require("compression");

// Import cookie-parser to read cookies from requests
const cookieParser = require("cookie-parser");

// Import express-rate-limit to protect against too many requests
const rateLimit = require("express-rate-limit");

// Import database connection function
const connectDB = require("./config/db.js");

// Import auth routes
const authRoutes = require("./routes/authRoutes");

// Import user routes
const userRoutes = require("./routes/userRoutes");

// Import product routes
const productRoutes = require("./routes/productRoutes");

// Import order routes
const orderRoutes = require("./routes/orderRoutes");

// Import cart routes
const cartRoutes = require("./routes/cartRoutes");

// Import payment routes
const paymentRoutes = require("./routes/paymentRoutes");

// Load environment variables from .env file
dotenv.config();

// Connect to MongoDB database before starting server
connectDB();

// Create express application
const app = express();

// Apply security middleware using helmet
// Helps protect against common security attacks
app.use(helmet());

// Enable CORS so frontend can access backend
app.use(cors());

// Enable JSON request body parsing
// Allows us to use req.body in POST, PUT, PATCH requests
app.use(express.json());

// Enable form data parsing
// Useful for normal form submissions
app.use(express.urlencoded({ extended: true }));

// Enable cookie parsing
app.use(cookieParser());

// Enable request logging using morgan
// Shows routes like GET /api/products 200
app.use(morgan("dev"));

// Enable response compression for better performance
app.use(compression());

// Use authentication routes
app.use("/api/v1/auth", authRoutes);

// Use user routes
app.use("/api/v1/users", userRoutes);

// Use product routes
app.use("/api/v1/products", productRoutes);

// Use order routes
app.use("/api/v1/orders", orderRoutes);

// Use cart routes
app.use("/api/v1/cart", cartRoutes);

// Use payment routes
app.use("/api/v1/payment", paymentRoutes);

// Create rate limiter for security
// Prevents too many requests from same IP
const limiter = rateLimit({
  // Maximum number of requests allowed
  max: 100,

  // Time window = 15 minutes
  windowMs: 15 * 60 * 1000,

  // Message shown when limit is exceeded
  message: "Too many requests from this IP, please try again later.",
});

// Apply rate limiter globally
app.use(limiter);

// Test route for checking server health
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "E-Commerce API is running successfully",
  });
});

// Define server port
// Use Render production port OR local port 5000
const PORT = process.env.PORT || 5000;

// Start server and listen for incoming requests
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
