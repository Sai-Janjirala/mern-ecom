import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { Package, MapPin } from 'lucide-react';
import axiosInstance from '../api/axiosInstance.js';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../utils/currency.js';

const STATUS_BADGE = {
  placed: 'bg-zinc-100 text-[#09090b] border border-zinc-300',
  confirmed: 'bg-zinc-200 text-[#09090b]',
  shipped: 'bg-[#09090b] text-white',
  delivered: 'bg-emerald-600 text-white',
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
        <h1 className="text-2xl font-extrabold text-[#09090b]">Sign in to view your orders</h1>
        <p className="text-sm text-zinc-500 mt-1">Track deliveries and order history.</p>
        <Link
          to="/login?redirect=/orders"
          className="inline-block mt-6 px-7 py-3 rounded-full bg-[#09090b] text-white text-xs font-bold"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-[65vh] animate-fadeIn">
      <div className="flex items-end justify-between gap-4 mb-8 pb-5 border-b border-zinc-200">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-zinc-500">
            Account
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#09090b] mt-1">
            Order History ({orders.length})
          </h1>
        </div>
        <Link to="/" className="text-xs font-bold underline text-[#09090b]">
          Back to Store
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 rounded-2xl bg-zinc-100 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 bg-zinc-50 rounded-2xl border border-zinc-200">
          <Package className="w-8 h-8 mx-auto mb-3 text-zinc-400" />
          <h2 className="text-base font-bold text-[#09090b]">No orders yet</h2>
          <p className="text-sm text-zinc-500 mt-1">Orders you place will appear here.</p>
          <Link
            to="/"
            className="inline-block mt-6 px-7 py-3 rounded-full bg-[#09090b] text-white text-xs font-bold"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-100">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#09090b]">
                    Order #{order._id.slice(-8).toUpperCase()}
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Placed {new Date(order.createdAt).toLocaleDateString('en-IN')} · {order.paymentMethod}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                      STATUS_BADGE[order.status] || 'bg-zinc-100 text-zinc-800'
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="text-base font-extrabold text-[#09090b] tabular-nums">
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
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-zinc-50 border border-zinc-200"
                    >
                      {image && (
                        <img
                          src={image}
                          alt={title}
                          className="w-14 h-14 rounded-lg object-cover bg-white shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#09090b] truncate">{title}</p>
                        <p className="text-[11px] text-zinc-500">
                          Qty: {item.quantity}
                          {item.variant ? ` · ${item.variant}` : ''}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {order.address && (
                <p className="text-xs text-zinc-500 flex items-center gap-1.5 pt-1">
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
