import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, FileDown } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import CropImage from '../../components/CropImage';
import SpeakButton from '../../components/SpeakButton';
import { apiRequest, downloadPdf } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import type { RecommendationRecord } from '../../types';

export default function RecommendationResultPage() {
  const { id } = useParams();
  const [record, setRecord] = useState<RecommendationRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const { showToast } = useToast();
  const { lang, t, cropName, seasonLabel } = useLanguage();

  useEffect(() => {
    setLoading(true);
    apiRequest<RecommendationRecord>(`/recommendations/${id}`)
      .then((data) => setRecord(data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load recommendation record.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDownloadPdf = async () => {
    if (!record) return;
    setDownloading(true);
    try {
      await downloadPdf(`/recommendations/${record.id}/pdf`, `fieldmind-recommendation-${record.id}.pdf`);
      showToast(t('downloadPdf'));
    } catch {
      showToast('Unable to generate PDF report.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const primaryCropLocalized = record ? cropName(record.crop_details?.slug || record.predicted_crop) : '';
  const confidencePct = record ? (record.confidence * 100).toFixed(0) : '0';

  return (
    <DashboardLayout role="farmer" breadcrumb={t('recordNumber', { id: id || '' })}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/farmer/history"
          className="inline-flex items-center gap-2 rounded-lg border border-cream-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-cream-100"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t('backToHistory')}</span>
        </Link>
        {record && (
          <div className="flex flex-wrap items-center gap-2">
            <SpeakButton
              id={`rec-result-${record.id}`}
              text={t('resultSpeechTemplate', {
                crop: primaryCropLocalized,
                confidence: confidencePct,
                tips: lang === 'en' && record.crop_details ? record.crop_details.fertilizer_tips : '',
              })}
            />
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-forest-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-forest-700 disabled:opacity-60"
            >
              <FileDown className="h-4 w-4 text-sprout-500" aria-hidden="true" />
              <span>{downloading ? t('generatingPdf') : t('downloadPdf')}</span>
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="mt-6 h-64 animate-pulse rounded-2xl border border-cream-200 bg-white" />
      ) : error || !record ? (
        <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
          {error || 'Recommendation record not found.'}
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <div className="grid overflow-hidden rounded-2xl border border-cream-200 bg-white md:grid-cols-3">
            <CropImage
              src={record.crop_details?.image_url}
              alt={primaryCropLocalized}
              className="h-56 w-full object-cover md:h-full"
            />
            <div className="p-6 sm:p-8 md:col-span-2">
              <p className="text-xs text-slate-500">
                <span>{t('recordNumber', { id: record.id })}</span>
                <span aria-hidden="true"> · </span>
                <span>{new Date(record.created_at).toLocaleString()}</span>
                <span aria-hidden="true"> · </span>
                <span>{record.model_version}</span>
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold text-forest-950">
                {primaryCropLocalized}
              </h1>
              {record.crop_details && (
                <p className="mt-0.5 text-sm italic text-slate-500">
                  {record.crop_details.scientific_name} · {seasonLabel(record.crop_details.season)}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <span className="text-xs font-semibold text-slate-600">{t('primaryConfidence')}</span>
                <span className="font-mono text-xl font-bold text-forest-700 tabular-nums">
                  {(record.confidence * 100).toFixed(2)}%
                </span>
              </div>

              {record.crop_details && (
                <p className="mt-4 text-sm leading-relaxed text-slate-700">{record.crop_details.description}</p>
              )}
              {record.parameters.soil_note && (
                <p className="mt-3 text-xs text-slate-500">
                  {t('plotNotePrefix')} {record.parameters.soil_note}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-cream-200 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-[#111c14]">{t('top3Title')}</h2>
              <p className="mt-1 text-xs text-slate-500">{t('top3Sub')}</p>
              <div className="mt-5 space-y-4">
                {record.top_predictions.map((item, idx) => (
                  <div key={item.crop}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-medium text-slate-800">
                        {idx === 0 && <CheckCircle2 className="h-4 w-4 text-sprout-600" aria-hidden="true" />}
                        <span>
                          #{idx + 1} {cropName(item.crop)}
                        </span>
                      </span>
                      <span className="font-mono text-xs font-semibold text-forest-900 tabular-nums">
                        {(item.confidence * 100).toFixed(2)}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream-100">
                      <div
                        className={`h-full rounded-full ${idx === 0 ? 'bg-sprout-600' : 'bg-forest-700/65'}`}
                        style={{ width: `${item.confidence * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-cream-200 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-[#111c14]">{t('submittedAssayTitle')}</h2>
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-cream-200 pt-4 sm:grid-cols-3">
                {[
                  [t('fieldNitrogenLabel'), `${record.parameters.nitrogen} kg/ha`],
                  [t('fieldPhosphorusLabel'), `${record.parameters.phosphorus} kg/ha`],
                  [t('fieldPotassiumLabel'), `${record.parameters.potassium} kg/ha`],
                  [t('temperature'), `${record.parameters.temperature} °C`],
                  [t('humidityShort'), `${record.parameters.humidity} %`],
                  [t('fieldPhLabel'), `${record.parameters.ph}`],
                  [t('rainfall'), `${record.parameters.rainfall} mm`],
                ].map(([label, val]) => (
                  <div key={label}>
                    <dt className="text-xs text-slate-500">{label}</dt>
                    <dd className="mt-1 font-mono text-sm font-semibold text-forest-900 tabular-nums">{val}</dd>
                  </div>
                ))}
              </dl>

              {record.crop_details && (
                <div className="mt-5 border-t border-cream-200 pt-4 text-xs leading-relaxed text-slate-700">
                  <p className="font-semibold text-forest-900">{t('fertilizerNutrientGuidance')}</p>
                  <p className="mt-1">{record.crop_details.fertilizer_tips}</p>
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
