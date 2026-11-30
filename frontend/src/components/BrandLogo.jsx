import React from 'react';

export function SaintvStarIcon({ className = 'brand-logo-star' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      fill="currentColor"
      aria-hidden="true"
    >
      {/* Faceted compass star matching reference: needle N/S, stepped upper collar, wide E/W wings, twin lower barbs */}
      <polygon points="20,0.8 21.7,13.0 25.4,14.3 24.2,16.9 39.2,20.8 24.4,23.6 27.2,27.2 22.1,25.0 20,39.2 17.9,25.0 12.8,27.2 15.6,23.6 0.8,20.8 15.8,16.9 14.6,14.3 18.3,13.0" />
    </svg>
  );
}

export default function BrandLogo({
  variant = 'dark',
  size = 'md',
  className = ''
}) {
  return (
    <span
      className={`brand-logo brand-logo--${variant} brand-logo--${size} ${className}`.trim()}
      aria-label="SAINTV & SOUTH"
    >
      <span className="brand-logo-word brand-logo-word--left">SAINTV</span>
      <SaintvStarIcon />
      <span className="brand-logo-word brand-logo-word--right">SOUTH</span>
    </span>
  );
}
