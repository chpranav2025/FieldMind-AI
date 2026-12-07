import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import type { ActivityLog } from '../../types';

export default function SystemActivityPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    apiRequest<ActivityLog[]>('/admin/activity')
      .then((data) => setLogs(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout role="admin" breadcrumb={t('sideActivity')}>
      <h1 className="font-display text-2xl font-bold text-forest-950">{t('activityTitle')}</h1>
      <p className="mt-1 text-sm text-slate-600">{t('activitySub')}</p>

      <div className="mt-6 overflow-hidden rounded-xl border border-cream-200 bg-white">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">{t('loadingActivity')}</div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">{t('noActivityYet')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-50 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3">{t('colTimestamp')}</th>
                  <th className="px-5 py-3">{t('colUser')}</th>
                  <th className="px-5 py-3">{t('colEvent')}</th>
                  <th className="px-5 py-3">{t('colDetails')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-cream-50/60">
                    <td className="px-5 py-3 font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-900">{log.user_name}</td>
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-forest-800">{log.action}</td>
                    <td className="px-5 py-3 text-slate-600">{log.details}</td>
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
