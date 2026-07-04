import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiFilter, FiX, FiSearch, FiSliders,
  FiChevronDown, FiPackage,
} from "react-icons/fi";
import { fetchProducts } from "../redux/slices/productSlice";
import ProductCard      from "../components/common/ProductCard";
import ProductSkeleton  from "../components/common/ProductSkeleton";
import Pagination       from "../components/common/Pagination";
import useDebounce      from "../hooks/useDebounce";

const CATEGORIES = [
  "Electronics", "Clothing", "Books", "Home & Kitchen",
  "Sports", "Beauty", "Toys", "Automotive", "Other",
];

const SORT_OPTIONS = [
  { value: "-createdAt", label: "Newest First" },
  { value: "price",      label: "Price: Low → High" },
  { value: "-price",     label: "Price: High → Low" },
  { value: "-rating",    label: "Top Rated" },
  { value: "-numReviews",label: "Most Reviewed" },
];

const ProductsPage = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, loading, total, pages } = useSelector((s) => s.products);

  /* ── Local state ─────────────────────────────── */
  const [showFilters,   setShowFilters]   = useState(false);
  const [localKeyword,  setLocalKeyword]  = useState(searchParams.get("keyword") || "");
  const [category,      setCategory]      = useState(searchParams.get("category") || "");
  const [minPrice,      setMinPrice]      = useState(searchParams.get("minPrice") || "");
  const [maxPrice,      setMaxPrice]      = useState(searchParams.get("maxPrice") || "");
  const [sort,          setSort]          = useState(searchParams.get("sort") || "-createdAt");
  const [page,          setPage]          = useState(parseInt(searchParams.get("page") || "1", 10));

  // Debounced search — 450ms delay prevents API hammering on every keystroke
  const debouncedKeyword = useDebounce(localKeyword, 450);

  // Reset to page 1 whenever search/filter changes (not on sort or page itself)
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) { isFirstRender.current = false; return; }
    setPage(1);
  }, [debouncedKeyword, category, minPrice, maxPrice]);

  /* ── Fetch products ──────────────────────────── */
  useEffect(() => {
    const params = { sort, page, limit: 12 };
    if (debouncedKeyword) params.keyword  = debouncedKeyword;
    if (category)         params.category = category;
    if (minPrice)         params.minPrice = minPrice;
    if (maxPrice)         params.maxPrice = maxPrice;

    dispatch(fetchProducts(params));

    // Sync URL
    const url = {};
    if (debouncedKeyword) url.keyword  = debouncedKeyword;
    if (category)         url.category = category;
    if (minPrice)         url.minPrice = minPrice;
    if (maxPrice)         url.maxPrice = maxPrice;
    if (sort !== "-createdAt") url.sort = sort;
    if (page > 1)              url.page = page;
    setSearchParams(url, { replace: true });
  }, [dispatch, debouncedKeyword, category, minPrice, maxPrice, sort, page, setSearchParams]);

  /* ── Helpers ─────────────────────────────────── */
  const clearAll = () => {
    setLocalKeyword(""); setCategory(""); setMinPrice("");
    setMaxPrice(""); setSort("-createdAt"); setPage(1);
  };

  const hasFilters = !!(debouncedKeyword || category || minPrice || maxPrice);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── Page header ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">All Products</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {loading
                ? "Searching..."
                : `${total} product${total !== 1 ? "s" : ""} found${debouncedKeyword ? ` for "${debouncedKeyword}"` : ""}`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {hasFilters && (
              <button
                onClick={clearAll}
                className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600 font-medium
                           px-3 py-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                <FiX size={14} /> Clear all
              </button>
            )}

            {/* Sort */}
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => { setSort(e.target.value); setPage(1); }}
                className="input-field text-sm pl-3 pr-8 w-auto appearance-none cursor-pointer"
                aria-label="Sort products"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <FiChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>

            {/* Mobile filter button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-1.5 btn-secondary text-sm py-2 lg:hidden"
            >
              <FiSliders size={14} />
              Filters
              {hasFilters && <span className="w-2 h-2 bg-blue-600 rounded-full" />}
            </button>
          </div>
        </div>

        <div className="flex gap-6">

          {/* ── Sidebar / Filters ── */}
          <aside className={`${showFilters ? "block" : "hidden"} lg:block w-full lg:w-64 flex-shrink-0`}>
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700
                            shadow-sm p-5 space-y-6 sticky top-24">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 text-sm">
                  <FiFilter size={15} /> Filters
                </h2>
                {hasFilters && (
                  <button onClick={clearAll} className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium">
                    Reset
                  </button>
                )}
              </div>

              {/* Search */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Search
                </label>
                <div className="relative">
                  <FiSearch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <input
                    type="text"
                    value={localKeyword}
                    onChange={(e) => setLocalKeyword(e.target.value)}
                    placeholder="Name, category, brand…"
                    className="input-field pl-9 text-sm"
                    aria-label="Search products"
                  />
                  {localKeyword && (
                    <button
                      onClick={() => setLocalKeyword("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      aria-label="Clear search"
                    >
                      <FiX size={13} />
                    </button>
                  )}
                </div>
                {/* Live hint */}
                {localKeyword && localKeyword !== debouncedKeyword && (
                  <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
                    Searching…
                  </p>
                )}
              </div>

              {/* Category */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Category
                </label>
                <div className="space-y-0.5">
                  {[{ value: "", label: "All Categories" }, ...CATEGORIES.map((c) => ({ value: c, label: c }))].map((opt) => (
                    <label key={opt.value} className="flex items-center gap-2 cursor-pointer group py-1.5 rounded-lg px-1 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                      <input
                        type="radio"
                        name="category"
                        value={opt.value}
                        checked={category === opt.value}
                        onChange={() => setCategory(opt.value)}
                        className="accent-blue-600"
                      />
                      <span className={`text-sm transition-colors ${
                        category === opt.value
                          ? "font-semibold text-blue-600 dark:text-blue-400"
                          : "text-gray-700 dark:text-gray-300"
                      }`}>
                        {opt.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price range */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Price (₹)
                </label>
                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="Min"
                    className="input-field text-sm"
                    min="0"
                  />
                  <span className="text-gray-400 text-sm flex-shrink-0">–</span>
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="Max"
                    className="input-field text-sm"
                    min="0"
                  />
                </div>
              </div>
            </div>
          </aside>

          {/* ── Products grid ── */}
          <div className="flex-1 min-w-0">

            {/* Active filter chips */}
            <AnimatePresence>
              {hasFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex flex-wrap gap-2 mb-4 overflow-hidden"
                >
                  {debouncedKeyword && (
                    <Chip label={`"${debouncedKeyword}"`} onRemove={() => setLocalKeyword("")} />
                  )}
                  {category && (
                    <Chip label={category} onRemove={() => setCategory("")} />
                  )}
                  {(minPrice || maxPrice) && (
                    <Chip
                      label={`₹${minPrice || "0"} – ₹${maxPrice || "∞"}`}
                      onRemove={() => { setMinPrice(""); setMaxPrice(""); }}
                    />
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {loading
                ? Array.from({ length: 12 }).map((_, i) => <ProductSkeleton key={i} />)
                : products.map((product, i) => (
                    <motion.div
                      key={product._id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.04, 0.3) }}
                    >
                      <ProductCard product={product} />
                    </motion.div>
                  ))}
            </div>

            {/* Empty state */}
            {!loading && products.length === 0 && (
              <div className="text-center py-24 px-4">
                <div className="w-20 h-20 bg-gray-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FiPackage size={32} className="text-gray-400 dark:text-slate-500" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                  No products found
                </h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-5">
                  {debouncedKeyword
                    ? `No results for "${debouncedKeyword}". Try a different search term.`
                    : "Try adjusting your filters."}
                </p>
                <button onClick={clearAll} className="btn-primary">
                  Clear filters
                </button>
              </div>
            )}

            {/* Pagination */}
            <Pagination
              currentPage={page}
              totalPages={pages}
              onPageChange={setPage}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* Reusable filter chip */
const Chip = ({ label, onRemove }) => (
  <span className="inline-flex items-center gap-1.5 bg-blue-50 dark:bg-blue-900/20
                   text-blue-700 dark:text-blue-300 text-xs font-semibold
                   px-3 py-1.5 rounded-full border border-blue-200 dark:border-blue-800">
    {label}
    <button
      onClick={onRemove}
      className="hover:text-blue-900 dark:hover:text-white transition-colors"
      aria-label="Remove filter"
    >
      <FiX size={11} />
    </button>
  </span>
);

export default ProductsPage;
