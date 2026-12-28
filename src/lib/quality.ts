import type { QualityTier } from '@/types';

export interface QualityConfig {
  label: string;
  description: string;
  dpr: [number, number];
  postprocessing: boolean;
  bloom: boolean;
  grainOverlay: boolean;
  /** Multiplier applied to particle / instance counts. */
  density: number;
  environment: boolean;
  antialias: boolean;
}

export const QUALITY_CONFIG: Record<QualityTier, QualityConfig> = {
  high: {
    label: 'High fidelity',
    description: 'Full bloom, film grain, reflections and particle density.',
    dpr: [1, 1.75],
    postprocessing: true,
    bloom: true,
    grainOverlay: false,
    density: 1,
    environment: true,
    antialias: true,
  },
  balanced: {
    label: 'Balanced',
    description: 'Bloom and lighter particle density for everyday hardware.',
    dpr: [0.8, 1.25],
    postprocessing: true,
    bloom: true,
    grainOverlay: true,
    density: 0.68,
    environment: false,
    antialias: true,
  },
  performance: {
    label: 'Performance',
    description: 'No post-processing and reduced density — built for integrated GPUs and mobile.',
    dpr: [0.65, 1],
    postprocessing: false,
    bloom: false,
    grainOverlay: true,
    density: 0.42,
    environment: false,
    antialias: false,
  },
};

export const QUALITY_ORDER: QualityTier[] = ['high', 'balanced', 'performance'];

/** Best-guess tier from device hints. Overridable via the HUD or `?quality=`. */
export function detectQuality(): QualityTier {
  if (typeof window === 'undefined') return 'balanced';
  const params = new URLSearchParams(window.location.search);
  const forced = params.get('quality');
  if (forced === 'high' || forced === 'balanced' || forced === 'performance') return forced;

  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  if (coarse) return cores >= 8 && memory >= 6 ? 'balanced' : 'performance';
  if (cores <= 4 || memory <= 4) return 'performance';
  if (cores <= 6 || memory <= 6) return 'balanced';
  return 'high';
}

/** Lightweight WebGL capability probe (no library needed). */
export function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('webgl') === 'off') return false;
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    if (!gl) return false;
    const lose = (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context');
    lose?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}
