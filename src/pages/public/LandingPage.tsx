import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PublicNavbar from '../../components/PublicNavbar';
import Footer from '../../components/Footer';
import CropImage from '../../components/CropImage';
import SpeakButton from '../../components/SpeakButton';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import type { Crop } from '../../types';

export default function LandingPage() {
  const [featuredCrops, setFeaturedCrops] = useState<Crop[]>([]);
  const [totalCrops, setTotalCrops] = useState<number>(83);
  const { t, cropName, categoryLabel, seasonLabel } = useLanguage();

  useEffect(() => {
    apiRequest<Crop[]>('/crops')
      .then((list) => {
        setTotalCrops(list.length);
        setFeaturedCrops(list.slice(0, 3));
      })
      .catch(() => setFeaturedCrops([]));
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Split */}
        <section className="mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 lg:px-8 lg:pt-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-xs font-semibold tracking-wide text-forest-700">
                  {t('heroEyebrow')}
                </p>
                <SpeakButton id="landing-hero" text={t('heroListenText')} />
              </div>
              <h1
                className="mt-3 font-display font-extrabold tracking-tight text-forest-950 text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)', lineHeight: 1.08 }}
              >
                {t('heroTitle')}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
                {t('heroDesc')}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/farmer/recommend"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-forest-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-700"
                >
                  <span>{t('heroCtaAnalyze')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/crops"
                  className="whitespace-nowrap rounded-lg border border-cream-200 bg-white px-5 py-3 text-sm font-semibold text-forest-900 transition hover:bg-cream-100"
                >
                  {t('heroCtaBrowse', { count: totalCrops })}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] overflow-hidden rounded-2xl border border-cream-200 bg-forest-900">
                <img
                  src="/src/assets/images/hero_precision_farm_1794893971846.jpg"
                  alt="Aerial golden-hour view of terraced agricultural farmland"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column quantitative strip */}
          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-b border-cream-200 py-6 sm:grid-cols-4">
            <div>
              <p className="font-mono text-2xl font-semibold text-forest-900 tabular-nums">{totalCrops}</p>
              <p className="mt-1 text-xs text-slate-600">{t('statCropsLabel')}</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-forest-900 tabular-nums">2,200</p>
              <p className="mt-1 text-xs text-slate-600">{t('statSamplesLabel')}</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-forest-900 tabular-nums">7</p>
              <p className="mt-1 text-xs text-slate-600">{t('statInputsLabel')}</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-forest-900 tabular-nums">{t('statTop3Value')}</p>
              <p className="mt-1 text-xs text-slate-600">{t('statTop3Label')}</p>
            </div>
          </div>
        </section>

        {/* Asymmetric Capabilities Bento */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-forest-950 sm:text-3xl">
              {t('bentoHeading')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {t('bentoSub')}
            </p>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            <div className="rounded-xl border border-cream-200 bg-white p-6 lg:col-span-2">
              <p className="text-xs font-semibold text-sprout-600">{t('bento1Tag')}</p>
              <h3 className="mt-2 font-display text-xl font-bold text-[#111c14]">
                {t('bento1Title')}
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                {t('bento1Body')}
              </p>
            </div>

            <div className="rounded-xl border border-cream-200 bg-white p-6">
              <p className="text-xs font-semibold text-sprout-600">{t('bento2Tag')}</p>
              <h3 className="mt-2 font-display text-xl font-bold text-[#111c14]">
                {t('bento2Title')}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t('bento2Body')}
              </p>
            </div>

            <div className="rounded-xl border border-cream-200 bg-white p-6">
              <p className="text-xs font-semibold text-sprout-600">{t('bento3Tag')}</p>
              <h3 className="mt-2 font-display text-xl font-bold text-[#111c14]">
                {t('bento3Title')}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t('bento3Body')}
              </p>
            </div>

            <div className="rounded-xl border border-cream-200 bg-forest-900 p-6 text-white lg:col-span-2">
              <p className="text-xs font-semibold text-sprout-500">{t('bento4Tag')}</p>
              <h3 className="mt-2 font-display text-xl font-bold">
                {t('bento4Title')}
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-forest-100">
                {t('bento4Body', { count: totalCrops })}
              </p>
            </div>
          </div>
        </section>

        {/* Live Catalog Preview */}
        {featuredCrops.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-forest-950">
                  {t('featuredHeading')}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {t('featuredSub')}
                </p>
              </div>
              <Link to="/crops" className="text-sm font-semibold text-forest-800 hover:underline">
                {t('featuredViewAll', { count: totalCrops })}
              </Link>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredCrops.map((crop) => {
                const localized = cropName(crop.slug || crop.name);
                return (
                  <article key={crop.id} className="overflow-hidden rounded-xl border border-cream-200 bg-white">
                    <CropImage src={crop.image_url} alt={localized} className="h-44 w-full object-cover" />
                    <div className="p-5">
                      <p className="text-xs text-slate-500">
                        <span>{categoryLabel(crop.category)}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{seasonLabel(crop.season)}</span>
                      </p>
                      <h3 className="mt-1.5 font-display text-lg font-bold text-[#111c14]">{localized}</h3>
                      <p className="mt-1 text-xs italic text-slate-500">{crop.scientific_name}</p>
                      <p className="mt-2.5 line-clamp-2 text-sm text-slate-600">{crop.description}</p>
                      <p className="mt-3 font-mono text-xs text-forest-800 tabular-nums">
                        {t('phLabel')} {crop.optimal_ph} · {t('yieldLabel')} {crop.expected_yield}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
