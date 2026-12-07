import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, FileDown, Search } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { apiRequest, downloadPdf } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import type { RecommendationRecord } from '../../types';

export default function RecommendationHistoryPage() {
  const [records, setRecords] = useState<RecommendationRecord[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();
  const { t, cropName } = useLanguage();

  useEffect(() => {
    apiRequest<RecommendationRecord[]>('/recommendations/history')
      .then((data) => setRecords(data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = records.filter((r) => {
    if (!search.trim()) return true;
    const term = search.trim().toLowerCase();
    return (
      r.predicted_crop.toLowerCase().includes(term) ||
      cropName(r.predicted_crop).toLowerCase().includes(term) ||
      (r.parameters.soil_note || '').toLowerCase().includes(term)
    );
  });

  const handlePdf = async (id: number) => {
    try {
      await downloadPdf(`/recommendations/${id}/pdf`, `fieldmind-recommendation-${id}.pdf`);
      showToast(t('actionPdf'));
    } catch {
      showToast('Failed to export PDF.', 'error');
    }
  };

  return (
    <DashboardLayout role="farmer" breadcrumb={t('sideHistory')}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">{t('historyTitle')}</h1>
          <p className="mt-1 text-sm text-slate-600">{t('historySub')}</p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            aria-label="Filter history by crop or note"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('filterHistoryPlaceholder')}
            className="w-full rounded-lg border border-cream-200 bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-forest-700"
          />
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-cream-200 bg-white">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">{t('loadingHistory')}</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-slate-600">{t('noRecordsFound')}</p>
            <Link
              to="/farmer/recommend"
              className="mt-4 inline-flex rounded-lg bg-forest-800 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-700"
            >
              {t('runCropAnalysis')}
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-50 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3">{t('colDate')}</th>
                  <th className="px-5 py-3">{t('colCrop')}</th>
                  <th className="px-5 py-3">{t('colConfidence')}</th>
                  <th className="px-5 py-3">{t('colNpkShort')}</th>
                  <th className="px-5 py-3">{t('colTempHumPh')}</th>
                  <th className="px-5 py-3">{t('colRainfall')}</th>
                  <th className="px-5 py-3 text-right">{t('colActions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-cream-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(r.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-forest-900">{cropName(r.predicted_crop)}</p>
                      {r.parameters.soil_note && (
                        <p className="text-xs text-slate-500">{r.parameters.soil_note}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-forest-700 tabular-nums">
                      {(r.confidence * 100).toFixed(1)}%
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-700 tabular-nums">
                      {r.parameters.nitrogen} / {r.parameters.phosphorus} / {r.parameters.potassium}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-700 tabular-nums">
                      {r.parameters.temperature}°C · {r.parameters.humidity}% · {r.parameters.ph}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-700 tabular-nums">
                      {r.parameters.rainfall} mm
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <Link
                        to={`/farmer/results/${r.id}`}
                        className="mr-3 inline-flex items-center gap-1 text-xs font-semibold text-forest-800 hover:underline"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t('actionView')}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => handlePdf(r.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-sprout-600 hover:underline"
                      >
                        <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t('actionPdf')}</span>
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
