'use client';

import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { useExperience, PREFS_KEY } from '@/lib/store';
import { detectQuality, detectWebGL, prefersReducedMotion, QUALITY_CONFIG } from '@/lib/quality';
import { OriginSigil } from '@/components/identity/Mark';
import Experience from './Experience';
import EditorialExperience from './EditorialExperience';

/**
 * Top-level runtime switch.
 *  - hydrates persisted preferences,
 *  - reads URL overrides (`?quality=`, `?editorial=1`, `?webgl=off`, `?chapter=`, `?p=`),
 *  - detects WebGL and reduced-motion preferences,
 *  - hides the neutral boot veil (no text spoilers),
 *  - swaps the favicon from the letter-less origin sigil to the PV monogram
 *    only after the Chapter 07 reveal,
 *  - chooses between the immersive 3D experience and the editorial edition.
 */
export default function ExperienceRoot() {
  const hydrated = useExperience((s) => s.hydrated);
  const webglOk = useExperience((s) => s.webglOk);
  const forceEditorial = useExperience((s) => s.forceEditorial);
  const reducedMotion = useExperience((s) => s.reducedMotion);
  const revealed = useExperience((s) => s.revealed);
  const quality = useExperience((s) => s.quality);
  const [bootDone, setBootDone] = useState(false);

  /* ---- one-time init after mount ---------------------------------- */
  useEffect(() => {
    const st = useExperience.getState();
    st.hydrate();

    const params = new URLSearchParams(window.location.search);
    if (params.get('editorial') === '1') st.setForceEditorial(true);

    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(PREFS_KEY);
    } catch {
      stored = null;
    }
    const qParam = params.get('quality');
    if (qParam === 'high' || qParam === 'balanced' || qParam === 'performance') {
      st.setQuality(qParam);
    } else if (!stored) {
      st.setQuality(detectQuality());
    }

    const ok = detectWebGL();
    st.setWebglOk(ok);

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (prefersReducedMotion()) {
      st.setSystemReducedMotion(true);
      st.setReducedMotion(true);
    } else {
      st.setSystemReducedMotion(false);
    }
    const onChange = (event: MediaQueryListEvent) => {
      useExperience.getState().setSystemReducedMotion(event.matches);
    };
    mq?.addEventListener?.('change', onChange);
    return () => mq?.removeEventListener?.('change', onChange);
  }, []);

  /* ---- retire the boot veil --------------------------------------- */
  useEffect(() => {
    if (!hydrated || webglOk === null) return;
    const timer = window.setTimeout(() => setBootDone(true), 480);
    return () => window.clearTimeout(timer);
  }, [hydrated, webglOk]);

  /* ---- favicon swap after the reveal ------------------------------ */
  useEffect(() => {
    if (!hydrated) return;
    const href = revealed ? '/brand/pv-monogram.svg' : '/icon.svg';
    document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]').forEach((link) => {
      if (!link.href.endsWith(href)) link.href = href;
      if (!link.type) link.type = 'image/svg+xml';
    });
  }, [hydrated, revealed]);

  const showEditorial = hydrated && webglOk !== null && (forceEditorial || reducedMotion || webglOk === false);
  const ready = hydrated && webglOk !== null;
  const cfg = QUALITY_CONFIG[quality];

  return (
    <>
      {ready ? (
        showEditorial ? (
          <EditorialExperience />
        ) : (
          <Experience />
        )
      ) : null}

      {/* CSS film grain only on tiers without the GPU noise pass */}
      {ready && !showEditorial && cfg.grainOverlay ? <div className="grain-overlay" aria-hidden="true" /> : null}

      <div className={clsx('boot-veil', bootDone && 'is-done')} aria-hidden="true">
        <div className="boot-mark">
          <OriginSigil size={46} />
          <div className="boot-bar" />
        </div>
      </div>
    </>
  );
}
