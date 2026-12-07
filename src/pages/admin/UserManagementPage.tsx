import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import type { User } from '../../types';

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();
  const { t } = useLanguage();

  const load = () => {
    setLoading(true);
    apiRequest<User[]>('/admin/users')
      .then((data) => setUsers(data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const updateUser = async (id: number, patch: { role?: 'farmer' | 'admin'; is_active?: boolean }) => {
    try {
      await apiRequest<User>(`/admin/users/${id}`, { method: 'PATCH', body: patch });
      showToast(t('userMgmtTitle'));
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update user.', 'error');
    }
  };

  return (
    <DashboardLayout role="admin" breadcrumb={t('sideUsers')}>
      <h1 className="font-display text-2xl font-bold text-forest-950">{t('userMgmtTitle')}</h1>
      <p className="mt-1 text-sm text-slate-600">{t('userMgmtSub')}</p>

      <div className="mt-6 overflow-hidden rounded-xl border border-cream-200 bg-white">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">{t('loadingUsers')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-50 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3">{t('colName')}</th>
                  <th className="px-5 py-3">{t('colEmail')}</th>
                  <th className="px-5 py-3">{t('colLocation')}</th>
                  <th className="px-5 py-3">{t('colRole')}</th>
                  <th className="px-5 py-3">{t('colStatus')}</th>
                  <th className="px-5 py-3 text-right">{t('colAction')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-cream-50/60">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{u.full_name}</td>
                    <td className="px-5 py-3.5 text-slate-600">{u.email}</td>
                    <td className="px-5 py-3.5 text-slate-600">{u.location || '—'}</td>
                    <td className="px-5 py-3.5">
                      <select
                        aria-label={`Role for ${u.full_name}`}
                        value={u.role}
                        onChange={(e) => updateUser(u.id, { role: e.target.value as 'farmer' | 'admin' })}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800"
                      >
                        <option value="farmer">{t('roleFarmer')}</option>
                        <option value="admin">{t('roleAdmin')}</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`text-xs font-semibold ${
                          u.is_active ? 'text-forest-700' : 'text-red-700'
                        }`}
                      >
                        {u.is_active ? t('statusActive') : t('statusSuspended')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => updateUser(u.id, { is_active: !u.is_active })}
                        className="text-xs font-semibold text-forest-800 hover:underline"
                      >
                        {u.is_active ? t('actionSuspend') : t('actionActivate')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
