const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  getUser,
  updateUserRole,
  deleteUser,
  getDashboard,
} = require("../controllers/adminController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

// All admin routes require authentication + admin role
router.use(protect, adminOnly);

router.get("/dashboard", getDashboard);
router.get("/users", getAllUsers);
router.get("/users/:id", getUser);
router.put("/users/:id", updateUserRole);
router.delete("/users/:id", deleteUser);

module.exports = router;
