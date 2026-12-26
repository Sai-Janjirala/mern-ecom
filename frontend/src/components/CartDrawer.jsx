import { useNavigate, Link } from 'react-router';
import { X, Trash2, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  formatINR,
} from '../utils/currency.js';

const CartDrawer = () => {
  const navigate = useNavigate();
  const {
    user,
    cartItems,
    cartSubtotal,
    isCartOpen,
    closeCart,
    updateCartQty,
    removeFromCart,
  } = useStore();

  if (!isCartOpen) return null;

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleCheckout = () => {
    closeCart();
    if (!user) {
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/55 backdrop-blur-xs transition-opacity" onClick={closeCart} />

      <aside className="relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-zinc-200 animate-drawerIn z-10">
        {/* Header */}
        <div className="px-6 py-4 bg-[#09090b] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4" />
            <h2 className="text-sm font-extrabold uppercase tracking-widest">
              Your Bag ({cartItems.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            onClick={closeCart}
            className="p-2 rounded-full hover:bg-zinc-800 text-white transition-colors cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="px-6 py-3.5 bg-zinc-50 border-b border-zinc-200">
          <p className="text-xs font-semibold text-[#09090b] flex items-center gap-2">
            <Truck className="w-3.5 h-3.5" />
            {remaining === 0 ? (
              <span>
                Unlocked <strong>Free Express Delivery</strong>
              </span>
            ) : (
              <span>
                Add <strong>{formatINR(remaining)}</strong> more for <strong>Free Delivery</strong>
              </span>
            )}
          </p>
          <div className="mt-2 h-1.5 w-full bg-zinc-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#09090b] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-zinc-100 flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-zinc-500" />
              </div>
              <p className="text-sm font-bold text-[#09090b]">Your bag is empty</p>
              <p className="text-xs text-zinc-500 mt-1 max-w-[220px]">
                Add laptops, audio gear, or accessories to get started.
              </p>
              <button
                onClick={closeCart}
                className="mt-5 px-6 py-2.5 rounded-full bg-[#09090b] text-white text-xs font-bold cursor-pointer"
              >
                Browse Hardware
              </button>
            </div>
          ) : (
            cartItems.map((item) => {
              const product = item.productId || {};
              const pid = product._id || item.productId;
              return (
                <div
                  key={`${pid}-${item.variant || 'default'}`}
                  className="flex gap-4 pb-4 border-b border-zinc-100 last:border-b-0"
                >
                  <Link
                    to={`/product/${pid}`}
                    onClick={closeCart}
                    className="w-20 h-20 rounded-xl bg-zinc-100 overflow-hidden shrink-0 border border-zinc-200"
                  >
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${pid}`}
                        onClick={closeCart}
                        className="text-sm font-bold text-[#09090b] truncate hover:underline"
                      >
                        {product.title}
                      </Link>
                      <button
                        onClick={() => removeFromCart(pid, item.variant || '')}
                        className="text-zinc-400 hover:text-rose-600 p-1 transition-colors cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {item.variant && (
                      <p className="text-[11px] text-zinc-500 mt-0.5">{item.variant}</p>
                    )}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-zinc-200 rounded-full bg-zinc-50">
                        <button
                          onClick={() => updateCartQty(pid, item.quantity - 1, item.variant || '')}
                          className="w-7 h-7 flex items-center justify-center text-sm font-bold text-[#09090b] hover:bg-zinc-200 rounded-l-full cursor-pointer"
                        >
                          −
                        </button>
                        <span className="px-2.5 text-xs font-bold text-[#09090b] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQty(pid, item.quantity + 1, item.variant || '')}
                          className="w-7 h-7 flex items-center justify-center text-sm font-bold text-[#09090b] hover:bg-zinc-200 rounded-r-full cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-sm font-extrabold text-[#09090b] tabular-nums">
                        {formatINR((product.price || 0) * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="p-6 bg-[#09090b] text-white border-t border-zinc-800 space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-zinc-400">
                <span>Delivery</span>
                <span className="font-semibold text-white">
                  {remaining === 0 ? 'FREE' : formatINR(STANDARD_SHIPPING_FEE)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-zinc-300">Subtotal</span>
                <span className="text-xl font-extrabold text-white tabular-nums">
                  {formatINR(cartSubtotal)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={handleCheckout}
                className="w-full py-3.5 px-6 rounded-full bg-white text-[#09090b] font-bold text-sm flex items-center justify-center gap-2 hover:bg-zinc-200 transition-colors cursor-pointer"
              >
                <span>{user ? 'Proceed to Checkout' : 'Sign In to Checkout'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/cart"
                onClick={closeCart}
                className="w-full py-2 text-center text-xs font-semibold text-zinc-400 hover:text-white"
              >
                View Full Bag
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
