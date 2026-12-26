import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router';
import {
  Search,
  SlidersHorizontal,
  ArrowRight,
  Truck,
  ShieldCheck,
  RefreshCw,
  X,
  Cpu,
} from 'lucide-react';
import axiosInstance from '../api/axiosInstance.js';
import ProductCard from '../components/ProductCard.jsx';
import { formatINR } from '../utils/currency.js';

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'All';
    setCategory(paramCat);
  }, [searchParams]);

  useEffect(() => {
    const controller = new AbortController();
    const loadProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (category && category !== 'All') params.set('category', category);
        if (sort) params.set('sort', sort);
        if (inStockOnly) params.set('inStock', 'true');

        const res = await axiosInstance.get(`/products?${params.toString()}`, {
          signal: controller.signal,
        });
        setProducts(Array.isArray(res.data?.products) ? res.data.products : []);
        if (Array.isArray(res.data?.categories)) {
          setCategories(res.data.categories);
        }
      } catch (err) {
        if (err.name !== 'CanceledError') {
          console.error('Failed to load products', err);
          setProducts([]);
        }
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(loadProducts, search ? 200 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, sort, inStockOnly]);

  const handleCategorySelect = (cat) => {
    setCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: cat }, { replace: true });
    }
  };

  const categoryList = useMemo(() => {
    const defaults = ['Laptops', 'Phones', 'Audio', 'Tablets', 'Keyboards', 'Wearables', 'Accessories'];
    const merged = Array.from(new Set([...categories, ...defaults]));
    return ['All', ...merged.filter((c) => categories.length === 0 || categories.includes(c))];
  }, [categories]);

  const heroSpotlight = useMemo(() => {
    return products.find((p) => p.featured) || products[0] || null;
  }, [products]);

  const secondarySpotlight = useMemo(() => {
    return products.find((p) => p._id !== heroSpotlight?._id && p.featured) || products[1] || null;
  }, [products, heroSpotlight]);

  const resetFilters = () => {
    setSearch('');
    setSort('featured');
    setInStockOnly(false);
    handleCategorySelect('All');
  };

  return (
    <div className="min-h-screen animate-fadeIn">
      {/* ── Precision Tech Hero Banner ── */}
      <section className="bg-[#f5f5f7] border-b border-[#e5e7eb]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#2563eb]">
                <Cpu className="w-3.5 h-3.5" />
                <span>Next-Gen Hardware & Audio</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.3rem] font-extrabold tracking-[-0.03em] text-[#111111] leading-[1.06]">
                Precision{' '}
                <span className="text-[#2563eb]">tech</span>, engineered for
                creators & daily carry.
              </h1>

              <p className="text-sm sm:text-base text-[#52525b] max-w-lg leading-relaxed">
                Explore M-series ultrabooks, flagship titanium smartphones, studio ANC headphones, and custom mechanical keyboards with GST billing & pan-India express shipping.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-6 py-3.5 rounded-lg bg-[#111111] text-white font-semibold text-sm flex items-center gap-2 hover:bg-[#27272a] transition-colors cursor-pointer"
                >
                  <span>Shop All Tech</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    handleCategorySelect('Laptops');
                    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-6 py-3.5 rounded-lg border border-[#d4d4d8] bg-white text-[#111111] font-semibold text-sm hover:border-[#111111] transition-colors cursor-pointer"
                >
                  Explore Laptops
                </button>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[#52525b]">
                <span>✓ GST Invoice Included</span>
                <span>✓ 1-Year Brand Warranty</span>
                <span>✓ Code TECH15 for 15% Off</span>
              </div>
            </div>

            {/* Right Hardware Showcase */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              {heroSpotlight ? (
                <Link
                  to={`/product/${heroSpotlight._id}`}
                  className="group block bg-white rounded-xl border border-[#e5e7eb] overflow-hidden hover:border-[#111111]/40 transition-colors"
                >
                  <div className="aspect-[4/4.2] bg-[#f4f4f5] overflow-hidden">
                    <img
                      src={heroSpotlight.image}
                      alt={heroSpotlight.title}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                    />
                  </div>
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#2563eb]">
                        {heroSpotlight.category}
                      </p>
                      <p className="text-xs sm:text-sm font-bold text-[#111111] truncate">
                        {heroSpotlight.title}
                      </p>
                    </div>
                    <span className="text-xs sm:text-sm font-extrabold text-[#111111] shrink-0 tabular-nums">
                      {formatINR(heroSpotlight.price)}
                    </span>
                  </div>
                </Link>
              ) : (
                <div className="aspect-[4/4.6] rounded-xl bg-[#e4e4e7] animate-pulse" />
              )}

              {secondarySpotlight ? (
                <Link
                  to={`/product/${secondarySpotlight._id}`}
                  className="group block bg-white rounded-xl border border-[#e5e7eb] overflow-hidden mt-5 sm:mt-8 hover:border-[#111111]/40 transition-colors"
                >
                  <div className="aspect-[4/4.2] bg-[#f4f4f5] overflow-hidden">
                    <img
                      src={secondarySpotlight.image}
                      alt={secondarySpotlight.title}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                    />
                  </div>
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#2563eb]">
                        {secondarySpotlight.category}
                      </p>
                      <p className="text-xs sm:text-sm font-bold text-[#111111] truncate">
                        {secondarySpotlight.title}
                      </p>
                    </div>
                    <span className="text-xs sm:text-sm font-extrabold text-[#111111] shrink-0 tabular-nums">
                      {formatINR(secondarySpotlight.price)}
                    </span>
                  </div>
                </Link>
              ) : (
                <div className="aspect-[4/4.6] rounded-xl bg-[#e4e4e7] animate-pulse mt-5 sm:mt-8" />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Hardware Catalog Section ── */}
      <section id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#2563eb]">
              Hardware Lineup
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111111] mt-1">
              {category === 'All' ? 'All Tech & Gear' : category}{' '}
              <span className="text-base font-medium text-[#71717a]">
                ({products.length})
              </span>
            </h2>
          </div>

          {/* Search + Sort Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#71717a] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search laptops, phones, audio..."
                className="w-full pl-9 pr-8 py-2 rounded-lg bg-white border border-[#e5e7eb] text-sm text-[#111111] placeholder-[#71717a] focus:outline-none focus:border-[#111111] transition-colors"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#71717a] hover:text-[#111111]"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:flex-initial">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#71717a] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full pl-8 pr-4 py-2 rounded-lg bg-white border border-[#e5e7eb] text-xs font-semibold text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="newest">Sort: Newest</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>

              <button
                onClick={() => setInStockOnly((v) => !v)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  inStockOnly
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#52525b] border-[#e5e7eb] hover:border-[#111111]'
                }`}
              >
                In Stock
              </button>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-7 border-b border-[#e5e7eb]">
          {categoryList.map((cat) => {
            const active = category.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                onClick={() => handleCategorySelect(cat)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#111111] text-white'
                    : 'bg-[#f5f5f7] text-[#52525b] hover:text-[#111111]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="space-y-3 bg-white p-3 rounded-xl border border-[#e5e7eb]">
                <div className="aspect-[4/3.6] rounded-lg bg-[#f4f4f5] animate-pulse" />
                <div className="h-3 w-1/3 rounded bg-[#f4f4f5] animate-pulse" />
                <div className="h-4 w-3/4 rounded bg-[#f4f4f5] animate-pulse" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-[#f5f5f7] rounded-xl border border-[#e5e7eb]">
            <Search className="w-8 h-8 mx-auto mb-3 text-[#71717a]" />
            <h3 className="text-base font-bold text-[#111111]">No matching tech products found</h3>
            <p className="text-sm text-[#52525b] mt-1">
              Try a different keyword or reset your filters.
            </p>
            <button
              onClick={resetFilters}
              className="mt-5 px-5 py-2.5 rounded-lg bg-[#111111] text-white text-xs font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {products.map((product, index) => (
              <ProductCard key={product._id} product={product} index={index} />
            ))}
          </div>
        )}
      </section>

      {/* ── Service Highlights ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#e5e7eb] pt-10">
          <div className="p-5 rounded-xl bg-[#f5f5f7] flex items-start gap-4">
            <Truck className="w-5 h-5 text-[#2563eb] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-[#111111]">Free Express Delivery</h4>
              <p className="text-xs text-[#52525b] mt-1">
                Complimentary insured shipping across India on orders above ₹2,999.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#f5f5f7] flex items-start gap-4">
            <ShieldCheck className="w-5 h-5 text-[#2563eb] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-[#111111]">1-Year India Warranty</h4>
              <p className="text-xs text-[#52525b] mt-1">
                100% genuine sealed hardware with GST invoice included.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#f5f5f7] flex items-start gap-4">
            <RefreshCw className="w-5 h-5 text-[#2563eb] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-[#111111]">7-Day Replacement</h4>
              <p className="text-xs text-[#52525b] mt-1">
                Instant doorstep replacement for any DOA or manufacturing issue.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
