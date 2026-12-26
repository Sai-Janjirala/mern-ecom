import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { ArrowLeft, Plus, Cpu } from 'lucide-react';
import axiosInstance from '../api/axiosInstance.js';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../utils/currency.js';

const CATEGORIES = [
  'Laptops',
  'Phones',
  'Audio',
  'Tablets',
  'Keyboards',
  'Wearables',
  'Accessories',
];

const AddProduct = () => {
  const navigate = useNavigate();
  const { showToast } = useStore();
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    compareAtPrice: '',
    category: 'Laptops',
    badge: 'New',
    variants: 'Space Grey, Silver',
    image: '',
    stock: '15',
    featured: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axiosInstance.post('/products', form);
      showToast('Product published to storefront!');
      navigate('/admin/products');
    } catch (err) {
      showToast(err.response?.data?.msg || 'Failed to add product', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#d4d4d8] text-sm text-[#111111] placeholder-[#71717a] focus:outline-none focus:border-[#111111] transition-colors';
  const labelClass = 'block text-[11px] font-bold uppercase tracking-wider text-[#52525b] mb-1.5';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 animate-fadeIn">
      <Link
        to="/admin/products"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#52525b] hover:text-[#111111] mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Product Catalog
      </Link>

      <div className="mb-6 pb-5 border-b border-[#e5e7eb]">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563eb] flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5" />
          Admin Studio
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#111111] mt-1">
          Add New Product
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-[#e5e7eb] p-5 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className={labelClass}>Product Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="ProBook Air M4 14-inch Ultrabook"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Price (₹)</label>
            <input
              type="number"
              min="0"
              name="price"
              value={form.price}
              onChange={handleChange}
              placeholder="114999"
              className={inputClass}
              required
            />
            {form.price && (
              <p className="text-[11px] text-[#52525b] mt-1">
                Storefront price: <strong className="text-[#111111]">{formatINR(form.price)}</strong>
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>Compare-At Price (₹ optional)</label>
            <input
              type="number"
              min="0"
              name="compareAtPrice"
              value={form.compareAtPrice}
              onChange={handleChange}
              placeholder="129999"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Category</label>
            <select name="category" value={form.category} onChange={handleChange} className={inputClass}>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Stock Quantity</label>
            <input
              type="number"
              min="0"
              name="stock"
              value={form.stock}
              onChange={handleChange}
              placeholder="20"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Badge (optional)</label>
            <input
              name="badge"
              value={form.badge}
              onChange={handleChange}
              placeholder="New / Bestseller / Flagship"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Variants (comma separated)</label>
            <input
              name="variants"
              value={form.variants}
              onChange={handleChange}
              placeholder="16GB / 512GB · Space Grey, 24GB / 1TB · Silver"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Image URL</label>
            <input
              name="image"
              value={form.image}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/..."
              className={inputClass}
              required
            />
            {form.image && (
              <div className="mt-3 w-28 h-28 rounded-lg overflow-hidden bg-[#f5f5f7] border border-[#e5e7eb]">
                <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Description</label>
            <textarea
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe build materials, performance specs, and box contents..."
              className={inputClass}
            />
          </div>

          <label className="sm:col-span-2 inline-flex items-center gap-2.5 text-xs font-semibold text-[#111111] cursor-pointer">
            <input
              type="checkbox"
              name="featured"
              checked={form.featured}
              onChange={handleChange}
              className="w-4 h-4 accent-[#111111]"
            />
            Feature this product in the home page spotlight
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-lg bg-[#111111] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#27272a] disabled:opacity-50 cursor-pointer transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>{submitting ? 'Publishing...' : 'Publish Product'}</span>
        </button>
      </form>
    </div>
  );
};

export default AddProduct;
