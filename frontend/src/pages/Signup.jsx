import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import axiosInstance from '../api/axiosInstance.js';
import { useStore } from '../context/StoreContext.jsx';

export default function Signup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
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
      {/* Left Crisp White Form */}
      <div className="lg:col-span-6 flex items-center justify-center px-4 sm:px-8 py-12 bg-white order-2 lg:order-1">
        <div className="w-full max-w-md">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#09090b]">
            Create Account
          </h2>
          <p className="text-sm text-zinc-500 mt-1 mb-6">
            Register for faster checkout and order tracking
          </p>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#09090b] mb-1.5">
                Full Name
              </label>
              <input
                name="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ananya Sharma"
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-[#09090b] focus:bg-white focus:outline-none focus:border-[#09090b]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#09090b] mb-1.5">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-[#09090b] focus:bg-white focus:outline-none focus:border-[#09090b]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#09090b] mb-1.5">
                Password (min 6 characters)
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 pr-10 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-[#09090b] focus:bg-white focus:outline-none focus:border-[#09090b]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-[#09090b]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-full bg-[#09090b] text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-zinc-800 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-zinc-500">
            Already have an account?{' '}
            <Link
              to={`/login${redirect !== '/' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
              className="font-bold text-[#09090b] underline underline-offset-2"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Right High-Contrast Black Panel */}
      <div className="hidden lg:flex lg:col-span-6 bg-[#09090b] text-white bg-tech-grid p-14 flex-col justify-between order-1 lg:order-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-400">
          Create Account
        </span>

        <div className="space-y-4 max-w-md">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.08]">
            One account for{' '}
            <span className="font-serif-display italic font-normal text-zinc-300">
              effortless
            </span>{' '}
            shopping.
          </h1>
          <ul className="space-y-2 text-sm text-zinc-400">
            <li>· Sync bag and saved wishlist across devices</li>
            <li>· Save multiple Indian delivery addresses</li>
            <li>· Track order status from dispatch to doorstep</li>
          </ul>
        </div>

        <p className="text-xs text-zinc-500">
          SHOPVIBE TECH · Member Benefits
        </p>
      </div>
    </div>
  );
}
