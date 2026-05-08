// Import mongoose package
// Mongoose helps Node.js connect and work with MongoDB
const mongoose = require("mongoose");

// Create async function for connecting database
// Async is needed because database connection takes time
const connectDB = async () => {
  try {
    // Connect to MongoDB using connection string from .env
    // process.env.MONGO_URI gets the value from environment variables
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // If connection is successful, show success message
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // If connection fails, show clear error message
    console.error(`Database Connection Error: ${error.message}`);

    // Stop the server immediately if DB fails
    // Because backend should not run without database
    process.exit(1);
  }
};

// Export this function so server.js can use it
module.exports = connectDB;
