/**
 * ProductSkeleton
 * Animated loading placeholder matching FeaturedProductCard / ProductCard dimensions.
 */
const Shimmer = ({ className = "" }) => (
  <div
    className={`rounded-lg bg-gray-200 dark:bg-slate-700 overflow-hidden relative ${className}`}
    style={{ backgroundImage: "linear-gradient(90deg,transparent 0%,rgba(255,255,255,.35) 50%,transparent 100%)", backgroundSize: "200% 100%", animation: "shimmer 1.5s infinite linear" }}
  />
);

const ProductSkeleton = ({ featured = false }) => (
  <div className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col">
    {/* Image */}
    <div className={`bg-gray-200 dark:bg-slate-700 ${featured ? "aspect-[4/3]" : "aspect-square"} relative overflow-hidden`}>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "linear-gradient(90deg,#e2e8f0 0%,#f1f5f9 50%,#e2e8f0 100%)",
          backgroundSize: "200% 100%",
          animation: "shimmer 1.5s infinite linear",
        }}
      />
    </div>

    {/* Text lines */}
    <div className="p-4 space-y-3">
      <Shimmer className="h-2.5 w-16" />
      <Shimmer className="h-3.5 w-full" />
      <Shimmer className="h-3.5 w-3/4" />
      {featured && <Shimmer className="h-3 w-full" />}
      <Shimmer className="h-2.5 w-24" />
      <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-slate-700">
        <Shimmer className="h-5 w-20" />
        <Shimmer className="h-8 w-16 rounded-xl" />
      </div>
    </div>

    <style>{`
      @keyframes shimmer {
        from { background-position: -200% 0; }
        to   { background-position:  200% 0; }
      }
    `}</style>
  </div>
);

export default ProductSkeleton;
