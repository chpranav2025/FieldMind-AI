import { Square, Volume2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface SpeakButtonProps {
  id: string;
  text: string;
  variant?: 'default' | 'primary';
  className?: string;
}

export default function SpeakButton({
  id,
  text,
  variant = 'default',
  className = '',
}: SpeakButtonProps) {
  const { speakingId, speechSupported, toggleSpeak, t } = useLanguage();

  if (!speechSupported) return null;

  const isPlaying = speakingId === id;

  const idleStyles =
    variant === 'primary'
      ? 'border-forest-800 bg-forest-800 text-white hover:bg-forest-700'
      : 'border-cream-200 bg-cream-50 text-forest-900 hover:bg-cream-100';

  return (
    <button
      type="button"
      onClick={() => toggleSpeak(id, text)}
      aria-pressed={isPlaying}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
        isPlaying ? 'border-sprout-600 bg-sprout-600 text-white' : idleStyles
      } ${className}`}
    >
      {isPlaying ? (
        <>
          <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          <span>{t('stopListening')}</span>
        </>
      ) : (
        <>
          <Volume2
            className={`h-3.5 w-3.5 ${variant === 'primary' ? 'text-white' : 'text-forest-700'}`}
            aria-hidden="true"
          />
          <span>{t('listen')}</span>
        </>
      )}
    </button>
  );
}
