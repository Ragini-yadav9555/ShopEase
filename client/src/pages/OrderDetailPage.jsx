import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FiArrowLeft, FiMapPin, FiCreditCard } from "react-icons/fi";
import { fetchOrder } from "../redux/slices/orderSlice";
import Spinner from "../components/common/Spinner";

const STATUS_COLORS = {
  Processing: "bg-yellow-50 text-yellow-700 border-yellow-200",
  Shipped: "bg-blue-50 text-blue-700 border-blue-200",
  Delivered: "bg-green-50 text-green-700 border-green-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200",
};

const OrderDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { selectedOrder: order, loading } = useSelector((s) => s.orders);

  useEffect(() => {
    dispatch(fetchOrder(id));
  }, [id, dispatch]);

  if (loading || !order) return <Spinner />;

  const addr = order.shippingAddress;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/orders" className="inline-flex items-center gap-1 text-sm text-primary-600 mb-6">
        <FiArrowLeft size={16} /> Back to Orders
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order Details</h1>
          <p className="text-sm text-gray-500 font-mono">#{order._id}</p>
        </div>
        <span className={`badge border ${STATUS_COLORS[order.orderStatus] || ""} text-sm px-3 py-1`}>
          {order.orderStatus}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Shipping Address */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <FiMapPin size={17} className="text-primary-600" /> Shipping Address
          </h2>
          <p className="font-medium text-gray-900">{addr.fullName}</p>
          <p className="text-sm text-gray-600">{addr.address}</p>
          <p className="text-sm text-gray-600">{addr.city}, {addr.state} {addr.zipCode}</p>
          <p className="text-sm text-gray-600">{addr.country}</p>
          <p className="text-sm text-gray-600 mt-1">{addr.phone}</p>
        </div>

        {/* Payment Info */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <FiCreditCard size={17} className="text-primary-600" /> Payment
          </h2>
          <p className="text-sm text-gray-700">
            Method: <span className="font-medium">{order.paymentMethod === "COD" ? "Cash on Delivery" : "Online"}</span>
          </p>
          <p className="text-sm text-gray-700 mt-1">
            Status: <span className={`font-medium ${order.paymentStatus === "Paid" ? "text-green-600" : "text-yellow-600"}`}>
              {order.paymentStatus}
            </span>
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Placed: {new Date(order.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
      </div>

      {/* Order Items */}
      <div className="card p-5 mb-6">
        <h2 className="font-semibold text-gray-900 mb-4">Items Ordered</h2>
        <div className="space-y-3">
          {order.orderItems.map((item) => (
            <div key={item._id} className="flex gap-3 items-center py-2 border-b border-gray-50 last:border-0">
              <img
                src={item.image || "https://placehold.co/56x56"}
                alt={item.title}
                className="w-14 h-14 object-cover rounded-lg bg-gray-50 flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 text-sm">{item.title}</p>
                <p className="text-xs text-gray-500">Qty: {item.quantity} × ₹{item.price.toLocaleString("en-IN")}</p>
              </div>
              <p className="font-semibold text-gray-900 text-sm">
                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Price Breakdown */}
      <div className="card p-5">
        <h2 className="font-semibold text-gray-900 mb-4">Price Breakdown</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Items</span><span>₹{order.itemsPrice.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Shipping</span>
            <span className={order.shippingPrice === 0 ? "text-green-600" : ""}>
              {order.shippingPrice === 0 ? "FREE" : `₹${order.shippingPrice}`}
            </span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Tax</span><span>₹{order.taxPrice.toLocaleString("en-IN")}</span>
          </div>
          <hr className="border-gray-100" />
          <div className="flex justify-between font-bold text-base text-gray-900">
            <span>Total</span><span>₹{order.totalAmount.toLocaleString("en-IN")}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
