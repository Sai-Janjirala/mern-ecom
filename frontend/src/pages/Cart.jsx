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
          <div key={i} className="h-28 rounded-2xl bg-zinc-100 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-[65vh] animate-fadeIn">
      <div className="flex items-end justify-between gap-4 mb-8 pb-5 border-b border-zinc-200">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-zinc-500">
            Shopping Bag
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#09090b] mt-1">
            Your Bag ({cartItems.reduce((s, i) => s + i.quantity, 0)})
          </h1>
        </div>
        <Link to="/" className="text-xs font-bold underline text-[#09090b]">
          Continue Shopping
        </Link>
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-zinc-50 rounded-2xl border border-zinc-200">
          <ShoppingBag className="w-8 h-8 mx-auto mb-3 text-zinc-400" />
          <h2 className="text-base font-bold text-[#09090b]">Your bag is empty</h2>
          <p className="text-sm text-zinc-500 mt-1">
            Add hardware from the store to unlock free express delivery above ₹2,999.
          </p>
          <Link
            to="/"
            className="inline-block mt-6 px-7 py-3 rounded-full bg-[#09090b] text-white text-xs font-bold"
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
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 bg-white rounded-2xl border border-zinc-200"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <Link
                      to={`/product/${pid}`}
                      className="w-20 h-20 rounded-xl bg-zinc-100 overflow-hidden shrink-0 border border-zinc-200"
                    >
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        {product.category || 'Hardware'}
                      </span>
                      <Link
                        to={`/product/${pid}`}
                        className="block text-sm sm:text-base font-bold text-[#09090b] truncate hover:underline"
                      >
                        {product.title}
                      </Link>
                      {item.variant && (
                        <p className="text-xs text-zinc-500 mt-0.5">{item.variant}</p>
                      )}
                      <p className="text-xs font-medium text-zinc-500 mt-1 tabular-nums">
                        {formatINR(product.price || 0)} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-100">
                    <div className="inline-flex items-center border border-zinc-200 rounded-full bg-zinc-50">
                      <button
                        onClick={() => updateCartQty(pid, item.quantity - 1, item.variant || '')}
                        className="w-9 h-9 flex items-center justify-center font-bold text-[#09090b] hover:bg-zinc-200 rounded-l-full cursor-pointer"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-[#09090b] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateCartQty(pid, item.quantity + 1, item.variant || '')}
                        className="w-9 h-9 flex items-center justify-center font-bold text-[#09090b] hover:bg-zinc-200 rounded-r-full cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <p className="text-sm font-extrabold text-[#09090b] min-w-[84px] text-right tabular-nums">
                      {formatINR(item.quantity * (product.price || 0))}
                    </p>

                    <button
                      onClick={() => removeFromCart(pid, item.variant || '')}
                      className="p-2 rounded-full text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-4 bg-[#09090b] text-white rounded-2xl p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="text-base font-extrabold tracking-tight">Order Summary</h2>

            <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs flex items-center gap-2 text-zinc-200">
              <Truck className="w-4 h-4 shrink-0" />
              {remaining === 0 ? (
                <span>Unlocked <strong>Free Express Delivery</strong></span>
              ) : (
                <span>Add <strong>{formatINR(remaining)}</strong> more for free delivery</span>
              )}
            </div>

            <div className="space-y-2.5 text-sm border-b border-zinc-800 pb-4">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span className="font-semibold text-white tabular-nums">{formatINR(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Estimated Delivery</span>
                <span className="font-semibold text-white tabular-nums">
                  {shippingEstimate === 0 ? 'FREE' : formatINR(shippingEstimate)}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-zinc-300">Estimated Total</span>
              <span className="text-2xl font-extrabold text-white tabular-nums">
                {formatINR(cartSubtotal + shippingEstimate)}
              </span>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full py-3.5 rounded-full bg-white text-[#09090b] font-bold text-sm flex items-center justify-center gap-2 hover:bg-zinc-200 transition-colors cursor-pointer"
            >
              <span>{user ? 'Proceed to Checkout' : 'Sign In & Checkout'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-zinc-400 text-center">
              Apply code <strong className="text-white">VIBE10</strong> or <strong className="text-white">TECH15</strong> at checkout
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
