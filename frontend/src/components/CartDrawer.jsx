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
      <div className="fixed inset-0 bg-black/40 transition-opacity" onClick={closeCart} />

      <aside className="relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-[#e5e7eb] animate-drawerIn z-10">
        <div className="px-6 py-4 border-b border-[#e5e7eb] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#111111]" />
            <h2 className="text-base font-bold text-[#111111]">
              Shopping Bag ({cartItems.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            onClick={closeCart}
            className="p-2 rounded-lg hover:bg-[#f5f5f7] text-[#111111] transition-colors cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="px-6 py-3 bg-[#f5f5f7] border-b border-[#e5e7eb]">
          <p className="text-xs font-medium text-[#111111] flex items-center gap-2">
            <Truck className="w-3.5 h-3.5 text-[#2563eb]" />
            {remaining === 0 ? (
              <span>
                You unlocked <strong>Free Express Delivery</strong>
              </span>
            ) : (
              <span>
                Add <strong>{formatINR(remaining)}</strong> more for <strong>Free Delivery</strong>
              </span>
            )}
          </p>
          <div className="mt-2 h-1 w-full bg-[#e5e7eb] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2563eb] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-[#f5f5f7] flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#52525b]" />
              </div>
              <p className="text-sm font-bold text-[#111111]">Your bag is empty</p>
              <p className="text-xs text-[#52525b] mt-1 max-w-[220px]">
                Add laptops, audio gear, or accessories to get started.
              </p>
              <button
                onClick={closeCart}
                className="mt-5 px-5 py-2.5 rounded-lg bg-[#111111] text-white text-xs font-semibold cursor-pointer"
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
                  className="flex gap-4 pb-4 border-b border-[#f4f4f5] last:border-b-0"
                >
                  <Link
                    to={`/product/${pid}`}
                    onClick={closeCart}
                    className="w-20 h-20 rounded-lg bg-[#f5f5f7] overflow-hidden shrink-0 border border-[#e5e7eb]"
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
                        className="text-sm font-semibold text-[#111111] truncate hover:underline"
                      >
                        {product.title}
                      </Link>
                      <button
                        onClick={() => removeFromCart(pid, item.variant || '')}
                        className="text-[#52525b] hover:text-rose-600 p-1 transition-colors cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {item.variant && (
                      <p className="text-[11px] text-[#52525b] mt-0.5">{item.variant}</p>
                    )}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#e5e7eb] rounded-lg bg-white">
                        <button
                          onClick={() => updateCartQty(pid, item.quantity - 1, item.variant || '')}
                          className="w-7 h-7 flex items-center justify-center text-sm font-semibold text-[#111111] hover:bg-[#f5f5f7] cursor-pointer"
                        >
                          −
                        </button>
                        <span className="px-2.5 text-xs font-bold text-[#111111] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQty(pid, item.quantity + 1, item.variant || '')}
                          className="w-7 h-7 flex items-center justify-center text-sm font-semibold text-[#111111] hover:bg-[#f5f5f7] cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#111111] tabular-nums">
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
          <div className="p-6 bg-[#f5f5f7] border-t border-[#e5e7eb] space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#52525b]">
                <span>Delivery</span>
                <span className="font-semibold text-[#111111]">
                  {remaining === 0 ? 'FREE' : formatINR(STANDARD_SHIPPING_FEE)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-[#111111]">Subtotal</span>
                <span className="text-lg font-extrabold text-[#111111] tabular-nums">
                  {formatINR(cartSubtotal)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={handleCheckout}
                className="w-full py-3.5 px-6 rounded-lg bg-[#111111] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#27272a] transition-colors cursor-pointer"
              >
                <span>{user ? 'Proceed to Checkout' : 'Sign In to Checkout'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/cart"
                onClick={closeCart}
                className="w-full py-2 text-center text-xs font-semibold text-[#52525b] hover:text-[#111111]"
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
