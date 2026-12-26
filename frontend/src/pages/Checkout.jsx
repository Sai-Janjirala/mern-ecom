import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router';
import {
  MapPin,
  Plus,
  Truck,
  CreditCard,
  Smartphone,
  Banknote,
  Tag,
  ShieldCheck,
  Check,
} from 'lucide-react';
import axiosInstance from '../api/axiosInstance.js';
import { useStore } from '../context/StoreContext.jsx';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  EXPRESS_SHIPPING_FEE,
  formatINR,
} from '../utils/currency.js';

const PROMO_RATES = {
  VIBE10: 0.1,
  TECH15: 0.15,
  GENZ15: 0.15,
};

const Checkout = () => {
  const navigate = useNavigate();
  const { user, cartItems, cartSubtotal, cartLoading, refreshCart, clearCartState, showToast } = useStore();
  const userId = user?.id || localStorage.getItem('userId');

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [savingAddress, setSavingAddress] = useState(false);
  const [showNewAddress, setShowNewAddress] = useState(false);

  const [addrForm, setAddrForm] = useState({
    fullName: user?.name || '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    pincode: '',
  });

  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (!userId) {
      navigate('/login?redirect=/checkout');
      return;
    }
    refreshCart();
    setLoadingAddresses(true);
    axiosInstance
      .get(`/address/${userId}`)
      .then((res) => {
        const list = res.data?.addresses || [];
        setAddresses(list);
        if (list.length > 0) {
          setSelectedAddressId(list[0]._id);
          setShowNewAddress(false);
        } else {
          setShowNewAddress(true);
        }
      })
      .catch(() => {
        setAddresses([]);
        setShowNewAddress(true);
      })
      .finally(() => setLoadingAddresses(false));
  }, [userId, navigate, refreshCart]);

  const handleSaveNewAddress = async (e) => {
    e.preventDefault();
    if (savingAddress) return;
    if (addrForm.pincode.trim().length !== 6 || !/^\d{6}$/.test(addrForm.pincode.trim())) {
      showToast('Please enter a valid 6-digit PIN code', 'error');
      return;
    }
    setSavingAddress(true);
    try {
      const res = await axiosInstance.post('/address/add', { ...addrForm, userId });
      const created = res.data?.address;
      if (created) {
        setAddresses((prev) => [created, ...prev]);
        setSelectedAddressId(created._id);
        setShowNewAddress(false);
        setAddrForm({
          fullName: user?.name || '',
          phone: '',
          addressLine: '',
          city: '',
          state: '',
          pincode: '',
        });
        showToast('Delivery address saved');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add address', 'error');
    } finally {
      setSavingAddress(false);
    }
  };

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (PROMO_RATES[code]) {
      setAppliedPromo(code);
      showToast(`Code ${code} applied (${PROMO_RATES[code] * 100}% off)`);
    } else {
      showToast('Invalid promo code. Try VIBE10 or TECH15', 'error');
    }
  };

  const discountRate = PROMO_RATES[appliedPromo] || 0;
  const discountAmount = Math.round(cartSubtotal * discountRate);
  const discountedSubtotal = Math.max(0, cartSubtotal - discountAmount);
  const shippingCost =
    cartItems.length === 0
      ? 0
      : shippingMethod === 'express'
      ? EXPRESS_SHIPPING_FEE
      : discountedSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const finalTotal = Math.round(discountedSubtotal + shippingCost);

  const placeOrder = async () => {
    const selectedAddr = addresses.find((a) => a._id === selectedAddressId);
    if (!selectedAddr) {
      showToast('Please add or select a delivery address', 'error');
      setShowNewAddress(true);
      return;
    }
    if (cartItems.length === 0) {
      showToast('Your bag is empty', 'error');
      return;
    }

    setPlacing(true);
    try {
      const res = await axiosInstance.post('/order/place', {
        userId,
        address: selectedAddr,
        paymentMethod,
        promoCode: appliedPromo,
        shippingMethod,
      });
      clearCartState();
      showToast('Order placed successfully!');
      navigate(`/order-success/${res.data.order._id}`);
    } catch (err) {
      showToast(err.response?.data?.msg || 'Failed to place order', 'error');
    } finally {
      setPlacing(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#d4d4d8] text-sm text-[#111111] placeholder-[#71717a] focus:outline-none focus:border-[#111111]';

  if (cartLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-4">
        <div className="h-10 w-64 rounded bg-[#f5f5f7] animate-pulse" />
        <div className="h-64 rounded-xl bg-[#f5f5f7] animate-pulse" />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center animate-fadeIn">
        <h1 className="text-2xl font-extrabold text-[#111111]">Your bag is empty</h1>
        <p className="text-sm text-[#52525b] mt-1">Add items to your bag before checking out.</p>
        <Link
          to="/"
          className="inline-block mt-6 px-6 py-3 rounded-lg bg-[#111111] text-white text-xs font-semibold"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fadeIn">
      <div className="mb-8 pb-5 border-b border-[#e5e7eb] flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563eb]">
            Express Checkout
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111111] mt-1">
            Complete Your Order
          </h1>
        </div>
        <Link to="/cart" className="text-xs font-semibold underline text-[#111111]">
          Edit Bag
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Delivery Address */}
          <section className="bg-white rounded-xl border border-[#e5e7eb] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#111111] text-white text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <h2 className="text-base font-bold text-[#111111] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#2563eb]" />
                  Delivery Address
                </h2>
              </div>
              {addresses.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowNewAddress((s) => !s)}
                  className="text-xs font-semibold flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#e5e7eb] hover:border-[#111111] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {showNewAddress ? 'Cancel' : 'New Address'}
                </button>
              )}
            </div>

            {loadingAddresses ? (
              <div className="h-24 rounded-lg bg-[#f5f5f7] animate-pulse" />
            ) : (
              <>
                {addresses.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {addresses.map((addr) => {
                      const active = selectedAddressId === addr._id;
                      return (
                        <label
                          key={addr._id}
                          className={`block p-4 rounded-xl border cursor-pointer transition-colors ${
                            active
                              ? 'border-[#111111] bg-[#f5f5f7]'
                              : 'border-[#e5e7eb] bg-white hover:border-[#111111]/40'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <input
                                type="radio"
                                name="selectedAddress"
                                checked={active}
                                onChange={() => setSelectedAddressId(addr._id)}
                                className="accent-[#111111]"
                              />
                              <span className="text-sm font-bold text-[#111111]">
                                {addr.fullName}
                              </span>
                            </div>
                            {active && (
                              <span className="px-2 py-0.5 rounded bg-[#111111] text-white text-[10px] font-semibold">
                                Selected
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#52525b] mt-2 leading-relaxed">
                            {addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}
                          </p>
                          <p className="text-xs font-semibold text-[#111111] mt-1">{addr.phone}</p>
                        </label>
                      );
                    })}
                  </div>
                )}

                {showNewAddress && (
                  <form
                    onSubmit={handleSaveNewAddress}
                    className="p-4 rounded-xl bg-[#f5f5f7] border border-[#e5e7eb] space-y-3"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                      New Delivery Address
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        placeholder="Full Name"
                        value={addrForm.fullName}
                        onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                        className={inputClass}
                        required
                      />
                      <input
                        placeholder="Phone (+91)"
                        inputMode="tel"
                        value={addrForm.phone}
                        onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                        className={inputClass}
                        required
                      />
                    </div>
                    <input
                      placeholder="House / Flat, Street, Landmark"
                      value={addrForm.addressLine}
                      onChange={(e) => setAddrForm({ ...addrForm, addressLine: e.target.value })}
                      className={inputClass}
                      required
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        placeholder="City"
                        value={addrForm.city}
                        onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                        className={inputClass}
                        required
                      />
                      <input
                        placeholder="State"
                        value={addrForm.state}
                        onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                        className={inputClass}
                        required
                      />
                      <input
                        placeholder="PIN Code"
                        inputMode="numeric"
                        maxLength={6}
                        value={addrForm.pincode}
                        onChange={(e) =>
                          setAddrForm({ ...addrForm, pincode: e.target.value.replace(/\D/g, '') })
                        }
                        className={inputClass}
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingAddress}
                      className="px-5 py-2.5 rounded-lg bg-[#111111] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {savingAddress ? 'Saving...' : 'Save Address'}
                    </button>
                  </form>
                )}
              </>
            )}
          </section>

          {/* 2. Shipping Method */}
          <section className="bg-white rounded-xl border border-[#e5e7eb] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#111111] text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <h2 className="text-base font-bold text-[#111111] flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#2563eb]" />
                Delivery Speed
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`p-4 rounded-xl border cursor-pointer flex items-start justify-between ${
                  shippingMethod === 'standard'
                    ? 'border-[#111111] bg-[#f5f5f7]'
                    : 'border-[#e5e7eb]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <input
                    type="radio"
                    name="shippingMethod"
                    checked={shippingMethod === 'standard'}
                    onChange={() => setShippingMethod('standard')}
                    className="mt-1 accent-[#111111]"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#111111]">Standard Insured</p>
                    <p className="text-xs text-[#52525b]">3–5 business days</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-[#111111] tabular-nums">
                  {discountedSubtotal >= FREE_SHIPPING_THRESHOLD
                    ? 'FREE'
                    : formatINR(STANDARD_SHIPPING_FEE)}
                </span>
              </label>

              <label
                className={`p-4 rounded-xl border cursor-pointer flex items-start justify-between ${
                  shippingMethod === 'express'
                    ? 'border-[#111111] bg-[#f5f5f7]'
                    : 'border-[#e5e7eb]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <input
                    type="radio"
                    name="shippingMethod"
                    checked={shippingMethod === 'express'}
                    onChange={() => setShippingMethod('express')}
                    className="mt-1 accent-[#111111]"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#111111]">Priority Air Express</p>
                    <p className="text-xs text-[#52525b]">24–48h metro delivery</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-[#111111] tabular-nums">
                  {formatINR(EXPRESS_SHIPPING_FEE)}
                </span>
              </label>
            </div>
          </section>

          {/* 3. Payment Method */}
          <section className="bg-white rounded-xl border border-[#e5e7eb] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#111111] text-white text-xs font-bold flex items-center justify-center">
                3
              </span>
              <h2 className="text-base font-bold text-[#111111]">Payment Method</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'UPI', label: 'UPI / Instant', sub: 'GPay / PhonePe / Paytm', icon: <Smartphone className="w-5 h-5 text-[#2563eb]" /> },
                { id: 'CARD', label: 'Card Payment', sub: 'Visa / Mastercard / RuPay', icon: <CreditCard className="w-5 h-5 text-[#2563eb]" /> },
                { id: 'COD', label: 'Cash on Delivery', sub: 'Pay at doorstep', icon: <Banknote className="w-5 h-5 text-[#2563eb]" /> },
              ].map(({ id, label, sub, icon }) => {
                const active = paymentMethod === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPaymentMethod(id)}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#111111] bg-[#f5f5f7]'
                        : 'border-[#e5e7eb] bg-white hover:border-[#111111]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      {icon}
                      {active && (
                        <span className="w-5 h-5 rounded-full bg-[#111111] text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-[#111111]">{label}</p>
                    <p className="text-[11px] text-[#52525b] mt-0.5">{sub}</p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Sticky Order Summary */}
        <aside className="lg:col-span-5 bg-[#f5f5f7] border border-[#e5e7eb] rounded-xl p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="text-base font-extrabold text-[#111111]">Order Summary</h2>

          <div className="max-h-64 overflow-y-auto space-y-3 pr-1">
            {cartItems.map((item) => {
              const prod = item.productId || {};
              return (
                <div
                  key={`${prod._id || item.productId}-${item.variant || ''}`}
                  className="flex items-center justify-between gap-3 bg-white p-2.5 rounded-lg border border-[#e5e7eb]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-12 h-12 rounded-md overflow-hidden bg-[#f5f5f7] shrink-0">
                      <img src={prod.image} alt={prod.title} className="w-full h-full object-cover" />
                      <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#111111] text-white text-[10px] font-bold flex items-center justify-center">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#111111] truncate">{prod.title}</p>
                      {item.variant && (
                        <p className="text-[10px] text-[#52525b]">{item.variant}</p>
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#111111] shrink-0 tabular-nums">
                    {formatINR((prod.price || 0) * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-[#e5e7eb]">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#52525b] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      applyPromo();
                    }
                  }}
                  placeholder="Promo code (VIBE10 / TECH15)"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white border border-[#d4d4d8] text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
                />
              </div>
              <button
                type="button"
                onClick={applyPromo}
                className="px-4 py-2.5 rounded-lg bg-[#111111] text-white text-xs font-semibold cursor-pointer"
              >
                Apply
              </button>
            </div>
            {appliedPromo && (
              <p className="text-[11px] text-emerald-700 mt-1.5 font-semibold">
                Applied {appliedPromo}: -{formatINR(discountAmount)}
              </p>
            )}
          </div>

          <div className="space-y-2 text-sm border-t border-b border-[#e5e7eb] py-4">
            <div className="flex justify-between text-[#52525b]">
              <span>Subtotal (incl. GST)</span>
              <span className="font-semibold text-[#111111] tabular-nums">{formatINR(cartSubtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({appliedPromo})</span>
                <span className="font-semibold tabular-nums">-{formatINR(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#52525b]">
              <span>Delivery</span>
              <span className="font-semibold text-[#111111] tabular-nums">
                {shippingCost === 0 ? 'FREE' : formatINR(shippingCost)}
              </span>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold text-[#111111]">Total Payable</span>
            <span className="text-2xl font-extrabold text-[#111111] tabular-nums">
              {formatINR(finalTotal)}
            </span>
          </div>

          <button
            type="button"
            disabled={placing}
            onClick={placeOrder}
            className="w-full py-3.5 rounded-lg bg-[#111111] text-white font-semibold text-sm hover:bg-[#27272a] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {placing ? 'Confirming Order...' : `Place Order · ${formatINR(finalTotal)}`}
          </button>

          <p className="text-[11px] text-[#52525b] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#2563eb]" />
            256-bit Encrypted Checkout · GST Invoice Generated
          </p>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;
