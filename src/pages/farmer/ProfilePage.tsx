import { useState, type FormEvent } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import type { User } from '../../types';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const { t } = useLanguage();

  const [profile, setProfile] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    location: user?.location || '',
    farm_size_acres: user?.farm_size_acres !== null && user?.farm_size_acres !== undefined ? String(user.farm_size_acres) : '',
  });
  const [passwords, setPasswords] = useState({ current_password: '', new_password: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await apiRequest<User>('/users/profile', {
        method: 'PUT',
        body: {
          full_name: profile.full_name,
          phone: profile.phone,
          location: profile.location,
          farm_size_acres: profile.farm_size_acres === '' ? null : Number(profile.farm_size_acres),
        },
      });
      setUser(updated);
      showToast(t('saveProfile'));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await apiRequest<{ message: string }>('/users/password', {
        method: 'PUT',
        body: passwords,
      });
      setPasswords({ current_password: '', new_password: '' });
      showToast(t('updatePassword'));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update password.', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <DashboardLayout role="farmer" breadcrumb={t('sideProfile')}>
      <h1 className="font-display text-2xl font-bold text-forest-950">{t('profileTitle')}</h1>
      <p className="mt-1 text-sm text-slate-600">{t('profileSub')}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSaveProfile} className="space-y-4 rounded-xl border border-cream-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#111c14]">{t('farmContactInfo')}</h2>
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-slate-700">
              {t('fullNameLabel')}
            </label>
            <input
              id="prof-name"
              required
              value={profile.full_name}
              onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div>
            <label htmlFor="prof-email" className="block text-xs font-semibold text-slate-700">
              {t('emailLabel')}
            </label>
            <input
              id="prof-email"
              disabled
              value={user?.email || ''}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-cream-50 px-3.5 py-2.5 text-sm text-slate-500"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-phone" className="block text-xs font-semibold text-slate-700">
                {t('phoneLabel')}
              </label>
              <input
                id="prof-phone"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
              />
            </div>

            <div>
              <label htmlFor="prof-acres" className="block text-xs font-semibold text-slate-700">
                {t('farmSizeLabel')}
              </label>
              <input
                id="prof-acres"
                type="number"
                step="0.1"
                min="0"
                value={profile.farm_size_acres}
                onChange={(e) => setProfile({ ...profile, farm_size_acres: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 font-mono text-sm tabular-nums outline-none focus:border-forest-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-location" className="block text-xs font-semibold text-slate-700">
              {t('locationLabel')}
            </label>
            <input
              id="prof-location"
              value={profile.location}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-lg bg-forest-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-700 disabled:opacity-60"
          >
            {savingProfile ? t('saving') : t('saveProfile')}
          </button>
        </form>

        <form onSubmit={handleChangePassword} className="h-fit space-y-4 rounded-xl border border-cream-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#111c14]">{t('changePassword')}</h2>
          <div>
            <label htmlFor="pwd-current" className="block text-xs font-semibold text-slate-700">
              {t('currentPassword')}
            </label>
            <input
              id="pwd-current"
              type="password"
              required
              value={passwords.current_password}
              onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>
          <div>
            <label htmlFor="pwd-new" className="block text-xs font-semibold text-slate-700">
              {t('newPasswordMin')}
            </label>
            <input
              id="pwd-new"
              type="password"
              required
              minLength={6}
              value={passwords.new_password}
              onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>
          <button
            type="submit"
            disabled={savingPassword}
            className="rounded-lg border border-cream-200 bg-cream-50 px-5 py-2.5 text-sm font-semibold text-forest-900 transition hover:bg-cream-100 disabled:opacity-60"
          >
            {savingPassword ? t('updating') : t('updatePassword')}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
