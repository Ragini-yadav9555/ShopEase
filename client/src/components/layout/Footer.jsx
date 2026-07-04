import { Link } from "react-router-dom";
import { FiGithub, FiTwitter, FiInstagram, FiMail, FiPhone, FiMapPin } from "react-icons/fi";

const CATEGORIES = ["Electronics", "Clothing", "Books", "Home & Kitchen", "Sports", "Beauty"];

const Footer = () => {
  return (
    <footer className="bg-gray-900 dark:bg-dark-950 text-gray-400 mt-auto">
      {/* Main footer content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand + tagline */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-1 mb-4">
              <span className="text-2xl font-extrabold text-white">Shop</span>
              <span className="text-2xl font-extrabold text-accent-500">Ease</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-5">
              Your one-stop destination for premium products at unbeatable prices.
              Quality guaranteed, delivered to your doorstep.
            </p>
            <div className="space-y-2 text-sm">
              <a href="mailto:support@shopease.com" className="flex items-center gap-2 hover:text-white transition-colors">
                <FiMail size={14} /> support@shopease.com
              </a>
              <a href="tel:+911800001234" className="flex items-center gap-2 hover:text-white transition-colors">
                <FiPhone size={14} /> +91 1800 001 234
              </a>
              <span className="flex items-center gap-2">
                <FiMapPin size={14} /> Mumbai, Maharashtra, India
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Quick Links</h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { to: "/",          label: "Home" },
                { to: "/products",  label: "All Products" },
                { to: "/cart",      label: "Shopping Cart" },
                { to: "/orders",    label: "My Orders" },
                { to: "/dashboard", label: "My Account" },
              ].map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="hover:text-white transition-colors hover:translate-x-1 inline-block">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Categories</h3>
            <ul className="space-y-2.5 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/products?category=${encodeURIComponent(cat)}`}
                    className="hover:text-white transition-colors hover:translate-x-1 inline-block"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social + Newsletter */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Stay Connected</h3>
            <div className="flex gap-3 mb-6">
              {[
                { href: "#", icon: <FiGithub size={18} />,    label: "GitHub" },
                { href: "#", icon: <FiTwitter size={18} />,   label: "Twitter" },
                { href: "#", icon: <FiInstagram size={18} />, label: "Instagram" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-9 h-9 rounded-lg bg-gray-800 dark:bg-dark-800 flex items-center justify-center
                             hover:bg-primary-600 hover:text-white transition-all duration-200"
                >
                  {s.icon}
                </a>
              ))}
            </div>

            <p className="text-sm mb-3 text-gray-400">Subscribe to our newsletter</p>
            <form onSubmit={(e) => e.preventDefault()} className="flex gap-2">
              <input
                type="email"
                placeholder="Your email"
                className="flex-1 px-3 py-2 rounded-lg bg-gray-800 dark:bg-dark-800 text-white text-sm
                           placeholder-gray-500 border border-gray-700 focus:outline-none focus:border-primary-500 transition-colors"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Go
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800 dark:border-dark-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} ShopEase. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Sitemap</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
