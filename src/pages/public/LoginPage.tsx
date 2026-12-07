import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PublicNavbar from '../../components/PublicNavbar';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      showToast(`${t('navSignIn')}: ${user.full_name}`);
      navigate(user.role === 'admin' ? '/admin' : '/farmer');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (role: 'farmer' | 'admin') => {
    setError('');
    if (role === 'admin') {
      setEmail('admin@fieldmind.ag');
      setPassword('Admin@123');
    } else {
      setEmail('farmer@fieldmind.ag');
      setPassword('Farmer@123');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <PublicNavbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-cream-200 bg-white p-8">
          <h1 className="font-display text-2xl font-bold text-forest-950">{t('loginTitle')}</h1>
          <p className="mt-1 text-sm text-slate-600">{t('loginSub')}</p>

          {error && (
            <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700">
                {t('emailLabel')}
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">
                {t('passwordLabel')}
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('passwordPlaceholder')}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-forest-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-700 disabled:opacity-60"
            >
              {submitting ? t('signingIn') : t('navSignIn')}
            </button>
          </form>

          <div className="mt-6 border-t border-cream-200 pt-5">
            <p className="text-xs font-medium text-slate-500">{t('demoAccounts')}</p>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => fillDemo('farmer')}
                className="rounded-lg border border-cream-200 bg-cream-50 px-3 py-2 text-xs font-semibold text-forest-900 hover:bg-cream-100"
              >
                {t('useDemoFarmer')}
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="rounded-lg border border-cream-200 bg-cream-50 px-3 py-2 text-xs font-semibold text-forest-900 hover:bg-cream-100"
              >
                {t('useDemoAdmin')}
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            {t('needAccount')}{' '}
            <Link to="/register" className="font-semibold text-forest-800 hover:underline">
              {t('createFarmerAccount')}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
