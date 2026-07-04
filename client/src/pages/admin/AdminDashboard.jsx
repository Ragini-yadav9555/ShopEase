import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FiUsers, FiPackage, FiShoppingBag, FiDollarSign, FiAlertCircle } from "react-icons/fi";
import { fetchDashboard } from "../../redux/slices/adminSlice";
import Spinner from "../../components/common/Spinner";

const STATUS_COLORS = {
  Processing: "bg-yellow-50 text-yellow-700",
  Shipped: "bg-blue-50 text-blue-700",
  Delivered: "bg-green-50 text-green-700",
  Cancelled: "bg-red-50 text-red-700",
};

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { dashboard, loading } = useSelector((s) => s.admin);

  useEffect(() => {
    dispatch(fetchDashboard());
  }, [dispatch]);

  if (loading || !dashboard) return <Spinner />;

  const stats = [
    { label: "Total Users",  value: dashboard.totalUsers,    icon: <FiUsers size={22} />,       color: "bg-blue-500",   bg: "bg-blue-50 dark:bg-blue-900/20",   text: "text-blue-600 dark:text-blue-400" },
    { label: "Products",     value: dashboard.totalProducts, icon: <FiPackage size={22} />,     color: "bg-purple-500", bg: "bg-purple-50 dark:bg-purple-900/20", text: "text-purple-600 dark:text-purple-400" },
    { label: "Total Orders", value: dashboard.totalOrders,   icon: <FiShoppingBag size={22} />, color: "bg-green-500",  bg: "bg-green-50 dark:bg-green-900/20",  text: "text-green-600 dark:text-green-400" },
    { label: "Revenue",      value: `₹${(dashboard.totalRevenue || 0).toLocaleString("en-IN")}`, icon: <FiDollarSign size={22} />, color: "bg-accent-500", bg: "bg-orange-50 dark:bg-orange-900/20", text: "text-accent-500 dark:text-accent-400" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <div className={`w-11 h-11 rounded-xl ${s.bg} ${s.text} flex items-center justify-center mb-3`}>
              {s.icon}
            </div>
            <p className="text-xs text-muted font-medium">{s.label}</p>
            <p className="text-2xl font-extrabold text-gray-900 dark:text-white mt-0.5">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="card p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-white">Recent Orders</h2>
            <Link to="/admin/orders" className="text-sm text-primary-600 dark:text-primary-400 hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {dashboard.recentOrders?.length === 0 && (
              <p className="text-sm text-muted">No orders yet</p>
            )}
            {dashboard.recentOrders?.map((order) => (
              <div key={order._id} className="flex items-center justify-between text-sm py-2 border-b divider last:border-0 last:pb-0">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{order.user?.name}</p>
                  <p className="text-xs text-muted font-mono">#{order._id.slice(-6).toUpperCase()}</p>
                </div>
                <div className="text-right">
                  <span className={`badge text-xs ${STATUS_COLORS[order.orderStatus] || "bg-gray-100 text-gray-700"}`}>
                    {order.orderStatus}
                  </span>
                  <p className="text-xs text-muted mt-1 font-semibold">
                    ₹{order.totalAmount?.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="card p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <FiAlertCircle size={17} className="text-orange-500" /> Low Stock
            </h2>
            <Link to="/admin/products" className="text-sm text-primary-600 dark:text-primary-400 hover:underline">Manage</Link>
          </div>
          {dashboard.lowStockProducts?.length === 0 ? (
            <p className="text-sm text-muted">All products are well stocked ✓</p>
          ) : (
            <div className="space-y-2.5">
              {dashboard.lowStockProducts?.map((p) => (
                <div key={p._id} className="flex items-center justify-between text-sm">
                  <p className="text-gray-900 dark:text-white font-medium truncate flex-1 mr-3">{p.title}</p>
                  <span className={`badge ${p.stock === 0 ? "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400" : "bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400"}`}>
                    {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
