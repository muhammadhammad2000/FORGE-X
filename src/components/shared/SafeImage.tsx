import React, { useState } from 'react';
import { Dumbbell } from 'lucide-react';
import { resolveAssetUrl } from '../../data/assets';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({ src, alt, className = '', fallbackLabel }) => {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveAssetUrl(src);

  if (failed || !resolvedSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#171A20] via-[#111317] to-[#08090B] text-[var(--text-muted)] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Dumbbell className="h-7 w-7 text-[#FF6B24]/70 mb-2" />
        <span className="text-xs font-medium px-3 text-center truncate max-w-full">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
