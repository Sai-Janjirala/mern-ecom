import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, Package, Cpu } from 'lucide-react';
import axiosInstance from '../api/axiosInstance.js';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../utils/currency.js';

const STATUS_OPTIONS = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'];

const statusClass = {
  placed: 'bg-amber-50 text-amber-800 border border-amber-200',
  confirmed: 'bg-blue-50 text-blue-800 border border-blue-200',
  shipped: 'bg-indigo-50 text-indigo-800 border border-indigo-200',
  delivered: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-800 border border-rose-200',
};

const OrdersAdmin = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useStore();

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/order');
      setOrders(res.data?.orders || []);
    } catch {
      showToast('Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const updateStatus = async (orderId, status) => {
    try {
      await axiosInstance.patch(`/order/${orderId}/status`, { status });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status } : o))
      );
      showToast(`Order updated to ${status}`);
    } catch {
      showToast('Failed to update status', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-[70vh] animate-fadeIn">
      <Link
        to="/admin/products"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#52525b] hover:text-[#111111] mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Product Catalog
      </Link>

      <div className="mb-8 pb-5 border-b border-[#e5e7eb]">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563eb] flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5" />
          Admin Studio
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#111111] mt-1">
          Order Fulfillment Desk ({orders.length})
        </h1>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-[#f5f5f7] animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-[#e5e7eb]">
          <Package className="w-10 h-10 mx-auto text-[#52525b] mb-3" />
          <p className="text-base font-bold text-[#111111]">No customer orders yet</p>
          <p className="text-xs text-[#52525b] mt-1">
            Orders placed during checkout will show up here for fulfillment.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-xl border border-[#e5e7eb] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-extrabold text-[#111111]">
                    #{order._id.slice(-8).toUpperCase()} · {order.address?.fullName || order.userId?.name || 'Customer'}
                  </p>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      statusClass[order.status] || 'bg-stone-100 text-stone-800'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <p className="text-xs text-[#52525b]">
                  {order.items?.length || 0} item(s) ·{' '}
                  <strong className="text-[#111111] tabular-nums">
                    {formatINR(order.totalAmount)}
                  </strong>{' '}
                  ({order.paymentMethod})
                </p>
                <p className="text-[11px] text-[#52525b]">
                  {order.address?.city}, {order.address?.state} ·{' '}
                  {new Date(order.createdAt).toLocaleString('en-IN')}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#52525b]">
                  Status
                </label>
                <select
                  value={order.status}
                  onChange={(e) => updateStatus(order._id, e.target.value)}
                  className="px-3.5 py-2 rounded-lg bg-white border border-[#d4d4d8] text-xs font-bold text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersAdmin;
