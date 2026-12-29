import { useId } from 'react';

interface MarkProps {
  size?: number;
  className?: string;
  title?: string;
}

/**
 * ORIGIN SIGIL — the letter-less mark shown before the identity reveal.
 * It is the same broken hexagonal cartouche and signal diamond that later
 * frames the PV monogram, so the reveal feels like a remembering, not a swap.
 */
export function OriginSigil({ size = 32, className, title = 'NEXUS origin sigil' }: MarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      className={className}
      role="img"
      aria-label={title}
    >
      <path
        d="M64 4 L18 27.8 M10 36 V40 M10 88 V96 L40 111.6 M56 119.9 L64 124 L118 96 V84 M118 38 V32 L98 21.6"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <rect x="93.5" y="19.5" width="9" height="9" transform="rotate(45 98 24)" fill="#56e8ff" />
      <path d="M64 46 L82 64 L64 82 L46 64 Z" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.4" />
      <path d="M64 56 L72 64 L64 72 L56 64 Z" fill="#56e8ff" fillOpacity="0.9" />
      <path d="M64 26 V42 M64 86 V102" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

interface MonogramProps extends MarkProps {
  variant?: 'full' | 'mono' | 'gold';
}

/**
 * PV MONOGRAM — custom geometric P (warm metal) and V (ice energy) inside a
 * broken hexagonal cartouche. Shown in the HUD only after Chapter 07.
 */
export function PVMonogram({ size = 32, className, title = 'PV monogram', variant = 'full' }: MonogramProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const gold = `pv-gold-${uid}`;
  const ice = `pv-ice-${uid}`;
  const frame = `pv-frame-${uid}`;

  if (variant === 'mono') {
    return (
      <svg width={size} height={size} viewBox="0 0 128 128" className={className} role="img" aria-label={title}>
        <path
          d="M64 4 L18 27.8 M10 36 V40 M10 88 V96 L40 111.6 M56 119.9 L64 124 L118 96 V84 M118 38 V32 L98 21.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <rect x="93.5" y="19.5" width="9" height="9" transform="rotate(45 98 24)" fill="currentColor" />
        <path
          d="M32 22 H58 L78 39 V53 L58 70 H32 Z M38 32 V60 H55 L71 48 V44 L55 32 Z"
          fill="currentColor"
          fillRule="evenodd"
        />
        <path
          d="M54 62 H64 L86 99 L108 62 H118 L86 114 Z"
          fill="currentColor"
          stroke="#03040a"
          strokeWidth="5"
          paintOrder="stroke"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 128 128" className={className} role="img" aria-label={title}>
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor={variant === 'gold' ? '#FFEBCB' : '#FBE6C4'} />
          <stop offset="0.5" stopColor={variant === 'gold' ? '#d5b27a' : '#a96c4c'} />
          <stop offset="1" stopColor={variant === 'gold' ? '#C08B54' : '#A56A3E'} />
        </linearGradient>
        <linearGradient id={ice} x1="0.1" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#F4FCFF" />
          <stop offset="0.5" stopColor={variant === 'gold' ? '#FFE3B8' : '#f2f4f8'} />
          <stop offset="1" stopColor={variant === 'gold' ? '#d5b27a' : '#4FC4FF'} />
        </linearGradient>
        <linearGradient id={frame} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#C9D3E6" />
          <stop offset="1" stopColor="#4B5873" />
        </linearGradient>
      </defs>
      <path
        d="M64 4 L18 27.8 M10 36 V40 M10 88 V96 L40 111.6 M56 119.9 L64 124 L118 96 V84 M118 38 V32 L98 21.6"
        fill="none"
        stroke={`url(#${frame})`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <rect x="93.5" y="19.5" width="9" height="9" transform="rotate(45 98 24)" fill={variant === 'gold' ? '#d5b27a' : '#56e8ff'} />
      <path
        d="M32 22 H58 L78 39 V53 L58 70 H32 Z M38 32 V60 H55 L71 48 V44 L55 32 Z"
        fill={`url(#${gold})`}
        fillRule="evenodd"
      />
      <path
        d="M54 62 H64 L86 99 L108 62 H118 L86 114 Z"
        fill={`url(#${ice})`}
        stroke="#03040a"
        strokeWidth="5"
        paintOrder="stroke"
        strokeLinejoin="round"
      />
    </svg>
  );
}
