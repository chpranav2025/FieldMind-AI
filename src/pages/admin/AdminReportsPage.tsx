import { useEffect, useState } from 'react';
import { FileDown } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { apiRequest, downloadPdf } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import type { AdminAnalytics } from '../../types';

export default function AdminReportsPage() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const { showToast } = useToast();
  const { t, cropName } = useLanguage();

  useEffect(() => {
    apiRequest<AdminAnalytics>('/admin/analytics')
      .then((data) => setAnalytics(data))
      .finally(() => setLoading(false));
  }, []);

  const handleExportPdf = async () => {
    setDownloading(true);
    try {
      await downloadPdf('/admin/reports/pdf', 'fieldmind-executive-report.pdf');
      showToast(t('exportPdfReport'));
    } catch {
      showToast('Unable to export PDF report.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <DashboardLayout role="admin" breadcrumb={t('sideReports')}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">{t('reportsTitle')}</h1>
          <p className="mt-1 text-sm text-slate-600">{t('reportsSub')}</p>
        </div>
        <button
          type="button"
          onClick={handleExportPdf}
          disabled={downloading}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-forest-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-forest-700 disabled:opacity-60"
        >
          <FileDown className="h-4 w-4 text-sprout-500" aria-hidden="true" />
          <span>{downloading ? t('generatingPdf') : t('exportPdfReport')}</span>
        </button>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-cream-200 bg-white">
        <div className="border-b border-cream-200 px-5 py-4">
          <h2 className="font-display text-base font-bold text-[#111c14]">{t('recentFarmerRecs')}</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">{t('loadingPreview')}</div>
        ) : !analytics || analytics.recent_recommendations.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">{t('noRecsAvailable')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-50 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3">{t('colRecord')}</th>
                  <th className="px-5 py-3">{t('colFarmer')}</th>
                  <th className="px-5 py-3">{t('colPredictedCrop')}</th>
                  <th className="px-5 py-3">{t('colConfidence')}</th>
                  <th className="px-5 py-3">{t('colNpkShort')} · pH</th>
                  <th className="px-5 py-3">{t('colDate')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {analytics.recent_recommendations.map((r) => (
                  <tr key={r.id} className="hover:bg-cream-50/60">
                    <td className="px-5 py-3 font-mono text-xs text-slate-500 tabular-nums">#{r.id}</td>
                    <td className="px-5 py-3 font-medium text-slate-900">{r.farmer_name}</td>
                    <td className="px-5 py-3 font-semibold text-forest-900">{cropName(r.predicted_crop)}</td>
                    <td className="px-5 py-3 font-mono text-xs text-forest-700 tabular-nums">
                      {(r.confidence * 100).toFixed(1)}%
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-600 tabular-nums">
                      {r.nitrogen}/{r.phosphorus}/{r.potassium} · pH {r.ph}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(r.created_at).toLocaleDateString()}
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
