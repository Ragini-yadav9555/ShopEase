import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";

/**
 * CategoryCard
 * Displays a category with a background image, gradient overlay,
 * name, short description, and product count.
 *
 * Props:
 *   cat  — { name, description, emoji, image, color, count }
 *   index — animation stagger index
 */
const CategoryCard = ({ cat, index = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: index * 0.07, duration: 0.4, ease: "easeOut" }}
      whileHover={{ y: -5 }}
    >
      <Link
        to={`/products?category=${encodeURIComponent(cat.name)}`}
        className="group block relative overflow-hidden rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.10)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.18)] transition-all duration-350"
        aria-label={`Browse ${cat.name}`}
      >
        {/* ── Background image ── */}
        <div className="relative h-44 sm:h-52 overflow-hidden">
          <img
            src={cat.image}
            alt={cat.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            loading="lazy"
            onError={(e) => {
              e.target.onerror = null; // prevent infinite loop
              e.target.src = `https://placehold.co/600x400/1e40af/ffffff?text=${encodeURIComponent(cat.name)}`;
            }}
          />

          {/* Dark scrim so text is always legible */}
          <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors duration-350" />

          {/* Colour gradient from bottom */}
          <div
            className={`absolute inset-0 bg-gradient-to-t ${cat.color} opacity-60 group-hover:opacity-70 transition-opacity duration-350`}
          />
        </div>

        {/* ── Text content overlaid at bottom ── */}
        <div className="absolute inset-0 flex flex-col justify-end p-4">
          {/* Emoji chip */}
          <span className="text-2xl mb-1 drop-shadow">{cat.emoji}</span>

          {/* Name */}
          <h3 className="text-white font-extrabold text-base sm:text-lg leading-tight drop-shadow">
            {cat.name}
          </h3>

          {/* Description — visible on md+ */}
          <p className="text-white/80 text-xs mt-0.5 line-clamp-1 hidden sm:block">
            {cat.description}
          </p>

          {/* Count + arrow row */}
          <div className="flex items-center justify-between mt-2">
            <span className="inline-flex items-center bg-white/20 backdrop-blur-sm text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">
              {cat.count}
            </span>

            <span className="w-7 h-7 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center
                             translate-x-3 opacity-0 group-hover:translate-x-0 group-hover:opacity-100
                             transition-all duration-300">
              <FiArrowRight size={13} className="text-white" />
            </span>
          </div>
        </div>

        {/* ── Shine sweep on hover ── */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
          <div className="absolute -inset-full top-0 h-full w-1/3 bg-white/10 rotate-12
                          translate-x-[-120%] group-hover:translate-x-[400%] transition-transform duration-700 ease-out" />
        </div>
      </Link>
    </motion.div>
  );
};

export default CategoryCard;
