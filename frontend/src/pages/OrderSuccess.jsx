import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { Check, Package, ArrowRight } from 'lucide-react';
import axiosInstance from '../api/axiosInstance.js';
import { formatINR } from '../utils/currency.js';

const OrderSuccess = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    axiosInstance
      .get(`/order/${id}`)
      .then((res) => setOrder(res.data?.order || null))
      .catch(() => setOrder(null));
  }, [id]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-14 animate-fadeIn">
      <div className="bg-white rounded-2xl border border-zinc-200 p-7 sm:p-10 text-center shadow-sm">
        <div className="w-14 h-14 mx-auto mb-5 rounded-full bg-[#09090b] text-white flex items-center justify-center">
          <Check className="w-7 h-7 stroke-[2.5]" />
        </div>

        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-zinc-500">
          Order Confirmed
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#09090b] mt-2">
          Thank you for your order
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Your hardware is being packed and tested for dispatch.
        </p>

        <div className="mt-6 p-4 rounded-2xl bg-zinc-50 border border-zinc-200 text-left space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-200">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Order ID
              </p>
              <p className="font-mono text-xs sm:text-sm font-bold text-[#09090b] break-all">
                {id}
              </p>
            </div>
            {order && (
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Total ({order.paymentMethod})
                </p>
                <p className="text-lg font-extrabold text-[#09090b] tabular-nums">
                  {formatINR(order.totalAmount)}
                </p>
              </div>
            )}
          </div>

          {order?.items?.length > 0 && (
            <div className="space-y-2">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#09090b]">
                    {item.quantity}× {item.title || item.productId?.title}
                    {item.variant ? ` (${item.variant})` : ''}
                  </span>
                  <span className="font-bold text-[#09090b] tabular-nums">
                    {formatINR((item.price || item.productId?.price || 0) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {order?.address && (
            <p className="text-xs text-zinc-500 pt-2 border-t border-zinc-200">
              Delivering to <strong className="text-[#09090b]">{order.address.fullName}</strong> —{' '}
              {order.address.addressLine}, {order.address.city}, {order.address.state}{' '}
              {order.address.pincode}
            </p>
          )}
        </div>

        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            to="/orders"
            className="py-3 px-5 rounded-full border border-zinc-300 text-[#09090b] font-bold text-sm flex items-center justify-center gap-2 hover:border-[#09090b] transition-colors"
          >
            <Package className="w-4 h-4" />
            View My Orders
          </Link>
          <Link
            to="/"
            className="py-3 px-5 rounded-full bg-[#09090b] text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
