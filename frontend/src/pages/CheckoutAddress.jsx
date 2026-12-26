import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { MapPin, ArrowRight } from 'lucide-react';
import axiosInstance from '../api/axiosInstance.js';
import { useStore } from '../context/StoreContext.jsx';

const CheckoutAddress = () => {
  const { user, showToast } = useStore();
  const navigate = useNavigate();

  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    pincode: '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const saveAddress = async (e) => {
    e.preventDefault();
    const userId = user?.id || localStorage.getItem('userId');
    if (!userId) {
      navigate('/login?redirect=/checkout-address');
      return;
    }
    setSaving(true);
    try {
      await axiosInstance.post('/address/add', { ...form, userId });
      showToast('Delivery address saved');
      navigate('/checkout');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save address', 'error');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#d4d4d8] text-sm text-[#111111] placeholder-[#71717a] focus:outline-none focus:border-[#111111] transition-colors';

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-10 animate-fadeIn">
      <div className="mb-8 pb-5 border-b border-[#e5e7eb]">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563eb]">
          Express Checkout
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111111] mt-1 flex items-center gap-2">
          <MapPin className="w-6 h-6 text-[#2563eb]" />
          Delivery Address
        </h1>
        <p className="text-sm text-[#52525b] mt-1">
          Add where we should ship your hardware across India.
        </p>
      </div>

      <form
        onSubmit={saveAddress}
        className="bg-white rounded-xl border border-[#e5e7eb] p-5 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52525b] mb-1.5">
              Full Name
            </label>
            <input
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Aarav Mehta"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52525b] mb-1.5">
              Phone Number
            </label>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="+91 98765 43210"
              inputMode="tel"
              className={inputClass}
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52525b] mb-1.5">
            Street Address / Apartment
          </label>
          <input
            name="addressLine"
            value={form.addressLine}
            onChange={handleChange}
            placeholder="221B Studio Lane, Bandra West"
            className={inputClass}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52525b] mb-1.5">
              City
            </label>
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="Mumbai"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52525b] mb-1.5">
              State
            </label>
            <input
              name="state"
              value={form.state}
              onChange={handleChange}
              placeholder="Maharashtra"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52525b] mb-1.5">
              PIN Code
            </label>
            <input
              name="pincode"
              value={form.pincode}
              onChange={(e) =>
                setForm({ ...form, pincode: e.target.value.replace(/\D/g, '') })
              }
              placeholder="400050"
              inputMode="numeric"
              maxLength={6}
              pattern="[0-9]{6}"
              title="Enter a 6-digit PIN code"
              className={inputClass}
              required
            />
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <Link
            to="/checkout"
            className="sm:w-1/3 py-3 rounded-lg border border-[#d4d4d8] text-center text-xs font-bold uppercase tracking-wider text-[#52525b] hover:border-[#111111] hover:text-[#111111] transition-colors"
          >
            Back
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 py-3 rounded-lg bg-[#111111] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#27272a] disabled:opacity-50 cursor-pointer transition-colors"
          >
            <span>{saving ? 'Saving...' : 'Save & Continue'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default CheckoutAddress;
