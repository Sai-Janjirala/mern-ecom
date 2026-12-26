import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import axiosInstance from '../api/axiosInstance.js';
import { useStore } from '../context/StoreContext.jsx';

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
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
      {/* Left High-Contrast Black Panel */}
      <div className="hidden lg:flex lg:col-span-6 bg-[#09090b] text-white bg-tech-grid p-14 flex-col justify-between">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-400">
          Member Access
        </span>

        <div className="space-y-4 max-w-md">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.08]">
            Sign in to manage your{' '}
            <span className="font-serif-display italic font-normal text-zinc-300">
              hardware
            </span>{' '}
            & orders.
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Sync your bag across devices, access saved Indian delivery addresses, and track dispatch in real time.
          </p>
        </div>

        <p className="text-xs text-zinc-500">
          SHOPVIBE TECH · GST Billing & Express Shipping
        </p>
      </div>

      {/* Right Crisp White Sign-In Form */}
      <div className="lg:col-span-6 flex items-center justify-center px-4 sm:px-8 py-12 bg-white">
        <div className="w-full max-w-md">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#09090b]">
            Sign In
          </h2>
          <p className="text-sm text-zinc-500 mt-1 mb-6">
            Enter your email and password to continue
          </p>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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
                Password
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
                  aria-label="Toggle password visibility"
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
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {googleClientId && (
            <div className="mt-5">
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-zinc-200" />
                <span className="shrink mx-3 text-[11px] font-semibold uppercase text-zinc-500">
                  or
                </span>
                <div className="flex-grow border-t border-zinc-200" />
              </div>
              <div ref={googleBtnRef} className="mt-2 flex justify-center" />
            </div>
          )}

          <div className="mt-5 pt-5 border-t border-zinc-200">
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={submitting}
              className="w-full py-3 rounded-full bg-zinc-100 border border-zinc-200 hover:border-[#09090b] text-[#09090b] font-bold text-xs transition-colors cursor-pointer"
            >
              1-Click Demo Account (demo@shopvibe.com)
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-zinc-500">
            Don&apos;t have an account?{' '}
            <Link
              to={`/signup${redirect !== '/' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
              className="font-bold text-[#09090b] underline underline-offset-2"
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
