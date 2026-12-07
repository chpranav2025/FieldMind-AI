import { useEffect, useState, type FormEvent } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import CropImage from '../../components/CropImage';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import type { Crop } from '../../types';

const PRESET_CROP_IMAGES: { label: string; url: string }[] = [
  { label: 'Rice', url: '/src/assets/images/crop_cereal_fields_1794893971805.jpg' },
  { label: 'Maize', url: '/src/assets/images/crop_maize_1794929763500.jpg' },
  { label: 'Chickpea', url: '/src/assets/images/crop_chickpea_1794929764028.jpg' },
  { label: 'Kidney Beans', url: '/src/assets/images/crop_kidneybeans_1794929764099.jpg' },
  { label: 'Pigeon Peas', url: '/src/assets/images/crop_pigeonpeas_1794929764586.jpg' },
  { label: 'Moth Beans', url: '/src/assets/images/crop_mothbeans_1794929765409.jpg' },
  { label: 'Mung Bean', url: '/src/assets/images/crop_mungbean_1794929765554.jpg' },
  { label: 'Black Gram', url: '/src/assets/images/crop_blackgram_1794929765221.jpg' },
  { label: 'Lentil', url: '/src/assets/images/crop_lentil_1794929766044.jpg' },
  { label: 'Pomegranate', url: '/src/assets/images/crop_pomegranate_1794929765374.jpg' },
  { label: 'Banana', url: '/src/assets/images/crop_banana_1794929766340.jpg' },
  { label: 'Mango', url: '/src/assets/images/crop_mango_1794929766071.jpg' },
  { label: 'Grapes', url: '/src/assets/images/crop_grapes_1794929766851.jpg' },
  { label: 'Watermelon', url: '/src/assets/images/crop_watermelon_1794929767372.jpg' },
  { label: 'Muskmelon', url: '/src/assets/images/crop_muskmelon_1794929768119.jpg' },
  { label: 'Apple', url: '/src/assets/images/crop_apple_1794929767892.jpg' },
  { label: 'Orange', url: '/src/assets/images/crop_orange_1794929768471.jpg' },
  { label: 'Papaya', url: '/src/assets/images/crop_papaya_1794929768831.jpg' },
  { label: 'Coconut', url: '/src/assets/images/crop_coconut_1794929769171.jpg' },
  { label: 'Cotton', url: '/src/assets/images/crop_cotton_1794929770194.jpg' },
  { label: 'Jute', url: '/src/assets/images/crop_jute_1794929769739.jpg' },
  { label: 'Coffee', url: '/src/assets/images/crop_coffee_1794929769953.jpg' },
];

const EMPTY_CROP = {
  slug: '',
  name: '',
  scientific_name: '',
  category: 'Cereal',
  season: 'Kharif',
  soil_type: 'Loamy',
  water_requirement: 'Moderate',
  growth_duration_days: '90-120 days',
  optimal_n: '60-100 kg/ha',
  optimal_p: '35-60 kg/ha',
  optimal_k: '35-45 kg/ha',
  optimal_temp: '20-30 °C',
  optimal_humidity: '60-80%',
  optimal_ph: '6.0-7.5',
  optimal_rainfall: '80-150 mm',
  expected_yield: '3-5 tons/ha',
  description: '',
  fertilizer_tips: '',
  image_url: '/src/assets/images/crop_cereal_fields_1794893971805.jpg',
};

export default function CropManagementPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_CROP);
  const [deleteTarget, setDeleteTarget] = useState<Crop | null>(null);
  const { showToast } = useToast();
  const { t, cropName, categoryLabel, seasonLabel } = useLanguage();

  const load = () => {
    setLoading(true);
    apiRequest<Crop[]>('/crops')
      .then((data) => setCrops(data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_CROP);
    setModalOpen(true);
  };

  const openEdit = (crop: Crop) => {
    setEditingId(crop.id);
    setForm({
      slug: crop.slug,
      name: crop.name,
      scientific_name: crop.scientific_name,
      category: crop.category,
      season: crop.season,
      soil_type: crop.soil_type,
      water_requirement: crop.water_requirement,
      growth_duration_days: crop.growth_duration_days,
      optimal_n: crop.optimal_n,
      optimal_p: crop.optimal_p,
      optimal_k: crop.optimal_k,
      optimal_temp: crop.optimal_temp,
      optimal_humidity: crop.optimal_humidity,
      optimal_ph: crop.optimal_ph,
      optimal_rainfall: crop.optimal_rainfall,
      expected_yield: crop.expected_yield,
      description: crop.description,
      fertilizer_tips: crop.fertilizer_tips,
      image_url: crop.image_url,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await apiRequest<Crop>(`/admin/crops/${editingId}`, { method: 'PUT', body: form });
        showToast(t('saveCropBtn'));
      } else {
        await apiRequest<Crop>('/admin/crops', { method: 'POST', body: form });
        showToast(t('addCropBtn'));
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save crop.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/admin/crops/${deleteTarget.id}`, { method: 'DELETE' });
      showToast(`${t('deleteBtn')}: ${cropName(deleteTarget.slug || deleteTarget.name)}`);
      setDeleteTarget(null);
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete crop.', 'error');
    }
  };

  return (
    <DashboardLayout role="admin" breadcrumb={t('sideCrops')}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">{t('cropMgmtTitle')}</h1>
          <p className="mt-1 text-sm text-slate-600">{t('cropMgmtSub')}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-forest-800 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t('addCropBtn')}</span>
        </button>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-cream-200 bg-white">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">{t('loadingCrops')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-50 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3">{t('colCrop')}</th>
                  <th className="px-5 py-3">{t('paramCategory')}</th>
                  <th className="px-5 py-3">{t('paramSeason')}</th>
                  <th className="px-5 py-3">{t('optimalPh')}</th>
                  <th className="px-5 py-3">{t('expectedYield')}</th>
                  <th className="px-5 py-3 text-right">{t('colActions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {crops.map((c) => {
                  const localized = cropName(c.slug || c.name);
                  return (
                    <tr key={c.id} className="hover:bg-cream-50/60">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <CropImage src={c.image_url} alt={localized} className="h-9 w-12 shrink-0 rounded-md object-cover" />
                          <div>
                            <span className="font-semibold text-slate-900">{localized}</span>
                            <span className="ml-2 font-mono text-xs text-slate-400">({c.slug})</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{categoryLabel(c.category)}</td>
                      <td className="px-5 py-3 text-slate-600">{seasonLabel(c.season)}</td>
                      <td className="px-5 py-3 font-mono text-xs text-slate-700 tabular-nums">{c.optimal_ph}</td>
                      <td className="px-5 py-3 font-mono text-xs text-slate-700 tabular-nums">{c.expected_yield}</td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          className="mr-3 inline-flex items-center gap-1 text-xs font-semibold text-forest-800 hover:underline"
                        >
                          <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('editBtn')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(c)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('deleteBtn')}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="crop-editor-title"
        >
          <form
            onSubmit={handleSave}
            className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl border border-cream-200 bg-white p-6"
          >
            <div className="flex items-center justify-between">
              <h2 id="crop-editor-title" className="font-display text-xl font-bold text-forest-950">
                {editingId ? t('editCropProfile') : t('addNewCrop')}
              </h2>
              <button
                type="button"
                aria-label="Close crop form"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-cream-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 text-xs sm:grid-cols-2">
              {([
                ['slug', 'Slug (e.g. rice)'],
                ['name', 'Display Name'],
                ['scientific_name', 'Scientific Name'],
                ['category', t('paramCategory')],
                ['season', t('paramSeason')],
                ['soil_type', t('soilType')],
                ['water_requirement', t('paramWaterReq')],
                ['growth_duration_days', t('growthDuration')],
                ['optimal_n', t('paramOptN')],
                ['optimal_p', t('paramOptP')],
                ['optimal_k', t('paramOptK')],
                ['optimal_temp', t('paramOptTemp')],
                ['optimal_humidity', t('paramOptHum')],
                ['optimal_ph', t('paramOptPh')],
                ['optimal_rainfall', t('paramOptRain')],
                ['expected_yield', t('expectedYield')],
              ] as [keyof typeof EMPTY_CROP, string][]).map(([key, label]) => (
                <div key={key}>
                  <label htmlFor={`crop-${key}`} className="font-semibold text-slate-700">
                    {label}
                  </label>
                  <input
                    id={`crop-${key}`}
                    required
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-forest-700"
                  />
                </div>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_96px] sm:items-end">
              <div>
                <label htmlFor="crop-image_url" className="text-xs font-semibold text-slate-700">
                  Crop Photo Path or URL
                </label>
                <input
                  id="crop-image_url"
                  list="preset-crop-images"
                  required
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  placeholder="/src/assets/images/crop_apple_..."
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-forest-700"
                />
                <datalist id="preset-crop-images">
                  {Array.from(
                    new Map(
                      [
                        ...crops.map((c) => [c.image_url, { label: c.name, url: c.image_url }] as const),
                        ...PRESET_CROP_IMAGES.map((item) => [item.url, item] as const),
                      ],
                    ).values(),
                  ).map((item) => (
                    <option key={item.url} value={item.url}>
                      {item.label}
                    </option>
                  ))}
                </datalist>
              </div>
              <CropImage
                src={form.image_url}
                alt={form.name || 'Crop preview'}
                className="h-16 w-24 rounded-lg border border-cream-200 object-cover"
              />
            </div>

            <div>
              <label htmlFor="crop-desc" className="text-xs font-semibold text-slate-700">
                Description
              </label>
              <textarea
                id="crop-desc"
                required
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-forest-700"
              />
            </div>

            <div>
              <label htmlFor="crop-tips" className="text-xs font-semibold text-slate-700">
                {t('fertilizerGuidance')}
              </label>
              <textarea
                id="crop-tips"
                required
                rows={2}
                value={form.fertilizer_tips}
                onChange={(e) => setForm({ ...form, fertilizer_tips: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-forest-700"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-cream-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-cream-100"
              >
                {t('cancelBtn')}
              </button>
              <button
                type="submit"
                className="rounded-lg bg-forest-800 px-5 py-2 text-xs font-semibold text-white hover:bg-forest-700"
              >
                {t('saveCropBtn')}
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-crop-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-cream-200 bg-white p-6">
            <h2 id="delete-crop-title" className="font-display text-lg font-bold text-slate-900">
              {t('deleteBtn')} {cropName(deleteTarget.slug || deleteTarget.name)}?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {cropName(deleteTarget.slug || deleteTarget.name)} ({deleteTarget.name})
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-cream-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-cream-100"
              >
                {t('cancelBtn')}
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                {t('confirmDeleteBtn')}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
