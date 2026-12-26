import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { Package, MapPin } from 'lucide-react';
import axiosInstance from '../api/axiosInstance.js';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../utils/currency.js';

const STATUS_BADGE = {
  placed: 'bg-amber-50 text-amber-800 border border-amber-200',
  confirmed: 'bg-blue-50 text-blue-800 border border-blue-200',
  shipped: 'bg-indigo-50 text-indigo-800 border border-indigo-200',
  delivered: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-800 border border-rose-200',
};

const Orders = () => {
  const { user } = useStore();
  const userId = user?.id || localStorage.getItem('userId');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(Boolean(userId));

  useEffect(() => {
    if (!userId) return;
    axiosInstance
      .get(`/order/user/${userId}`)
      .then((res) => setOrders(res.data?.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [userId]);

  if (!userId) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center animate-fadeIn">
        <h1 className="text-2xl font-extrabold text-[#111111]">Sign in to view your orders</h1>
        <p className="text-sm text-[#52525b] mt-1">Track deliveries and order history.</p>
        <Link
          to="/login?redirect=/orders"
          className="inline-block mt-6 px-6 py-3 rounded-lg bg-[#111111] text-white text-xs font-semibold"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-[65vh] animate-fadeIn">
      <div className="flex items-end justify-between gap-4 mb-8 pb-5 border-b border-[#e5e7eb]">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563eb]">
            Account
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111111] mt-1">
            Order History ({orders.length})
          </h1>
        </div>
        <Link to="/" className="text-xs font-semibold underline text-[#111111]">
          Back to Store
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 rounded-xl bg-[#f5f5f7] animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 bg-[#f5f5f7] rounded-xl border border-[#e5e7eb]">
          <Package className="w-8 h-8 mx-auto mb-3 text-[#52525b]" />
          <h2 className="text-base font-bold text-[#111111]">No orders yet</h2>
          <p className="text-sm text-[#52525b] mt-1">Orders you place will appear here.</p>
          <Link
            to="/"
            className="inline-block mt-6 px-6 py-3 rounded-lg bg-[#111111] text-white text-xs font-semibold"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-xl border border-[#e5e7eb] p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#f4f4f5]">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                    Order #{order._id.slice(-8).toUpperCase()}
                  </p>
                  <p className="text-xs text-[#52525b] mt-0.5">
                    Placed {new Date(order.createdAt).toLocaleDateString('en-IN')} · {order.paymentMethod}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider ${
                      STATUS_BADGE[order.status] || 'bg-stone-100 text-stone-800'
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="text-base font-extrabold text-[#111111] tabular-nums">
                    {formatINR(order.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {order.items?.map((item, idx) => {
                  const title = item.title || item.productId?.title || 'Product';
                  const image = item.image || item.productId?.image;
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-2.5 rounded-lg bg-[#f5f5f7] border border-[#e5e7eb]"
                    >
                      {image && (
                        <img
                          src={image}
                          alt={title}
                          className="w-14 h-14 rounded-md object-cover bg-white shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#111111] truncate">{title}</p>
                        <p className="text-[11px] text-[#52525b]">
                          Qty: {item.quantity}
                          {item.variant ? ` · ${item.variant}` : ''}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {order.address && (
                <p className="text-xs text-[#52525b] flex items-center gap-1.5 pt-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {order.address.fullName} — {order.address.addressLine}, {order.address.city},{' '}
                    {order.address.state} {order.address.pincode}
                  </span>
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
