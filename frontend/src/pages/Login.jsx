import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import axiosInstance from '../api/axiosInstance.js';
import { useStore } from '../context/StoreContext.jsx';

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect') || '/';
  const redirect = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/';
  const { loginSuccess, showToast } = useStore();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const googleBtnRef = useRef(null);

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

  useEffect(() => {
    if (!googleClientId || !googleBtnRef.current) return;

    const initGoogle = () => {
      if (!window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          try {
            const res = await axiosInstance.post('/auth/google', {
              credential: response.credential,
            });
            await loginSuccess(res.data);
            showToast(`Welcome back, ${res.data.user.name}!`);
            navigate(redirect);
          } catch (err) {
            setError(err.response?.data?.msg || 'Google sign-in failed');
          }
        },
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: '100%',
      });
    };

    if (window.google?.accounts?.id) {
      initGoogle();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGoogle;
    document.body.appendChild(script);
  }, [googleClientId, loginSuccess, navigate, redirect, showToast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await axiosInstance.post('/auth/login', form);
      await loginSuccess(res.data);
      showToast(`Welcome back, ${res.data.user.name}!`);
      navigate(redirect);
    } catch (err) {
      setError(err.response?.data?.msg || 'Cannot connect to server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await axiosInstance.post('/auth/login', {
        email: 'demo@shopvibe.com',
        password: 'Demo@123',
      });
      await loginSuccess(res.data);
      showToast('Signed in as Aarav Mehta (Demo)');
      navigate(redirect);
    } catch (err) {
      setError(err.response?.data?.msg || 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] grid grid-cols-1 lg:grid-cols-12 animate-fadeIn">
      {/* Left Tech Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative bg-[#111111] p-14 flex-col justify-between overflow-hidden">
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#2563eb]/25 blur-3xl" />
        <div className="absolute bottom-0 left-10 w-56 h-56 rounded-full bg-[#2563eb]/10 blur-3xl" />
        <span className="relative text-[11px] font-bold uppercase tracking-[0.16em] text-[#94a3b8]">
          Member Account
        </span>

        <div className="relative space-y-4 max-w-md">
          <h1 className="text-4xl font-extrabold tracking-tight text-white leading-tight">
            Sign in to manage your{' '}
            <span className="text-[#60a5fa]">orders</span> and saved bag.
          </h1>
          <p className="text-sm text-neutral-400 leading-relaxed">
            Access saved delivery addresses, view live shipping updates, and check out in seconds.
          </p>
        </div>

        <p className="relative text-xs text-neutral-500">
          SHOPVIBE · Express Shipping & 14-Day Returns
        </p>
      </div>

      {/* Right Sign-In Form */}
      <div className="lg:col-span-6 flex items-center justify-center px-4 sm:px-8 py-12 bg-white">
        <div className="w-full max-w-md">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111111]">
            Sign In
          </h2>
          <p className="text-sm text-[#52525b] mt-1 mb-6">
            Enter your email and password to continue
          </p>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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
                Password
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
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {googleClientId && (
            <div className="mt-5">
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-[#e5e7eb]" />
                <span className="shrink mx-3 text-[11px] font-semibold uppercase text-[#71717a]">
                  or
                </span>
                <div className="flex-grow border-t border-[#e5e7eb]" />
              </div>
              <div ref={googleBtnRef} className="mt-2 flex justify-center" />
            </div>
          )}

          <div className="mt-5 pt-5 border-t border-[#e5e7eb]">
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-[#f5f5f7] border border-[#e5e7eb] hover:border-[#111111] text-[#111111] font-semibold text-xs transition-colors cursor-pointer"
            >
              Continue with Demo Account (demo@shopvibe.com)
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-[#52525b]">
            Don&apos;t have an account?{' '}
            <Link
              to={`/signup${redirect !== '/' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
              className="font-bold text-[#111111] underline underline-offset-2"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
