import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import DashboardLayout from '../../components/DashboardLayout';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import type { AdminAnalytics } from '../../types';

const FEATURE_LABELS: Record<string, string> = {
  N: 'N',
  P: 'P',
  K: 'K',
  temperature: 'Temp',
  humidity: 'Hum',
  ph: 'pH',
  rainfall: 'Rain',
};

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const { t, cropName } = useLanguage();

  useEffect(() => {
    apiRequest<AdminAnalytics>('/admin/analytics')
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  const featureData = data?.model_metrics?.feature_importance
    ? Object.entries(data.model_metrics.feature_importance).map(([name, val]) => ({
        name: FEATURE_LABELS[name] || name,
        importance: Number((val * 100).toFixed(2)),
      }))
    : [];

  const cropDistData = data?.crop_distribution
    ? data.crop_distribution.map((d) => ({
        ...d,
        crop: cropName(d.crop),
      }))
    : [];

  return (
    <DashboardLayout role="admin" breadcrumb={t('sideAnalytics')}>
      <h1 className="font-display text-2xl font-bold text-forest-950">{t('analyticsTitle')}</h1>
      <p className="mt-1 text-sm text-slate-600">{t('analyticsSub')}</p>

      {loading ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="h-80 animate-pulse rounded-xl border border-cream-200 bg-white" />
          <div className="h-80 animate-pulse rounded-xl border border-cream-200 bg-white" />
        </div>
      ) : (
        data && (
          <div className="mt-6 space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <section className="rounded-xl border border-cream-200 bg-white p-6">
                <h2 className="font-display text-base font-bold text-[#111c14]">{t('predictedCropDist')}</h2>
                {cropDistData.length === 0 ? (
                  <p className="py-20 text-center text-sm text-slate-500">{t('noRecsAvailable')}</p>
                ) : (
                  <div className="mt-4 h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={cropDistData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e2d7" />
                        <XAxis dataKey="crop" interval={0} tick={{ fontSize: 11, fill: '#475569' }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                        <Tooltip />
                        <Bar dataKey="count" name={t('statTotalRecs')} fill="#16a34a" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-cream-200 bg-white p-6">
                <h2 className="font-display text-base font-bold text-[#111c14]">{t('featureImportancePct')}</h2>
                {featureData.length === 0 ? (
                  <p className="py-20 text-center text-sm text-slate-500">Model metrics unavailable.</p>
                ) : (
                  <div className="mt-4 h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={featureData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e2d7" />
                        <XAxis dataKey="name" interval={0} tick={{ fontSize: 11, fill: '#475569' }} />
                        <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                        <Tooltip />
                        <Bar dataKey="importance" name="%" fill="#14532d" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </section>
            </div>

            <section className="rounded-xl border border-cream-200 bg-white p-6">
              <h2 className="font-display text-base font-bold text-[#111c14]">{t('avgSubmittedParams')}</h2>
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-cream-200 pt-4 sm:grid-cols-4 lg:grid-cols-7">
                {[
                  [t('fieldNitrogenLabel'), `${data.average_parameters.nitrogen} kg/ha`],
                  [t('fieldPhosphorusLabel'), `${data.average_parameters.phosphorus} kg/ha`],
                  [t('fieldPotassiumLabel'), `${data.average_parameters.potassium} kg/ha`],
                  [t('temperature'), `${data.average_parameters.temperature} °C`],
                  [t('humidityShort'), `${data.average_parameters.humidity} %`],
                  [t('fieldPhLabel'), `${data.average_parameters.ph}`],
                  [t('rainfall'), `${data.average_parameters.rainfall} mm`],
                ].map(([label, val]) => (
                  <div key={label}>
                    <dt className="text-xs text-slate-500">{label}</dt>
                    <dd className="mt-1 font-mono text-sm font-semibold text-forest-900 tabular-nums">{val}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        )
      )}
    </DashboardLayout>
  );
}
