import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import type { TranslationKey } from '../../i18n/translations';
import type { Crop } from '../../types';

const COMPARE_ROWS: [TranslationKey, keyof Crop][] = [
  ['paramCategory', 'category'],
  ['paramSeason', 'season'],
  ['paramSoilTexture', 'soil_type'],
  ['paramWaterReq', 'water_requirement'],
  ['paramDuration', 'growth_duration_days'],
  ['paramOptN', 'optimal_n'],
  ['paramOptP', 'optimal_p'],
  ['paramOptK', 'optimal_k'],
  ['paramOptTemp', 'optimal_temp'],
  ['paramOptHum', 'optimal_humidity'],
  ['paramOptPh', 'optimal_ph'],
  ['paramOptRain', 'optimal_rainfall'],
  ['paramYield', 'expected_yield'],
];

export default function CropComparisonPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [cropAId, setCropAId] = useState('');
  const [cropBId, setCropBId] = useState('');
  const [loading, setLoading] = useState(true);
  const { t, cropName, categoryLabel, seasonLabel } = useLanguage();

  useEffect(() => {
    apiRequest<Crop[]>('/crops')
      .then((list) => {
        setCrops(list);
        if (list.length >= 2) {
          setCropAId(String(list[0].id));
          setCropBId(String(list[1].id));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const cropA = crops.find((c) => String(c.id) === cropAId);
  const cropB = crops.find((c) => String(c.id) === cropBId);

  const formatCell = (crop: Crop, key: keyof Crop): string => {
    const val = String(crop[key]);
    if (key === 'category') return categoryLabel(val);
    if (key === 'season') return seasonLabel(val);
    return val;
  };

  return (
    <DashboardLayout role="farmer" breadcrumb={t('sideCompare')}>
      <h1 className="font-display text-2xl font-bold text-forest-950">{t('compareTitle')}</h1>
      <p className="mt-1 text-sm text-slate-600">{t('compareSub')}</p>

      <div className="mt-6 grid gap-4 rounded-xl border border-cream-200 bg-white p-5 sm:grid-cols-2">
        <div>
          <label htmlFor="compare-a" className="block text-xs font-semibold text-slate-700">
            {t('firstCrop')}
          </label>
          <select
            id="compare-a"
            value={cropAId}
            onChange={(e) => setCropAId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
          >
            {crops.map((c) => (
              <option key={c.id} value={c.id}>
                {cropName(c.slug || c.name)} ({categoryLabel(c.category)})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="compare-b" className="block text-xs font-semibold text-slate-700">
            {t('secondCrop')}
          </label>
          <select
            id="compare-b"
            value={cropBId}
            onChange={(e) => setCropBId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
          >
            {crops.map((c) => (
              <option key={c.id} value={c.id}>
                {cropName(c.slug || c.name)} ({categoryLabel(c.category)})
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 h-64 animate-pulse rounded-xl border border-cream-200 bg-white" />
      ) : (
        cropA &&
        cropB && (
          <div className="mt-6 overflow-hidden rounded-xl border border-cream-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-forest-900 text-white">
                  <tr>
                    <th className="px-5 py-3.5 text-xs font-semibold">{t('agronomicParam')}</th>
                    <th className="px-5 py-3.5 font-display text-sm font-bold">{cropName(cropA.slug || cropA.name)}</th>
                    <th className="px-5 py-3.5 font-display text-sm font-bold">{cropName(cropB.slug || cropB.name)}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100">
                  {COMPARE_ROWS.map(([labelKey, key]) => (
                    <tr key={key} className="hover:bg-cream-50">
                      <td className="px-5 py-3 font-medium text-slate-600">{t(labelKey)}</td>
                      <td className="px-5 py-3 font-mono text-xs text-slate-900 tabular-nums">{formatCell(cropA, key)}</td>
                      <td className="px-5 py-3 font-mono text-xs text-slate-900 tabular-nums">{formatCell(cropB, key)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}
    </DashboardLayout>
  );
}
