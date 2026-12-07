import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, History, Sparkles, Sprout, Wheat } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import type { RecommendationRecord } from '../../types';

interface FarmerStats {
  total_recommendations: number;
  average_confidence: number;
  distinct_crops_predicted: number;
  latest_crop: string | null;
  total_catalog_crops: number;
}

export default function FarmerOverview() {
  const [stats, setStats] = useState<FarmerStats | null>(null);
  const [recent, setRecent] = useState<RecommendationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t, cropName } = useLanguage();

  useEffect(() => {
    Promise.all([
      apiRequest<FarmerStats>('/recommendations/stats'),
      apiRequest<RecommendationRecord[]>('/recommendations/history'),
    ])
      .then(([s, h]) => {
        setStats(s);
        setRecent(h.slice(0, 5));
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard data.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout role="farmer" breadcrumb={t('sideOverview')}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">{t('farmerOverviewTitle')}</h1>
          <p className="mt-1 text-sm text-slate-600">{t('farmerOverviewSub')}</p>
        </div>
        <Link
          to="/farmer/recommend"
          className="inline-flex items-center gap-2 self-start whitespace-nowrap rounded-lg bg-forest-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-700"
        >
          <Sparkles className="h-4 w-4 text-sprout-500" aria-hidden="true" />
          <span>{t('sideRecommend')}</span>
        </Link>
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-xl border border-cream-200 bg-white" />
          ))}
        </div>
      ) : (
        stats && (
          <>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard title={t('statSavedAnalyses')} value={stats.total_recommendations} icon={History} />
              <StatCard
                title={t('statAvgConfidence')}
                value={`${(stats.average_confidence * 100).toFixed(1)}%`}
                icon={Award}
              />
              <StatCard
                title={t('statLatestCrop')}
                value={stats.latest_crop ? cropName(stats.latest_crop) : t('statNoneYet')}
                icon={Sprout}
              />
              <StatCard title={t('statCatalogCrops')} value={stats.total_catalog_crops} icon={Wheat} />
            </div>

            <div className="mt-8 rounded-xl border border-cream-200 bg-white">
              <div className="flex items-center justify-between border-b border-cream-200 px-6 py-4">
                <h2 className="font-display text-base font-bold text-[#111c14]">{t('recentRecsTitle')}</h2>
                <Link to="/farmer/history" className="text-xs font-semibold text-forest-800 hover:underline">
                  {t('viewFullHistory')}
                </Link>
              </div>

              {recent.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="text-sm text-slate-600">{t('noSoilYet')}</p>
                  <Link
                    to="/farmer/recommend"
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-forest-800 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-700"
                  >
                    {t('runFirstPred')}
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-cream-200 bg-cream-50 text-xs font-semibold text-slate-500">
                      <tr>
                        <th className="px-6 py-3">{t('colDate')}</th>
                        <th className="px-6 py-3">{t('colRecommendedCrop')}</th>
                        <th className="px-6 py-3">{t('colConfidence')}</th>
                        <th className="px-6 py-3">{t('colNpk')}</th>
                        <th className="px-6 py-3">{t('colPhRain')}</th>
                        <th className="px-6 py-3 text-right">{t('colAction')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cream-100">
                      {recent.map((r) => (
                        <tr key={r.id} className="hover:bg-cream-50/70">
                          <td className="px-6 py-3.5 font-mono text-xs text-slate-500 tabular-nums">
                            {new Date(r.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-3.5 font-semibold text-forest-900">
                            {cropName(r.predicted_crop)}
                          </td>
                          <td className="px-6 py-3.5 font-mono text-xs font-semibold text-forest-700 tabular-nums">
                            {(r.confidence * 100).toFixed(1)}%
                          </td>
                          <td className="px-6 py-3.5 font-mono text-xs text-slate-700 tabular-nums">
                            {r.parameters.nitrogen} / {r.parameters.phosphorus} / {r.parameters.potassium}
                          </td>
                          <td className="px-6 py-3.5 font-mono text-xs text-slate-700 tabular-nums">
                            {r.parameters.ph} · {r.parameters.rainfall} mm
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <Link
                              to={`/farmer/results/${r.id}`}
                              className="text-xs font-semibold text-forest-800 hover:underline"
                            >
                              {t('viewReport')}
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )
      )}
    </DashboardLayout>
  );
}
