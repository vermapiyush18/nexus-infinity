'use client';

import { create } from 'zustand';
import { CHAPTERS, chapterIndexById } from '@/data/story';
import { DOMAINS, DOMAIN_BY_ID } from '@/data/domains';
import { audio } from '@/lib/audio/AudioEngine';
import { scrollToChapter, scrollToChapterProgress } from '@/lib/scroll';
import type { DomainId, QualityTier } from '@/types';

export const PREFS_KEY = 'nexus-infinity:prefs:v1';

interface WarpState {
  id: number;
  color: string;
  kind: 'chapter' | 'domain' | 'return';
}

export interface ExperienceState {
  /* runtime */
  hydrated: boolean;
  webglOk: boolean | null;
  quality: QualityTier;
  soundOn: boolean;
  volume: number;
  uplink: boolean;
  autopilot: boolean;
  reducedMotion: boolean;
  systemReducedMotion: boolean;
  forceEditorial: boolean;
  /* navigation */
  chapterIndex: number;
  revealed: boolean;
  /* cinematic 3D boot (shared with the persistent canvas) */
  bootActive: boolean;
  bootStage: number;
  bootProgress: number;
  bootReady: boolean;
  bootLeaving: boolean;
  /* interaction */
  prologueSkipped: boolean;
  activeDomain: DomainId | null;
  activeProjectId: string | null;
  activeMemoryId: string | null;
  worldMapOpen: boolean;
  coreConcept: number;
  gateActive: boolean;
  activeFuturePortal: string | null;
  warp: WarpState;
  /* actions */
  hydrate: () => void;
  setWebglOk: (ok: boolean) => void;
  setQuality: (q: QualityTier) => void;
  setSoundOn: (on: boolean) => void;
  setVolume: (v: number) => void;
  establishUplink: () => void;
  setAutopilot: (on: boolean) => void;
  setReducedMotion: (v: boolean) => void;
  setSystemReducedMotion: (v: boolean) => void;
  setForceEditorial: (v: boolean) => void;
  enterChapter: (index: number) => void;
  goToChapter: (index: number, opts?: { smooth?: boolean }) => void;
  skipPrologue: () => void;
  markRevealed: () => void;
  setBoot: (
    patch: Partial<Pick<ExperienceState, 'bootActive' | 'bootStage' | 'bootProgress' | 'bootReady' | 'bootLeaving'>>,
  ) => void;
  activateGate: () => void;
  setCoreConcept: (index: number) => void;
  enterDomain: (id: DomainId) => void;
  exitDomain: () => void;
  stepDomain: (dir: 1 | -1) => void;
  openProject: (id: string) => void;
  closeProject: () => void;
  openMemory: (id: string) => void;
  closeMemory: () => void;
  setWorldMap: (open: boolean) => void;
  setFuturePortal: (id: string | null) => void;
  triggerWarp: (color: string, kind: WarpState['kind']) => void;
}

function readPrefs(): Partial<Pick<ExperienceState, 'quality' | 'soundOn' | 'volume' | 'reducedMotion' | 'forceEditorial'>> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Partial<Pick<ExperienceState, 'quality' | 'soundOn' | 'volume' | 'reducedMotion' | 'forceEditorial'>> = {};
    if (parsed.quality === 'high' || parsed.quality === 'balanced' || parsed.quality === 'performance') out.quality = parsed.quality;
    if (typeof parsed.soundOn === 'boolean') out.soundOn = parsed.soundOn;
    if (typeof parsed.volume === 'number' && parsed.volume >= 0 && parsed.volume <= 1) out.volume = parsed.volume;
    if (typeof parsed.reducedMotion === 'boolean') out.reducedMotion = parsed.reducedMotion;
    if (typeof parsed.forceEditorial === 'boolean') out.forceEditorial = parsed.forceEditorial;
    return out;
  } catch {
    return {};
  }
}

function writePrefs(state: ExperienceState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        quality: state.quality,
        soundOn: state.soundOn,
        volume: state.volume,
        reducedMotion: state.reducedMotion,
        forceEditorial: state.forceEditorial,
      }),
    );
  } catch {
    /* storage may be unavailable */
  }
}

function safePlay(name: Parameters<typeof audio.play>[0]): void {
  try {
    audio.play(name);
  } catch {
    /* audio must never break interaction */
  }
}

export const useExperience = create<ExperienceState>((set, get) => ({
  hydrated: false,
  webglOk: null,
  quality: 'high',
  soundOn: false,
  volume: 0.72,
  uplink: false,
  autopilot: false,
  reducedMotion: false,
  systemReducedMotion: false,
  forceEditorial: false,
  chapterIndex: 0,
  revealed: false,
  bootActive: false,
  bootStage: 0,
  bootProgress: 0,
  bootReady: false,
  bootLeaving: false,
  prologueSkipped: false,
  activeDomain: null,
  activeProjectId: null,
  activeMemoryId: null,
  worldMapOpen: false,
  coreConcept: 0,
  gateActive: false,
  activeFuturePortal: null,
  warp: { id: 0, color: '#43D9FF', kind: 'chapter' },

  hydrate: () => {
    const prefs = readPrefs();
    set({ ...prefs, hydrated: true });
  },

  setWebglOk: (ok) => set({ webglOk: ok }),

  setQuality: (q) => {
    set({ quality: q });
    writePrefs(get());
    safePlay('click');
  },

  setSoundOn: (on) => {
    if (on) {
      audio.init();
      audio.setEnabled(true);
      void audio.resume();
    } else {
      audio.setEnabled(false);
    }
    set({ soundOn: on, uplink: on ? true : get().uplink });
    writePrefs(get());
  },

  setVolume: (v) => {
    const vol = Math.min(1, Math.max(0, v));
    audio.setVolume(vol);
    set({ volume: vol });
    writePrefs(get());
  },

  establishUplink: () => {
    audio.init();
    audio.setEnabled(true);
    void audio.resume();
    set({ uplink: true, soundOn: true });
    writePrefs(get());
    safePlay('chime');
  },

  setAutopilot: (on) => {
    if (on) {
      safePlay('click');
      if (get().autopilot) return;
      set({ autopilot: true });
    } else {
      set({ autopilot: false });
    }
  },

  setReducedMotion: (v) => {
    set({ reducedMotion: v });
    writePrefs(get());
  },

  setSystemReducedMotion: (v) => {
    set((s) => ({
      systemReducedMotion: v,
      reducedMotion: s.hydrated ? s.reducedMotion : v,
    }));
  },

  setForceEditorial: (v) => {
    set({ forceEditorial: v });
    writePrefs(get());
  },

  enterChapter: (index) => {
    const s = get();
    if (index === s.chapterIndex) return;
    const clamped = Math.min(Math.max(index, 0), CHAPTERS.length - 1);
    // Moving through the experience updates world state. There is no warp or
    // blackout on chapter change: the camera simply keeps flying along the
    // Meridian spline, so chapters flow into one another physically.
    const next: Partial<ExperienceState> = {
      chapterIndex: clamped,
      gateActive: clamped === 4 ? s.gateActive : false,
      activeFuturePortal: null,
      autopilot: s.autopilot && clamped >= 0 ? s.autopilot : false,
    };
    // Chapter 10 (connection) sits after the Creator Reveal (Chapter 09, index
    // 9); leaping straight to Chapter 10 counts as having crossed the identity
    // threshold. Chapter 08 · The Truth (index 8) never reveals the creator.
    if (clamped >= 10) {
      next.revealed = true;
      next.prologueSkipped = true;
    }
    if (clamped > 0) next.prologueSkipped = true;
    set(next);
  },

  goToChapter: (index, opts) => {
    const s = get();
    s.setWorldMap(false);
    s.closeProject();
    s.closeMemory();
    if (s.activeDomain) s.exitDomain();
    const reduced = s.reducedMotion || s.systemReducedMotion;
    const smooth = opts?.smooth ?? !reduced;
    // If a previous overlay was open, wait a tick so the scroll lock is released.
    window.setTimeout(() => {
      scrollToChapter(Math.min(Math.max(index, 0), CHAPTERS.length - 1), smooth);
    }, 30);
  },

  skipPrologue: () => {
    set({ prologueSkipped: true });
    get().goToChapter(1, { smooth: true });
  },

  markRevealed: () => {
    if (get().revealed) return;
    set({ revealed: true });
  },

  setBoot: (patch) => set(patch),

  activateGate: () => {
    if (get().gateActive) return;
    set({ gateActive: true });
    safePlay('activate');
  },

  setCoreConcept: (index) => {
    if (get().coreConcept === index) return;
    set({ coreConcept: index });
    safePlay('click');
  },

  enterDomain: (id) => {
    const domain = DOMAIN_BY_ID[id];
    if (!domain) return;
    safePlay('chime');
    set({ activeDomain: id, activeProjectId: null, activeMemoryId: null });
    get().triggerWarp(domain.palette.primary, 'domain');
  },

  exitDomain: () => {
    const id = get().activeDomain;
    if (!id) return;
    set({ activeDomain: null });
    safePlay('close');
    get().triggerWarp(DOMAINS[0].palette.secondary, 'return');
  },

  stepDomain: (dir) => {
    const id = get().activeDomain;
    if (!id) return;
    const i = DOMAINS.findIndex((d) => d.id === id);
    const next = DOMAINS[(i + dir + DOMAINS.length) % DOMAINS.length];
    // switcher keeps focus on the dossier; no warp audio double-trigger
    set({ activeDomain: next.id });
    get().triggerWarp(next.palette.primary, 'domain');
  },

  openProject: (id) => {
    safePlay('open');
    set({ activeProjectId: id });
  },
  closeProject: () => {
    if (!get().activeProjectId) return;
    safePlay('close');
    set({ activeProjectId: null });
  },

  openMemory: (id) => {
    safePlay('open');
    set({ activeMemoryId: id });
  },
  closeMemory: () => {
    if (!get().activeMemoryId) return;
    safePlay('close');
    set({ activeMemoryId: null });
  },

  setWorldMap: (open) => {
    const s = get();
    if (open) {
      s.closeProject();
      s.closeMemory();
      safePlay('open');
    } else if (s.worldMapOpen) {
      safePlay('close');
    }
    set({ worldMapOpen: open });
  },

  setFuturePortal: (id) => {
    if (get().activeFuturePortal === id) return;
    if (id) safePlay('click');
    set({ activeFuturePortal: id });
  },

  triggerWarp: (color, kind) => {
    set((s) => ({ warp: { id: s.warp.id + 1, color, kind } }));
    if (get().soundOn) safePlay(kind === 'domain' ? 'portal' : 'warp');
  },
}));

/* Convenience selectors */
export const selectScrollLocked = (s: ExperienceState): boolean =>
  Boolean(s.activeProjectId || s.activeMemoryId || s.activeDomain || s.worldMapOpen);

export function chapterById(id: string) {
  return CHAPTERS[chapterIndexById(id)] ?? CHAPTERS[0];
}

export { scrollToChapterProgress };
