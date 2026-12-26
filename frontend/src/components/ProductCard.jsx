import { Link } from 'react-router';
import { Heart, Plus } from 'lucide-react';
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
      className="group flex flex-col bg-white rounded-xl border border-[#e5e7eb] p-3 hover:border-[#111111]/40 hover:shadow-md transition-all duration-200 animate-slideUp"
      style={{ animationDelay: `${Math.min(index, 8) * 0.03}s` }}
    >
      {/* Tech Product Frame */}
      <div className="relative aspect-[4/3.6] bg-[#f5f5f7] rounded-lg overflow-hidden">
        <Link to={`/product/${product._id}`} className="block w-full h-full">
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
          />
        </Link>

        {/* Top-Left Badge */}
        {(isOutOfStock || product.badge || (product.stock > 0 && product.stock <= 5)) && (
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
            {isOutOfStock ? (
              <span className="px-2 py-0.5 rounded bg-white/95 text-[#111111] text-[10px] font-bold uppercase tracking-wider border border-[#e5e7eb]">
                Out of Stock
              </span>
            ) : product.badge ? (
              <span className="px-2 py-0.5 rounded bg-[#111111] text-white text-[10px] font-bold uppercase tracking-wider">
                {product.badge}
              </span>
            ) : null}
            {!isOutOfStock && product.stock > 0 && product.stock <= 5 && (
              <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 text-[10px] font-semibold border border-amber-200">
                Only {product.stock} left
              </span>
            )}
          </div>
        )}

        {/* Wishlist Icon */}
        <button
          onClick={() => toggleWishlist(product._id, product.title)}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
            wishlisted
              ? 'bg-[#111111] text-white'
              : 'bg-white/90 text-[#111111] hover:bg-white border border-[#e5e7eb]'
          }`}
          aria-label="Toggle wishlist"
        >
          <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Quick Add (Desktop hover) */}
        {!isOutOfStock && (
          <button
            onClick={() => addToCart(product, 1, product.variants?.[0] || '')}
            className="hidden sm:flex absolute bottom-2.5 left-2.5 right-2.5 py-2 px-3 rounded-lg bg-[#111111]/95 text-white text-xs font-semibold items-center justify-center gap-1.5 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hover:bg-[#111111] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add to Bag
          </button>
        )}
      </div>

      {/* Product Info */}
      <div className="pt-3 px-0.5 flex-1 flex flex-col justify-between gap-2">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#2563eb] uppercase tracking-wider">
              {product.category || 'Tech'}
            </span>
            {product.variants?.length > 1 && (
              <span className="text-[11px] text-[#71717a]">
                {product.variants.length} configs
              </span>
            )}
          </div>

          <Link to={`/product/${product._id}`} className="block mt-1">
            <h3 className="text-sm font-bold text-[#111111] leading-snug line-clamp-1 group-hover:underline underline-offset-2">
              {product.title}
            </h3>
          </Link>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#f4f4f5]">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-sm sm:text-base font-extrabold text-[#111111] tabular-nums">
              {formatINR(product.price)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-xs text-[#71717a] line-through tabular-nums">
                  {formatINR(product.compareAtPrice)}
                </span>
                <span className="text-[10px] font-bold text-emerald-700">
                  {discountPct}% off
                </span>
              </>
            )}
          </div>

          <button
            disabled={isOutOfStock}
            onClick={() => addToCart(product, 1, product.variants?.[0] || '')}
            className="sm:hidden px-3 py-1.5 rounded-lg bg-[#111111] text-white text-[11px] font-semibold disabled:opacity-40 cursor-pointer shrink-0"
          >
            {isOutOfStock ? 'Sold Out' : '+ Add'}
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
