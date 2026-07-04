const express = require("express");
const router = express.Router();
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");

// All cart routes require authentication
router.use(protect);

router.get("/", getCart);
router.post("/", addToCart);
// clearCart DELETE "/" MUST come before "/:itemId" to avoid route shadowing
router.delete("/", clearCart);
router.put("/:itemId", updateCartItem);
router.delete("/:itemId", removeFromCart);

module.exports = router;
