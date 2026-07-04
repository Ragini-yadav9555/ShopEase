import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  FiGrid, FiPackage, FiShoppingBag, FiUsers, FiLogOut,
  FiHome, FiMenu, FiX, FiSun, FiMoon,
} from "react-icons/fi";
import { logout } from "../../redux/slices/authSlice";
import { useTheme } from "../../context/ThemeContext";

const navItems = [
  { to: "/admin",          label: "Dashboard", icon: <FiGrid size={18} />,        end: true },
  { to: "/admin/products", label: "Products",  icon: <FiPackage size={18} /> },
  { to: "/admin/orders",   label: "Orders",    icon: <FiShoppingBag size={18} /> },
  { to: "/admin/users",    label: "Users",     icon: <FiUsers size={18} /> },
];

const AdminLayout = () => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { user }  = useSelector((s) => s.auth);
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Branding */}
      <div className="px-6 py-5 border-b border-gray-800">
        <div className="flex items-center gap-1">
          <span className="text-xl font-bold text-white">Shop</span>
          <span className="text-xl font-bold text-accent-500">Ease</span>
        </div>
        <p className="text-xs text-gray-500 mt-1 font-medium uppercase tracking-wider">Admin Panel</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-primary-600 text-white shadow-glow"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="px-4 py-4 border-t border-gray-800 space-y-1">
        <NavLink
          to="/"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
        >
          <FiHome size={18} /> View Store
        </NavLink>
        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-white transition-colors w-full text-left"
        >
          {theme === "dark" ? <FiSun size={18} /> : <FiMoon size={18} />}
          {theme === "dark" ? "Light Mode" : "Dark Mode"}
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-900/30 hover:text-red-300 transition-colors w-full text-left"
        >
          <FiLogOut size={18} /> Sign Out
        </button>
      </div>

      {/* User info */}
      <div className="px-4 py-3 border-t border-gray-800 bg-gray-950">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-primary-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-dark-900">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 bg-gray-900 text-gray-300 flex-col flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 bg-gray-900 text-gray-300 flex flex-col z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-14 bg-white dark:bg-dark-800 border-b border-gray-200 dark:border-dark-700 flex items-center px-4 gap-3 flex-shrink-0 shadow-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
          >
            <FiMenu size={20} />
          </button>
          <span className="font-semibold text-gray-700 dark:text-gray-300 text-sm">
            Admin Panel
          </span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-50 dark:bg-dark-900">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
