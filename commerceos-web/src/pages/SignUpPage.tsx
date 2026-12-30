/* =============================================================================
   CommerceOS — Sign Up Page
   =============================================================================
   Role-based registration (Admin vs. Viewer) with company/store isolation,
   accessible password visibility toggles, and strict validation.
   ============================================================================= */

import { useState, type FormEvent } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import PasswordInput from '../components/ui/PasswordInput';
import ThemeSwitcher from '../components/common/ThemeSwitcher';
import { ArrowRight, ShieldCheck, Shield, Eye } from 'lucide-react';

export default function SignUpPage() {
  const { signUp, login, isAuthenticated, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<'ADMIN' | 'VIEWER'>('ADMIN');
  const [companyName, setCompanyName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    companyName?: string;
    username?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (isAuthenticated && !authLoading) {
    return <Navigate to="/home" replace />;
  }

  function validate(): boolean {
    const errors: {
      companyName?: string;
      username?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    } = {};

    // Admin requires company name
    if (role === 'ADMIN' && !companyName.trim()) {
      errors.companyName = 'Company / Store name is required.';
    }

    if (!username.trim()) {
      errors.username = 'Username is required';
    } else if (username.trim().length < 3) {
      errors.username = 'Username must be at least 3 characters';
    }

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

    if (!confirmPassword) {
      errors.confirmPassword = 'Confirm your password';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setApiError(null);

    if (!validate()) return;

    setIsLoading(true);
    try {
      await signUp(
        username.trim(),
        email.trim(),
        password,
        role,
        companyName.trim() || undefined,
      );
      try {
        await login(email.trim(), password);
        navigate('/home', { replace: true });
      } catch {
        // Account was created successfully; fall back to manual sign-in
        navigate('/login', { replace: true });
      }
    } catch (err: unknown) {
      const axiosErr = err as {
        code?: string;
        response?: { status?: number; data?: { message?: string; detail?: string } };
      };
      const status = axiosErr.response?.status;
      const backendMessage =
        axiosErr.response?.data?.message ?? axiosErr.response?.data?.detail;

      if (backendMessage) {
        setApiError(backendMessage);
      } else if (axiosErr.code === 'ERR_NETWORK' || status === 429 || status === 503) {
        setApiError(
          'Unable to reach the server. It may be waking up or temporarily unavailable. Please try again in a moment.',
        );
      } else {
        setApiError(
          err instanceof Error ? err.message : 'Registration failed. Please try again.',
        );
      }
    } finally {
      setIsLoading(false);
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
          Create your account
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm">
          Join CommerceOS to automate procurement and supply chain operations
        </p>
      </div>

      {/* SignUp Card */}
      <Card className="w-full max-w-lg p-6 sm:p-8 shadow-modal border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900">
        {apiError && (
          <div
            className="mb-5 p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-300 font-medium animate-fade-in"
            role="alert"
          >
            {apiError}
          </div>
        )}

        {/* Account Type Selection */}
        <div className="mb-6 space-y-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Choose account type *
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setRole('ADMIN');
                setFieldErrors((prev) => ({ ...prev, companyName: undefined }));
              }}
              className={`p-4 rounded-xl border text-left transition-all ${
                role === 'ADMIN'
                  ? 'border-primary-600 dark:border-primary-500 bg-primary-50/50 dark:bg-primary-950/40 ring-2 ring-primary-600/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div
                  className={`p-1.5 rounded-lg ${
                    role === 'ADMIN'
                      ? 'bg-primary-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                </div>
                <span className="font-bold text-sm text-slate-900 dark:text-white">Admin</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                Manage your company/store &middot; Full permissions
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setRole('VIEWER');
                setFieldErrors((prev) => ({ ...prev, companyName: undefined }));
              }}
              className={`p-4 rounded-xl border text-left transition-all ${
                role === 'VIEWER'
                  ? 'border-primary-600 dark:border-primary-500 bg-primary-50/50 dark:bg-primary-950/40 ring-2 ring-primary-600/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div
                  className={`p-1.5 rounded-lg ${
                    role === 'VIEWER'
                      ? 'bg-primary-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Eye className="w-4 h-4" />
                </div>
                <span className="font-bold text-sm text-slate-900 dark:text-white">Viewer</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                View inventory and reports &middot; Limited permissions
              </p>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Company / Store Name */}
          <div>
            <label
              htmlFor="companyName"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Company / Store Name {role === 'ADMIN' ? '*' : <span className="text-slate-400 font-normal">(Optional)</span>}
            </label>
            <div className="relative">
              <input
                id="companyName"
                type="text"
                value={companyName}
                onChange={(e) => {
                  setCompanyName(e.target.value);
                  if (fieldErrors.companyName) setFieldErrors((prev) => ({ ...prev, companyName: undefined }));
                }}
                className={`input-field ${fieldErrors.companyName ? 'input-error' : ''}`}
                placeholder={role === 'ADMIN' ? 'e.g. Acme Industrial Corp' : 'e.g. Acme Store (Optional)'}
                autoFocus
              />
            </div>
            {fieldErrors.companyName && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{fieldErrors.companyName}</p>
            )}
          </div>

          {/* Username */}
          <div>
            <label
              htmlFor="username"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Username *
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (fieldErrors.username) setFieldErrors((prev) => ({ ...prev, username: undefined }));
              }}
              className={`input-field ${fieldErrors.username ? 'input-error' : ''}`}
              placeholder="e.g. alexsmith"
              autoComplete="username"
            />
            {fieldErrors.username && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{fieldErrors.username}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Work Email *
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }}
              className={`input-field ${fieldErrors.email ? 'input-error' : ''}`}
              placeholder="name@company.com"
              autoComplete="email"
            />
            {fieldErrors.email && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{fieldErrors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Password *
            </label>
            <PasswordInput
              id="password"
              value={password}
              isError={Boolean(fieldErrors.password)}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder="Min. 8 characters"
              autoComplete="new-password"
            />
            {fieldErrors.password && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{fieldErrors.password}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Confirm Password *
            </label>
            <PasswordInput
              id="confirmPassword"
              value={confirmPassword}
              isError={Boolean(fieldErrors.confirmPassword)}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (fieldErrors.confirmPassword) setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }}
              placeholder="Re-enter your password"
              autoComplete="new-password"
            />
            {fieldErrors.confirmPassword && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{fieldErrors.confirmPassword}</p>
            )}
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full text-sm font-semibold shadow-xs"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              {role === 'ADMIN' ? 'Create Admin Account' : 'Create Viewer Account'}
            </Button>
          </div>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-600 dark:text-primary-400 font-semibold hover:text-primary-700 dark:hover:text-primary-300">
            Sign in
          </Link>
        </div>
      </Card>

      {/* Footer info */}
      <div className="mt-8 text-center text-xs text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        <span>Enterprise Protected Workspace &middot; RBAC Governance</span>
      </div>
    </div>
  );
}
