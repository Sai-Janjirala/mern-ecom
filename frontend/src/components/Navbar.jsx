import { Link, useNavigate } from 'react-router';
import { useState, useEffect, useRef } from 'react';
import {
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  LogOut,
  Package,
  SlidersHorizontal,
  ChevronDown,
  Cpu,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, cartCount, wishlist, openCart, logout } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { label: 'All Tech', to: '/#catalog' },
    { label: 'Laptops', to: '/?category=Laptops#catalog' },
    { label: 'Phones', to: '/?category=Phones#catalog' },
    { label: 'Audio', to: '/?category=Audio#catalog' },
    { label: 'Keyboards', to: '/?category=Keyboards#catalog' },
    { label: 'Accessories', to: '/?category=Accessories#catalog' },
  ];

  const handleNavClick = (to) => {
    setMobileOpen(false);
    const [path, hash] = to.split('#');
    navigate(path || '/');
    if (hash) {
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    }
  };

  return (
    <>
      {/* Tech Storefront Announcement Bar */}
      <div className="bg-[#111111] text-white text-[11px] font-medium tracking-[0.08em] uppercase py-2 px-4 text-center">
        Free Express Delivery Above ₹2,999 · GST Invoice & 1-Yr India Warranty · Code{' '}
        <span className="underline underline-offset-2 font-bold">VIBE10</span> for 10% Off
      </div>

      {/* Main Sticky Tech Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#e5e7eb]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu + Desktop Tech Links */}
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#111111] hover:bg-[#f5f5f7] transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav className="hidden lg:flex items-center gap-5">
              {navLinks.map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleNavClick(item.to)}
                  className="text-xs font-semibold text-[#52525b] hover:text-[#111111] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Center: Brand Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2 text-base sm:text-lg font-extrabold tracking-[0.14em] uppercase text-[#111111] shrink-0"
          >
            <Cpu className="w-4 h-4 text-[#2563eb]" />
            <span>SHOPVIBE</span>
          </Link>

          {/* Right: Wishlist, Account, Bag */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-3 flex-1">
            <Link
              to="/wishlist"
              className="relative p-2 rounded-lg text-[#111111] hover:bg-[#f5f5f7] transition-colors"
              title="Saved Wishlist"
              aria-label="Wishlist"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#2563eb] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setAccountOpen((o) => !o)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[#e5e7eb] bg-white hover:border-[#111111] transition-colors cursor-pointer"
                >
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-5 h-5 rounded-full object-cover" />
                  ) : (
                    <span className="w-5 h-5 rounded-full bg-[#111111] text-white text-[11px] font-bold flex items-center justify-center">
                      {(user.name || 'U')[0].toUpperCase()}
                    </span>
                  )}
                  <span className="hidden md:inline text-xs font-semibold text-[#111111] max-w-[88px] truncate">
                    {user.name?.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#52525b]" />
                </button>

                {accountOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-[#e5e7eb] shadow-lg py-1.5 z-50 animate-fadeIn">
                    <div className="px-4 py-2.5 border-b border-[#f4f4f5]">
                      <p className="text-xs font-bold text-[#111111] truncate">{user.name}</p>
                      <p className="text-[11px] text-[#52525b] truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#111111] hover:bg-[#f5f5f7] transition-colors"
                    >
                      <Package className="w-4 h-4 text-[#52525b]" />
                      My Orders
                    </Link>
                    {user.role === 'admin' && (
                      <>
                        <Link
                          to="/admin/products"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#111111] hover:bg-[#f5f5f7] transition-colors"
                        >
                          <SlidersHorizontal className="w-4 h-4 text-[#52525b]" />
                          Admin Inventory
                        </Link>
                        <Link
                          to="/admin/orders"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#111111] hover:bg-[#f5f5f7] transition-colors"
                        >
                          <Package className="w-4 h-4 text-[#52525b]" />
                          Admin Orders
                        </Link>
                      </>
                    )}
                    <button
                      onClick={() => {
                        setAccountOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-3">
                <Link
                  to="/admin/products"
                  className="text-xs font-semibold text-[#52525b] hover:text-[#111111] transition-colors"
                >
                  Admin
                </Link>
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#e5e7eb] text-[#111111] hover:border-[#111111] transition-all"
                >
                  <User className="w-3.5 h-3.5" />
                  Sign In
                </Link>
              </div>
            )}

            <button
              onClick={openCart}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#111111] text-white hover:bg-[#27272a] transition-colors cursor-pointer"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline text-xs font-semibold">Bag</span>
              <span className="text-xs font-bold tabular-nums">({cartCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] h-full bg-white border-r border-[#e5e7eb] p-6 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#e5e7eb]">
                <span className="text-base font-extrabold tracking-[0.14em] text-[#111111] flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-[#2563eb]" />
                  SHOPVIBE
                </span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-lg hover:bg-[#f5f5f7]"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6 space-y-1">
                <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#52525b] mb-2">
                  Categories
                </p>
                {navLinks.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => handleNavClick(item.to)}
                    className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-[#111111] hover:bg-[#f5f5f7] transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-[#e5e7eb] space-y-1">
                <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#52525b] mb-2">
                  Account
                </p>
                <Link
                  to="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold text-[#111111] hover:bg-[#f5f5f7]"
                >
                  <span>Saved Hardware</span>
                  <span className="text-xs font-bold text-[#52525b]">{wishlist.length}</span>
                </Link>
                <Link
                  to="/cart"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold text-[#111111] hover:bg-[#f5f5f7]"
                >
                  <span>Shopping Bag</span>
                  <span className="text-xs font-bold text-[#52525b]">{cartCount}</span>
                </Link>
                <Link
                  to="/orders"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-[#111111] hover:bg-[#f5f5f7]"
                >
                  My Orders
                </Link>
                {user?.role === 'admin' && (
                  <>
                    <Link
                      to="/admin/products"
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-[#111111] hover:bg-[#f5f5f7]"
                    >
                      Admin Inventory
                    </Link>
                    <Link
                      to="/admin/orders"
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-[#111111] hover:bg-[#f5f5f7]"
                    >
                      Admin Orders
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#e5e7eb]">
              {user ? (
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                    navigate('/');
                  }}
                  className="w-full py-2.5 rounded-lg border border-rose-200 text-rose-600 text-xs font-bold hover:bg-rose-50"
                >
                  Sign Out ({user.name?.split(' ')[0]})
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 text-center rounded-lg border border-[#e5e7eb] text-xs font-bold text-[#111111]"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 text-center rounded-lg bg-[#111111] text-xs font-bold text-white"
                  >
                    Create Account
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
