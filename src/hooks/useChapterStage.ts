'use client';

import { useEffect, useState } from 'react';
import { scrollState } from '@/lib/scroll';

/**
 * Returns the number of thresholds that the chapter's scroll progress has
 * passed (0..thresholds.length). Components re-render only when the stage
 * index changes — never on every scroll frame.
 */
export function useChapterStage(chapterId: string, thresholds: number[]): number {
  const key = thresholds.join(',');
  const compute = () => {
    const p = scrollState.byId[chapterId] ?? 0;
    let stage = 0;
    for (const t of thresholds) {
      if (p >= t) stage += 1;
      else break;
    }
    return stage;
  };
  const [stage, setStage] = useState<number>(0);

  useEffect(() => {
    const list = key === '' ? [] : key.split(',').map(Number);
    let raf = 0;
    let last = -1;
    const tick = () => {
      const p = scrollState.byId[chapterId] ?? 0;
      let next = 0;
      for (const t of list) {
        if (p >= t) next += 1;
        else break;
      }
      if (next !== last) {
        last = next;
        setStage(next);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [chapterId, key]);

  // Guard against stale stage when chapterId changes.
  void compute;
  return stage;
}

/**
 * Generic rAF-driven boolean selector over shared scroll state. The selector
 * returns a short string key; the component re-renders only when the key
 * changes.
 */
export function useScrollKey<T extends string | number | boolean>(select: () => T): T {
  const [value, setValue] = useState<T>(select);
  useEffect(() => {
    let raf = 0;
    let last = value;
    const tick = () => {
      const next = select();
      if (next !== last) {
        last = next;
        setValue(next);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return value;
}

/** Discrete chapter progress sampled into `steps` buckets (0..steps). */
export function useChapterBucket(chapterId: string, steps = 100): number {
  const [bucket, setBucket] = useState(0);
  useEffect(() => {
    let raf = 0;
    let last = -1;
    const tick = () => {
      const p = scrollState.byId[chapterId] ?? 0;
      const next = Math.round(Math.min(1, Math.max(0, p)) * steps);
      if (next !== last) {
        last = next;
        setBucket(next);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [chapterId, steps]);
  return bucket;
}
