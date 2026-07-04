const asyncHandler = require("express-async-handler");
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const ErrorResponse = require("../utils/errorResponse");

/**
 * @desc    Place a new order (uses items currently in the cart)
 * @route   POST /api/orders
 * @access  Private
 */
const placeOrder = asyncHandler(async (req, res, next) => {
  const { shippingAddress, paymentMethod } = req.body;

  const cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.product"
  );
  if (!cart || cart.items.length === 0) {
    return next(new ErrorResponse("Cart is empty", 400));
  }

  // Build order items and validate stock
  const orderItems = [];
  for (const item of cart.items) {
    if (item.product.stock < item.quantity) {
      return next(
        new ErrorResponse(`Insufficient stock for ${item.product.title}`, 400)
      );
    }
    orderItems.push({
      product: item.product._id,
      title: item.product.title,
      image: item.product.images[0]?.url || "",
      price: item.product.price,
      quantity: item.quantity,
    });
  }

  const itemsPrice = cart.totalPrice;
  const shippingPrice = itemsPrice > 1000 ? 0 : 50; // Free shipping over ₹1000
  const taxPrice = parseFloat((itemsPrice * 0.18).toFixed(2)); // 18% GST
  const totalAmount = itemsPrice + shippingPrice + taxPrice;

  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalAmount,
  });

  // Decrement stock for each ordered product
  for (const item of cart.items) {
    await Product.findByIdAndUpdate(item.product._id, {
      $inc: { stock: -item.quantity },
    });
  }

  // Clear the cart after successful order
  await Cart.findOneAndDelete({ user: req.user._id });

  res.status(201).json({ success: true, order });
});

/**
 * @desc    Get all orders of the logged-in user
 * @route   GET /api/orders/my
 * @access  Private
 */
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort("-createdAt");
  res.json({ success: true, orders });
});

/**
 * @desc    Get a single order by ID
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrder = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email"
  );
  if (!order) return next(new ErrorResponse("Order not found", 404));

  // Allow only the owner or an admin to view the order
  if (
    order.user._id.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    return next(new ErrorResponse("Not authorized", 403));
  }

  res.json({ success: true, order });
});

/* ===================== ADMIN CONTROLLERS ===================== */

/**
 * @desc    Get all orders (admin)
 * @route   GET /api/orders
 * @access  Private/Admin
 */
const getAllOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const query = status ? { orderStatus: status } : {};

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate("user", "name email")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(Number(limit)),
    Order.countDocuments(query),
  ]);

  res.json({ success: true, orders, total, page: Number(page) });
});

/**
 * @desc    Update order status (admin)
 * @route   PUT /api/orders/:id/status
 * @access  Private/Admin
 */
const updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { orderStatus } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) return next(new ErrorResponse("Order not found", 404));

  order.orderStatus = orderStatus;
  if (orderStatus === "Delivered") {
    order.deliveredAt = new Date();
    order.paymentStatus = "Paid";
    order.paidAt = new Date();
  }

  await order.save();
  res.json({ success: true, order });
});

/**
 * @desc    Get dashboard analytics (admin)
 * @route   GET /api/orders/analytics
 * @access  Private/Admin
 */
const getAnalytics = asyncHandler(async (req, res) => {
  const [
    totalOrders,
    totalRevenue,
    processingOrders,
    deliveredOrders,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.aggregate([
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]),
    Order.countDocuments({ orderStatus: "Processing" }),
    Order.countDocuments({ orderStatus: "Delivered" }),
  ]);

  res.json({
    success: true,
    analytics: {
      totalOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
      processingOrders,
      deliveredOrders,
    },
  });
});

module.exports = {
  placeOrder,
  getMyOrders,
  getOrder,
  getAllOrders,
  updateOrderStatus,
  getAnalytics,
};
