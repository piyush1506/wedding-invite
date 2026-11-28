import React from 'react';

interface RealPhotoProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
}

/**
 * Renders real photographic/architectural imagery cleanly.
 * Zero 2D cartoon SVGs.
 */
export const RealPhoto: React.FC<RealPhotoProps> = ({
  src,
  alt,
  className,
  fallbackSrc = '/assets/gulabi-patrika/hawa-mahal.png',
}) => {
  return (
    <img
      src={src || fallbackSrc}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={(e) => {
        const img = e.currentTarget;
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = '1';
        img.src = fallbackSrc;
      }}
    />
  );
};
