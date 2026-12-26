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
      {/* Crisp Black Announcement Bar */}
      <div className="bg-[#09090b] text-white text-[10px] sm:text-[11px] font-semibold tracking-[0.16em] uppercase py-2.5 px-4 text-center border-b border-zinc-800">
        Free Express Delivery Over ₹2,999 &nbsp;·&nbsp; GST Invoice & 1-Yr Warranty &nbsp;·&nbsp; Code{' '}
        <span className="bg-white text-[#09090b] px-1.5 py-0.5 rounded-sm font-extrabold mx-0.5">
          VIBE10
        </span>
      </div>

      {/* Main High-Contrast White Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Mobile Hamburger + Desktop Links */}
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#09090b] hover:bg-zinc-100 transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav className="hidden lg:flex items-center gap-6">
              {navLinks.map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleNavClick(item.to)}
                  className="relative py-1 text-xs font-semibold tracking-wide text-zinc-500 hover:text-[#09090b] transition-colors cursor-pointer whitespace-nowrap after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[1.5px] after:bg-[#09090b] hover:after:w-full after:transition-all after:duration-200"
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Center: Bold Monochrome Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0 group"
          >
            <span className="text-lg sm:text-xl font-extrabold tracking-[0.18em] uppercase text-[#09090b]">
              SHOPVIBE
            </span>
            <span className="hidden sm:inline-flex px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.2em] bg-[#09090b] text-white rounded-sm group-hover:bg-zinc-800 transition-colors">
              TECH
            </span>
          </Link>

          {/* Right: Wishlist, Account, Bag */}
          <div className="flex items-center justify-end gap-2 sm:gap-3 flex-1">
            <Link
              to="/wishlist"
              className="relative p-2 rounded-full text-[#09090b] hover:bg-zinc-100 transition-colors"
              title="Saved Hardware"
              aria-label="Wishlist"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#09090b] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setAccountOpen((o) => !o)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-full border border-zinc-200 bg-white hover:border-[#09090b] transition-colors cursor-pointer"
                >
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-5 h-5 rounded-full object-cover" />
                  ) : (
                    <span className="w-5 h-5 rounded-full bg-[#09090b] text-white text-[10px] font-bold flex items-center justify-center">
                      {(user.name || 'U')[0].toUpperCase()}
                    </span>
                  )}
                  <span className="hidden md:inline text-xs font-semibold text-[#09090b] max-w-[88px] truncate">
                    {user.name?.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
                </button>

                {accountOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-zinc-200 shadow-2xl py-1.5 z-50 animate-fadeIn">
                    <div className="px-4 py-3 border-b border-zinc-100">
                      <p className="text-xs font-bold text-[#09090b] truncate">{user.name}</p>
                      <p className="text-[11px] text-zinc-500 truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#09090b] hover:bg-zinc-100 transition-colors"
                    >
                      <Package className="w-4 h-4 text-zinc-500" />
                      My Orders
                    </Link>
                    {user.role === 'admin' && (
                      <>
                        <Link
                          to="/admin/products"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#09090b] hover:bg-zinc-100 transition-colors"
                        >
                          <SlidersHorizontal className="w-4 h-4 text-zinc-500" />
                          Admin Inventory
                        </Link>
                        <Link
                          to="/admin/orders"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#09090b] hover:bg-zinc-100 transition-colors"
                        >
                          <Package className="w-4 h-4 text-zinc-500" />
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
                  className="text-xs font-semibold text-zinc-500 hover:text-[#09090b] transition-colors"
                >
                  Admin
                </Link>
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border border-zinc-300 text-[#09090b] hover:border-[#09090b] hover:bg-[#09090b] hover:text-white transition-all"
                >
                  <User className="w-3.5 h-3.5" />
                  Sign In
                </Link>
              </div>
            )}

            <button
              onClick={openCart}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#09090b] text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-xs font-bold tracking-wide">Bag</span>
              <span className="px-1.5 py-0.5 text-[10px] font-extrabold rounded-full bg-white text-[#09090b] tabular-nums leading-none">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] h-full bg-[#09090b] text-white border-r border-zinc-800 p-6 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-zinc-800">
                <span className="text-base font-extrabold tracking-[0.18em] text-white flex items-center gap-2">
                  SHOPVIBE
                  <span className="px-1.5 py-0.5 text-[9px] font-extrabold bg-white text-[#09090b] rounded-sm">
                    TECH
                  </span>
                </span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-full hover:bg-zinc-800 text-white"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6 space-y-1">
                <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500 mb-2">
                  Categories
                </p>
                {navLinks.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => handleNavClick(item.to)}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-200 hover:bg-zinc-900 hover:text-white transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-zinc-800 space-y-1">
                <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500 mb-2">
                  Account
                </p>
                <Link
                  to="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-200 hover:bg-zinc-900"
                >
                  <span>Saved Hardware</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white text-[#09090b]">
                    {wishlist.length}
                  </span>
                </Link>
                <Link
                  to="/cart"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-200 hover:bg-zinc-900"
                >
                  <span>Shopping Bag</span>
                  <span className="text-xs font-bold text-zinc-400">{cartCount}</span>
                </Link>
                <Link
                  to="/orders"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-200 hover:bg-zinc-900"
                >
                  My Orders
                </Link>
                {user?.role === 'admin' && (
                  <>
                    <Link
                      to="/admin/products"
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-200 hover:bg-zinc-900"
                    >
                      Admin Inventory
                    </Link>
                    <Link
                      to="/admin/orders"
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-200 hover:bg-zinc-900"
                    >
                      Admin Orders
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-800">
              {user ? (
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                    navigate('/');
                  }}
                  className="w-full py-3 rounded-full border border-zinc-700 text-zinc-200 text-xs font-bold hover:bg-zinc-900"
                >
                  Sign Out ({user.name?.split(' ')[0]})
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 text-center rounded-full border border-zinc-700 text-xs font-bold text-white"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 text-center rounded-full bg-white text-xs font-bold text-[#09090b]"
                  >
                    Join Now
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
