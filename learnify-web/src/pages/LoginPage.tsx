import { useState, type FormEvent } from 'react';
import { AlertCircle, Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../contexts/AuthContext';
import { getRequestErrorMessage } from '../services/authService';
import { roleDetails, type UserRole } from '../types/navigation';

const roles: UserRole[] = ['admin', 'staff', 'student'];

interface LoginLocationState {
  from?: unknown;
}

export default function LoginPage() {
  const { signIn, notice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [role, setRole] = useState<UserRole>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const session = await signIn(email.trim(), password, role);
      const from = (location.state as LoginLocationState | null)?.from;
      const destination =
        typeof from === 'string' && from.startsWith(`/${session.role}/`)
          ? from
          : `/${session.role}/overview`;
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(getRequestErrorMessage(requestError, 'Could not sign in.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to Learnify"
      description="Use your existing Learnify account to continue."
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        {notice && (
          <div className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="status">
            <AlertCircle aria-hidden="true" className="mt-0.5 shrink-0" size={17} />
            <p>{notice}</p>
          </div>
        )}
        {error && (
          <div className="flex gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800" role="alert">
            <AlertCircle aria-hidden="true" className="mt-0.5 shrink-0" size={17} />
            <p>{error}</p>
          </div>
        )}

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="email">
            Email address
          </label>
          <input
            autoComplete="username"
            className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            id="email"
            name="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@school.edu"
            required
            type="email"
            value={email}
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label className="block text-sm font-medium text-slate-700" htmlFor="password">
              Password
            </label>
            <Link className="text-xs font-semibold text-indigo-600 hover:text-indigo-700" to="/reset-password">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              autoComplete="current-password"
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              id="password"
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
              type={passwordVisible ? 'text' : 'password'}
              value={password}
            />
            <button
              aria-label={passwordVisible ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-400 transition hover:text-slate-700"
              onClick={() => setPasswordVisible((visible) => !visible)}
              type="button"
            >
              {passwordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <fieldset>
          <legend className="mb-2 block text-sm font-medium text-slate-700">Sign in as</legend>
          <div className="grid grid-cols-3 gap-2">
            {roles.map((option) => {
              const selected = role === option;
              return (
                <button
                  aria-pressed={selected}
                  className={`min-h-11 rounded-xl border px-2 text-sm font-semibold transition ${
                    selected
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-100'
                      : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                  key={option}
                  onClick={() => setRole(option)}
                  type="button"
                >
                  {roleDetails[option].label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <button
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-indigo-950 focus-visible:outline-indigo-400 disabled:cursor-not-allowed disabled:opacity-65"
          disabled={submitting}
          type="submit"
        >
          {submitting && <LoaderCircle aria-hidden="true" className="animate-spin" size={17} />}
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthLayout>
  );
}
