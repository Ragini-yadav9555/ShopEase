import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { FiUser, FiPackage, FiShoppingBag, FiEdit } from "react-icons/fi";

const DashboardPage = () => {
  const { user } = useSelector((s) => s.auth);

  const quickLinks = [
    { to: "/profile", icon: <FiEdit size={24} />, label: "Edit Profile", desc: "Update your personal info" },
    { to: "/orders", icon: <FiPackage size={24} />, label: "My Orders", desc: "Track and view orders" },
    { to: "/products", icon: <FiShoppingBag size={24} />, label: "Shop Now", desc: "Browse our catalog" },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl text-white p-6 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold">Hello, {user?.name?.split(" ")[0]}!</h1>
            <p className="text-blue-100 text-sm">{user?.email}</p>
            <span className="badge bg-white/20 text-white mt-1 capitalize">{user?.role}</span>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {quickLinks.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="card p-6 hover:shadow-md transition-shadow flex flex-col items-center text-center gap-3"
          >
            <div className="p-3 bg-primary-50 text-primary-600 rounded-xl">{link.icon}</div>
            <div>
              <p className="font-semibold text-gray-900">{link.label}</p>
              <p className="text-sm text-gray-500">{link.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Profile Summary */}
      <div className="card p-6 mt-6">
        <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FiUser size={18} className="text-primary-600" /> Profile Summary
        </h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          {[
            { label: "Full Name", value: user?.name },
            { label: "Email", value: user?.email },
            { label: "City", value: user?.address?.city || "—" },
            { label: "Country", value: user?.address?.country || "—" },
          ].map(({ label, value }) => (
            <div key={label}>
              <dt className="text-gray-500 text-xs">{label}</dt>
              <dd className="font-medium text-gray-900 mt-0.5">{value}</dd>
            </div>
          ))}
        </dl>
        <Link to="/profile" className="btn-primary inline-block mt-4 text-sm">
          Edit Profile
        </Link>
      </div>
    </div>
  );
};

export default DashboardPage;
