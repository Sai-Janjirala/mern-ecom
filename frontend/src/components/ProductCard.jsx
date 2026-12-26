import { Link } from 'react-router';
import { Heart, Plus, ArrowUpRight } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../utils/currency.js';

const ProductCard = ({ product, index = 0 }) => {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const wishlisted = isWishlisted(product._id);
  const isOutOfStock = (product.stock ?? 0) <= 0;
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  return (
    <article
      className="group flex flex-col bg-white rounded-2xl border border-zinc-200 overflow-hidden hover:border-[#09090b] hover:shadow-[0_16px_40px_-15px_rgba(0,0,0,0.16)] transition-all duration-300 animate-slideUp"
      style={{ animationDelay: `${Math.min(index, 8) * 0.03}s` }}
    >
      {/* Crisp Studio Media Canvas */}
      <div className="relative aspect-[4/3.8] bg-zinc-100 overflow-hidden">
        <Link to={`/product/${product._id}`} className="block w-full h-full">
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
        </Link>

        {/* Subtle Top-Right & Bottom-Right Architectural Overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* High-Contrast Black/White Badge */}
        {(isOutOfStock || product.badge || (product.stock > 0 && product.stock <= 5)) && (
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {isOutOfStock ? (
              <span className="px-2.5 py-1 rounded-full bg-white text-[#09090b] text-[10px] font-extrabold uppercase tracking-wider shadow-sm">
                Sold Out
              </span>
            ) : product.badge ? (
              <span className="px-2.5 py-1 rounded-full bg-[#09090b] text-white text-[10px] font-extrabold uppercase tracking-wider">
                {product.badge}
              </span>
            ) : null}
            {!isOutOfStock && product.stock > 0 && product.stock <= 5 && (
              <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#09090b] text-[10px] font-bold border border-zinc-200">
                Only {product.stock} left
              </span>
            )}
          </div>
        )}

        {/* Wishlist Toggle */}
        <button
          onClick={() => toggleWishlist(product._id, product.title)}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
            wishlisted
              ? 'bg-[#09090b] text-white'
              : 'bg-white/90 text-[#09090b] hover:bg-[#09090b] hover:text-white border border-zinc-200'
          }`}
          aria-label="Toggle wishlist"
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Desktop Quick Add Pill */}
        {!isOutOfStock && (
          <button
            onClick={() => addToCart(product, 1, product.variants?.[0] || '')}
            className="hidden sm:flex absolute bottom-3 left-3 right-3 py-2.5 px-4 rounded-full bg-[#09090b] text-white text-xs font-bold tracking-wide items-center justify-center gap-1.5 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hover:bg-zinc-800 cursor-pointer shadow-lg"
          >
            <Plus className="w-3.5 h-3.5" />
            Add to Bag
          </button>
        )}
      </div>

      {/* Product Typography */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-zinc-500">
              {product.category || 'Hardware'}
            </span>
            {product.variants?.length > 1 && (
              <span className="text-[10px] font-semibold text-zinc-400">
                {product.variants.length} specs
              </span>
            )}
          </div>

          <Link to={`/product/${product._id}`} className="flex items-start justify-between gap-2 mt-1.5">
            <h3 className="text-sm sm:text-[15px] font-bold text-[#09090b] leading-snug line-clamp-1 group-hover:underline underline-offset-4">
              {product.title}
            </h3>
            <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-[#09090b] shrink-0 mt-0.5 transition-colors" />
          </Link>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-zinc-100">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-base font-extrabold text-[#09090b] tabular-nums">
              {formatINR(product.price)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-xs text-zinc-400 line-through tabular-nums">
                  {formatINR(product.compareAtPrice)}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-zinc-100 text-[#09090b] text-[10px] font-extrabold">
                  -{discountPct}%
                </span>
              </>
            )}
          </div>

          <button
            disabled={isOutOfStock}
            onClick={() => addToCart(product, 1, product.variants?.[0] || '')}
            className="sm:hidden px-3.5 py-1.5 rounded-full bg-[#09090b] text-white text-[11px] font-bold disabled:opacity-40 cursor-pointer shrink-0"
          >
            {isOutOfStock ? 'Sold Out' : '+ Add'}
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
