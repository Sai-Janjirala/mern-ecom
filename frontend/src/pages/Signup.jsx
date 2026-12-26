import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import axiosInstance from '../api/axiosInstance.js';
import { useStore } from '../context/StoreContext.jsx';

export default function Signup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect') || '/';
  const redirect = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/';
  const { loginSuccess, showToast } = useStore();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await axiosInstance.post('/auth/signup', form);
      await loginSuccess(res.data);
      showToast('Account created successfully!');
      navigate(redirect);
    } catch (err) {
      setError(err.response?.data?.msg || 'Could not create account. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] grid grid-cols-1 lg:grid-cols-12 animate-fadeIn">
      {/* Left Form */}
      <div className="lg:col-span-6 flex items-center justify-center px-4 sm:px-8 py-12 bg-white order-2 lg:order-1">
        <div className="w-full max-w-md">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111111]">
            Create Account
          </h2>
          <p className="text-sm text-[#52525b] mt-1 mb-6">
            Register for faster checkout and order tracking
          </p>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52525b] mb-1.5">
                Full Name
              </label>
              <input
                name="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ananya Sharma"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#d4d4d8] text-sm text-[#111111] placeholder-[#71717a] focus:outline-none focus:border-[#111111]"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52525b] mb-1.5">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#d4d4d8] text-sm text-[#111111] placeholder-[#71717a] focus:outline-none focus:border-[#111111]"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52525b] mb-1.5">
                Password (min 6 characters)
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-lg bg-white border border-[#d4d4d8] text-sm text-[#111111] placeholder-[#71717a] focus:outline-none focus:border-[#111111]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#52525b] hover:text-[#111111]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-[#111111] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#27272a] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#52525b]">
            Already have an account?{' '}
            <Link
              to={`/login${redirect !== '/' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
              className="font-bold text-[#111111] underline underline-offset-2"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Right Tech Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative bg-[#111111] p-14 flex-col justify-between overflow-hidden order-1 lg:order-2">
        <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#2563eb]/25 blur-3xl" />
        <div className="absolute bottom-0 right-10 w-56 h-56 rounded-full bg-[#2563eb]/10 blur-3xl" />
        <span className="relative text-[11px] font-bold uppercase tracking-[0.16em] text-[#94a3b8]">
          Create Account
        </span>

        <div className="relative space-y-4 max-w-md">
          <h1 className="text-4xl font-extrabold tracking-tight text-white leading-tight">
            One account for{' '}
            <span className="text-[#60a5fa]">effortless</span> shopping.
          </h1>
          <ul className="space-y-2 text-sm text-neutral-400">
            <li>· Sync bag and saved wishlist across devices</li>
            <li>· Save multiple delivery addresses</li>
            <li>· Track order status from dispatch to doorstep</li>
          </ul>
        </div>

        <p className="relative text-xs text-neutral-500">
          SHOPVIBE · Member Benefits
        </p>
      </div>
    </div>
  );
}
