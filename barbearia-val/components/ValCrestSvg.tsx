import React from 'react';

interface ValCrestSvgProps {
  className?: string;
}

/**
 * Brasão geométrico autoral da Barbearia Val:
 * moldura chanfrada anos 50, monograma "V" e lâmina clássica de navalha.
 */
export default function ValCrestSvg({ className = 'w-9 h-9' }: ValCrestSvgProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Moldura octogonal vintage */}
      <polygon
        points="14,3 34,3 45,14 45,34 34,45 14,45 3,34 3,14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <polygon
        points="15.5,6.5 32.5,6.5 41.5,15.5 41.5,32.5 32.5,41.5 15.5,41.5 6.5,32.5 6.5,15.5"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Monograma V */}
      <path
        d="M15.5 15.5L24 33.5L32.5 15.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Traço fino de lâmina / acabamento clássico */}
      <path
        d="M19 14H29M24 33.5V37"
        stroke="#C29B61"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
