const express = require("express");
const router = express.Router();
const {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const {
  registerRules,
  loginRules,
  validate,
} = require("../middleware/validationMiddleware");

// Public routes — spread the rules arrays so Express 5 receives individual middlewares
router.post("/register", ...registerRules, validate, register);
router.post("/login",    ...loginRules,    validate, login);
router.post("/logout", logout);

// Protected routes (require valid JWT)
router.get("/me",                  protect, getMe);
router.put("/profile",             protect, updateProfile);
router.put("/change-password",     protect, changePassword);

module.exports = router;
