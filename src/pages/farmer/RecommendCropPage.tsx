import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCcw, Sparkles } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import SpeakButton from '../../components/SpeakButton';
import { ApiError, apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import type { RecommendationRecord } from '../../types';

const INITIAL_FORM = {
  nitrogen: '',
  phosphorus: '',
  potassium: '',
  temperature: '',
  humidity: '',
  ph: '',
  rainfall: '',
  soil_note: '',
};

const FIELD_DEFS = [
  {
    key: 'nitrogen',
    labelKey: 'fieldNitrogenLabel',
    helpKey: 'fieldNitrogenHelp',
    unit: 'kg/ha',
    min: 0,
    max: 300,
    step: '1',
  },
  {
    key: 'phosphorus',
    labelKey: 'fieldPhosphorusLabel',
    helpKey: 'fieldPhosphorusHelp',
    unit: 'kg/ha',
    min: 0,
    max: 300,
    step: '1',
  },
  {
    key: 'potassium',
    labelKey: 'fieldPotassiumLabel',
    helpKey: 'fieldPotassiumHelp',
    unit: 'kg/ha',
    min: 0,
    max: 350,
    step: '1',
  },
  {
    key: 'temperature',
    labelKey: 'fieldTempLabel',
    helpKey: 'fieldTempHelp',
    unit: '°C',
    min: -5,
    max: 55,
    step: '0.1',
  },
  {
    key: 'humidity',
    labelKey: 'fieldHumidityLabel',
    helpKey: 'fieldHumidityHelp',
    unit: '%',
    min: 0,
    max: 100,
    step: '0.1',
  },
  {
    key: 'ph',
    labelKey: 'fieldPhLabel',
    helpKey: 'fieldPhHelp',
    unit: 'pH',
    min: 0,
    max: 14,
    step: '0.1',
  },
  {
    key: 'rainfall',
    labelKey: 'fieldRainfallLabel',
    helpKey: 'fieldRainfallHelp',
    unit: 'mm',
    min: 0,
    max: 2000,
    step: '0.1',
  },
] as const;

type FieldKey = (typeof FIELD_DEFS)[number]['key'];

export default function RecommendCropPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { showToast } = useToast();
  const { t, cropName } = useLanguage();

  const validate = (): boolean => {
    const nextErrors: Partial<Record<FieldKey, string>> = {};
    for (const field of FIELD_DEFS) {
      const raw = form[field.key];
      const fieldLabel = t(field.labelKey);
      if (raw === '' || raw === null) {
        nextErrors[field.key] = t('fieldRequired', { label: fieldLabel });
        continue;
      }
      const num = Number(raw);
      if (!Number.isFinite(num) || num < field.min || num > field.max) {
        nextErrors[field.key] = t('fieldRangeErr', { min: field.min, max: field.max, unit: field.unit });
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const applySample = () => {
    setForm({
      nitrogen: '82',
      phosphorus: '46',
      potassium: '41',
      temperature: '24.2',
      humidity: '82.5',
      ph: '6.4',
      rainfall: '225',
      soil_note: 'East Lowland Plot — Monsoon Season',
    });
    setErrors({});
    setApiError('');
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setApiError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const result = await apiRequest<RecommendationRecord>('/recommendations/predict', {
        method: 'POST',
        body: {
          nitrogen: Number(form.nitrogen),
          phosphorus: Number(form.phosphorus),
          potassium: Number(form.potassium),
          temperature: Number(form.temperature),
          humidity: Number(form.humidity),
          ph: Number(form.ph),
          rainfall: Number(form.rainfall),
          soil_note: form.soil_note || null,
        },
      });
      showToast(cropName(result.predicted_crop));
      navigate(`/farmer/results/${result.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        setErrors(err.errors as Partial<Record<FieldKey, string>>);
      }
      setApiError(err instanceof Error ? err.message : 'Prediction request failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout role="farmer" breadcrumb={t('sideRecommend')}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">{t('recTitle')}</h1>
          <p className="mt-1 text-sm text-slate-600">{t('recSub')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start">
          <SpeakButton id="rec-instructions" text={t('recListenText')} />
          <button
            type="button"
            onClick={applySample}
            className="whitespace-nowrap rounded-lg border border-cream-200 bg-white px-4 py-2 text-xs font-semibold text-forest-900 transition hover:bg-cream-100"
          >
            {t('fillSampleData')}
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-forest-200 bg-forest-50 px-4 py-3 text-sm text-forest-900">
        {t('recSimpleHelpBanner')}
      </div>

      {apiError && (
        <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 rounded-2xl border border-cream-200 bg-white p-6 sm:p-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FIELD_DEFS.map((field) => {
            const errMsg = errors[field.key];
            const inputId = `rec-${field.key}`;
            return (
              <div key={field.key}>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor={inputId} className="text-xs font-semibold text-slate-800">
                    {t(field.labelKey)}
                  </label>
                  <span className="font-mono text-xs font-medium text-forest-700">{field.unit}</span>
                </div>
                <input
                  id={inputId}
                  type="number"
                  step={field.step}
                  min={field.min}
                  max={field.max}
                  value={form[field.key]}
                  onChange={(e) => {
                    setForm({ ...form, [field.key]: e.target.value });
                    if (errMsg) setErrors({ ...errors, [field.key]: undefined });
                  }}
                  placeholder={`${field.min} – ${field.max}`}
                  aria-invalid={Boolean(errMsg)}
                  aria-describedby={errMsg ? `${inputId}-err` : `${inputId}-help`}
                  className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 font-mono text-sm tabular-nums outline-none transition ${
                    errMsg
                      ? 'border-red-400 bg-red-50/40 focus:border-red-600'
                      : 'border-slate-200 bg-white focus:border-forest-700'
                  }`}
                />
                <p id={`${inputId}-help`} className="mt-1 text-xs text-slate-500">
                  {t(field.helpKey)}
                </p>
                {errMsg && (
                  <p id={`${inputId}-err`} role="alert" className="mt-1 text-xs font-medium text-red-600">
                    {errMsg}
                  </p>
                )}
              </div>
            );
          })}

          <div className="sm:col-span-2 lg:col-span-2">
            <label htmlFor="rec-note" className="block text-xs font-semibold text-slate-800">
              {t('plotNoteLabel')}
            </label>
            <input
              id="rec-note"
              type="text"
              maxLength={255}
              value={form.soil_note}
              onChange={(e) => setForm({ ...form, soil_note: e.target.value })}
              placeholder={t('plotNotePlaceholder')}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
            <p className="mt-1 text-xs text-slate-500">{t('plotNoteHelp')}</p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-cream-200 pt-5">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-cream-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-cream-100"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{t('resetBtn')}</span>
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-forest-800 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-700 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4 text-sprout-500" aria-hidden="true" />
            <span>{submitting ? t('runningModelBtn') : t('predictBtn')}</span>
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
