import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axiosInstance.js';

const StoreContext = createContext(null);

const GUEST_CART_KEY = 'shopvibe_guest_cart';
const WISHLIST_KEY = 'shopvibe_wishlist';
const USER_KEY = 'shopvibe_user';

export const StoreProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      if (saved) return JSON.parse(saved);
      const userId = localStorage.getItem('userId');
      if (userId) return { id: userId, name: 'Shopper', email: '', role: 'user' };
      return null;
    } catch {
      return null;
    }
  });

  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(() => {
    try {
      return Boolean(localStorage.getItem('token') || localStorage.getItem('userId'));
    } catch {
      return false;
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  }, []);

  const readGuestCart = () => {
    try {
      return JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
    } catch {
      return [];
    }
  };

  const writeGuestCart = (items) => {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    setCartItems(items);
  };

  const refreshCart = useCallback(async () => {
    const userId = user?.id || localStorage.getItem('userId');
    if (!userId) {
      setCartLoading(false);
      setCartItems(readGuestCart());
      return;
    }
    setCartLoading(true);
    try {
      const res = await axiosInstance.get(`/cart/${userId}`);
      setCartItems(res.data?.cart?.items || []);
    } catch {
      setCartItems([]);
    } finally {
      setCartLoading(false);
    }
  }, [user?.id]);

  // Verify token on initial load if present
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axiosInstance
        .get('/auth/me')
        .then((res) => {
          if (res.data?.user) {
            setUser(res.data.user);
            localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
            localStorage.setItem('userId', res.data.user.id);
          }
        })
        .catch(() => {
          // Keep local state if offline or expired
        });
    }
  }, []);

  useEffect(() => {
    refreshCart();
    const onCartUpdated = () => refreshCart();
    window.addEventListener('cartUpdated', onCartUpdated);
    return () => window.removeEventListener('cartUpdated', onCartUpdated);
  }, [refreshCart]);

  const loginSuccess = async ({ token, user: loggedUser }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('userId', loggedUser.id);
    localStorage.setItem(USER_KEY, JSON.stringify(loggedUser));
    setUser(loggedUser);

    const guestItems = readGuestCart();
    if (guestItems.length > 0) {
      try {
        const mergePayload = guestItems.map((item) => ({
          productId: item.productId?._id || item.productId,
          quantity: item.quantity,
          variant: item.variant || '',
        }));
        const res = await axiosInstance.post('/cart/merge', {
          userId: loggedUser.id,
          items: mergePayload,
        });
        localStorage.removeItem(GUEST_CART_KEY);
        setCartItems(res.data?.cart?.items || []);
      } catch {
        await refreshCart();
      }
    } else {
      try {
        const res = await axiosInstance.get(`/cart/${loggedUser.id}`);
        setCartItems(res.data?.cart?.items || []);
      } catch {
        setCartItems([]);
      }
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem(USER_KEY);
    setUser(null);
    setCartLoading(false);
    setCartItems(readGuestCart());
    showToast('Signed out successfully', 'info');
  };

  const addToCart = async (product, quantity = 1, variant = '', openDrawer = true) => {
    const productObj = typeof product === 'object' ? product : { _id: product };
    const productId = productObj._id;
    const chosenVariant = variant || productObj.variants?.[0] || '';

    if (productObj.stock !== undefined && productObj.stock <= 0) {
      showToast('This item is currently sold out', 'error');
      return false;
    }

    const userId = user?.id || localStorage.getItem('userId');
    if (!userId) {
      const current = readGuestCart();
      const idx = current.findIndex(
        (i) => (i.productId?._id || i.productId) === productId && (i.variant || '') === chosenVariant
      );
      if (idx > -1) {
        const maxStock = productObj.stock ?? 99;
        current[idx].quantity = Math.min(current[idx].quantity + quantity, maxStock);
      } else {
        current.push({
          productId: productObj,
          quantity,
          variant: chosenVariant,
        });
      }
      writeGuestCart([...current]);
      if (openDrawer) setIsCartOpen(true);
      showToast(`Added ${productObj.title || 'item'} to bag`);
      return true;
    }

    try {
      const res = await axiosInstance.post('/cart/add', {
        userId,
        productId,
        quantity,
        variant: chosenVariant,
      });
      setCartItems(res.data?.cart?.items || []);
      if (openDrawer) setIsCartOpen(true);
      showToast(`Added ${productObj.title || 'item'} to bag`);
      return true;
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add item to bag', 'error');
      return false;
    }
  };

  const updateCartQty = async (productId, quantity, variant = '') => {
    if (quantity <= 0) {
      return removeFromCart(productId, variant);
    }
    const userId = user?.id || localStorage.getItem('userId');
    if (!userId) {
      const next = readGuestCart().map((item) => {
        if ((item.productId?._id || item.productId) === productId && (item.variant || '') === variant) {
          const maxStock = item.productId?.stock ?? 99;
          return { ...item, quantity: Math.min(quantity, maxStock) };
        }
        return item;
      });
      writeGuestCart(next);
      return;
    }

    try {
      const res = await axiosInstance.post('/cart/update', {
        userId,
        productId,
        quantity,
        variant,
      });
      setCartItems(res.data?.cart?.items || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update quantity', 'error');
    }
  };

  const removeFromCart = async (productId, variant = '') => {
    const userId = user?.id || localStorage.getItem('userId');
    if (!userId) {
      const next = readGuestCart().filter(
        (item) => !((item.productId?._id || item.productId) === productId && (item.variant || '') === variant)
      );
      writeGuestCart(next);
      showToast('Removed from bag', 'info');
      return;
    }

    try {
      const res = await axiosInstance.post('/cart/remove', {
        userId,
        productId,
        variant,
      });
      setCartItems(res.data?.cart?.items || []);
      showToast('Removed from bag', 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to remove item', 'error');
    }
  };

  const clearCartState = () => {
    localStorage.removeItem(GUEST_CART_KEY);
    setCartItems([]);
  };

  const toggleWishlist = (productId, title = 'Item') => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      showToast(exists ? `Removed ${title} from saved` : `Saved ${title} to wishlist`, 'info');
      return next;
    });
  };

  const isWishlisted = (productId) => wishlist.includes(productId);

  const cartCount = cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + (item.quantity || 0) * (item.productId?.price || 0),
    0
  );

  return (
    <StoreContext.Provider
      value={{
        user,
        cartItems,
        cartCount,
        cartSubtotal,
        cartLoading,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        addToCart,
        updateCartQty,
        removeFromCart,
        refreshCart,
        clearCartState,
        loginSuccess,
        logout,
        wishlist,
        toggleWishlist,
        isWishlisted,
        toast,
        showToast,
      }}
    >
      {children}
      {/* Floating notification toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[100] animate-slideUp pointer-events-none">
          <div
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg shadow-xl border text-xs font-semibold ${
              toast.type === 'error'
                ? 'bg-rose-950 text-rose-50 border-rose-800'
                : 'bg-[#141414] text-white border-neutral-800'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                toast.type === 'error' ? 'bg-rose-400' : 'bg-emerald-400'
              }`}
            />
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </StoreContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
