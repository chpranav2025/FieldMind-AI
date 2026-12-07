import { Volume2 } from 'lucide-react';
import PublicNavbar from '../../components/PublicNavbar';
import Footer from '../../components/Footer';
import LanguageSwitcher from '../../components/LanguageSwitcher';
import SpeakButton from '../../components/SpeakButton';
import { useLanguage } from '../../context/LanguageContext';

export default function AboutPage() {
  const { t } = useLanguage();

  const sections = [
    {
      id: 'about-sec-1',
      index: t('aboutSec1Tag'),
      title: t('aboutSec1Title'),
      body: t('aboutSec1Body'),
    },
    {
      id: 'about-sec-2',
      index: t('aboutSec2Tag'),
      title: t('aboutSec2Title'),
      body: t('aboutSec2Body'),
    },
    {
      id: 'about-sec-3',
      index: t('aboutSec3Tag'),
      title: t('aboutSec3Title'),
      body: t('aboutSec3Body'),
    },
    {
      id: 'about-sec-4',
      index: t('aboutSec4Tag'),
      title: t('aboutSec4Title'),
      body: t('aboutSec4Body'),
    },
  ];

  const vectorsSpeech = `${t('aboutVectorsTitle')}. ${t('aboutVecNpkTitle')}: ${t('aboutVecNpkBody')}. ${t('aboutVecTempTitle')}: ${t('aboutVecTempBody')}. ${t('aboutVecHumTitle')}: ${t('aboutVecHumBody')}. ${t('aboutVecPhTitle')}: ${t('aboutVecPhBody')}.`;

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-sprout-600">{t('aboutEyebrow')}</p>
          <SpeakButton id="about-intro" text={`${t('aboutTitle')}. ${t('aboutIntro')}`} />
        </div>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-forest-950 sm:text-4xl">
          {t('aboutTitle')}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">
          {t('aboutIntro')}
        </p>

        {/* Dedicated Voice Guide card for non-literate users in all 23 languages */}
        <section
          aria-labelledby="about-voice-heading"
          className="mt-7 rounded-2xl border border-sprout-500/40 bg-white p-5 shadow-xs sm:p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-800 text-white">
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="about-voice-heading"
                  className="font-display text-base font-bold text-forest-950 sm:text-lg"
                >
                  {t('aboutVoiceTitle')}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {t('aboutVoiceSub')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <LanguageSwitcher />
              <SpeakButton
                id="about-full-voice"
                variant="primary"
                text={t('aboutListenFull')}
                className="px-4 py-2 text-sm"
              />
            </div>
          </div>
        </section>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {sections.map((s) => (
            <div key={s.id} className="rounded-xl border border-cream-200 bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-sprout-600">{s.index}</p>
                <SpeakButton id={s.id} text={`${s.title}. ${s.body}`} />
              </div>
              <h2 className="mt-2 font-display text-lg font-bold text-[#111c14]">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-xl border border-cream-200 bg-forest-900 p-7 text-white">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold">{t('aboutVectorsTitle')}</h2>
            <SpeakButton id="about-vectors" text={vectorsSpeech} />
          </div>
          <div className="mt-4 grid gap-3 text-sm text-forest-100 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="font-mono text-xs text-sprout-500">{t('aboutVecNpkTitle')}</p>
              <p className="mt-1">{t('aboutVecNpkBody')}</p>
            </div>
            <div>
              <p className="font-mono text-xs text-sprout-500">{t('aboutVecTempTitle')}</p>
              <p className="mt-1">{t('aboutVecTempBody')}</p>
            </div>
            <div>
              <p className="font-mono text-xs text-sprout-500">{t('aboutVecHumTitle')}</p>
              <p className="mt-1">{t('aboutVecHumBody')}</p>
            </div>
            <div>
              <p className="font-mono text-xs text-sprout-500">{t('aboutVecPhTitle')}</p>
              <p className="mt-1">{t('aboutVecPhBody')}</p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
