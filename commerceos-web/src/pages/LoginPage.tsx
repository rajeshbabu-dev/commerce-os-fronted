/* =============================================================================
   CommerceOS — Login Page
   =============================================================================
   Modernized enterprise login page with dark/light mode support,
   accessible password visibility toggle, inline validation, and keyboard handling.
   ============================================================================= */

import { useState, type FormEvent } from 'react';
import { useNavigate, useLocation, Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import PasswordInput from '../components/ui/PasswordInput';
import ThemeSwitcher from '../components/common/ThemeSwitcher';
import { ArrowRight, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const { login, isAuthenticated, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [loginMode, setLoginMode] = useState<'ADMIN' | 'VIEWER'>('ADMIN');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    companyName?: string;
    email?: string;
    password?: string;
  }>({});

  // Redirect if already authenticated
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard';
  if (isAuthenticated && !isLoading) {
    return <Navigate to={from} replace />;
  }

  function validate(): boolean {
    const errors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Enter a valid email address';
    }

    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    clearError();

    if (!validate()) return;

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch {
      // AuthContext handles setting error state
    }
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-center items-center px-4 sm:px-6 py-12 antialiased text-slate-900 dark:text-slate-100 relative">
      {/* Top right theme switcher */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <ThemeSwitcher />
      </div>

      {/* Brand Header */}
      <div className="text-center mb-8 space-y-2">
        <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-primary-600 dark:bg-primary-500 text-white font-bold text-lg shadow-md mb-1">
          C
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          CommerceOS
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm">
          Sign in to your enterprise procurement workspace
        </p>
      </div>

      {/* Login Card */}
      <Card className="w-full max-w-md p-6 sm:p-8 shadow-modal border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900">
        {/* Global error banner */}
        {error && (
          <div
            className="mb-5 p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-300 font-medium animate-fade-in"
            role="alert"
          >
            {error}
          </div>
        )}

        {/* Role Mode Tabs */}
        <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1 mb-5">
          <button
            type="button"
            onClick={() => setLoginMode('ADMIN')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
              loginMode === 'ADMIN'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            Sign in as Admin
          </button>
          <button
            type="button"
            onClick={() => setLoginMode('VIEWER')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
              loginMode === 'VIEWER'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            Sign in as Viewer
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Company / Store Name */}
          <div>
            <label
              htmlFor="companyName"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              {loginMode === 'ADMIN' ? 'Company / Store Name (Optional)' : 'Store Identifier / Organization Code'}
            </label>
            <input
              id="companyName"
              type="text"
              value={companyName}
              disabled={isLoading}
              onChange={(e) => setCompanyName(e.target.value)}
              className="input-field"
              placeholder={loginMode === 'ADMIN' ? 'e.g. Acme Industrial Store' : 'e.g. store-01 or Acme'}
            />
          </div>
          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              disabled={isLoading}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }}
              className={`input-field ${fieldErrors.email ? 'input-error' : ''}`}
              placeholder="you@company.com"
              autoComplete="email"
              autoFocus
            />
            {fieldErrors.email && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{fieldErrors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Password
              </label>
            </div>
            <PasswordInput
              id="password"
              value={password}
              disabled={isLoading}
              isError={Boolean(fieldErrors.password)}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder="Enter your password"
              autoComplete="current-password"
            />
            {fieldErrors.password && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{fieldErrors.password}</p>
            )}
          </div>

          {/* Submit */}
          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full text-sm font-semibold shadow-xs"
              isLoading={isLoading}
              rightIcon={!isLoading ? <ArrowRight className="w-4 h-4" /> : undefined}
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </Button>
          </div>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="text-primary-600 dark:text-primary-400 font-semibold hover:text-primary-700 dark:hover:text-primary-300">
            Create an account
          </Link>
        </div>
      </Card>

      {/* Footer info */}
      <div className="mt-8 text-center text-xs text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        <span>Protected by CommerceOS IAM &middot; SOC2 Compliance Ready</span>
      </div>
    </div>
  );
}
