import { useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import {
  FiArrowRight, FiTruck, FiShield, FiHeadphones,
  FiRefreshCw, FiTag, FiAward, FiStar, FiZap,
  FiShoppingBag,
} from "react-icons/fi";
import { fetchFeaturedProducts } from "../redux/slices/productSlice";
import CategoryCard        from "../components/common/CategoryCard";
import FeaturedProductCard from "../components/common/FeaturedProductCard";
import ProductSkeleton     from "../components/common/ProductSkeleton";

/* ─── Static data ───────────────────────────────────────────── */

const CATEGORIES = [
  {
    name:        "Electronics",
    description: "Smartphones, laptops, audio & more",
    emoji:       "💻",
    image:       "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600&q=80",
    color:       "from-blue-600/80 to-indigo-700/80",
    count:       "500+ products",
  },
  {
    name:        "Clothing",
    description: "Fashion for every style & season",
    emoji:       "👗",
    image:       "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=600&q=80",
    color:       "from-pink-500/80 to-rose-700/80",
    count:       "1,200+ products",
  },
  {
    name:        "Books",
    description: "Bestsellers, textbooks & rare finds",
    emoji:       "📚",
    image:       "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80",
    color:       "from-amber-500/80 to-yellow-700/80",
    count:       "800+ products",
  },
  {
    name:        "Home & Kitchen",
    description: "Everything for your dream home",
    emoji:       "🏠",
    image:       "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80",
    color:       "from-emerald-500/80 to-green-700/80",
    count:       "650+ products",
  },
  {
    name:        "Sports",
    description: "Gear up for any sport or fitness goal",
    emoji:       "⚽",
    image:       "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&q=80",
    color:       "from-orange-500/80 to-red-600/80",
    count:       "400+ products",
  },
  {
    name:        "Beauty",
    description: "Skincare, makeup & personal care",
    emoji:       "💄",
    image:       "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80",
    color:       "from-purple-500/80 to-violet-700/80",
    count:       "350+ products",
  },
  {
    name:        "Toys",
    description: "Fun & educational for all ages",
    emoji:       "🧸",
    image:       "https://images.unsplash.com/photo-1531746790731-6c087fecd65a?w=600&q=80",
    color:       "from-cyan-500/80 to-sky-700/80",
    count:       "250+ products",
  },
  {
    name:        "Automotive",
    description: "Parts, accessories & car care",
    emoji:       "🚗",
    image:       "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=600&q=80",
    color:       "from-slate-500/80 to-gray-700/80",
    count:       "200+ products",
  },
];

const FEATURES = [
  {
    icon:  <FiTruck     size={26} />,
    title: "Fast Delivery",
    desc:  "Free shipping on orders over ₹1,000. Same-day delivery available.",
    bg:    "bg-blue-50   dark:bg-blue-900/20",
    text:  "text-blue-600   dark:text-blue-400",
  },
  {
    icon:  <FiShield    size={26} />,
    title: "Secure Payments",
    desc:  "100% secure transactions with SSL encryption.",
    bg:    "bg-green-50  dark:bg-green-900/20",
    text:  "text-green-600  dark:text-green-400",
  },
  {
    icon:  <FiRefreshCw size={26} />,
    title: "Easy Returns",
    desc:  "30-day hassle-free return policy. No questions asked.",
    bg:    "bg-purple-50 dark:bg-purple-900/20",
    text:  "text-purple-600 dark:text-purple-400",
  },
  {
    icon:  <FiHeadphones size={26} />,
    title: "24/7 Support",
    desc:  "Round-the-clock help via chat, email & phone.",
    bg:    "bg-orange-50 dark:bg-orange-900/20",
    text:  "text-orange-600 dark:text-orange-400",
  },
  {
    icon:  <FiAward size={26} />,
    title: "Quality Products",
    desc:  "Curated selection of 100% genuine, premium products.",
    bg:    "bg-yellow-50 dark:bg-yellow-900/20",
    text:  "text-yellow-600 dark:text-yellow-400",
  },
  {
    icon:  <FiTag size={26} />,
    title: "Best Deals",
    desc:  "Daily deals & exclusive discounts up to 70% off.",
    bg:    "bg-red-50    dark:bg-red-900/20",
    text:  "text-red-600    dark:text-red-400",
  },
];

const STATS = [
  { value: "50K+", label: "Happy Customers" },
  { value: "10K+", label: "Products Listed" },
  { value: "500+", label: "Brands" },
  { value: "4.9★", label: "Avg. Rating" },
];

const HERO_PRODUCTS = [
  { img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=280&q=80",  title: "Smart Watch",    price: "₹4,999" },
  { img: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=280&q=80",  title: "Beauty Set",     price: "₹1,499" },
  { img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=280&q=80",      title: "Sneakers",       price: "₹3,299" },
  { img: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=280&q=80",      title: "Bestseller",     price: "₹399"   },
];

/* ─── Skeleton grid (used while featured products load) ─────── */
const FeaturedSkeleton = () => (
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
    {Array.from({ length: 8 }).map((_, i) => (
      <ProductSkeleton key={i} />
    ))}
  </div>
);

/* ─── Page component ─────────────────────────────────────────── */
const HomePage = () => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();

  const { featuredProducts, loading }    = useSelector((s) => s.products);
  // Read auth state so Join Free redirects logged-in users to dashboard
  const { isAuthenticated, loading: authLoading } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(fetchFeaturedProducts());
  }, [dispatch]);

  /** Smooth-scroll to a section by id; falls back to /products */
  const scrollToSection = useCallback((e, sectionId) => {
    e.preventDefault();
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      navigate("/products");
    }
  }, [navigate]);

  /**
   * handleJoinFree
   * ─ Logged-in  → go to dashboard
   * ─ Guest      → go to /register
   * Uses navigate() so React Router handles it — never causes a page reload.
   */
  const handleJoinFree = useCallback((e) => {
    e.preventDefault();
    if (isAuthenticated) {
      navigate("/dashboard");
    } else {
      navigate("/register");
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="bg-gray-50 dark:bg-slate-900">

      {/* ══════════════════════════════════════════════════════
          HERO SECTION
         ══════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900">
        {/* Decorative blobs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-40 -right-40 w-[28rem] h-[28rem] bg-blue-500/15 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-[28rem] h-[28rem] bg-indigo-500/15 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-400/10 rounded-full blur-2xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

            {/* Left: copy ───────────────────────── */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
            >
              <span className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm
                               text-blue-200 text-xs font-semibold px-3 py-1.5 rounded-full mb-6 border border-white/10">
                <FiZap size={11} /> New arrivals every day
              </span>

              <h1 className="text-4xl md:text-5xl lg:text-[3.5rem] font-extrabold text-white leading-[1.1] mb-5 tracking-tight">
                Shop Smarter,<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-300 to-amber-400">
                  Live Better
                </span>
              </h1>

              <p className="text-blue-200 text-base sm:text-lg leading-relaxed mb-8 max-w-lg">
                Discover thousands of premium products at unbeatable prices.
                Quality guaranteed, delivered to your doorstep — fast.
              </p>

              {/* Stat chips */}
              <div className="flex flex-wrap gap-3 mb-8">
                {STATS.map((s) => (
                  <div key={s.label}
                    className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl px-4 py-2.5 text-center">
                    <p className="text-white font-extrabold text-lg leading-none">{s.value}</p>
                    <p className="text-blue-300 text-xs mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* ── CTA Buttons ──────────────────────────────────────
                  • "Shop Now"  → smooth scroll to #categories
                  • "Join Free" → navigate to /register (guests)
                                  navigate to /dashboard (logged-in users)
                  Both use explicit handlers — no <a href> that could reload.
              ── */}
              <div className="flex flex-wrap gap-3">

                {/* Shop Now */}
                <button
                  type="button"
                  onClick={(e) => scrollToSection(e, "categories")}
                  className="inline-flex items-center gap-2
                             bg-orange-500 hover:bg-orange-400 active:bg-orange-600
                             text-white font-bold px-7 py-3.5 rounded-xl
                             shadow-lg hover:shadow-xl
                             transform hover:-translate-y-0.5 active:translate-y-0
                             transition-all duration-200
                             focus:outline-none focus:ring-2 focus:ring-orange-300 focus:ring-offset-2 focus:ring-offset-transparent
                             cursor-pointer"
                  aria-label="Scroll down to browse product categories"
                >
                  Shop Now <FiArrowRight size={18} />
                </button>

                {/* Join Free — smart button: guest → /register, logged-in → /dashboard */}
                <button
                  type="button"
                  onClick={handleJoinFree}
                  disabled={authLoading}
                  className="inline-flex items-center gap-2
                             bg-white/20 hover:bg-white/30 active:bg-white/40
                             disabled:opacity-60 disabled:cursor-not-allowed
                             border border-white/40 hover:border-white/60
                             text-white font-semibold
                             px-7 py-3.5 rounded-xl
                             transform hover:-translate-y-0.5 active:translate-y-0
                             transition-all duration-200
                             focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 focus:ring-offset-transparent
                             cursor-pointer"
                  aria-label={isAuthenticated ? "Go to your dashboard" : "Create a free account"}
                >
                  {authLoading ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                      </svg>
                      Loading…
                    </>
                  ) : isAuthenticated ? (
                    <>My Dashboard <FiArrowRight size={18} /></>
                  ) : (
                    <>Join Free <FiArrowRight size={18} /></>
                  )}
                </button>
              </div>
            </motion.div>

            {/* Right: floating product cards ─────── */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="hidden lg:grid grid-cols-2 gap-4"
            >
              {HERO_PRODUCTS.map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 + i * 0.1 }}
                  className={`bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl overflow-hidden ${i % 2 === 1 ? "mt-8" : ""}`}
                >
                  <img src={item.img} alt={item.title}
                    className="w-full h-36 object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://placehold.co/280x144/1e3a8a/ffffff?text=" + encodeURIComponent(item.title);
                    }}
                  />
                  <div className="p-3.5">
                    <p className="text-white font-semibold text-sm">{item.title}</p>
                    <p className="text-orange-300 font-extrabold text-base">{item.price}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          QUICK FEATURES BAR
         ══════════════════════════════════════════════════════ */}
      <section className="bg-white dark:bg-slate-800 border-b border-gray-100 dark:border-slate-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {FEATURES.slice(0, 4).map((f) => (
              <div key={f.title} className="flex items-center gap-3 py-1">
                <div className={`w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center ${f.bg} ${f.text}`}>
                  {f.icon}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{f.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate hidden md:block">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          CATEGORIES SECTION
         ══════════════════════════════════════════════════════ */}
      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 scroll-mt-20">
        {/* Section header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest mb-1.5">
              Explore
            </p>
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">
              Shop by Category
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1.5">
              Browse our curated collection across {CATEGORIES.length} categories
            </p>
          </div>
          <Link
            to="/products"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold
                       text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
          >
            All categories <FiArrowRight size={15} />
          </Link>
        </div>

        {/* 4-column grid on desktop, 2-col on mobile */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {CATEGORIES.map((cat, i) => (
            <CategoryCard key={cat.name} cat={cat} index={i} />
          ))}
        </div>

        {/* Mobile "all categories" link */}
        <div className="mt-6 text-center sm:hidden">
          <Link to="/products"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
            Browse all categories <FiArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          FEATURED PRODUCTS SECTION
         ══════════════════════════════════════════════════════ */}
      <section id="featured" className="bg-white dark:bg-slate-800/50 py-14 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section header */}
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest mb-1.5">
                Hand-picked
              </p>
              <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">
                Featured Products
              </h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1.5">
                Carefully selected top picks across every category
              </p>
            </div>
            <Link
              to="/products"
              className="hidden sm:inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700
                         text-white text-sm font-semibold px-5 py-2.5 rounded-xl
                         shadow hover:shadow-md transition-all duration-200"
            >
              View All <FiArrowRight size={15} />
            </Link>
          </div>

          {/* Product grid / skeleton */}
          {loading ? (
            <FeaturedSkeleton />
          ) : featuredProducts.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                {featuredProducts.map((product, i) => (
                  <FeaturedProductCard key={product._id} product={product} index={i} />
                ))}
              </div>

              {/* View all — centred CTA below grid */}
              <div className="mt-10 text-center">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700
                             text-white font-bold px-8 py-3.5 rounded-xl
                             shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
                >
                  <FiShoppingBag size={18} /> View All Products
                </Link>
              </div>
            </>
          ) : (
            /* Empty state */
            <div className="text-center py-24 px-4">
              <div className="w-20 h-20 bg-gray-100 dark:bg-slate-700 rounded-full
                              flex items-center justify-center mx-auto mb-4">
                <FiShoppingBag size={32} className="text-gray-400 dark:text-gray-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                No featured products yet
              </h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
                Products marked as featured will appear here.
              </p>
              <Link to="/products"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors">
                Browse All Products <FiArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          WHY SHOPEASE — FULL FEATURES SECTION
         ══════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <p className="text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest mb-2">
            Why ShopEase?
          </p>
          <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">
            Everything You Need
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-3 max-w-xl mx-auto text-sm">
            Every feature built from the ground up with you in mind — from discovery to doorstep.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ delay: i * 0.07, duration: 0.4 }}
              className="group bg-white dark:bg-slate-800 rounded-2xl p-6
                         border border-gray-100 dark:border-slate-700
                         shadow-[0_2px_12px_rgba(0,0,0,0.06)]
                         hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)]
                         dark:shadow-[0_2px_12px_rgba(0,0,0,0.3)]
                         dark:hover:shadow-[0_8px_30px_rgba(0,0,0,0.5)]
                         hover:-translate-y-1 transition-all duration-300"
            >
              <div className={`w-14 h-14 rounded-2xl ${f.bg} ${f.text}
                               flex items-center justify-center mb-4
                               group-hover:scale-110 transition-transform duration-300`}>
                {f.icon}
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-2 text-base">{f.title}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          CTA BANNER
         ══════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-gradient-to-r from-orange-500 to-amber-500">
        {/* Decorative circles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/5 rounded-full" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-black/5  rounded-full" />
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <div className="flex justify-center gap-1 mb-4">
            {[...Array(5)].map((_, i) => (
              <FiStar key={i} size={20} className="text-white/90 fill-white/90" style={{ fill: "rgba(255,255,255,.9)" }} />
            ))}
          </div>

          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-3 tracking-tight">
            Ready to start shopping?
          </h2>
          <p className="text-orange-100 text-lg mb-8 max-w-lg mx-auto">
            Join 50,000+ happy customers. Create a free account and unlock exclusive deals today.
          </p>

          {/* Get Started — same smart navigation as "Join Free" */}
          <button
            type="button"
            onClick={handleJoinFree}
            disabled={authLoading}
            className="inline-flex items-center gap-2
                       bg-white text-orange-600 font-bold
                       px-8 py-4 rounded-xl shadow-lg
                       hover:bg-orange-50 active:bg-orange-100
                       disabled:opacity-60 disabled:cursor-not-allowed
                       transform hover:-translate-y-0.5 active:translate-y-0
                       hover:shadow-xl transition-all duration-200
                       focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-orange-500"
            aria-label={isAuthenticated ? "Go to your dashboard" : "Create a free account on ShopEase"}
          >
            {authLoading ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Loading…
              </>
            ) : isAuthenticated ? (
              <>Go to Dashboard <FiArrowRight size={18} /></>
            ) : (
              <>Get Started — It's Free <FiArrowRight size={18} /></>
            )}
          </button>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
