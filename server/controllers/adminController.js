const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const ErrorResponse = require("../utils/errorResponse");

/**
 * @desc    Get all users
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
const getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;

  const [users, total] = await Promise.all([
    User.find()
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(Number(limit)),
    User.countDocuments(),
  ]);

  res.json({ success: true, users, total, page: Number(page) });
});

/**
 * @desc    Get a single user by ID
 * @route   GET /api/admin/users/:id
 * @access  Private/Admin
 */
const getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new ErrorResponse("User not found", 404));
  res.json({ success: true, user });
});

/**
 * @desc    Update user role
 * @route   PUT /api/admin/users/:id
 * @access  Private/Admin
 */
const updateUserRole = asyncHandler(async (req, res, next) => {
  const { role } = req.body;
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true }
  );
  if (!user) return next(new ErrorResponse("User not found", 404));
  res.json({ success: true, user });
});

/**
 * @desc    Delete a user
 * @route   DELETE /api/admin/users/:id
 * @access  Private/Admin
 */
const deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new ErrorResponse("User not found", 404));
  await user.deleteOne();
  res.json({ success: true, message: "User deleted" });
});

/**
 * @desc    Full dashboard analytics
 * @route   GET /api/admin/dashboard
 * @access  Private/Admin
 */
const getDashboard = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalProducts,
    totalOrders,
    revenueData,
    recentOrders,
    lowStockProducts,
  ] = await Promise.all([
    User.countDocuments({ role: "user" }),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]),
    Order.find()
      .populate("user", "name email")
      .sort("-createdAt")
      .limit(5),
    Product.find({ stock: { $lte: 5 } }).select("title stock").limit(10),
  ]);

  // Monthly revenue for the current year
  const monthlyRevenue = await Order.aggregate([
    {
      $match: {
        createdAt: {
          $gte: new Date(new Date().getFullYear(), 0, 1),
        },
      },
    },
    {
      $group: {
        _id: { $month: "$createdAt" },
        revenue: { $sum: "$totalAmount" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    success: true,
    dashboard: {
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: revenueData[0]?.total || 0,
      recentOrders,
      lowStockProducts,
      monthlyRevenue,
    },
  });
});

module.exports = { getAllUsers, getUser, updateUserRole, deleteUser, getDashboard };
