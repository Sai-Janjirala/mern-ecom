import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import {
  Heart,
  ShoppingBag,
  Star,
  Truck,
  ShieldCheck,
  RefreshCw,
  ChevronRight,
} from 'lucide-react';
import axiosInstance from '../api/axiosInstance.js';
import { useStore } from '../context/StoreContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { formatINR } from '../utils/currency.js';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, addToCart, toggleWishlist, isWishlisted } = useStore();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('details');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const loadProduct = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get(`/products/${id}`);
        const prod = res.data?.product ?? null;
        setProduct(prod);
        setRelated(res.data?.relatedProducts ?? []);
        setSelectedVariant(prod?.variants?.[0] || '');
        setQuantity(1);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  const handleBuyNow = async () => {
    if (!product) return;
    const ok = await addToCart(product, quantity, selectedVariant, false);
    if (!ok) return;
    if (!user) {
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fadeIn">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 aspect-square rounded-xl bg-[#f5f5f7] animate-pulse" />
          <div className="lg:col-span-6 space-y-4 pt-6">
            <div className="h-5 w-28 rounded bg-[#f5f5f7] animate-pulse" />
            <div className="h-10 w-3/4 rounded bg-[#f5f5f7] animate-pulse" />
            <div className="h-24 w-full rounded bg-[#f5f5f7] animate-pulse" />
            <div className="h-12 w-full rounded-lg bg-[#f5f5f7] animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center animate-fadeIn">
        <h2 className="text-2xl font-extrabold text-[#111111]">Product not found</h2>
        <p className="text-sm text-[#52525b] mt-1">
          This product may no longer be available.
        </p>
        <Link
          to="/"
          className="mt-5 px-6 py-3 rounded-lg bg-[#111111] text-white text-xs font-semibold"
        >
          Back to Storefront
        </Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product._id);
  const isOutOfStock = (product.stock ?? 0) <= 0;
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const savingsPct = hasDiscount
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fadeIn">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs font-medium text-[#52525b] mb-6 overflow-x-auto whitespace-nowrap">
        <Link to="/" className="hover:text-[#111111]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <Link to={`/?category=${encodeURIComponent(product.category || '')}`} className="hover:text-[#111111]">
          {product.category || 'Hardware'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="text-[#111111] font-semibold truncate">{product.title}</span>
      </nav>

      {/* Main 2-Col PDP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3.8] rounded-xl bg-[#f5f5f7] border border-[#e5e7eb] overflow-hidden">
            <img
              src={product.image}
              alt={product.title}
              className="w-full h-full object-cover"
            />
            {product.badge && (
              <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded bg-[#111111] text-white text-[10px] font-bold uppercase tracking-wider">
                {product.badge}
              </span>
            )}
            <button
              onClick={() => toggleWishlist(product._id, product.title)}
              className={`absolute top-3.5 right-3.5 w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                wishlisted
                  ? 'bg-[#111111] text-white'
                  : 'bg-white/90 text-[#111111] border border-[#e5e7eb]'
              }`}
              aria-label="Save to wishlist"
            >
              <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563eb]">
                {product.category || 'Hardware'}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111]">
                <Star className="w-3.5 h-3.5 fill-[#111111]" />
                {(product.rating || 4.8).toFixed(1)}
                <span className="text-[#52525b] font-normal">
                  ({product.reviewCount || 28} reviews)
                </span>
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111] mt-2 leading-tight">
              {product.title}
            </h1>

            {/* Price & Stock */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#111111] tabular-nums">
                {formatINR(product.price)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-[#71717a] line-through tabular-nums">
                    {formatINR(product.compareAtPrice)}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                    Save {savingsPct}%
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-[#52525b] mt-1">Inclusive of all taxes (GST invoice available)</p>

            <div className="mt-3">
              {isOutOfStock ? (
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-rose-600">
                  <span className="w-2 h-2 rounded-full bg-rose-600" />
                  Out of stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  In Stock ({product.stock} units ready to ship)
                </span>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#52525b] leading-relaxed">
            {product.description || 'Precision hardware built for performance and reliability.'}
          </p>

          {/* Config / Variant Selector */}
          {product.variants?.length > 0 && (
            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-[#52525b]">
                  Configuration
                </span>
                <span className="font-bold text-[#111111]">{selectedVariant}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      selectedVariant === variant
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-[#111111] border-[#d4d4d8] hover:border-[#111111]'
                    }`}
                  >
                    {variant}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + CTA Buttons */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#d4d4d8] rounded-lg bg-white h-12 px-1">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-9 h-10 flex items-center justify-center text-base font-semibold hover:bg-[#f5f5f7] disabled:opacity-40 cursor-pointer"
                >
                  −
                </button>
                <span className="w-9 text-center text-sm font-bold text-[#111111] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={isOutOfStock || quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="w-9 h-10 flex items-center justify-center text-base font-semibold hover:bg-[#f5f5f7] disabled:opacity-40 cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => addToCart(product, quantity, selectedVariant, true)}
                className="flex-1 h-12 rounded-lg bg-[#111111] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#27272a] disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{isOutOfStock ? 'Sold Out' : 'Add to Bag'}</span>
              </button>
            </div>

            {!isOutOfStock && (
              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full h-12 rounded-lg border border-[#111111] bg-white text-[#111111] font-semibold text-sm hover:bg-[#f5f5f7] transition-colors cursor-pointer"
              >
                Buy Now · Express Checkout
              </button>
            )}
          </div>

          {/* Tech Specs & Warranty Tabs */}
          <div className="pt-4 border-t border-[#e5e7eb]">
            <div className="flex gap-6 border-b border-[#e5e7eb]">
              {[
                { key: 'details', label: 'Specs & Box' },
                { key: 'shipping', label: 'Delivery' },
                { key: 'guarantee', label: 'Warranty' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`pb-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                    activeTab === tab.key
                      ? 'border-[#111111] text-[#111111]'
                      : 'border-transparent text-[#52525b] hover:text-[#111111]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="pt-4 text-xs sm:text-sm text-[#52525b] leading-relaxed">
              {activeTab === 'details' && (
                <ul className="space-y-2">
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#2563eb]" />
                    <span>Category: <strong className="text-[#111111]">{product.category}</strong></span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-[#2563eb]" />
                    <span>User Rating: <strong className="text-[#111111]">{(product.rating || 4.8).toFixed(1)} / 5.0</strong></span>
                  </li>
                  <li>Factory-sealed unit with documentation, braided USB-C cable, and GST invoice.</li>
                </ul>
              )}
              {activeTab === 'shipping' && (
                <div className="space-y-2">
                  <p className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#2563eb]" />
                    <span>Free standard delivery above ₹2,999. Express 24–48h metro delivery available at checkout.</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-[#2563eb]" />
                    <span>7-day doorstep replacement for any transit or hardware defect.</span>
                  </p>
                </div>
              )}
              {activeTab === 'guarantee' && (
                <p>
                  Covered by 1-year official India manufacturer warranty across authorized service centers.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#e5e7eb]">
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563eb]">
                Compatible & Related
              </p>
              <h2 className="text-2xl font-extrabold text-[#111111] mt-1">
                More from {product.category}
              </h2>
            </div>
            <Link to="/" className="text-xs font-semibold underline text-[#111111]">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item, idx) => (
              <ProductCard key={item._id} product={item} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetails;
