import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Cpu } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';

const Footer = () => {
  const [email, setEmail] = useState('');
  const { showToast } = useStore();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast('Subscribed! Use code VIBE10 at checkout.');
    setEmail('');
  };

  return (
    <footer className="bg-[#111111] text-white border-t border-neutral-800 mt-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-neutral-800">
          <div className="md:col-span-5 space-y-4">
            <span className="text-lg font-extrabold tracking-[0.14em] uppercase flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#3b82f6]" />
              SHOPVIBE
            </span>
            <p className="text-sm text-neutral-400 max-w-sm leading-relaxed">
              Precision laptops, smartphones, studio audio, mechanical keyboards, and fast-charging hardware across India.
            </p>

            <form onSubmit={handleSubscribe} className="pt-2 flex items-center gap-2 max-w-sm">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email for launch alerts"
                className="flex-1 px-3.5 py-2.5 rounded-lg bg-neutral-900 border border-neutral-700 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white"
                required
              />
              <button
                type="submit"
                className="p-2.5 rounded-lg bg-white text-[#111111] hover:bg-neutral-200 transition-colors cursor-pointer"
                aria-label="Subscribe"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-400">
              Hardware
            </h4>
            <ul className="space-y-2 text-sm text-neutral-300">
              <li><Link to="/" className="hover:text-white transition-colors">All Tech</Link></li>
              <li><Link to="/?category=Laptops" className="hover:text-white transition-colors">Laptops</Link></li>
              <li><Link to="/?category=Phones" className="hover:text-white transition-colors">Phones</Link></li>
              <li><Link to="/?category=Audio" className="hover:text-white transition-colors">Audio</Link></li>
              <li><Link to="/?category=Keyboards" className="hover:text-white transition-colors">Keyboards</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-400">
              Account
            </h4>
            <ul className="space-y-2 text-sm text-neutral-300">
              <li><Link to="/cart" className="hover:text-white transition-colors">Shopping Bag</Link></li>
              <li><Link to="/wishlist" className="hover:text-white transition-colors">Saved Hardware</Link></li>
              <li><Link to="/orders" className="hover:text-white transition-colors">Track Orders</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Sign In</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-400">
              Management
            </h4>
            <ul className="space-y-2 text-sm text-neutral-300">
              <li><Link to="/admin/products" className="hover:text-white transition-colors">Admin Inventory</Link></li>
              <li><Link to="/admin/orders" className="hover:text-white transition-colors">Admin Orders</Link></li>
              <li className="text-neutral-400 text-xs pt-1">
                Codes: <span className="text-white font-semibold">VIBE10</span> (10% off) · <span className="text-white font-semibold">TECH15</span> (15% off)
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} SHOPVIBE India. All prices inclusive of GST.</p>
          <p>Free delivery above ₹2,999 · 1-Year Brand Warranty</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
