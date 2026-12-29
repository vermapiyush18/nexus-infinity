'use client';

import { useId } from 'react';

export type InsigniaVariant = 'primary' | 'minimal' | 'mono' | 'final' | 'animated' | 'favicon';

interface InsigniaProps {
  size?: number | string;
  variant?: InsigniaVariant;
  className?: string;
  /** Provide a title when the mark conveys meaning on its own; omit inside a labelled parent. */
  title?: string;
}

const LEFT_GATE = 'M64 64 L48 30 L20 24 L7 64 L20 104 L48 98 Z';
const RIGHT_GATE = 'M64 64 L80 30 L108 24 L121 64 L108 104 L80 98 Z';
const LEFT_ECHO = 'M43 45 L54 51 L54 77 L43 83 L32 77 L32 51 Z';
const RIGHT_ECHO = 'M85 45 L96 51 L96 77 L85 83 L74 77 L74 51 Z';
const CORE_DIAMOND = 'M64 44 L78 64 L64 84 L50 64 Z';
const CORE_INNER = 'M64 54 L71.5 64 L64 74 L56.5 64 Z';
const AXIS = 'M64 12 V42 M64 86 V116';
const TIPS = 'M64 7 L67 12 L64 17 L61 12 Z M64 111 L67 116 L64 121 L61 116 Z';

/**
 * NEXUS INFINITY 3.0 — "The Nexus Helm".
 *
 * An original insignia designed from scratch for The Infinite Odyssey:
 * two angular dimensional gateways mirror through a shared central nexus,
 * forming an angular infinity symbol. Inner echo gates suggest layered
 * dimensions, the gold axis + diamond aperture mark the core, and the broken
 * orbital frame (evolution / discovery) carries four witness nodes.
 *
 *  - primary : full-colour mark on a deep-space plate
 *  - minimal : transparent nav version — twin gateways + core only
 *  - mono    : currentColor, single-weight for quiet UI moments
 *  - favicon : bolder geometry tuned for 16–32 px
 *  - final   : ceremonial Chapter 09 edition with orbital halo and glints
 *  - animated: five sequential stages — line → connect → core → define →
 *              light sweep (no rotation; reduced-motion safe)
 */
export function Insignia({ size = 36, variant = 'primary', className, title }: InsigniaProps) {
  const raw = useId();
  const uid = raw.replace(/[^a-zA-Z0-9]/g, '');
  const cyan = `nh-cyan-${uid}`;
  const gold = `nh-gold-${uid}`;
  const steel = `nh-steel-${uid}`;
  const bg = `nh-bg-${uid}`;
  const glow = `nh-glow-${uid}`;
  const coreGlow = `nh-coreglow-${uid}`;
  const sweep = `nh-sweep-${uid}`;
  const clip = `nh-clip-${uid}`;

  const label = title ?? undefined;
  const labelled = Boolean(label);
  const isMono = variant === 'mono';
  const isMinimal = variant === 'minimal';
  const isFavicon = variant === 'favicon';
  const isFinal = variant === 'final';
  const isAnimated = variant === 'animated';
  const showPlate = !isMono && !isMinimal;
  const showDefs = !isMono;

  const stroke = (value: string) => (isMono ? 'currentColor' : value);
  const strokeWidth = isFavicon ? 7.4 : 6.2;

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
          <linearGradient id={cyan} x1="10" y1="18" x2="118" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#F4F8FF" />
            <stop offset="0.4" stopColor="#A6E8FF" />
            <stop offset="1" stopColor="#43D9FF" />
          </linearGradient>
          <linearGradient id={gold} x1="42" y1="14" x2="88" y2="114" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={isFinal ? '#F4E4C4' : '#F4E4C4'} />
            <stop offset="0.5" stopColor="#D9B77A" />
            <stop offset="1" stopColor="#D9B77A" />
          </linearGradient>
          <linearGradient id={steel} x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={isFinal ? '#F4F8FF' : '#F4F8FF'} />
            <stop offset="0.5" stopColor="#B8C7D8" />
            <stop offset="1" stopColor="#43D9FF" />
          </linearGradient>
          <radialGradient id={bg} cx="50%" cy="44%" r="70%">
            <stop offset="0" stopColor="#0B1E38" />
            <stop offset="0.66" stopColor="#071426" />
            <stop offset="1" stopColor="#030711" />
          </radialGradient>
          <radialGradient id={glow} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor={isFinal ? '#D9B77A' : '#43D9FF'} stopOpacity={isFinal ? 0.5 : 0.4} />
            <stop offset="0.55" stopColor="#43D9FF" stopOpacity="0.1" />
            <stop offset="1" stopColor="#43D9FF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={coreGlow} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#F4E4C4" stopOpacity="0.82" />
            <stop offset="0.45" stopColor="#D9B77A" stopOpacity="0.26" />
            <stop offset="1" stopColor="#D9B77A" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={sweep} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F4F8FF" stopOpacity="0" />
            <stop offset="0.45" stopColor="#F4F8FF" stopOpacity="0.85" />
            <stop offset="0.55" stopColor="#A6E8FF" stopOpacity="0.7" />
            <stop offset="1" stopColor="#F4F8FF" stopOpacity="0" />
          </linearGradient>
          {isAnimated ? (
            <clipPath id={clip}>
              <path d={LEFT_GATE} />
              <path d={RIGHT_GATE} />
            </clipPath>
          ) : null}
        </defs>
      ) : null}

      {isAnimated ? (
        <style>{`
          @keyframes nhDraw { 0% { stroke-dashoffset: 1; opacity: 0; } 4% { opacity: 1; } 17%, 100% { stroke-dashoffset: 0; opacity: 1; } }
          @keyframes nhConnect { 0%, 15% { stroke-dashoffset: 1; opacity: 0; } 18% { opacity: 1; } 32%, 100% { stroke-dashoffset: 0; opacity: 1; } }
          @keyframes nhEcho { 0%, 15% { opacity: 0; } 26%, 100% { opacity: 1; } }
          @keyframes nhAxis { 0%, 30% { opacity: 0; } 42%, 100% { opacity: 1; } }
          @keyframes nhCore { 0%, 30% { opacity: 0; transform: scale(.2); } 38% { opacity: 1; transform: scale(1.16); } 45%, 100% { opacity: 1; transform: scale(1); } }
          @keyframes nhDot { 0%, 47% { opacity: 0; transform: scale(.3); } 56% { opacity: 1; transform: scale(1.25); } 62%, 100% { opacity: 1; transform: scale(1); } }
          @keyframes nhSweep { 0%, 61% { opacity: 0; transform: translate(-64px, -64px); } 64% { opacity: 1; } 76% { opacity: 1; transform: translate(64px, 64px); } 78%, 100% { opacity: 0; transform: translate(64px, 64px); } }
          .nh-line { stroke-dasharray: 1; stroke-dashoffset: 1; animation: nhDraw 4.8s cubic-bezier(.65,0,.35,1) both; }
          .nh-loop { stroke-dasharray: 1; stroke-dashoffset: 1; animation: nhConnect 4.8s cubic-bezier(.65,0,.35,1) both; }
          .nh-echo { opacity: 0; animation: nhEcho 4.8s ease both; }
          .nh-axis { opacity: 0; animation: nhAxis 4.8s ease both; }
          .nh-core { opacity: 0; transform-box: fill-box; transform-origin: center; animation: nhCore 4.8s cubic-bezier(.34,1.56,.64,1) both; }
          .nh-dot { opacity: 0; transform-box: fill-box; transform-origin: center; animation: nhDot 4.8s cubic-bezier(.34,1.56,.64,1) both; }
          .nh-sweep-band { animation: nhSweep 4.8s ease-in-out both; }
          @media (prefers-reduced-motion: reduce) {
            .nh-line, .nh-loop { animation: none; stroke-dashoffset: 0; }
            .nh-echo, .nh-axis, .nh-core, .nh-dot { animation: none; opacity: 1; transform: none; }
            .nh-sweep-band { animation: none; opacity: 0; }
          }
        `}</style>
      ) : null}

      {showPlate ? <rect width="128" height="128" rx={isFavicon ? 24 : 24} fill={`url(#${bg})`} /> : null}
      {showDefs && !isFavicon && !isMinimal ? <circle cx="64" cy="64" r="54" fill={`url(#${glow})`} /> : null}

      {/* Orbital frame — evolution / discovery */}
      {!isFavicon && !isMinimal ? (
        <g fill="none" stroke={stroke(`url(#${gold})`)} strokeLinecap="round">
          <circle
            cx="64"
            cy="64"
            r="59"
            strokeWidth={isFinal ? 0.8 : 0.7}
            strokeOpacity={isFinal ? 0.55 : 0.42}
            strokeDasharray={isAnimated ? undefined : '1.2 4.6'}
            className={isAnimated ? 'nh-line' : undefined}
            pathLength={isAnimated ? 1 : undefined}
            style={isAnimated ? { strokeDasharray: 1 } : undefined}
          />
          <path
            d="M21 27 A59 59 0 0 1 107 27"
            strokeWidth={isFinal ? 1.7 : 1.4}
            strokeOpacity="0.9"
            className={isAnimated ? 'nh-line' : undefined}
            pathLength={isAnimated ? 1 : undefined}
          />
          <path
            d="M21 101 A59 59 0 0 0 107 101"
            strokeWidth="0.9"
            strokeOpacity="0.5"
            className={isAnimated ? 'nh-line' : undefined}
            pathLength={isAnimated ? 1 : undefined}
          />
          {isFinal ? (
            <>
              <circle cx="64" cy="64" r="57" stroke="#43D9FF" strokeWidth="0.6" strokeOpacity="0.28" />
              <path d="M9 95 A62.5 62.5 0 0 0 64 126.5" stroke={stroke(`url(#${steel})`)} strokeWidth="1.1" strokeOpacity="0.7" />
            </>
          ) : (
            <path
              d="M64 2.5 V7.5 M64 120.5 V125.5 M2.5 64 H7.5 M120.5 64 H125.5"
              strokeWidth="1.1"
              strokeOpacity="0.65"
              className={isAnimated ? 'nh-line' : undefined}
              pathLength={isAnimated ? 1 : undefined}
            />
          )}
          {isFinal ? (
            <circle cx="64" cy="64" r="61.5" stroke={stroke(`url(#${gold})`)} strokeWidth="0.8" strokeOpacity="0.55" strokeDasharray="1.4 5.2" />
          ) : null}
        </g>
      ) : null}

      {isFinal ? <circle cx="64" cy="64" r="56" fill={`url(#${glow})`} /> : null}

      {/* Twin dimensional gateways — one angular infinity through the nexus */}
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path
          d={LEFT_GATE}
          stroke={stroke(`url(#${cyan})`)}
          strokeWidth={strokeWidth}
          className={isAnimated ? 'nh-loop' : undefined}
          pathLength={isAnimated ? 1 : undefined}
        />
        <path
          d={RIGHT_GATE}
          stroke={stroke(`url(#${cyan})`)}
          strokeWidth={strokeWidth}
          className={isAnimated ? 'nh-loop' : undefined}
          pathLength={isAnimated ? 1 : undefined}
          style={isAnimated ? { animationDelay: '0.1s' } : undefined}
        />
        {!isFavicon && !isMinimal ? (
          <g className={isAnimated ? 'nh-echo' : undefined}>
            <path d={LEFT_ECHO} stroke={stroke(`url(#${steel})`)} strokeWidth="1.8" strokeOpacity="0.9" />
            <path d={RIGHT_ECHO} stroke={stroke(`url(#${steel})`)} strokeWidth="1.8" strokeOpacity="0.9" />
            <path d="M43 55 V73 M85 55 V73" stroke={stroke('#43D9FF')} strokeWidth="2.3" />
          </g>
        ) : null}
      </g>

      {/* Core — axis, diamond aperture, singularity */}
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <g className={isAnimated ? 'nh-axis' : undefined}>
          <path d={AXIS} stroke={stroke(`url(#${gold})`)} strokeWidth={isFavicon ? 3 : isMinimal ? 2.6 : 2.2} />
          {!isFavicon ? <path d={TIPS} fill={isMono ? 'currentColor' : '#D9B77A'} stroke="none" /> : null}
        </g>
        <g className={isAnimated ? 'nh-core' : undefined}>
          {!isMono && !isFavicon ? <circle cx="64" cy="64" r="23" fill={`url(#${coreGlow})`} stroke="none" /> : null}
          <path
            d={isFavicon ? 'M64 42 L80 64 L64 86 L48 64 Z' : CORE_DIAMOND}
            fill={isMono ? 'none' : '#071426'}
            stroke={stroke(`url(#${gold})`)}
            strokeWidth={isFavicon ? 4 : 2.8}
          />
          <path d={isFavicon ? 'M64 51 L74 64 L64 77 L54 64 Z' : CORE_INNER} fill={isMono ? 'currentColor' : `url(#${gold})`} stroke="none" />
        </g>
      </g>
      <circle cx="64" cy="64" r={isFavicon ? 4 : 3} fill={isMono ? 'currentColor' : '#F4F8FF'} className={isAnimated ? 'nh-dot' : undefined} />

      {/* Witness nodes */}
      {!isFavicon && !isMinimal ? (
        <>
          <circle
            cx="20"
            cy="30"
            r="2.2"
            fill={isMono ? 'currentColor' : '#43D9FF'}
            className={isAnimated ? 'nh-dot' : undefined}
          />
          <circle
            cx="108"
            cy="30"
            r="2.2"
            fill={isMono ? 'currentColor' : '#43D9FF'}
            className={isAnimated ? 'nh-dot' : undefined}
            style={isAnimated ? { animationDelay: '0.08s' } : undefined}
          />
          <circle
            cx="20"
            cy="98"
            r="1.7"
            fill={isMono ? 'currentColor' : '#D9B77A'}
            className={isAnimated ? 'nh-dot' : undefined}
            style={isAnimated ? { animationDelay: '0.16s' } : undefined}
          />
          <circle
            cx="108"
            cy="98"
            r="1.7"
            fill={isMono ? 'currentColor' : '#D9B77A'}
            className={isAnimated ? 'nh-dot' : undefined}
            style={isAnimated ? { animationDelay: '0.24s' } : undefined}
          />
        </>
      ) : null}

      {/* Stage 5 — light sweep (stays horizontal/diagonal, never spins) */}
      {isAnimated ? (
        <g clipPath={`url(#${clip})`}>
          <rect className="nh-sweep-band" x="-48" y="-64" width="42" height="260" fill={`url(#${sweep})`} transform="translate(-64 -64)" />
        </g>
      ) : null}

      {/* Ceremonial glints */}
      {isFinal ? (
        <>
          <path d="M112 8 L114 14 L120 16 L114 18 L112 24 L110 18 L104 16 L110 14 Z" fill="#F4F8FF" opacity="0.92" />
          <path d="M15 106 L16.4 110 L20.5 111.5 L16.4 113 L15 117 L13.6 113 L9.5 111.5 L13.6 110 Z" fill="#D9B77A" opacity="0.9" />
          <path d="M119 101 L120 103.6 L122.6 104.6 L120 105.6 L119 108.2 L118 105.6 L115.4 104.6 L118 103.6 Z" fill="#A6E8FF" opacity="0.85" />
        </>
      ) : null}
    </svg>
  );
}

/** Backwards-compatible aliases: all old names now render The Nexus Helm. */
export function OriginSigil(props: Omit<InsigniaProps, 'variant'> & { variant?: 'mono' | 'minimal' | 'primary' }) {
  return <Insignia variant={props.variant ?? 'minimal'} {...props} />;
}

export function PVMonogram(props: Omit<InsigniaProps, 'variant'> & { variant?: 'primary' | 'final' | 'mono' }) {
  return <Insignia variant={props.variant ?? 'primary'} {...props} />;
}
