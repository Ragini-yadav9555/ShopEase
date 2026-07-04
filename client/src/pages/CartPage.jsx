import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiTrash2, FiShoppingBag, FiArrowRight, FiTruck,
  FiShield, FiTag,
} from "react-icons/fi";
import { fetchCart, updateCartItem, removeFromCart } from "../redux/slices/cartSlice";
import Spinner from "../components/common/Spinner";

const CartPage = () => {
  const dispatch = useDispatch();
  const { cart, loading } = useSelector((s) => s.cart);
  const { isAuthenticated } = useSelector((s) => s.auth);

  useEffect(() => {
    if (isAuthenticated) dispatch(fetchCart());
  }, [dispatch, isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[65vh] gap-4 px-4">
        <FiShoppingBag size={60} className="text-gray-300 dark:text-dark-600" />
        <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300">Please login to view your cart</h2>
        <Link to="/login" className="btn-primary">Login</Link>
      </div>
    );
  }

  if (loading && !cart?.items?.length) return <Spinner />;

  const items      = cart?.items || [];
  const total      = cart?.totalPrice || 0;
  const shipping   = total > 1000 ? 0 : 50;
  const tax        = parseFloat((total * 0.18).toFixed(2));
  const grandTotal = total + shipping + tax;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[65vh] gap-4 px-4">
        <div className="w-24 h-24 bg-gray-100 dark:bg-dark-700 rounded-full flex items-center justify-center">
          <FiShoppingBag size={40} className="text-gray-400 dark:text-gray-500" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Your cart is empty</h2>
        <p className="text-muted text-sm">Looks like you haven't added anything yet.</p>
        <Link to="/products" className="btn-primary flex items-center gap-2">
          Start Shopping <FiArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 dark:bg-dark-900 min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          Shopping Cart
          <span className="ml-2 text-base font-normal text-muted">({items.length} {items.length === 1 ? "item" : "items"})</span>
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Cart Items ── */}
          <div className="lg:col-span-2 space-y-3">
            <AnimatePresence>
              {items.map((item) => {
                const product = item.product;
                if (!product) return null;
                const imgUrl = product.images?.[0]?.url || "https://placehold.co/100x100?text=No+Image";
                const lineTotal = item.price * item.quantity;

                return (
                  <motion.div
                    key={item._id}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="card p-4"
                  >
                    <div className="flex gap-4">
                      {/* Image */}
                      <Link to={`/products/${product._id}`} className="flex-shrink-0">
                        <img
                          src={imgUrl}
                          alt={product.title}
                          className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl bg-gray-50 dark:bg-dark-700"
                        />
                      </Link>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/products/${product._id}`}
                          className="font-semibold text-gray-900 dark:text-white text-sm hover:text-primary-600 dark:hover:text-primary-400 transition-colors line-clamp-2"
                        >
                          {product.title}
                        </Link>
                        <p className="text-xs text-muted mt-0.5">{product.category}</p>
                        <p className="text-primary-600 dark:text-primary-400 font-bold mt-1 text-sm">
                          ₹{item.price.toLocaleString("en-IN")} each
                        </p>

                        <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
                          {/* Qty controls */}
                          <div className="flex items-center border-2 border-gray-200 dark:border-dark-600 rounded-xl overflow-hidden">
                            <button
                              onClick={() => item.quantity > 1 && dispatch(updateCartItem({ itemId: item._id, quantity: item.quantity - 1 }))}
                              disabled={item.quantity <= 1}
                              className="px-3 py-1.5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700 disabled:opacity-40 transition-colors font-bold text-base"
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="px-4 py-1.5 text-sm font-bold text-gray-900 dark:text-white border-x-2 border-gray-200 dark:border-dark-600">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => dispatch(updateCartItem({ itemId: item._id, quantity: item.quantity + 1 }))}
                              disabled={item.quantity >= (product.stock || 99)}
                              className="px-3 py-1.5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700 disabled:opacity-40 transition-colors font-bold text-base"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          {/* Line total + remove */}
                          <div className="flex items-center gap-3">
                            <span className="font-bold text-gray-900 dark:text-white text-sm">
                              ₹{lineTotal.toLocaleString("en-IN")}
                            </span>
                            <button
                              onClick={() => dispatch(removeFromCart(item._id))}
                              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                              aria-label={`Remove ${product.title} from cart`}
                            >
                              <FiTrash2 size={16} />
                            </button>
                          </div>
                        </div>

                        {/* Low stock warning */}
                        {product.stock <= 5 && product.stock > 0 && (
                          <p className="text-xs text-orange-500 font-medium mt-1.5">
                            Only {product.stock} left in stock!
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* ── Order Summary ── */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5">Order Summary</h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-body">
                  <span>Subtotal ({items.length} items)</span>
                  <span className="font-medium">₹{total.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-body">
                  <span>Shipping</span>
                  <span className={`font-medium ${shipping === 0 ? "text-green-600 dark:text-green-400" : ""}`}>
                    {shipping === 0 ? "FREE" : `₹${shipping}`}
                  </span>
                </div>
                <div className="flex justify-between text-body">
                  <span>GST (18%)</span>
                  <span className="font-medium">₹{tax.toLocaleString("en-IN")}</span>
                </div>
                <hr className="divider" />
                <div className="flex justify-between text-base font-bold text-gray-900 dark:text-white">
                  <span>Total</span>
                  <span>₹{grandTotal.toLocaleString("en-IN")}</span>
                </div>
              </div>

              {shipping > 0 && (
                <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-xs rounded-xl p-3 mt-4">
                  <FiTruck size={14} className="flex-shrink-0" />
                  Add ₹{(1000 - total).toFixed(0)} more for free shipping
                </div>
              )}

              <Link
                to="/checkout"
                className="btn-primary w-full text-center mt-5 py-3 flex items-center justify-center gap-2 font-semibold"
              >
                Proceed to Checkout <FiArrowRight size={16} />
              </Link>
              <Link
                to="/products"
                className="btn-secondary w-full text-center mt-2 py-2.5 text-sm block"
              >
                Continue Shopping
              </Link>

              {/* Trust badges */}
              <div className="flex items-center justify-center gap-4 mt-5 pt-4 border-t divider">
                <span className="flex items-center gap-1 text-xs text-muted">
                  <FiShield size={12} className="text-green-500" /> Secure checkout
                </span>
                <span className="flex items-center gap-1 text-xs text-muted">
                  <FiTag size={12} className="text-primary-500" /> Best prices
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
