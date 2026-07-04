import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { FiShoppingCart, FiHeart, FiZap, FiStar } from "react-icons/fi";
import { addToCart } from "../../redux/slices/cartSlice";

/**
 * ProductCard — standard grid card used in ProductsPage and related sections.
 * Fully responsive, dark-mode aware, with hover animations.
 */
const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((s) => s.auth);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAuthenticated) {
      dispatch(addToCart({ productId: product._id, quantity: 1 }));
    }
  };

  const imageUrl    = product.images?.[0]?.url || "https://placehold.co/400x400?text=No+Image";
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const salePrice   = hasDiscount ? product.discountPrice : product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;
  const rating      = product.rating || 0;

  return (
    <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.2 }}>
      <Link
        to={`/products/${product._id}`}
        className="group flex flex-col h-full
                   bg-white dark:bg-slate-800
                   rounded-2xl overflow-hidden
                   border border-gray-100 dark:border-slate-700
                   shadow-[0_2px_10px_rgba(0,0,0,0.07)]
                   hover:shadow-[0_10px_32px_rgba(0,0,0,0.14)]
                   dark:shadow-[0_2px_10px_rgba(0,0,0,0.35)]
                   dark:hover:shadow-[0_10px_32px_rgba(0,0,0,0.55)]
                   transition-all duration-300"
      >
        {/* ── Image ── */}
        <div className="relative overflow-hidden bg-gray-50 dark:bg-slate-700 aspect-square flex-shrink-0">
          <img
            src={imageUrl}
            alt={product.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = `https://placehold.co/400x400/f1f5f9/94a3b8?text=${encodeURIComponent(product.category || "Product")}`;
            }}
          />

          {/* Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
            {product.featured && (
              <span className="inline-flex items-center gap-1 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                <FiZap size={8} /> Featured
              </span>
            )}
            {hasDiscount && (
              <span className="inline-flex items-center bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                -{discountPct}%
              </span>
            )}
          </div>

          {/* Out of stock overlay */}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
              <span className="text-white font-bold text-xs uppercase tracking-widest">Out of Stock</span>
            </div>
          )}

          {/* Wishlist — appears on hover */}
          <button
            onClick={(e) => e.preventDefault()}
            className="absolute top-2.5 right-2.5 w-8 h-8
                       bg-white/90 dark:bg-slate-800/90 rounded-full shadow
                       flex items-center justify-center text-gray-400 hover:text-red-500
                       opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100
                       transition-all duration-250"
            aria-label="Add to wishlist"
          >
            <FiHeart size={13} />
          </button>
        </div>

        {/* ── Info ── */}
        <div className="flex flex-col flex-1 p-3 sm:p-4 gap-1.5">

          {/* Category */}
          <span className="text-[10px] sm:text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
            {product.category}
          </span>

          {/* Title */}
          <h3 className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white line-clamp-2 leading-snug flex-1">
            {product.title}
          </h3>

          {/* Star rating */}
          <div className="flex items-center gap-1">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <FiStar
                  key={s}
                  size={11}
                  className={s <= Math.round(rating) ? "text-yellow-400" : "text-gray-200 dark:text-slate-600"}
                  style={{ fill: s <= Math.round(rating) ? "#facc15" : "transparent" }}
                />
              ))}
            </div>
            <span className="text-[10px] sm:text-[11px] text-gray-500 dark:text-gray-400">
              {rating.toFixed(1)}
              <span className="text-gray-400 dark:text-slate-500 ml-1">({product.numReviews || 0})</span>
            </span>
          </div>

          {/* Price row */}
          <div className="flex items-center justify-between mt-1 pt-2 border-t border-gray-100 dark:border-slate-700">
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm sm:text-base font-extrabold text-gray-900 dark:text-white">
                ₹{salePrice.toLocaleString("en-IN")}
              </span>
              {hasDiscount && (
                <span className="text-[11px] text-gray-400 dark:text-slate-500 line-through">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
              )}
            </div>

            {/* Add to cart */}
            {isAuthenticated && product.stock > 0 && (
              <button
                onClick={handleAddToCart}
                className="w-8 h-8 bg-blue-600 hover:bg-blue-700 active:bg-blue-800
                           text-white rounded-xl flex items-center justify-center
                           shadow-sm hover:shadow transition-all duration-200"
                aria-label={`Add ${product.title} to cart`}
              >
                <FiShoppingCart size={13} />
              </button>
            )}
          </div>

          {/* Low stock warning */}
          {product.stock > 0 && product.stock <= 5 && (
            <p className="text-[10px] sm:text-[11px] text-orange-500 font-semibold">
              Only {product.stock} left!
            </p>
          )}
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
