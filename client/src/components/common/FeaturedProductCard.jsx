import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { FiShoppingCart, FiHeart, FiZap, FiStar } from "react-icons/fi";
import { addToCart } from "../../redux/slices/cartSlice";

/**
 * FeaturedProductCard
 * Larger, richer card used exclusively in the Featured Products
 * section on the homepage. Shows image, rating, description excerpt,
 * original + discount price, and Add to Cart.
 */
const FeaturedProductCard = ({ product, index = 0 }) => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((s) => s.auth);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return;
    dispatch(addToCart({ productId: product._id, quantity: 1 }));
  };

  const imageUrl    = product.images?.[0]?.url || "https://placehold.co/600x600?text=No+Image";
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const salePrice   = hasDiscount ? product.discountPrice : product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ delay: index * 0.06, duration: 0.4, ease: "easeOut" }}
      whileHover={{ y: -6 }}
    >
      <Link
        to={`/products/${product._id}`}
        className="group flex flex-col h-full bg-white dark:bg-slate-800
                   rounded-2xl overflow-hidden
                   shadow-[0_2px_12px_rgba(0,0,0,0.08)]
                   hover:shadow-[0_12px_40px_rgba(0,0,0,0.16)]
                   dark:shadow-[0_2px_12px_rgba(0,0,0,0.4)]
                   dark:hover:shadow-[0_12px_40px_rgba(0,0,0,0.6)]
                   border border-gray-100 dark:border-slate-700
                   transition-all duration-350"
      >
        {/* ── Image ── */}
        <div className="relative overflow-hidden bg-gray-50 dark:bg-slate-700 aspect-[4/3]">
          <img
            src={imageUrl}
            alt={product.title}
            className="w-full h-full object-cover transition-transform duration-600 group-hover:scale-105"
            loading="lazy"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = `https://placehold.co/600x450/f1f5f9/94a3b8?text=${encodeURIComponent(product.category || "Product")}`;
            }}
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            <span className="inline-flex items-center gap-1 bg-blue-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow">
              <FiZap size={9} /> Featured
            </span>
            {hasDiscount && (
              <span className="inline-flex items-center bg-emerald-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow">
                -{discountPct}% OFF
              </span>
            )}
          </div>

          {/* Out-of-stock */}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="text-white font-bold text-sm uppercase tracking-widest">Out of Stock</span>
            </div>
          )}

          {/* Wishlist */}
          <button
            onClick={(e) => e.preventDefault()}
            className="absolute top-3 right-3 w-9 h-9 bg-white/90 dark:bg-slate-800/90
                       rounded-full shadow flex items-center justify-center
                       text-gray-400 hover:text-red-500 hover:scale-110
                       opacity-0 group-hover:opacity-100 transition-all duration-250"
            aria-label="Add to wishlist"
          >
            <FiHeart size={15} />
          </button>
        </div>

        {/* ── Info ── */}
        <div className="flex flex-col flex-1 p-4 sm:p-5 gap-2">
          {/* Category tag */}
          <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
            {product.category}
          </span>

          {/* Title */}
          <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white line-clamp-2 leading-snug flex-1">
            {product.title}
          </h3>

          {/* Description — hidden on xs */}
          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 hidden sm:block leading-relaxed">
            {product.description}
          </p>

          {/* Rating row */}
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <FiStar
                  key={s}
                  size={12}
                  className={
                    s <= Math.round(product.rating || 0)
                      ? "text-yellow-400 fill-yellow-400"
                      : "text-gray-200 dark:text-slate-600"
                  }
                  style={{ fill: s <= Math.round(product.rating || 0) ? "#facc15" : "transparent" }}
                />
              ))}
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              {(product.rating || 0).toFixed(1)}
              <span className="text-gray-400 dark:text-gray-500 font-normal ml-1">
                ({product.numReviews || 0})
              </span>
            </span>
          </div>

          {/* Price + cart button */}
          <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100 dark:border-slate-700">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-gray-900 dark:text-white">
                ₹{salePrice.toLocaleString("en-IN")}
              </span>
              {hasDiscount && (
                <span className="text-xs text-gray-400 line-through font-medium">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
              )}
            </div>

            {product.stock > 0 && (
              <button
                onClick={handleAddToCart}
                className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl
                            transition-all duration-200 shadow-sm
                            ${isAuthenticated
                              ? "bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white hover:shadow-md"
                              : "bg-gray-100 dark:bg-slate-700 text-gray-400 dark:text-gray-500 cursor-default"
                            }`}
                aria-label={`Add ${product.title} to cart`}
              >
                <FiShoppingCart size={13} />
                {isAuthenticated ? "Add" : "Login"}
              </button>
            )}
          </div>

          {/* Low stock warning */}
          {product.stock > 0 && product.stock <= 5 && (
            <p className="text-[11px] text-orange-500 font-semibold -mt-1">
              Only {product.stock} left!
            </p>
          )}
        </div>
      </Link>
    </motion.div>
  );
};

export default FeaturedProductCard;
