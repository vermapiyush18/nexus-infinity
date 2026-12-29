'use client';

import { useEffect } from 'react';
import { useExperience, selectScrollLocked } from '@/lib/store';
import {
  clamp01,
  computeScroll,
  measureChapterMetrics,
  scrollRuntime,
  scrollState,
  scrollToChapter,
  scrollToChapterProgress,
  smoothstep,
  type ChapterMetrics,
} from '@/lib/scroll';
import { audio, moodForScene } from '@/lib/audio/AudioEngine';
import { CHAPTERS, REVELATION } from '@/data/story';
import { chapterIndexById } from '@/data/story';

const SCROLL_KEYS = new Set([
  'ArrowDown',
  'ArrowUp',
  'PageDown',
  'PageUp',
  'Home',
  'End',
  ' ',
  'Spacebar',
]);

/** 1 → normal ambient; 0 → hushed. Ducks around the reveal's silent beat. */
function revealDuck(p: number): number {
  const dip = smoothstep(0.28, 0.35, p) * (1 - smoothstep(0.42, 0.5, p));
  return 1 - dip * 0.72;
}

/**
 * Drives the whole experience timeline outside React:
 *  - measures chapter sections,
 *  - converts scroll + pointer into shared scrollState every frame,
 *  - handles chapter transitions, identity reveal thresholds and audio cues,
 *  - runs the Cinematic Tour autopilot (yields to any manual input),
 *  - applies URL deep-links (`?chapter=` & `?p=`).
 */
export function useScrollDirector(): void {
  useEffect(() => {
    const state = () => useExperience.getState();
    let metrics: ChapterMetrics[] = [];
    let raf = 0;
    let disposed = false;
    let lastTime = performance.now();
    let lastY = window.scrollY;
    let lastChapter = -1;
    let smoothVel = 0;
    let measureRaf = 0;
    let lastDuck = -1;
    let lastMoodKey = '';
    const cues = { monogram: false, wave: false, name: false };

    const measure = () => {
      const next = measureChapterMetrics();
      if (next.length > 0) metrics = next;
    };

    const scheduleMeasure = () => {
      if (measureRaf) cancelAnimationFrame(measureRaf);
      measureRaf = requestAnimationFrame(() => {
        measureRaf = 0;
        measure();
      });
    };

    const releaseAutopilotIfOn = () => {
      if (state().autopilot) state().setAutopilot(false);
    };
    const onWheel = () => releaseAutopilotIfOn();
    const onTouchStart = () => releaseAutopilotIfOn();
    const onKeyScroll = (e: KeyboardEvent) => {
      if (SCROLL_KEYS.has(e.key)) releaseAutopilotIfOn();
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      scrollRuntime.pointerTargetX = (e.clientX / window.innerWidth) * 2 - 1;
      scrollRuntime.pointerTargetY = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    const onBlur = () => {
      scrollRuntime.pointerTargetX = 0;
      scrollRuntime.pointerTargetY = 0;
    };

    /* -------- deep links: ?chapter=truth&p=0.7 ---------------------- */
    const applyDeepLink = () => {
      measure();
      const params = new URLSearchParams(window.location.search);
      const raw = params.get('chapter');
      if (!raw) return;
      let index: number;
      if (/^\d+$/.test(raw.trim())) {
        // Numeric deep links map directly onto section indices: 0 = Prologue,
        // 1..10 = Chapters 01..10 (e.g. 8 = The Truth, 9 = Creator Reveal,
        // 10 = Next Connection).
        index = Number(raw.trim());
      } else {
        // Chapter ids plus legacy aliases (core, human, next-signal).
        index = chapterIndexById(raw);
      }
      index = Math.min(Math.max(index, 0), CHAPTERS.length - 1);
      const chapter = CHAPTERS[index];
      if (!chapter) return;
      const target = scrollToChapter(index, false);
      if (target) {
        const pRaw = params.get('p');
        if (pRaw !== null) {
          const p = clamp01(Number(pRaw));
          if (!Number.isNaN(p)) {
            scrollToChapterProgress(chapter.id, p, false);
            // allow layout to settle, then apply again for exactness
            requestAnimationFrame(() => scrollToChapterProgress(chapter.id, p, false));
          }
        }
      }
    };

    /* -------- main loop --------------------------------------------- */
    const tick = () => {
      if (disposed) return;
      raf = requestAnimationFrame(tick);

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const s = state();

      // Smooth pointer parallax
      const pa = 1 - Math.exp(-3.2 * dt);
      scrollState.pointerX += (scrollRuntime.pointerTargetX - scrollState.pointerX) * pa;
      scrollState.pointerY += (scrollRuntime.pointerTargetY - scrollState.pointerY) * pa;

      // Autopilot: progressively scroll the story unless something holds it
      if (s.autopilot && !selectScrollLocked(s)) {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        const y = window.scrollY;
        if (y >= max - 2) {
          s.setAutopilot(false);
        } else {
          const speed = window.innerHeight * 0.13 * dt;
          window.scrollBy(0, Math.min(speed, max - y));
        }
      }

      // Scroll snapshot
      const y = window.scrollY;
      const rawVel = (y - lastY) / Math.max(dt, 0.001);
      lastY = y;
      smoothVel += (rawVel - smoothVel) * (1 - Math.exp(-5 * dt));
      if (metrics.length === 0) measure();
      const res = computeScroll(
        metrics,
        y,
        window.innerHeight,
        scrollState.pointerX,
        scrollState.pointerY,
        smoothVel / Math.max(window.innerHeight, 1),
      );

      if (res.chapterIndex !== lastChapter) {
        const changedByScroll = lastChapter !== -1;
        lastChapter = res.chapterIndex;
        if (changedByScroll || res.chapterIndex !== s.chapterIndex) {
          s.enterChapter(res.chapterIndex);
        }
        if (res.chapterIndex === 0) scrollRuntime.warpSuppressed = false;
      }

      // Chapter 09 — Creator Reveal choreography cues (index 9; The Truth is 8)
      const truth = clamp01(scrollState.byId.reveal ?? scrollState.reveal ?? 0);
      if (truth >= REVELATION.beats.nameStart && !state().revealed) {
        state().markRevealed();
      }
      if (!cues.monogram && truth >= REVELATION.beats.monogramStart) {
        cues.monogram = true;
        audio.play('reveal');
      }
      if (!cues.wave && truth >= REVELATION.beats.wave) {
        cues.wave = true;
        audio.play('surge');
      }
      if (!cues.name && truth >= REVELATION.beats.nameStart) {
        cues.name = true;
        audio.play('boom');
        window.setTimeout(() => audio.play('chime'), 420);
      }
      if (truth < 0.2 && (cues.monogram || cues.wave || cues.name)) {
        cues.monogram = false;
        cues.wave = false;
        cues.name = false;
      }

      // Audio mood + ducking
      const cur = state();
      if (cur.soundOn) {
        const chapterScene = CHAPTERS[Math.min(Math.max(cur.chapterIndex, 0), CHAPTERS.length - 1)]?.scene ?? 'signal';
        const scene = cur.activeDomain ?? chapterScene;
        const moodKey = `${scene}:${cur.revealed ? 'r' : 'n'}`;
        if (moodKey !== lastMoodKey) {
          lastMoodKey = moodKey;
          audio.setMood(moodForScene(scene, cur.revealed));
        }
        const duck = scene === 'revelation' || chapterScene === 'revelation' ? revealDuck(truth) : 1;
        if (Math.abs(duck - lastDuck) > 0.02) {
          lastDuck = duck;
          audio.setDuck(duck, 0.45);
        }
      }
    };

    /* -------- wiring ------------------------------------------------ */
    measure();
    // Re-measure after fonts load & on every resize; layout heights are vh-based.
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) measure();
      });
    }
    window.addEventListener('resize', scheduleMeasure);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('keydown', onKeyScroll);
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('blur', onBlur);
    window.addEventListener('load', scheduleMeasure);
    document.addEventListener('visibilitychange', () => {
      lastTime = performance.now();
      lastY = window.scrollY;
    });

    // Deep link after first paint so layout metrics are final.
    const linkRaf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!disposed) applyDeepLink();
        measure();
      });
    });
    raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(linkRaf);
      if (measureRaf) cancelAnimationFrame(measureRaf);
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('keydown', onKeyScroll);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('load', scheduleMeasure);
    };
  }, []);

  // Scroll lock while an overlay is open.
  useEffect(() => {
    const apply = (locked: boolean) => {
      const html = document.documentElement;
      const body = document.body;
      if (locked) {
        html.style.overflow = 'hidden';
        body.style.overflow = 'hidden';
      } else {
        html.style.overflow = '';
        body.style.overflow = '';
      }
    };
    apply(selectScrollLocked(useExperience.getState()));
    return useExperience.subscribe((s, prev) => {
      const nowLocked = selectScrollLocked(s);
      const wasLocked = selectScrollLocked(prev);
      if (nowLocked !== wasLocked) apply(nowLocked);
    });
  }, []);

  // Reflect reduced-motion preference for CSS hooks.
  useEffect(() => {
    const apply = (v: boolean) => {
      document.documentElement.dataset.reducedMotion = v ? 'true' : 'false';
    };
    apply(useExperience.getState().reducedMotion);
    return useExperience.subscribe((s, prev) => {
      if (s.reducedMotion !== prev.reducedMotion) apply(s.reducedMotion);
    });
  }, []);
}
