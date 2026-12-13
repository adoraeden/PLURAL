import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
  fallbackBgClass?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'auto_stories',
  fallbackLabel = 'PLURAL',
  fallbackBgClass = 'bg-turquoise-soft text-on-turquoise-soft',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${className} ${fallbackBgClass} flex flex-col items-center justify-center gap-2 p-4 select-none`}
      >
        <span className="material-symbols-outlined text-[40px]" aria-hidden="true">
          {fallbackIcon}
        </span>
        <span className="font-headline text-label-lg text-center">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
