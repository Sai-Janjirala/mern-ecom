import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router';
import { Plus, Pencil, Trash2, Package, ShoppingBag, Cpu } from 'lucide-react';
import axiosInstance from '../api/axiosInstance.js';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../utils/currency.js';

const stockBadge = (stock) => {
  if (stock > 10) return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  if (stock > 0) return 'bg-amber-50 text-amber-800 border border-amber-200';
  return 'bg-rose-50 text-rose-700 border border-rose-200';
};

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useStore();

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get('/products');
      setProducts(response.data.products ?? []);
    } catch {
      showToast('Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const deleteProduct = async (id, title) => {
    if (!window.confirm(`Delete "${title}" from the catalog?`)) return;
    try {
      await axiosInstance.delete(`/products/${id}`);
      showToast(`Deleted "${title}"`);
      loadProducts();
    } catch {
      showToast('Could not delete product', 'error');
    }
  };

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-[70vh] animate-fadeIn">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-5 border-b border-[#e5e7eb]">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563eb] flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5" />
            Admin Studio
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111111] mt-1">
            Product Catalog ({products.length})
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/orders"
            className="px-4 py-2.5 rounded-lg border border-[#e5e7eb] bg-white text-xs font-semibold text-[#111111] hover:border-[#111111] flex items-center gap-1.5 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Manage Orders
          </Link>
          <Link
            to="/admin/add"
            className="px-5 py-2.5 rounded-lg bg-[#111111] text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-[#27272a] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-[#f5f5f7] animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-[#e5e7eb]">
          <Package className="w-10 h-10 mx-auto text-[#52525b] mb-3" />
          <p className="text-base font-bold text-[#111111]">No products in catalog</p>
          <Link
            to="/admin/add"
            className="inline-block mt-4 px-6 py-2.5 rounded-lg bg-[#111111] text-white text-xs font-bold"
          >
            + Add First Product
          </Link>
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {products.map((p) => (
              <div
                key={p._id}
                className="bg-white rounded-xl border border-[#e5e7eb] p-4 flex items-center gap-4"
              >
                <img
                  src={p.image}
                  alt={p.title}
                  className="w-16 h-16 rounded-lg object-cover bg-[#f5f5f7] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#2563eb]">
                    {p.category}
                  </p>
                  <p className="text-sm font-bold text-[#111111] truncate">{p.title}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-sm font-extrabold text-[#111111] tabular-nums">
                      {formatINR(p.price)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${stockBadge(p.stock)}`}
                    >
                      {p.stock} in stock
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Link
                    to={`/admin/products/edit/${p._id}`}
                    className="p-2 rounded-lg bg-[#f5f5f7] text-[#111111] hover:bg-[#e5e7eb]"
                    aria-label="Edit"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    onClick={() => deleteProduct(p._id, p.title)}
                    className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-xl border border-[#e5e7eb] overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-[#f5f5f7] border-b border-[#e5e7eb]">
                  <th className="px-6 py-4 text-left text-[11px] font-bold text-[#52525b] uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-4 text-left text-[11px] font-bold text-[#52525b] uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-[11px] font-bold text-[#52525b] uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-4 text-left text-[11px] font-bold text-[#52525b] uppercase tracking-wider">
                    Stock
                  </th>
                  <th className="px-6 py-4 text-right text-[11px] font-bold text-[#52525b] uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f4f4f5]">
                {products.map((product) => (
                  <tr key={product._id} className="hover:bg-[#fafafa] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={product.image}
                          alt={product.title}
                          className="w-12 h-12 rounded-lg object-cover bg-[#f5f5f7] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#111111] truncate max-w-xs">
                            {product.title}
                          </p>
                          {product.badge && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2563eb]">
                              {product.badge}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-[#52525b]">
                      {product.category}
                    </td>
                    <td className="px-6 py-4 text-sm font-extrabold text-[#111111] tabular-nums">
                      {formatINR(product.price)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2.5 py-1 text-[11px] font-bold rounded-full ${stockBadge(product.stock)}`}
                      >
                        {product.stock} in stock
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Link
                        to={`/admin/products/edit/${product._id}`}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold text-[#111111] bg-[#f5f5f7] rounded-lg hover:bg-[#e5e7eb] transition-colors"
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </Link>
                      <button
                        onClick={() => deleteProduct(product._id, product.title)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold text-rose-700 bg-rose-50 rounded-lg hover:bg-rose-100 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default ProductList;
