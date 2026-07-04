import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FiPackage, FiArrowRight } from "react-icons/fi";
import { fetchMyOrders } from "../redux/slices/orderSlice";
import Spinner from "../components/common/Spinner";

const STATUS_COLORS = {
  Processing: "bg-yellow-50 text-yellow-700",
  Shipped: "bg-blue-50 text-blue-700",
  Delivered: "bg-green-50 text-green-700",
  Cancelled: "bg-red-50 text-red-700",
};

const OrderHistoryPage = () => {
  const dispatch = useDispatch();
  const { orders, loading } = useSelector((s) => s.orders);

  useEffect(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  if (loading) return <Spinner />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <FiPackage size={56} className="mx-auto text-gray-300 mb-4" />
          <p className="text-xl font-semibold text-gray-700">No orders yet</p>
          <Link to="/products" className="btn-primary inline-block mt-4">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="card p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-gray-500 font-mono">#{order._id.slice(-8).toUpperCase()}</p>
                  <p className="font-semibold text-gray-900 mt-0.5">
                    {order.orderItems.length} item{order.orderItems.length !== 1 ? "s" : ""}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      year: "numeric", month: "short", day: "numeric",
                    })}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className={`badge ${STATUS_COLORS[order.orderStatus] || "bg-gray-100 text-gray-700"}`}>
                    {order.orderStatus}
                  </span>
                  <span className="font-bold text-gray-900">
                    ₹{order.totalAmount.toLocaleString("en-IN")}
                  </span>
                  <Link
                    to={`/orders/${order._id}`}
                    className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    View <FiArrowRight size={14} />
                  </Link>
                </div>
              </div>

              {/* Item thumbnails */}
              <div className="flex gap-2 mt-3">
                {order.orderItems.slice(0, 5).map((item) => (
                  <img
                    key={item._id}
                    src={item.image || "https://placehold.co/48x48"}
                    alt={item.title}
                    className="w-12 h-12 object-cover rounded-lg bg-gray-50"
                    title={item.title}
                  />
                ))}
                {order.orderItems.length > 5 && (
                  <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-500 font-medium">
                    +{order.orderItems.length - 5}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistoryPage;
