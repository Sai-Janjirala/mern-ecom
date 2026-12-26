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
      <div className="bg-white rounded-xl border border-[#e5e7eb] p-7 sm:p-10 text-center shadow-sm">
        <div className="w-14 h-14 mx-auto mb-5 rounded-full bg-[#111111] text-white flex items-center justify-center">
          <Check className="w-7 h-7 stroke-[2.5]" />
        </div>

        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#2563eb]">
          Order Confirmed
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#111111] mt-2">
          Thank you for your order
        </h1>
        <p className="text-sm text-[#52525b] mt-1">
          Your hardware is being packed and tested for dispatch.
        </p>

        <div className="mt-6 p-4 rounded-xl bg-[#f5f5f7] border border-[#e5e7eb] text-left space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#e5e7eb]">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#52525b]">
                Order ID
              </p>
              <p className="font-mono text-xs sm:text-sm font-bold text-[#111111] break-all">
                {id}
              </p>
            </div>
            {order && (
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#52525b]">
                  Total ({order.paymentMethod})
                </p>
                <p className="text-lg font-extrabold text-[#111111] tabular-nums">
                  {formatINR(order.totalAmount)}
                </p>
              </div>
            )}
          </div>

          {order?.items?.length > 0 && (
            <div className="space-y-2">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#111111]">
                    {item.quantity}× {item.title || item.productId?.title}
                    {item.variant ? ` (${item.variant})` : ''}
                  </span>
                  <span className="font-bold text-[#111111] tabular-nums">
                    {formatINR((item.price || item.productId?.price || 0) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {order?.address && (
            <p className="text-xs text-[#52525b] pt-2 border-t border-[#e5e7eb]">
              Delivering to <strong className="text-[#111111]">{order.address.fullName}</strong> —{' '}
              {order.address.addressLine}, {order.address.city}, {order.address.state}{' '}
              {order.address.pincode}
            </p>
          )}
        </div>

        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            to="/orders"
            className="py-3 px-5 rounded-lg border border-[#d4d4d8] text-[#111111] font-semibold text-sm flex items-center justify-center gap-2 hover:border-[#111111] transition-colors"
          >
            <Package className="w-4 h-4" />
            View My Orders
          </Link>
          <Link
            to="/"
            className="py-3 px-5 rounded-lg bg-[#111111] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#27272a] transition-colors"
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
