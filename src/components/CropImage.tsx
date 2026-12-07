import { useEffect, useState } from 'react';
import { Sprout } from 'lucide-react';

interface CropImageProps {
  src?: string | null;
  alt: string;
  className?: string;
}

export default function CropImage({ src, alt, className = 'h-44 w-full object-cover' }: CropImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        className={`${className} flex flex-col items-center justify-center bg-gradient-to-br from-forest-800 to-forest-600 text-white`}
        role="img"
        aria-label={alt}
      >
        <Sprout className="h-9 w-9 text-sprout-500" />
        <span className="mt-2 px-3 text-center text-xs font-medium text-forest-100">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFailed(true)}
      loading="lazy"
    />
  );
}
