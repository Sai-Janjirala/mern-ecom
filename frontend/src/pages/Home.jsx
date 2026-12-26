import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router';
import {
  Search,
  SlidersHorizontal,
  ArrowRight,
  ArrowUpRight,
  X,
  Laptop,
  Smartphone,
  Headphones,
  Keyboard,
  Watch,
  Cpu,
} from 'lucide-react';
import axiosInstance from '../api/axiosInstance.js';
import ProductCard from '../components/ProductCard.jsx';
import { formatINR } from '../utils/currency.js';

const CATEGORY_TILES = [
  { name: 'Laptops', label: 'Ultrabooks', icon: <Laptop className="w-4 h-4" /> },
  { name: 'Phones', label: 'Smartphones', icon: <Smartphone className="w-4 h-4" /> },
  { name: 'Audio', label: 'Studio Audio', icon: <Headphones className="w-4 h-4" /> },
  { name: 'Keyboards', label: 'Mechanical', icon: <Keyboard className="w-4 h-4" /> },
  { name: 'Wearables', label: 'Wearables', icon: <Watch className="w-4 h-4" /> },
  { name: 'Accessories', label: 'Power & Desk', icon: <Cpu className="w-4 h-4" /> },
];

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
    <div className="min-h-screen bg-white animate-fadeIn">
      {/* ── SECTION 1: Obsidian Black Architectural Hero ── */}
      <section className="bg-[#09090b] text-white bg-tech-grid border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-zinc-700 bg-zinc-900/90 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-200">
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                Series 04 · Monochrome Hardware Edit
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold tracking-[-0.035em] leading-[1.03] text-white">
                Precision hardware,{' '}
                <span className="font-serif-display italic font-normal text-zinc-300">
                  stripped
                </span>{' '}
                to essentials.
              </h1>

              <p className="text-sm sm:text-base text-zinc-400 max-w-lg leading-relaxed">
                Curated M-series ultrabooks, titanium smartphones, reference ANC audio, and custom CNC mechanical keyboards. Priced in INR with GST invoice & express pan-India delivery.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-7 py-3.5 rounded-full bg-white text-[#09090b] font-bold text-sm flex items-center gap-2 hover:bg-zinc-200 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span>Shop Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    handleCategorySelect('Laptops');
                    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-7 py-3.5 rounded-full border border-zinc-700 text-white font-semibold text-sm hover:border-white hover:bg-zinc-900 transition-all cursor-pointer"
                >
                  Explore Ultrabooks
                </button>
              </div>

              {/* Clean Monochrome Metrics Strip */}
              <div className="pt-6 border-t border-zinc-800 grid grid-cols-3 gap-4 max-w-md">
                <div>
                  <p className="text-lg sm:text-xl font-extrabold text-white tabular-nums">12+</p>
                  <p className="text-[11px] text-zinc-400">Curated Hardware</p>
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-extrabold text-white tabular-nums">24h</p>
                  <p className="text-[11px] text-zinc-400">Express Dispatch</p>
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-extrabold text-white">TECH15</p>
                  <p className="text-[11px] text-zinc-400">15% Off Checkout</p>
                </div>
              </div>
            </div>

            {/* Right Dual Contrasting Hardware Cards */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              {heroSpotlight ? (
                <Link
                  to={`/product/${heroSpotlight._id}`}
                  className="group block bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden hover:border-white/50 transition-all"
                >
                  <div className="aspect-[4/4.3] bg-zinc-800 overflow-hidden relative">
                    <img
                      src={heroSpotlight.image}
                      alt={heroSpotlight.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white text-[#09090b] text-[9px] font-extrabold uppercase tracking-widest">
                      Featured
                    </span>
                  </div>
                  <div className="p-4 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                        {heroSpotlight.category}
                      </p>
                      <p className="text-xs sm:text-sm font-bold text-white truncate mt-0.5">
                        {heroSpotlight.title}
                      </p>
                    </div>
                    <span className="text-xs sm:text-sm font-extrabold text-white shrink-0 tabular-nums">
                      {formatINR(heroSpotlight.price)}
                    </span>
                  </div>
                </Link>
              ) : (
                <div className="aspect-[4/4.8] rounded-2xl bg-zinc-900 border border-zinc-800 animate-pulse" />
              )}

              {secondarySpotlight ? (
                <Link
                  to={`/product/${secondarySpotlight._id}`}
                  className="group block bg-white text-[#09090b] rounded-2xl border border-zinc-200 overflow-hidden mt-6 sm:mt-10 hover:shadow-2xl transition-all"
                >
                  <div className="aspect-[4/4.3] bg-zinc-100 overflow-hidden relative">
                    <img
                      src={secondarySpotlight.image}
                      alt={secondarySpotlight.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#09090b] text-white text-[9px] font-extrabold uppercase tracking-widest">
                      Flagship
                    </span>
                  </div>
                  <div className="p-4 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                        {secondarySpotlight.category}
                      </p>
                      <p className="text-xs sm:text-sm font-bold text-[#09090b] truncate mt-0.5">
                        {secondarySpotlight.title}
                      </p>
                    </div>
                    <span className="text-xs sm:text-sm font-extrabold text-[#09090b] shrink-0 tabular-nums">
                      {formatINR(secondarySpotlight.price)}
                    </span>
                  </div>
                </Link>
              ) : (
                <div className="aspect-[4/4.8] rounded-2xl bg-zinc-900 border border-zinc-800 animate-pulse mt-6 sm:mt-10" />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 2: Crisp White Category Quick-Explore Strip ── */}
      <section className="bg-zinc-50 border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-3">
            {CATEGORY_TILES.map(({ name, label, icon }) => {
              const active = category.toLowerCase() === name.toLowerCase();
              return (
                <button
                  key={name}
                  onClick={() => {
                    handleCategorySelect(name);
                    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`group flex flex-col items-start justify-between p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[#09090b] text-white border-[#09090b] shadow-sm'
                      : 'bg-white text-[#09090b] border-zinc-200 hover:border-[#09090b]'
                  }`}
                >
                  <div className="w-full flex items-center justify-between mb-3">
                    {icon}
                    <ArrowUpRight className={`w-3.5 h-3.5 ${active ? 'text-zinc-400' : 'text-zinc-400 group-hover:text-[#09090b]'}`} />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold tracking-tight">{name}</p>
                    <p className={`text-[10px] ${active ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      {label}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── SECTION 3: Pure White Product Gallery ── */}
      <section id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-zinc-500">
              Hardware Index
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#09090b] mt-1">
              {category === 'All' ? 'All Tech & Gear' : category}{' '}
              <span className="font-serif-display italic font-normal text-zinc-500 text-2xl sm:text-3xl">
                ({products.length})
              </span>
            </h2>
          </div>

          {/* Search + Sort Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search laptops, audio, specs..."
                className="w-full pl-10 pr-8 py-2.5 rounded-full bg-zinc-50 border border-zinc-200 text-sm text-[#09090b] placeholder-zinc-400 focus:outline-none focus:bg-white focus:border-[#09090b] transition-colors"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#09090b]"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:flex-initial">
                <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-full bg-white border border-zinc-200 text-xs font-bold text-[#09090b] focus:outline-none focus:border-[#09090b] cursor-pointer"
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
                className={`px-4 py-2.5 rounded-full text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                  inStockOnly
                    ? 'bg-[#09090b] text-white border-[#09090b]'
                    : 'bg-white text-zinc-600 border-zinc-200 hover:border-[#09090b]'
                }`}
              >
                In Stock
              </button>
            </div>
          </div>
        </div>

        {/* Monochrome Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-8 border-b border-zinc-200">
          {categoryList.map((cat) => {
            const active = category.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                onClick={() => handleCategorySelect(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold tracking-wide whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-[#09090b] text-white'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-[#09090b]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="space-y-3 bg-white p-3 rounded-2xl border border-zinc-200">
                <div className="aspect-[4/3.8] rounded-xl bg-zinc-100 animate-pulse" />
                <div className="h-3 w-1/3 rounded bg-zinc-100 animate-pulse" />
                <div className="h-4 w-3/4 rounded bg-zinc-100 animate-pulse" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-zinc-50 rounded-2xl border border-zinc-200">
            <Search className="w-8 h-8 mx-auto mb-3 text-zinc-400" />
            <h3 className="text-base font-bold text-[#09090b]">No matching hardware found</h3>
            <p className="text-sm text-zinc-500 mt-1">
              Try a different keyword or reset your filters.
            </p>
            <button
              onClick={resetFilters}
              className="mt-5 px-6 py-2.5 rounded-full bg-[#09090b] text-white text-xs font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {products.map((product, index) => (
              <ProductCard key={product._id} product={product} index={index} />
            ))}
          </div>
        )}
      </section>

      {/* ── SECTION 4: High-Contrast Black Architectural Guarantee Band ── */}
      <section className="bg-[#09090b] text-white border-t border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-zinc-800">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                The Standard
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
                Built for clarity,{' '}
                <span className="font-serif-display italic font-normal text-zinc-300">
                  backed
                </span>{' '}
                every step.
              </h3>
            </div>
            <p className="text-xs text-zinc-400 max-w-sm">
              Every order ships sealed with a GST tax invoice and direct brand coverage across India.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-zinc-800 pt-8">
            <div className="py-5 md:py-0 md:pr-8 space-y-2">
              <span className="text-xs font-mono text-zinc-500">01 /</span>
              <h4 className="text-base font-bold text-white">Free Express Delivery</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Complimentary insured shipping across India on orders over ₹2,999, dispatched within 24 hours.
              </p>
            </div>

            <div className="py-5 md:py-0 md:px-8 space-y-2">
              <span className="text-xs font-mono text-zinc-500">02 /</span>
              <h4 className="text-base font-bold text-white">1-Year Official Warranty</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                100% genuine factory-sealed hardware with downloadable GST invoice included on every purchase.
              </p>
            </div>

            <div className="py-5 md:py-0 md:pl-8 space-y-2">
              <span className="text-xs font-mono text-zinc-500">03 /</span>
              <h4 className="text-base font-bold text-white">7-Day Instant Replacement</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Zero-friction doorstep pickup and replacement for any transit damage or hardware defect.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
