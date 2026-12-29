'use client';

import { useId } from 'react';

export type InsigniaVariant = 'primary' | 'mono' | 'final' | 'animated' | 'favicon';

interface InsigniaProps {
  size?: number | string;
  variant?: InsigniaVariant;
  className?: string;
  /** Provide a title when the mark conveys meaning on its own; omit inside a labelled parent. */
  title?: string;
}

const LOZENGE = 'M64 4 L101 25 L115 64 L101 103 L64 124 L27 103 L13 64 L27 25 Z';
const INNER = 'M64 13 L94 30 L106 64 L94 98 L64 115 L34 98 L22 64 L34 30 Z';
const P_PATH = 'M43 94 V35 H65 C81 35 90 42 90 51 C90 60 81 66 65 66 H43';
const V_PATH = 'M43 66 L64 97 L94 35';

/**
 * NEXUS INFINITY 2.0 — "The Meridian Seal".
 *
 * One original insignia family replacing the retired cube/crosshair mark:
 *  - primary : full-colour seal (gold + ice-white / cyan on deep ink)
 *  - mono    : currentColor, single-weight for quiet UI moments
 *  - favicon : simplified geometry for 16–32 px surfaces
 *  - animated: self-drawing strokes + witness ignition
 *  - final   : ceremonial Chapter 09 version with orbital halo & glints
 *
 * The monogram is one continuous idea: the P upright and orbital bowl flow
 * into the descending V, which rises out of the frame — origin → orbit → ascent.
 */
export function Insignia({ size = 36, variant = 'primary', className, title }: InsigniaProps) {
  const raw = useId();
  const uid = raw.replace(/[^a-zA-Z0-9]/g, '');
  const gold = `nx-gold-${uid}`;
  const ice = `nx-ice-${uid}`;
  const bg = `nx-bg-${uid}`;
  const glow = `nx-glow-${uid}`;
  const label = title ?? undefined;
  const labelled = Boolean(label);
  const isMono = variant === 'mono';
  const isFavicon = variant === 'favicon';
  const isFinal = variant === 'final';
  const isAnimated = variant === 'animated';
  const showDefs = !isMono;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width={size}
      height={size}
      className={className}
      role={labelled ? 'img' : undefined}
      aria-label={label}
      aria-hidden={labelled ? undefined : true}
      focusable="false"
      data-variant={variant}
    >
      {labelled ? <title>{label}</title> : null}
      {showDefs ? (
        <defs>
          <linearGradient id={gold} x1="20" y1="16" x2="108" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#F6E6C8" />
            <stop offset="0.45" stopColor="#D5B27A" />
            <stop offset="1" stopColor="#A96C4C" />
          </linearGradient>
          <linearGradient id={ice} x1="32" y1="30" x2="94" y2="98" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#F2F4F8" />
            <stop offset="0.55" stopColor="#D5B27A" />
            <stop offset="1" stopColor="#56E8FF" />
          </linearGradient>
          <radialGradient id={bg} cx="50%" cy="42%" r="65%">
            <stop offset="0" stopColor="#101B31" />
            <stop offset="0.68" stopColor="#080D19" />
            <stop offset="1" stopColor="#03040A" />
          </radialGradient>
          <radialGradient id={glow} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#56E8FF" stopOpacity={isFinal ? 0.42 : 0.28} />
            <stop offset="1" stopColor="#56E8FF" stopOpacity="0" />
          </radialGradient>
        </defs>
      ) : null}

      {isAnimated ? (
        <style>{`
          @keyframes nxSealDraw { from { stroke-dashoffset: 360; } to { stroke-dashoffset: 0; } }
          @keyframes nxSealGlow { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
          @keyframes nxSealSpin { to { transform: rotate(360deg); } }
          @keyframes nxSealDot { 0%, 100% { opacity: .25; transform: scale(.7); } 50% { opacity: 1; transform: scale(1.15); } }
          .nx-insig-loop { stroke-dasharray: 360; animation: nxSealDraw 2.6s cubic-bezier(.65,0,.35,1) forwards; }
          .nx-insig-draw { stroke-dasharray: 190; stroke-dashoffset: 190; animation: nxSealDraw 1.9s .35s cubic-bezier(.65,0,.35,1) forwards; }
          .nx-insig-glow { animation: nxSealGlow 2.8s ease-in-out infinite; }
          .nx-insig-orbit { transform-origin: 64px 64px; animation: nxSealSpin 18s linear infinite; }
          .nx-insig-dot { transform-box: fill-box; transform-origin: center; animation: nxSealDot 2.4s ease-in-out infinite; }
          @media (prefers-reduced-motion: reduce) {
            .nx-insig-loop, .nx-insig-draw { animation: none; stroke-dashoffset: 0; }
            .nx-insig-glow, .nx-insig-orbit, .nx-insig-dot { animation: none; }
          }
        `}</style>
      ) : null}

      {isFinal ? (
        <g fill="none" strokeLinecap="round">
          <g className="nx-final-orbit">
            <circle cx="64" cy="64" r="61" stroke={`url(#${gold})`} strokeOpacity="0.38" strokeWidth="0.7" strokeDasharray="1.5 5.5" />
            <circle cx="64" cy="64" r="57.5" stroke="#56E8FF" strokeOpacity="0.22" strokeWidth="0.6" />
            <path d="M64 1.5 A62.5 62.5 0 0 1 119 33" stroke={`url(#${gold})`} strokeWidth="1.5" />
            <circle cx="123.4" cy="36" r="2.2" fill="#56E8FF" />
            <circle cx="4.6" cy="92" r="1.7" fill="#D5B27A" />
          </g>
        </g>
      ) : null}

      <g className={isAnimated ? 'nx-insig-orbit' : undefined}>
        <path
          d={LOZENGE}
          fill={isMono ? 'none' : `url(#${bg})`}
          stroke={isMono ? 'currentColor' : `url(#${gold})`}
          strokeWidth={isFavicon ? 5.4 : 2.4}
          strokeLinejoin="round"
          className={isAnimated ? 'nx-insig-loop' : undefined}
        />
        {!isFavicon ? (
          <path
            d={INNER}
            fill="none"
            stroke={isMono ? 'currentColor' : '#56E8FF'}
            strokeOpacity={isMono ? 0.35 : 0.3}
            strokeWidth="1"
            className={isAnimated ? 'nx-insig-loop' : undefined}
          />
        ) : null}
      </g>

      {!isMono && !isFavicon ? <circle cx="64" cy="64" r="46" fill={`url(#${glow})`} /> : null}
      {isFinal ? (
        <g className="nx-insig-glow" opacity="0.85">
          <circle cx="64" cy="64" r="34" fill="none" stroke="#56E8FF" strokeOpacity="0.16" strokeWidth="0.7" />
          <path d="M64 8 V18 M64 110 V120 M8 64 H18 M110 64 H120" stroke="#D5B27A" strokeWidth="1" strokeLinecap="round" opacity="0.72" />
        </g>
      ) : null}

      {/* P — upright + orbital bowl */}
      <path
        d={P_PATH}
        fill="none"
        stroke={isMono ? 'currentColor' : `url(#${ice})`}
        strokeWidth={isFavicon ? 9 : 7.2}
        strokeLinecap="square"
        strokeLinejoin="round"
        className={isAnimated ? 'nx-insig-draw' : undefined}
      />
      {/* V — descending / ascending vector */}
      <path
        d={V_PATH}
        fill="none"
        stroke={isMono ? 'currentColor' : `url(#${gold})`}
        strokeWidth={isFavicon ? 9 : 7.2}
        strokeLinecap="square"
        strokeLinejoin="round"
        className={isAnimated ? 'nx-insig-draw' : undefined}
      />

      {/* Four witness points: signal, weights, learning, inference */}
      <g fill={isMono ? 'currentColor' : '#D5B27A'} className={isAnimated ? 'nx-insig-dot' : undefined}>
        {!isFavicon ? (
          <>
            <circle cx="64" cy="22" r="1.8" />
            <circle cx="64" cy="106" r="1.8" />
          </>
        ) : null}
        <circle cx={isFavicon ? 29 : 25} cy="64" r={isFavicon ? 2.4 : 1.8} fill={isMono ? 'currentColor' : '#56E8FF'} style={isAnimated ? { animationDelay: '0.5s' } : undefined} />
        <circle cx={isFavicon ? 99 : 103} cy="64" r={isFavicon ? 2.4 : 1.8} fill={isMono ? 'currentColor' : '#56E8FF'} style={isAnimated ? { animationDelay: '1.1s' } : undefined} />
      </g>

      {isFinal ? (
        <>
          <path d="M112 14 L114 20 L120 22 L114 24 L112 30 L110 24 L104 22 L110 20 Z" fill="#F2F4F8" opacity="0.9" />
          <path d="M14 98 L15.4 102 L19.5 103.5 L15.4 105 L14 109 L12.6 105 L8.5 103.5 L12.6 102 Z" fill="#56E8FF" opacity="0.85" />
        </>
      ) : null}
    </svg>
  );
}

/** Backwards-compatible aliases: the old names now render the new seal. */
export function OriginSigil(props: Omit<InsigniaProps, 'variant'> & { variant?: 'mono' | 'primary' }) {
  return <Insignia variant={props.variant ?? 'mono'} {...props} />;
}

export function PVMonogram(props: Omit<InsigniaProps, 'variant'> & { variant?: 'primary' | 'final' | 'mono' }) {
  return <Insignia variant={props.variant ?? 'primary'} {...props} />;
}
