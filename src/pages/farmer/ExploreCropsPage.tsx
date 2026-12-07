import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import CropImage from '../../components/CropImage';
import SpeakButton from '../../components/SpeakButton';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import type { Crop } from '../../types';

const CATEGORIES = ['All', 'Fruit', 'Vegetable', 'Spice', 'Cereal', 'Pulse', 'Oilseed', 'Fiber', 'Cash Crop', 'Beverage'];
const SEASONS = ['All', 'Kharif', 'Rabi', 'Summer', 'Perennial', 'Year-round'];

export default function ExploreCropsPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [season, setSeason] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Crop | null>(null);
  const { lang, t, cropName, categoryLabel, seasonLabel } = useLanguage();

  useEffect(() => {
    setLoading(true);
    apiRequest<Crop[]>('/crops', { params: { category, season } })
      .then((data) => setCrops(data))
      .finally(() => setLoading(false));
  }, [category, season]);

  const filteredCrops = crops.filter((crop) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const localName = cropName(crop.slug || crop.name).toLowerCase();
    return (
      crop.name.toLowerCase().includes(q) ||
      localName.includes(q) ||
      crop.scientific_name.toLowerCase().includes(q) ||
      crop.soil_type.toLowerCase().includes(q) ||
      crop.description.toLowerCase().includes(q)
    );
  });

  return (
    <DashboardLayout role="farmer" breadcrumb={t('sideExplore')}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">{t('exploreTitle')}</h1>
          <p className="mt-1 text-sm text-slate-600">{t('exploreSub')}</p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <select
            aria-label="Filter by season"
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            className="rounded-lg border border-cream-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-forest-700"
          >
            {SEASONS.map((s) => (
              <option key={s} value={s}>
                {seasonLabel(s)}
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search crops"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('searchSimplePlaceholder')}
              className="w-full rounded-lg border border-cream-200 bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-forest-700"
            />
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-lg bg-cream-100 p-1 w-fit" role="group" aria-label="Category filter">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                category === c ? 'bg-white text-forest-900 shadow-xs' : 'text-slate-600 hover:text-forest-900'
              }`}
            >
              {categoryLabel(c)}
            </button>
          ))}
        </div>
        {!loading && (
          <p className="text-xs font-medium text-slate-500 tabular-nums">
            {t('showingCrops', {
              count: filteredCrops.length,
              unit: filteredCrops.length === 1 ? t('cropSingular') : t('cropPlural'),
            })}
          </p>
        )}
      </div>

      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-xl border border-cream-200 bg-white" />
          ))}
        </div>
      ) : filteredCrops.length === 0 ? (
        <div className="mt-6 rounded-xl border border-cream-200 bg-white p-10 text-center text-sm text-slate-600">
          {t('noCropsFilter')}
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCrops.map((crop) => {
            const localized = cropName(crop.slug || crop.name);
            return (
              <article key={crop.id} className="flex flex-col overflow-hidden rounded-xl border border-cream-200 bg-white">
                <CropImage src={crop.image_url} alt={localized} className="h-40 w-full object-cover" />
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-slate-500">
                    {categoryLabel(crop.category)} · {seasonLabel(crop.season)}
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#111c14]">{localized}</h2>
                  {lang !== 'en' && localized !== crop.name && (
                    <p className="text-xs text-slate-500">{crop.name}</p>
                  )}
                  <p className="mt-2 flex-1 line-clamp-2 text-xs leading-relaxed text-slate-600">{crop.description}</p>
                  <button
                    type="button"
                    onClick={() => setSelected(crop)}
                    className="mt-4 w-full rounded-lg border border-cream-200 bg-cream-50 px-3 py-2 text-xs font-semibold text-forest-900 hover:bg-cream-100"
                  >
                    {t('inspectSpecs', { name: localized })}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="farmer-crop-modal"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-cream-200 bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="farmer-crop-modal" className="font-display text-xl font-bold text-forest-950">
                  {cropName(selected.slug || selected.name)}
                </h2>
                <p className="text-xs text-slate-500">
                  {selected.name} · {selected.scientific_name}
                </p>
                <p className="text-xs text-slate-500">
                  {categoryLabel(selected.category)} · {seasonLabel(selected.season)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <SpeakButton
                  id={`farmer-crop-${selected.id}`}
                  text={`${cropName(selected.slug || selected.name)}. ${seasonLabel(selected.season)}. ${t('optimalPh')}: ${selected.optimal_ph}. ${t('expectedYield')}: ${selected.expected_yield}.`}
                />
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setSelected(null)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-cream-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <CropImage
              src={selected.image_url}
              alt={cropName(selected.slug || selected.name)}
              className="mt-4 h-44 w-full rounded-xl object-cover"
            />
            <p className="mt-3 text-sm text-slate-700">{selected.description}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-cream-200 bg-cream-50 p-4 text-xs">
              <div>
                <dt className="text-slate-500">{t('soilType')}</dt>
                <dd className="mt-0.5 font-semibold text-slate-800">{selected.soil_type}</dd>
              </div>
              <div>
                <dt className="text-slate-500">{t('growthDuration')}</dt>
                <dd className="mt-0.5 font-mono font-semibold text-forest-900">{selected.growth_duration_days}</dd>
              </div>
              <div>
                <dt className="text-slate-500">{t('optimalNpk')}</dt>
                <dd className="mt-0.5 font-mono font-semibold text-forest-900">
                  {selected.optimal_n} / {selected.optimal_p} / {selected.optimal_k}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">{t('optimalPh')}</dt>
                <dd className="mt-0.5 font-mono font-semibold text-forest-900">{selected.optimal_ph}</dd>
              </div>
              <div>
                <dt className="text-slate-500">{t('expectedYield')}</dt>
                <dd className="mt-0.5 font-mono font-semibold text-forest-900">{selected.expected_yield}</dd>
              </div>
              <div>
                <dt className="text-slate-500">{t('waterNeed')}</dt>
                <dd className="mt-0.5 font-semibold text-slate-800">{selected.water_requirement}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-slate-700">
              <strong className="text-forest-900">{t('fertilizerGuidance')}:</strong> {selected.fertilizer_tips}
            </p>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="mt-5 w-full rounded-lg bg-forest-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-700"
            >
              {t('close')}
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
