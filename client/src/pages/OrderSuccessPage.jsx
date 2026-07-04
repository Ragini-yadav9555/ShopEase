import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FiCheckCircle, FiPackage } from "react-icons/fi";
import { fetchOrder } from "../redux/slices/orderSlice";
import Spinner from "../components/common/Spinner";

const OrderSuccessPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { selectedOrder: order, loading } = useSelector((s) => s.orders);

  useEffect(() => {
    dispatch(fetchOrder(id));
  }, [id, dispatch]);

  if (loading || !order) return <Spinner />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <FiCheckCircle size={64} className="mx-auto text-green-500 mb-4" />
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Placed!</h1>
      <p className="text-gray-600 mb-2">Thank you for shopping with ShopEase.</p>
      <p className="text-sm text-gray-500 mb-8">
        Order ID: <span className="font-mono font-medium text-gray-700">{order._id}</span>
      </p>

      <div className="card p-6 text-left mb-6">
        <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FiPackage size={18} className="text-primary-600" /> Order Details
        </h2>
        <div className="space-y-3">
          {order.orderItems.map((item) => (
            <div key={item._id} className="flex gap-3 items-center">
              <img
                src={item.image || "https://placehold.co/48x48"}
                alt={item.title}
                className="w-12 h-12 object-cover rounded-lg bg-gray-50"
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{item.title}</p>
                <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
              </div>
              <p className="text-sm font-semibold text-gray-900">
                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
              </p>
            </div>
          ))}
        </div>
        <hr className="my-4 border-gray-100" />
        <div className="flex justify-between font-bold text-gray-900">
          <span>Total Paid</span>
          <span>₹{order.totalAmount.toLocaleString("en-IN")}</span>
        </div>
      </div>

      <div className="flex gap-3 justify-center">
        <Link to="/orders" className="btn-primary">View My Orders</Link>
        <Link to="/products" className="btn-secondary">Continue Shopping</Link>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
