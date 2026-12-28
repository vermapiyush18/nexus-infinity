'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useExperience } from '@/lib/store';

/**
 * Transition veil shown on chapter and domain changes: a radial flash, ring
 * shockwaves and light streaks that hide the scene swap.
 */
export function WarpVeil() {
  const warp = useExperience((s) => s.warp);
  const [active, setActive] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (warp.id === 0) return;
    setActive(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setActive(false), 1050);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [warp.id]);

  return (
    <div
      key={warp.id}
      className={`warp-veil${active ? ' is-active' : ''}`}
      style={{ '--warp-color': warp.color } as CSSProperties}
      aria-hidden="true"
    >
      <div className="warp-streaks" />
      <div className="warp-rings" />
      <div className="warp-rings r2" />
      <div className="warp-rings r3" />
      <div className="warp-line" />
      <div className="warp-flash" />
    </div>
  );
}
