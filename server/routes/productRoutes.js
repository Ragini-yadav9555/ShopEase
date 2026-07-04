const express = require("express");
const router = express.Router();
const {
  getProducts,
  getFeaturedProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  createReview,
  deleteProductImage,
} = require("../controllers/productController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { upload } = require("../config/cloudinary");
const {
  productRules,
  reviewRules,
  validate,
} = require("../middleware/validationMiddleware");

// Public
router.get("/", getProducts);
router.get("/featured", getFeaturedProducts);
router.get("/:id", getProduct);

// Private (users)
router.post("/:id/reviews", protect, ...reviewRules, validate, createReview);

// Admin only
router.post(
  "/",
  protect,
  adminOnly,
  upload.array("images", 5),
  ...productRules,
  validate,
  createProduct
);
router.put(
  "/:id",
  protect,
  adminOnly,
  upload.array("images", 5),
  updateProduct
);
router.delete("/:id", protect, adminOnly, deleteProduct);
router.delete(
  "/:id/image/:public_id",
  protect,
  adminOnly,
  deleteProductImage
);

module.exports = router;
