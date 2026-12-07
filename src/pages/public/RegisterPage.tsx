import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PublicNavbar from '../../components/PublicNavbar';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';

export default function RegisterPage() {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    location: '',
    farm_size_acres: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.full_name.trim().length < 2) {
      setError(t('errFullNameMin'));
      return;
    }
    if (form.password.length < 6) {
      setError(t('errPasswordMin'));
      return;
    }
    setSubmitting(true);
    try {
      await register({
        full_name: form.full_name,
        email: form.email,
        password: form.password,
        phone: form.phone || undefined,
        location: form.location || undefined,
        farm_size_acres: form.farm_size_acres ? Number(form.farm_size_acres) : null,
      });
      showToast(t('createAccountBtn'));
      navigate('/farmer');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <PublicNavbar />

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg rounded-2xl border border-cream-200 bg-white p-8">
          <h1 className="font-display text-2xl font-bold text-forest-950">{t('regTitle')}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {t('regSub')}
          </p>

          {error && (
            <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700">
                {t('fullNameReq')}
              </label>
              <input
                id="reg-name"
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="Ramesh Kumar"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700">
                {t('emailReq')}
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="farmer@example.com"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700">
                {t('passwordReq')}
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={t('passwordCreatePlaceholder')}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
              />
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-xs font-semibold text-slate-700">
                {t('phoneLabel')}
              </label>
              <input
                id="reg-phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
              />
            </div>

            <div>
              <label htmlFor="reg-acres" className="block text-xs font-semibold text-slate-700">
                {t('farmSizeLabel')}
              </label>
              <input
                id="reg-acres"
                type="number"
                step="0.1"
                min="0"
                value={form.farm_size_acres}
                onChange={(e) => setForm({ ...form, farm_size_acres: e.target.value })}
                placeholder="5"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="reg-location" className="block text-xs font-semibold text-slate-700">
                {t('locationLabel')}
              </label>
              <input
                id="reg-location"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder={t('locationPlaceholder')}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
              />
            </div>

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-forest-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-700 disabled:opacity-60"
              >
                {submitting ? t('creatingAccount') : t('createAccountBtn')}
              </button>
            </div>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            {t('alreadyHaveAccount')}{' '}
            <Link to="/login" className="font-semibold text-forest-800 hover:underline">
              {t('navSignIn')}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
