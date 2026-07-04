const asyncHandler = require("express-async-handler");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const ErrorResponse = require("../utils/errorResponse");

/**
 * @desc    Get the cart of the logged-in user
 * @route   GET /api/cart
 * @access  Private
 */
const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.product",
    "title images price stock"
  );

  if (!cart) {
    return res.json({ success: true, cart: { items: [], totalPrice: 0 } });
  }

  res.json({ success: true, cart });
});

/**
 * @desc    Add or increment a product in the cart
 * @route   POST /api/cart
 * @access  Private
 */
const addToCart = asyncHandler(async (req, res, next) => {
  const { productId, quantity = 1 } = req.body;

  const product = await Product.findById(productId);
  if (!product) return next(new ErrorResponse("Product not found", 404));

  if (product.stock < quantity) {
    return next(new ErrorResponse("Insufficient stock", 400));
  }

  let cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    // Create new cart for this user
    cart = await Cart.create({
      user: req.user._id,
      items: [{ product: productId, quantity, price: product.price }],
    });
  } else {
    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += Number(quantity);
    } else {
      cart.items.push({ product: productId, quantity, price: product.price });
    }

    await cart.save();
  }

  await cart.populate("items.product", "title images price stock");
  res.json({ success: true, message: "Added to cart", cart });
});

/**
 * @desc    Update item quantity in cart
 * @route   PUT /api/cart/:itemId
 * @access  Private
 */
const updateCartItem = asyncHandler(async (req, res, next) => {
  const { quantity } = req.body;

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return next(new ErrorResponse("Cart not found", 404));

  const item = cart.items.id(req.params.itemId);
  if (!item) return next(new ErrorResponse("Item not found in cart", 404));

  // Validate against current stock to prevent over-ordering
  const product = await Product.findById(item.product);
  if (product && Number(quantity) > product.stock) {
    return next(new ErrorResponse(`Only ${product.stock} units available`, 400));
  }

  item.quantity = Number(quantity);
  await cart.save();
  await cart.populate("items.product", "title images price stock");

  res.json({ success: true, cart });
});

/**
 * @desc    Remove an item from the cart
 * @route   DELETE /api/cart/:itemId
 * @access  Private
 */
const removeFromCart = asyncHandler(async (req, res, next) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return next(new ErrorResponse("Cart not found", 404));

  cart.items = cart.items.filter(
    (item) => item._id.toString() !== req.params.itemId
  );
  await cart.save();
  await cart.populate("items.product", "title images price stock");

  res.json({ success: true, message: "Item removed", cart });
});

/**
 * @desc    Clear the entire cart
 * @route   DELETE /api/cart
 * @access  Private
 */
const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndDelete({ user: req.user._id });
  res.json({ success: true, message: "Cart cleared" });
});

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
