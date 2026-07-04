import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiShoppingCart, FiArrowLeft, FiCheckCircle, FiAlertCircle,
  FiZap, FiTruck, FiRefreshCw, FiShare2, FiHeart,
  FiChevronLeft, FiChevronRight, FiX,
} from "react-icons/fi";
import { fetchProducts, fetchProduct, submitReview } from "../redux/slices/productSlice";
import { addToCart } from "../redux/slices/cartSlice";
import Spinner from "../components/common/Spinner";
import StarRating from "../components/common/StarRating";
import ProductCard from "../components/common/ProductCard";

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { selectedProduct: product, loading, products } = useSelector((s) => s.products);
  const { isAuthenticated } = useSelector((s) => s.auth);

  const [selectedImage,    setSelectedImage]    = useState(0);
  const [quantity,         setQuantity]         = useState(1);
  const [reviewRating,     setReviewRating]     = useState(0);
  const [reviewComment,    setReviewComment]    = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [lightboxOpen,     setLightboxOpen]     = useState(false);
  const [lightboxImg,      setLightboxImg]      = useState(0);
  const [activeTab,        setActiveTab]        = useState("description");

  useEffect(() => {
    dispatch(fetchProduct(id));
    setSelectedImage(0);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id, dispatch]);

  // Fetch related products by same category
  useEffect(() => {
    if (product?.category) {
      dispatch(fetchProducts({ category: product.category, limit: 4 }));
    }
  }, [product?.category, dispatch]);

  const handleAddToCart = () => {
    if (!isAuthenticated) { navigate("/login"); return; }
    dispatch(addToCart({ productId: product._id, quantity }));
  };

  const handleBuyNow = () => {
    if (!isAuthenticated) { navigate("/login"); return; }
    dispatch(addToCart({ productId: product._id, quantity }));
    navigate("/cart");
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewRating) return;
    setSubmittingReview(true);
    await dispatch(submitReview({ id, reviewData: { rating: reviewRating, comment: reviewComment } }));
    await dispatch(fetchProduct(id));
    setReviewRating(0);
    setReviewComment("");
    setSubmittingReview(false);
  };

  if (loading && !product) return <Spinner />;
  if (!product)  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <p className="text-muted text-lg">Product not found.</p>
      <Link to="/products" className="btn-primary">Browse Products</Link>
    </div>
  );

  const images = product.images?.length
    ? product.images
    : [{ url: "https://placehold.co/800x800?text=No+Image", public_id: "placeholder" }];

  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const salePrice   = hasDiscount ? product.discountPrice : product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const relatedProducts = products
    .filter((p) => p._id !== product._id && p.category === product.category)
    .slice(0, 4);

  const prevImage = () => setSelectedImage((prev) => (prev > 0 ? prev - 1 : images.length - 1));
  const nextImage = () => setSelectedImage((prev) => (prev < images.length - 1 ? prev + 1 : 0));

  return (
    <div className="bg-gray-50 dark:bg-dark-900 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted mb-6">
          <Link to="/" className="hover:text-primary-600 transition-colors">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-primary-600 transition-colors">Products</Link>
          <span>/</span>
          <Link to={`/products?category=${product.category}`} className="hover:text-primary-600 transition-colors">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-gray-900 dark:text-white line-clamp-1 max-w-[200px]">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

          {/* ── Image Gallery ── */}
          <div className="space-y-3">
            {/* Main Image */}
            <div className="relative rounded-2xl overflow-hidden bg-white dark:bg-dark-800 shadow-card aspect-square group">
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedImage}
                  src={images[selectedImage]?.url}
                  alt={`${product.title} image ${selectedImage + 1}`}
                  className="w-full h-full object-cover cursor-zoom-in"
                  onClick={() => { setLightboxImg(selectedImage); setLightboxOpen(true); }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                />
              </AnimatePresence>

              {/* Nav arrows */}
              {images.length > 1 && (
                <>
                  <button onClick={prevImage}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 dark:bg-dark-800/80
                               rounded-full flex items-center justify-center shadow-md hover:bg-white dark:hover:bg-dark-700
                               opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <FiChevronLeft size={18} className="text-gray-700 dark:text-gray-300" />
                  </button>
                  <button onClick={nextImage}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 dark:bg-dark-800/80
                               rounded-full flex items-center justify-center shadow-md hover:bg-white dark:hover:bg-dark-700
                               opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <FiChevronRight size={18} className="text-gray-700 dark:text-gray-300" />
                  </button>
                </>
              )}

              {/* Discount badge */}
              {hasDiscount && (
                <div className="absolute top-3 left-3 badge bg-green-500 text-white px-2.5 py-1 text-xs font-bold shadow">
                  -{discountPct}% OFF
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={img.public_id || i}
                    onClick={() => setSelectedImage(i)}
                    className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all duration-200
                      ${selectedImage === i
                        ? "border-primary-500 shadow-glow"
                        : "border-transparent opacity-60 hover:opacity-100 hover:border-gray-300"}`}
                  >
                    <img src={img.url} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Product Info ── */}
          <div className="flex flex-col gap-4">
            {/* Category & title */}
            <div>
              <Link
                to={`/products?category=${product.category}`}
                className="text-xs font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider hover:underline"
              >
                {product.category}
              </Link>
              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white mt-1 leading-tight">
                {product.title}
              </h1>
            </div>

            {/* Rating row */}
            <div className="flex items-center gap-3">
              <StarRating rating={product.rating} />
              <span className="text-sm text-muted">
                {(product.rating || 0).toFixed(1)} ({product.numReviews} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="flex items-end gap-3">
              <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
                ₹{salePrice.toLocaleString("en-IN")}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-xl text-gray-400 line-through">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>
                  <span className="badge bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2.5 py-1 text-sm font-bold">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            {/* Stock */}
            <div className="flex items-center gap-2">
              {product.stock > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-sm text-green-700 dark:text-green-400 font-medium">
                  <FiCheckCircle size={16} />
                  {product.stock > 5 ? "In Stock" : `Only ${product.stock} left in stock!`}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-sm text-red-600 font-medium">
                  <FiAlertCircle size={16} /> Out of Stock
                </span>
              )}
            </div>

            {/* Short description */}
            <p className="text-body text-sm leading-relaxed border-t border-gray-100 dark:border-dark-700 pt-4">
              {product.description?.slice(0, 200)}{product.description?.length > 200 ? "..." : ""}
            </p>

            {/* Delivery & returns info */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: <FiTruck size={16} />,      label: "Free Delivery",   sub: "Orders > ₹1000" },
                { icon: <FiRefreshCw size={16} />,  label: "Easy Returns",    sub: "30-day policy" },
                { icon: <FiCheckCircle size={16} />, label: "100% Genuine",   sub: "Verified products" },
              ].map((f) => (
                <div key={f.label} className="card p-3 text-center">
                  <div className="text-primary-600 dark:text-primary-400 flex justify-center mb-1">{f.icon}</div>
                  <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">{f.label}</p>
                  <p className="text-[10px] text-muted">{f.sub}</p>
                </div>
              ))}
            </div>

            {/* Quantity + Actions */}
            {product.stock > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Qty:</label>
                  <div className="flex items-center border-2 border-gray-200 dark:border-dark-600 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3.5 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors font-bold"
                    >
                      −
                    </button>
                    <span className="px-4 py-2 text-gray-900 dark:text-white font-bold min-w-[2.5rem] text-center border-x-2 border-gray-200 dark:border-dark-600">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      className="px-3.5 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 btn-outline flex items-center justify-center gap-2 py-3"
                  >
                    <FiShoppingCart size={18} /> Add to Cart
                  </button>
                  <button
                    onClick={handleBuyNow}
                    className="flex-1 btn-primary flex items-center justify-center gap-2 py-3"
                  >
                    <FiZap size={18} /> Buy Now
                  </button>
                </div>

                <div className="flex gap-3">
                  <button className="flex-1 flex items-center justify-center gap-2 text-sm text-muted
                                     border border-gray-200 dark:border-dark-600 rounded-xl py-2 hover:border-red-300 hover:text-red-500 transition-colors">
                    <FiHeart size={15} /> Wishlist
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 text-sm text-muted
                                     border border-gray-200 dark:border-dark-600 rounded-xl py-2 hover:border-blue-300 hover:text-blue-500 transition-colors">
                    <FiShare2 size={15} /> Share
                  </button>
                </div>
              </div>
            )}

            {!isAuthenticated && (
              <Link to="/login" state={{ from: { pathname: `/products/${id}` } }}
                className="btn-primary flex items-center justify-center gap-2 py-3">
                Login to Purchase
              </Link>
            )}
          </div>
        </div>

        {/* ── Tabs: Description / Specs / Reviews ── */}
        <div className="mt-14">
          <div className="flex border-b border-gray-200 dark:border-dark-700 gap-6 mb-8 overflow-x-auto">
            {["description", "specs", "reviews"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-sm font-semibold capitalize whitespace-nowrap transition-colors duration-200
                  ${activeTab === tab
                    ? "text-primary-600 dark:text-primary-400 border-b-2 border-primary-600 dark:border-primary-400"
                    : "text-muted hover:text-gray-700 dark:hover:text-gray-300"
                  }`}
              >
                {tab === "reviews" ? `Reviews (${product.numReviews})` : tab}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {/* Description tab */}
              {activeTab === "description" && (
                <div className="card p-6">
                  <p className="text-body leading-relaxed text-sm">{product.description}</p>
                </div>
              )}

              {/* Specs tab */}
              {activeTab === "specs" && (
                <div className="card overflow-hidden">
                  <table className="w-full text-sm">
                    <tbody className="divide-y divide-gray-100 dark:divide-dark-700">
                      {[
                        { label: "Category",  value: product.category },
                        { label: "Rating",    value: `${(product.rating || 0).toFixed(1)} / 5.0` },
                        { label: "Reviews",   value: `${product.numReviews} customer reviews` },
                        { label: "Stock",     value: product.stock > 0 ? `${product.stock} units available` : "Out of Stock" },
                        { label: "Price",     value: `₹${product.price.toLocaleString("en-IN")}` },
                        ...(hasDiscount ? [{ label: "Sale Price", value: `₹${salePrice.toLocaleString("en-IN")} (${discountPct}% off)` }] : []),
                        { label: "Added On",  value: new Date(product.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" }) },
                      ].map((row, i) => (
                        <tr key={row.label} className={i % 2 === 0 ? "bg-gray-50/50 dark:bg-dark-700/30" : ""}>
                          <td className="px-6 py-3.5 font-semibold text-gray-700 dark:text-gray-300 w-1/3">{row.label}</td>
                          <td className="px-6 py-3.5 text-body">{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Reviews tab */}
              {activeTab === "reviews" && (
                <div className="space-y-6">
                  {/* Rating summary */}
                  {product.numReviews > 0 && (
                    <div className="card p-6 flex items-center gap-8">
                      <div className="text-center">
                        <p className="text-5xl font-extrabold text-gray-900 dark:text-white">
                          {(product.rating || 0).toFixed(1)}
                        </p>
                        <StarRating rating={product.rating} />
                        <p className="text-muted text-xs mt-1">{product.numReviews} reviews</p>
                      </div>
                      <div className="flex-1 space-y-1.5">
                        {[5, 4, 3, 2, 1].map((star) => {
                          const count = product.reviews?.filter((r) => Math.round(r.rating) === star).length || 0;
                          const pct   = product.numReviews ? Math.round((count / product.numReviews) * 100) : 0;
                          return (
                            <div key={star} className="flex items-center gap-2 text-xs">
                              <span className="w-3 text-muted text-right">{star}</span>
                              <div className="flex-1 h-2 bg-gray-100 dark:bg-dark-700 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-yellow-400 rounded-full transition-all duration-500"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="w-7 text-muted">{pct}%</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Write a review */}
                  {isAuthenticated ? (
                    <div className="card p-6">
                      <h3 className="font-bold text-gray-900 dark:text-white mb-4">Write a Review</h3>
                      <form onSubmit={handleSubmitReview} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Your Rating *
                          </label>
                          <StarRating rating={reviewRating} onRate={setReviewRating} />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Your Review *
                          </label>
                          <textarea
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            rows={3}
                            className="input-field"
                            placeholder="Share your experience with this product..."
                            required
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={submittingReview || !reviewRating}
                          className="btn-primary"
                        >
                          {submittingReview ? "Submitting..." : "Submit Review"}
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div className="card p-6 text-center">
                      <p className="text-muted mb-3">Please log in to write a review.</p>
                      <Link to="/login" className="btn-primary inline-block">Login</Link>
                    </div>
                  )}

                  {/* Reviews list */}
                  <div className="space-y-4">
                    {product.reviews?.length === 0 ? (
                      <p className="text-muted text-center py-8">No reviews yet. Be the first to review!</p>
                    ) : (
                      product.reviews?.map((review) => (
                        <motion.div key={review._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-5">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300
                                              flex items-center justify-center font-bold text-sm flex-shrink-0">
                                {review.name?.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-semibold text-gray-900 dark:text-white text-sm">{review.name}</p>
                                <p className="text-xs text-muted">
                                  {new Date(review.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })}
                                </p>
                              </div>
                            </div>
                            <StarRating rating={review.rating} />
                          </div>
                          <p className="text-body text-sm leading-relaxed">{review.comment}</p>
                        </motion.div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── Related Products ── */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <h2 className="section-title mb-6">Related Products</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {relatedProducts.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Lightbox ── */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
            onClick={() => setLightboxOpen(false)}
          >
            <button
              className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full
                         flex items-center justify-center text-white transition-colors"
              onClick={() => setLightboxOpen(false)}
            >
              <FiX size={20} />
            </button>

            <motion.img
              key={lightboxImg}
              src={images[lightboxImg]?.url}
              alt="Product enlarged"
              className="max-w-full max-h-[90vh] object-contain rounded-xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              onClick={(e) => e.stopPropagation()}
            />

            {images.length > 1 && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); setLightboxImg((p) => Math.max(0, p - 1)); }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/10 hover:bg-white/20
                             rounded-full flex items-center justify-center text-white transition-colors"
                >
                  <FiChevronLeft size={22} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setLightboxImg((p) => Math.min(images.length - 1, p + 1)); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/10 hover:bg-white/20
                             rounded-full flex items-center justify-center text-white transition-colors"
                >
                  <FiChevronRight size={22} />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductDetailPage;
