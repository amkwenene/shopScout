import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { AtSign, CircleAlert, Eye, EyeOff, Loader2, LockKeyhole, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage, getFieldErrors } from '../api/client';
import Seo from '../components/ui/Seo';
import AuthShell from '../components/auth/AuthShell';

function safeRedirect(value) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return null;
  return value;
}

const INITIAL_FORM = { username: '', email: '', password: '', confirmPassword: '' };

export default function RegisterPage() {
  const { user, initializing, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = safeRedirect(searchParams.get('redirect'));

  const [form, setForm] = useState(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!initializing && user) {
    return <Navigate to={redirect || (user.role === 'ADMIN' ? '/admin' : '/')} replace />;
  }

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError('');
  };

  const validate = () => {
    const next = {};
    const username = form.username.trim();
    if (username.length < 3) next.username = 'Username must be at least 3 characters.';
    else if (!/^[a-zA-Z0-9._-]+$/.test(username)) next.username = 'Use only letters, numbers, dots, underscores and hyphens.';
    if (!form.email.trim()) next.email = 'Email address is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.password.length < 8) next.password = 'Password must be at least 8 characters.';
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) next.password = 'Include at least one letter and one number.';
    if (form.confirmPassword !== form.password) next.confirmPassword = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate() || submitting) return;
    setSubmitting(true);
    setFormError('');
    try {
      const newUser = await register({ username: form.username.trim(), email: form.email.trim(), password: form.password });
      toast.success(`Your account is ready, ${newUser.username}.`, { title: 'Welcome to ShopScout' });
      navigate(redirect || '/', { replace: true });
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      setErrors(fieldErrors);
      setFormError(getErrorMessage(error, 'We could not create your account. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) => `input pl-10 ${errors[field] ? 'input-error' : ''}`;

  return (
    <>
      <Seo title="Create an account" description="Create a free ShopScout account." path="/register" noindex />
      <AuthShell
        title="Create your account"
        subtitle="Join ShopScout to keep track of your details. Browsing products is always free — no account needed."
        sideTitle="Join a smarter way to shop."
        sideText="One free account gives you access to the same curated catalogue and partner-store links that everyone else enjoys."
        sidePoints={[
          'Free to join — no card details required',
          'Browse products from Makro and Leroy Merlin',
          'Regular account holders cannot access admin tools',
        ]}
        footer={
          <>
            Already have an account?{' '}
            <Link to={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login'} className="font-bold text-brand-700 transition hover:text-brand-900">
              Sign in instead
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700" role="alert">
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label htmlFor="register-username" className="label">
              Username
            </label>
            <div className="relative">
              <AtSign className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id="register-username"
                name="username"
                type="text"
                autoComplete="username"
                value={form.username}
                onChange={(event) => updateField('username', event.target.value)}
                placeholder="e.g. thandi_diy"
                className={inputClass('username')}
                aria-invalid={Boolean(errors.username)}
                aria-describedby={errors.username ? 'register-username-error' : undefined}
              />
            </div>
            {errors.username && (
              <p id="register-username-error" className="mt-1.5 text-xs font-medium text-red-600">
                {errors.username}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="register-email" className="label">
              Email address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
                placeholder="you@example.co.za"
                className={inputClass('email')}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'register-email-error' : undefined}
              />
            </div>
            {errors.email && (
              <p id="register-email-error" className="mt-1.5 text-xs font-medium text-red-600">
                {errors.email}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="register-password" className="label">
                Password
              </label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(event) => updateField('password', event.target.value)}
                  placeholder="8+ characters"
                  className={`${inputClass('password')} pr-10`}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'register-password-error' : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
              {errors.password && (
                <p id="register-password-error" className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="register-confirm" className="label">
                Confirm password
              </label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  id="register-confirm"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={(event) => updateField('confirmPassword', event.target.value)}
                  placeholder="Repeat password"
                  className={inputClass('confirmPassword')}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={errors.confirmPassword ? 'register-confirm-error' : undefined}
                />
              </div>
              {errors.confirmPassword && (
                <p id="register-confirm-error" className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          <p className="text-xs leading-5 text-slate-400">
            By creating an account you agree to our{' '}
            <Link to="/terms" className="font-semibold text-brand-700 hover:underline">
              Terms of Use
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="font-semibold text-brand-700 hover:underline">
              Privacy Policy
            </Link>
            .
          </p>

          <button type="submit" className="btn btn-primary w-full py-3 text-sm" disabled={submitting}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
      </AuthShell>
    </>
  );
}
