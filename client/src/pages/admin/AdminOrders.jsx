import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllOrders, updateOrderStatus } from "../../redux/slices/orderSlice";
import Spinner from "../../components/common/Spinner";

const STATUSES = ["Processing", "Shipped", "Delivered", "Cancelled"];

const STATUS_COLORS = {
  Processing: "bg-yellow-50 text-yellow-700",
  Shipped: "bg-blue-50 text-blue-700",
  Delivered: "bg-green-50 text-green-700",
  Cancelled: "bg-red-50 text-red-700",
};

const AdminOrders = () => {
  const dispatch = useDispatch();
  const { orders, loading, total } = useSelector((s) => s.orders);
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    dispatch(fetchAllOrders({ status: statusFilter }));
  }, [dispatch, statusFilter]);

  if (loading) return <Spinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-sm text-gray-500">{total} total</p>
        </div>
        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-auto text-sm"
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left py-3 px-4 font-medium text-gray-600">Order</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 hidden md:table-cell">Customer</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600">Amount</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600">Status</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 hidden sm:table-cell">Date</th>
              <th className="text-right py-3 px-4 font-medium text-gray-600">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {orders.map((order) => (
              <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                <td className="py-3 px-4 font-mono text-xs text-gray-600">
                  #{order._id.slice(-8).toUpperCase()}
                </td>
                <td className="py-3 px-4 hidden md:table-cell">
                  <p className="font-medium text-gray-900">{order.user?.name}</p>
                  <p className="text-xs text-gray-500">{order.user?.email}</p>
                </td>
                <td className="py-3 px-4 font-semibold text-gray-900">
                  ₹{order.totalAmount?.toLocaleString("en-IN")}
                </td>
                <td className="py-3 px-4">
                  <span className={`badge ${STATUS_COLORS[order.orderStatus] || "bg-gray-100 text-gray-700"}`}>
                    {order.orderStatus}
                  </span>
                </td>
                <td className="py-3 px-4 text-gray-500 text-xs hidden sm:table-cell">
                  {new Date(order.createdAt).toLocaleDateString("en-IN")}
                </td>
                <td className="py-3 px-4 text-right">
                  <select
                    value={order.orderStatus}
                    onChange={(e) =>
                      dispatch(updateOrderStatus({ id: order._id, orderStatus: e.target.value }))
                    }
                    className="text-xs border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-500"
                    aria-label={`Update status for order ${order._id}`}
                  >
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {orders.length === 0 && (
          <div className="text-center py-12 text-gray-500">No orders found</div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
