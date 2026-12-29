'use client';

import { useEffect, useState } from 'react';
import { useExperience, PREFS_KEY } from '@/lib/store';
import { detectQuality, detectWebGL, prefersReducedMotion, QUALITY_CONFIG } from '@/lib/quality';
import { NexusLoader } from '@/components/loading/NexusLoader';
import Experience from './Experience';
import EditorialExperience from './EditorialExperience';

/**
 * Top-level runtime switch for NEXUS INFINITY 3.0 — The Infinite Odyssey.
 *
 *  - hydrates persisted preferences and URL overrides (`?quality=`,
 *    `?editorial=1`, `?webgl=off`, `?chapter=`, `?p=`, `?skipLoader=1`),
 *  - runs the five-stage cinematic loader + live 3D boot for every normal
 *    visit (unless a deep link, skip flag, reduced-motion preference or
 *    editorial/webgl fallback bypasses it),
 *  - renders the immersive Experience behind the translucent loader once
 *    layout settles, then dissolves the HUD into the Prologue on Arrival / Skip,
 *  - falls back to the editorial edition when WebGL is unavailable, motion is
 *    reduced, or the GPU context is lost,
 *  - swaps the favicon to the ceremonial final insignia only after the reveal
 *    (or immediately in the editorial edition, which is inherently revealed).
 */
export default function ExperienceRoot() {
  const hydrated = useExperience((s) => s.hydrated);
  const webglOk = useExperience((s) => s.webglOk);
  const forceEditorial = useExperience((s) => s.forceEditorial);
  const reducedMotion = useExperience((s) => s.reducedMotion);
  const revealed = useExperience((s) => s.revealed);
  const quality = useExperience((s) => s.quality);

  const [bypassLoader, setBypassLoader] = useState(false);
  const [loaderMounted, setLoaderMounted] = useState(true);
  const [loaderLeaving, setLoaderLeaving] = useState(false);

  /* ---- one-time init after mount ---------------------------------- */
  useEffect(() => {
    const st = useExperience.getState();
    st.hydrate();

    const params = new URLSearchParams(window.location.search);
    // URL editorial override is session-only; it must not rewrite stored prefs.
    if (params.get('editorial') === '1') {
      useExperience.setState({ forceEditorial: true });
    }

    // Deep links (?chapter= / ?p=) and ?skipLoader=1 bypass the loader.
    if (
      params.has('chapter') ||
      params.has('p') ||
      params.get('skipLoader') === '1' ||
      params.get('editorial') === '1'
    ) {
      setBypassLoader(true);
    }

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

  /* ---- favicon swap after the reveal ------------------------------ */
  const showEditorial = hydrated && webglOk !== null && (forceEditorial || reducedMotion || webglOk === false);
  useEffect(() => {
    if (!hydrated) return;
    const finalBrand = revealed || showEditorial;
    const href = finalBrand ? '/brand/insignia-final.svg' : '/icon.svg';
    document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]').forEach((link) => {
      if (!link.href.endsWith(href)) link.href = href;
      if (!link.type) link.type = 'image/svg+xml';
    });
  }, [hydrated, revealed, showEditorial]);

  const ready = hydrated && webglOk !== null;
  const showLoader = ready && !showEditorial && !bypassLoader && loaderMounted;

  /* ---- lock page scroll while the loading theatre is on screen ---- */
  useEffect(() => {
    if (!showLoader) return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, [showLoader]);

  const focusMain = () => {
    requestAnimationFrame(() => {
      const main = document.getElementById('main-content');
      if (main) {
        main.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    });
  };

  const handleEnter = ({ sound }: { sound: boolean }) => {
    if (loaderLeaving) return;
    const st = useExperience.getState();
    if (sound) st.establishUplink();
    else st.setSoundOn(false);
    st.setBoot({ bootLeaving: true, bootReady: true, bootProgress: 1 });
    setLoaderLeaving(true);
    window.setTimeout(() => {
      setLoaderMounted(false);
      st.setBoot({ bootActive: false, bootLeaving: false });
      focusMain();
    }, 900);
  };

  const handleSkip = () => {
    const st = useExperience.getState();
    st.setSoundOn(false);
    st.setBoot({ bootActive: false, bootLeaving: false });
    setLoaderLeaving(false);
    setLoaderMounted(false);
    focusMain();
  };

  const handleOpenEditorial = () => {
    setLoaderMounted(false);
    const st = useExperience.getState();
    st.setBoot({ bootActive: false, bootLeaving: false });
    st.setForceEditorial(true);
  };

  const cfg = QUALITY_CONFIG[quality];

  return (
    <>
      {ready ? showEditorial ? <EditorialExperience /> : <Experience /> : null}

      {/* CSS film grain only on tiers without the GPU noise pass */}
      {ready && !showEditorial && cfg.grainOverlay ? <div className="grain-overlay" aria-hidden="true" /> : null}

      {showLoader ? (
        <NexusLoader
          onEnter={handleEnter}
          onSkip={handleSkip}
          onOpenEditorial={handleOpenEditorial}
          leaving={loaderLeaving}
        />
      ) : null}
    </>
  );
}
