import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import SpeakButton from '../../components/SpeakButton';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import type { FarmingGuidance } from '../../types';

const GUIDANCE_CATEGORIES = ['All', 'Soil Health', 'Irrigation', 'Fertilization', 'Soil Remediation'];

export default function FarmingGuidancePage() {
  const [guides, setGuides] = useState<FarmingGuidance[]>([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const { t, categoryLabel, seasonLabel, guidanceContent } = useLanguage();

  useEffect(() => {
    setLoading(true);
    apiRequest<FarmingGuidance[]>('/guidance', { params: { category } })
      .then((data) => setGuides(data))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <DashboardLayout role="farmer" breadcrumb={t('sideGuidance')}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">{t('guidanceTitle')}</h1>
          <p className="mt-1 text-sm text-slate-600">{t('guidanceSub')}</p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-lg bg-cream-100 p-1 w-fit" role="group" aria-label="Filter guidance">
          {GUIDANCE_CATEGORIES.map((c) => (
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
      </div>

      {loading ? (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-56 animate-pulse rounded-xl border border-cream-200 bg-white" />
          ))}
        </div>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {guides.map((g) => {
            const content = guidanceContent(g);
            const speechText = `${content.title}. ${content.summary} ${content.steps.join(' ')}`;
            return (
              <article key={g.id} className="rounded-xl border border-cream-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-slate-500">
                    <span>{categoryLabel(g.category)}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{seasonLabel(g.season)}</span>
                  </p>
                  <SpeakButton id={`guide-${g.id}`} text={speechText} />
                </div>
                <h2 className="mt-2 font-display text-lg font-bold text-[#111c14]">{content.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{content.summary}</p>
                <ul className="mt-4 space-y-2.5 border-t border-cream-200 pt-4">
                  {content.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sprout-600" aria-hidden="true" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
