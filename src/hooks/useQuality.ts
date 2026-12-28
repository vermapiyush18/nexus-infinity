'use client';

import { QUALITY_CONFIG } from '@/lib/quality';
import { useExperience } from '@/lib/store';

/** Returns the active quality configuration (reactive to HUD changes). */
export function useQualityConfig() {
  const quality = useExperience((s) => s.quality);
  return QUALITY_CONFIG[quality];
}

/** Deterministic PRNG so scenes look identical on every visit. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
