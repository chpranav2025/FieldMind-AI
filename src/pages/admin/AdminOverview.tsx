import { useEffect, useState } from 'react';
import { Activity, Award, Cpu, RefreshCw, Users, Wheat } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import type { AdminAnalytics, ModelMetrics } from '../../types';

interface AdminStats {
  total_users: number;
  total_farmers: number;
  total_crops: number;
  total_recommendations: number;
  average_confidence: number;
  ml_model_ready: boolean;
}

export default function AdminOverview() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [retraining, setRetraining] = useState(false);
  const { showToast } = useToast();
  const { t } = useLanguage();

  const load = () => {
    setLoading(true);
    Promise.all([
      apiRequest<AdminStats>('/admin/stats'),
      apiRequest<AdminAnalytics>('/admin/analytics'),
    ])
      .then(([s, a]) => {
        setStats(s);
        setAnalytics(a);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleRetrain = async () => {
    setRetraining(true);
    try {
      const metrics = await apiRequest<ModelMetrics>('/admin/ml/retrain', { method: 'POST' });
      showToast(`${t('testAccuracy')}: ${(metrics.accuracy * 100).toFixed(2)}%`);
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Retraining failed.', 'error');
    } finally {
      setRetraining(false);
    }
  };

  const m = analytics?.model_metrics;

  return (
    <DashboardLayout role="admin" breadcrumb={t('sideOverview')}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">{t('adminOverviewTitle')}</h1>
          <p className="mt-1 text-sm text-slate-600">{t('adminOverviewSub')}</p>
        </div>
        <button
          type="button"
          onClick={handleRetrain}
          disabled={retraining}
          className="inline-flex items-center gap-2 self-start whitespace-nowrap rounded-lg border border-cream-200 bg-white px-4 py-2 text-xs font-semibold text-forest-900 hover:bg-cream-100 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${retraining ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{retraining ? t('retrainingBtn') : t('retrainBtn')}</span>
        </button>
      </div>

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
              <StatCard
                title={t('statRegUsers')}
                value={stats.total_users}
                subtitle={t('statActiveFarmers', { count: stats.total_farmers })}
                icon={Users}
              />
              <StatCard title={t('statCatalogedCrops')} value={stats.total_crops} icon={Wheat} />
              <StatCard
                title={t('statTotalRecs')}
                value={stats.total_recommendations}
                subtitle={t('statMeanConfidence', { pct: (stats.average_confidence * 100).toFixed(1) })}
                icon={Activity}
              />
              <StatCard
                title={t('statMlClassifier')}
                value={stats.ml_model_ready ? t('statReady') : t('statOffline')}
                subtitle={m ? t('statCropClasses', { count: m.num_classes }) : undefined}
                icon={Cpu}
              />
            </div>

            {m && (
              <section className="mt-8 rounded-xl border border-cream-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-sprout-600" aria-hidden="true" />
                    <h2 className="font-display text-lg font-bold text-[#111c14]">
                      {t('evalTitle', { name: m.model_name })}
                    </h2>
                  </div>
                  <p className="font-mono text-xs text-slate-500 tabular-nums">
                    {t('evalMeta', {
                      train: m.train_rows,
                      test: m.test_rows,
                      date: new Date(m.trained_at).toLocaleDateString(),
                    })}
                  </p>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    [t('testAccuracy'), `${(m.accuracy * 100).toFixed(2)}%`],
                    [t('weightedPrecision'), `${(m.precision_weighted * 100).toFixed(2)}%`],
                    [t('weightedRecall'), `${(m.recall_weighted * 100).toFixed(2)}%`],
                    [t('weightedF1'), `${(m.f1_weighted * 100).toFixed(2)}%`],
                  ].map(([label, val]) => (
                    <div key={label} className="rounded-lg border border-cream-200 bg-cream-50 p-4">
                      <p className="text-xs text-slate-500">{label}</p>
                      <p className="mt-1 font-mono text-2xl font-bold text-forest-900 tabular-nums">{val}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )
      )}
    </DashboardLayout>
  );
}
