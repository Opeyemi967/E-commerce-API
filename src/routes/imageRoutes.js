const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  upload,
  uploadImage,
  uploadMultipleImages,
  deleteImage,
} = require("../controllers/imageController");

// ================================================================
// IMAGE ROUTES
// ================================================================

// Upload single image
router.post("/upload", protect, upload.single("image"), uploadImage);

// Upload multiple images
router.post(
  "/upload-multiple",
  protect,
  upload.array("images", 5),
  uploadMultipleImages
);

// Delete image
router.delete("/:public_id", protect, deleteImage);

module.exports = router;
