import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { Heart, ArrowRight } from 'lucide-react';
import axiosInstance from '../api/axiosInstance.js';
import { useStore } from '../context/StoreContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

const Wishlist = () => {
  const { wishlist } = useStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSaved = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get('/products');
        const all = res.data?.products || [];
        setProducts(all.filter((p) => wishlist.includes(p._id)));
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    loadSaved();
  }, [wishlist]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-[65vh] animate-fadeIn">
      <div className="flex items-end justify-between gap-4 mb-8 pb-5 border-b border-[#e5e7eb]">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563eb]">
            Saved Hardware
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111111] mt-1">
            Wishlist ({products.length})
          </h1>
        </div>
        <Link
          to="/"
          className="text-xs font-semibold text-[#111111] hover:underline flex items-center gap-1"
        >
          Browse Store <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-80 rounded-xl bg-[#f5f5f7] animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-[#f5f5f7] rounded-xl border border-[#e5e7eb]">
          <Heart className="w-8 h-8 mx-auto mb-3 text-[#52525b]" />
          <h2 className="text-base font-bold text-[#111111]">Nothing saved yet</h2>
          <p className="text-sm text-[#52525b] mt-1">
            Tap the heart icon on any product to save it here.
          </p>
          <Link
            to="/"
            className="inline-block mt-6 px-6 py-3 rounded-lg bg-[#111111] text-white text-xs font-semibold"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-8">
          {products.map((p, idx) => (
            <ProductCard key={p._id} product={p} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
