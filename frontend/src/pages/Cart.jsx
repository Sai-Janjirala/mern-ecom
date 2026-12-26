import { useNavigate, Link } from 'react-router';
import { ShoppingBag, Trash2, ArrowRight, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  formatINR,
} from '../utils/currency.js';

const Cart = () => {
  const navigate = useNavigate();
  const {
    user,
    cartItems,
    cartSubtotal,
    cartLoading,
    updateCartQty,
    removeFromCart,
  } = useStore();

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const shippingEstimate = cartSubtotal === 0 ? 0 : remaining === 0 ? 0 : STANDARD_SHIPPING_FEE;

  const handleCheckout = () => {
    if (!user) {
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  if (cartLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-[#f5f5f7] animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-[65vh] animate-fadeIn">
      <div className="flex items-end justify-between gap-4 mb-8 pb-5 border-b border-[#e5e7eb]">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563eb]">
            Shopping Bag
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111111] mt-1">
            Your Bag ({cartItems.reduce((s, i) => s + i.quantity, 0)})
          </h1>
        </div>
        <Link to="/" className="text-xs font-semibold underline text-[#111111]">
          Continue Shopping
        </Link>
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-[#f5f5f7] rounded-xl border border-[#e5e7eb]">
          <ShoppingBag className="w-8 h-8 mx-auto mb-3 text-[#52525b]" />
          <h2 className="text-base font-bold text-[#111111]">Your bag is empty</h2>
          <p className="text-sm text-[#52525b] mt-1">
            Add hardware from the store to unlock free express delivery above ₹2,999.
          </p>
          <Link
            to="/"
            className="inline-block mt-6 px-6 py-3 rounded-lg bg-[#111111] text-white text-xs font-semibold"
          >
            Browse Tech
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-3">
            {cartItems.map((item) => {
              const product = item.productId || {};
              const pid = product._id || item.productId;
              return (
                <div
                  key={`${pid}-${item.variant || 'default'}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 bg-white rounded-xl border border-[#e5e7eb]"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <Link
                      to={`/product/${pid}`}
                      className="w-20 h-20 rounded-lg bg-[#f5f5f7] overflow-hidden shrink-0 border border-[#e5e7eb]"
                    >
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#2563eb]">
                        {product.category || 'Hardware'}
                      </span>
                      <Link
                        to={`/product/${pid}`}
                        className="block text-sm sm:text-base font-bold text-[#111111] truncate hover:underline"
                      >
                        {product.title}
                      </Link>
                      {item.variant && (
                        <p className="text-xs text-[#52525b] mt-0.5">{item.variant}</p>
                      )}
                      <p className="text-xs font-medium text-[#52525b] mt-1 tabular-nums">
                        {formatINR(product.price || 0)} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#f4f4f5]">
                    <div className="inline-flex items-center border border-[#d4d4d8] rounded-lg bg-white">
                      <button
                        onClick={() => updateCartQty(pid, item.quantity - 1, item.variant || '')}
                        className="w-9 h-9 flex items-center justify-center font-semibold text-[#111111] hover:bg-[#f5f5f7] cursor-pointer"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-[#111111] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateCartQty(pid, item.quantity + 1, item.variant || '')}
                        className="w-9 h-9 flex items-center justify-center font-semibold text-[#111111] hover:bg-[#f5f5f7] cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <p className="text-sm font-bold text-[#111111] min-w-[84px] text-right tabular-nums">
                      {formatINR(item.quantity * (product.price || 0))}
                    </p>

                    <button
                      onClick={() => removeFromCart(pid, item.variant || '')}
                      className="p-2 rounded-lg text-[#52525b] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-4 bg-[#f5f5f7] border border-[#e5e7eb] rounded-xl p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="text-base font-extrabold text-[#111111]">Order Summary</h2>

            <div className="p-3 rounded-lg bg-white border border-[#e5e7eb] text-xs flex items-center gap-2 text-[#111111]">
              <Truck className="w-4 h-4 text-[#2563eb] shrink-0" />
              {remaining === 0 ? (
                <span>Unlocked <strong>Free Express Delivery</strong></span>
              ) : (
                <span>Add <strong>{formatINR(remaining)}</strong> more for free delivery</span>
              )}
            </div>

            <div className="space-y-2.5 text-sm border-b border-[#e5e7eb] pb-4">
              <div className="flex justify-between text-[#52525b]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#111111] tabular-nums">{formatINR(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-[#52525b]">
                <span>Estimated Delivery</span>
                <span className="font-semibold text-[#111111] tabular-nums">
                  {shippingEstimate === 0 ? 'FREE' : formatINR(shippingEstimate)}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-[#111111]">Estimated Total</span>
              <span className="text-2xl font-extrabold text-[#111111] tabular-nums">
                {formatINR(cartSubtotal + shippingEstimate)}
              </span>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full py-3.5 rounded-lg bg-[#111111] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#27272a] transition-colors cursor-pointer"
            >
              <span>{user ? 'Proceed to Checkout' : 'Sign In & Checkout'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-[#52525b] text-center">
              Apply code <strong>VIBE10</strong> or <strong>TECH15</strong> at checkout
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
