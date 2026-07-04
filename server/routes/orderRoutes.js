const express = require("express");
const router = express.Router();
const {
  placeOrder,
  getMyOrders,
  getOrder,
  getAllOrders,
  updateOrderStatus,
  getAnalytics,
} = require("../controllers/orderController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

// Admin only — MUST be before /:id to avoid route conflicts
router.get("/analytics", protect, adminOnly, getAnalytics);
router.get("/", protect, adminOnly, getAllOrders);

// Private (users) — /my must be before /:id
router.post("/", protect, placeOrder);
router.get("/my", protect, getMyOrders);
router.get("/:id", protect, getOrder);
router.put("/:id/status", protect, adminOnly, updateOrderStatus);

module.exports = router;
