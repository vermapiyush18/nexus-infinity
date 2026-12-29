'use client';

import { PROJECTS } from '@/data/projects';
import { PROFILE } from '@/data/profile';

/**
 * NEXUS INFINITY 3.0 — THE INFINITE ODYSSEY: five-stage loading task engine.
 *
 * Every percentage point comes from a real promise resolving. There is no
 * artificial timer, no fake progress loop and no dead end: each task has a
 * timeout and a failure is recorded while the rest of the boot continues.
 *
 *  01 UNKNOWN    environment probe + visit state
 *  02 SIGNAL     web fonts, audio capability, model manifest
 *  03 CORE       selected portrait decode, VEYRA imagery, surface maps, audio + tiers
 *  04 ASSEMBLY   authored GLB fetch + parse, intro layout settle
 *  05 ARRIVAL    commit visit session, final frame settle
 */

export type LoaderStageId = 'unknown' | 'signal' | 'core' | 'assembly' | 'arrival';

export interface LoaderStage {
  id: LoaderStageId;
  index: number;
  name: string;
  caption: string;
}

export const LOADER_STAGES: LoaderStage[] = [
  { id: 'unknown', index: 1, name: 'UNKNOWN', caption: 'Probing the environment' },
  { id: 'signal', index: 2, name: 'SIGNAL', caption: 'Locking carriers' },
  { id: 'core', index: 3, name: 'CORE', caption: 'Igniting the core' },
  { id: 'assembly', index: 4, name: 'ASSEMBLY', caption: 'Assembling the world' },
  { id: 'arrival', index: 5, name: 'ARRIVAL', caption: 'The Odyssey is open' },
];

export interface LoaderFailure {
  stage: LoaderStageId;
  task: string;
  message: string;
}

export interface LoaderSnapshot {
  stageIndex: number;
  progress: number;
  taskLabel: string;
  done: number;
  total: number;
  returning: boolean;
  failures: LoaderFailure[];
  ready: boolean;
}

export interface LoaderResult {
  returning: boolean;
  visitedBefore: boolean;
  failures: LoaderFailure[];
}

export interface LoaderRunOptions {
  onUpdate: (snapshot: LoaderSnapshot) => void;
  /** Optional: abort before starting (component unmount / skip). */
  isCancelled?: () => boolean;
}

const SESSION_KEY = 'nexus-infinity:session:v3';

/** Read the persisted visit session (never throws). */
export function readVisitState(): { returning: boolean; visits: number } {
  if (typeof window === 'undefined') return { returning: false, visits: 0 };
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return { returning: false, visits: 0 };
    const parsed = JSON.parse(raw) as { visits?: unknown };
    const visits = typeof parsed.visits === 'number' && parsed.visits > 0 ? Math.floor(parsed.visits) : 1;
    return { returning: true, visits };
  } catch {
    return { returning: false, visits: 0 };
  }
}

function commitVisitSession(): { returning: boolean; visits: number } {
  const previous = readVisitState();
  const next = { visits: previous.visits + 1, lastVisit: new Date().toISOString(), version: 3 };
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
  } catch {
    /* storage can be unavailable in private mode; the visit still works */
  }
  return { returning: previous.returning, visits: next.visits };
}

function timeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const id = window.setTimeout(() => reject(new Error(`${label} timed out after ${Math.round(ms / 1000)}s`)), ms);
    promise.then(
      (value) => {
        window.clearTimeout(id);
        resolve(value);
      },
      (error: unknown) => {
        window.clearTimeout(id);
        reject(error instanceof Error ? error : new Error(`${label} failed`));
      },
    );
  });
}

function decodeImage(src: string, label: string): Promise<HTMLImageElement> {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const finish = () => {
        if (img.naturalWidth > 0 && img.naturalHeight > 0) resolve(img);
        else reject(new Error(`${label} decoded with no pixels`));
      };
      if (typeof img.decode === 'function') img.decode().then(finish, finish);
      else finish();
    };
    img.onerror = () => reject(new Error(`${label} could not be fetched`));
    img.src = src;
  });
}

interface TaskDef {
  stage: LoaderStageId;
  label: string;
  run: (ctx: { setReturning: (v: boolean) => void }) => Promise<void>;
  timeoutMs?: number;
}

const FEATURED_IMAGES = PROJECTS.flatMap((p) => p.media)
  .filter((m): m is typeof m & { src: string } => m.type === 'image' && Boolean(m.src))
  .slice(0, 2)
  .map((m) => ({ src: m.src, alt: m.alt }));

const TASKS: TaskDef[] = [
  /* ---------------- 01 · UNKNOWN ---------------- */
  {
    stage: 'unknown',
    label: 'Probing render environment',
    timeoutMs: 8000,
    run: async () => {
      // Wait for two frames so first paint + layout are genuinely settled.
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      });
      if (typeof window.matchMedia !== 'function') throw new Error('Media query API unavailable');
      // Real capability probe: can this browser allocate a WebGL context at all?
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) throw new Error('WebGL context unavailable');
      const lose = (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context');
      lose?.loseContext();
    },
  },
  {
    stage: 'unknown',
    label: 'Reading visit session',
    timeoutMs: 4000,
    run: async ({ setReturning }) => {
      const state = readVisitState();
      setReturning(state.returning);
    },
  },

  /* ---------------- 02 · SIGNAL ---------------- */
  {
    stage: 'signal',
    label: 'Loading display fonts',
    timeoutMs: 12000,
    run: async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
    },
  },
  {
    stage: 'signal',
    label: 'Checking audio engine capability',
    timeoutMs: 4000,
    run: async () => {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) throw new Error('Web Audio API unavailable in this browser');
    },
  },
  {
    stage: 'signal',
    label: 'Validating signal manifest',
    timeoutMs: 10000,
    run: async () => {
      const response = await fetch('/models/manifest.json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`Manifest request failed (${response.status})`);
      const manifest = (await response.json()) as { models?: Array<{ key?: string; url?: string }> };
      if (!Array.isArray(manifest.models) || manifest.models.length < 12) {
        throw new Error('Manifest is missing authored models');
      }
    },
  },

  /* ---------------- 03 · CORE ---------------- */
  {
    stage: 'core',
    label: 'Decoding selected portrait',
    timeoutMs: 12000,
    run: async () => {
      const photo = PROFILE.photos.selected;
      const img = await decodeImage(photo.src, 'Selected portrait');
      if (img.naturalWidth !== photo.width || img.naturalHeight !== photo.height) {
        // The file is untouched; a mismatch means a different asset was served.
        throw new Error(`Unexpected portrait dimensions ${img.naturalWidth}×${img.naturalHeight}`);
      }
    },
  },
  {
    stage: 'core',
    label: 'Preloading VEYRA STUDIO imagery',
    timeoutMs: 15000,
    run: async () => {
      const results = await Promise.allSettled(
        FEATURED_IMAGES.map((item) => decodeImage(item.src, `Image ${item.src}`)),
      );
      if (results.length > 0 && results.every((r) => r.status === 'rejected')) {
        throw new Error('No featured project imagery could be decoded');
      }
    },
  },
  {
    stage: 'core',
    label: 'Checking procedural texture cache',
    timeoutMs: 12000,
    run: async () => {
      const assets = await import('@/lib/assets');
      const maps = await assets.loadHullMaps();
      if (!maps.normal || !maps.rough) throw new Error('Surface maps failed to initialise');
    },
  },
  {
    stage: 'core',
    label: 'Warming audio engine and render tiers',
    timeoutMs: 8000,
    run: async () => {
      const audio = await import('@/lib/audio/AudioEngine');
      if (!audio.MOODS || !audio.MOODS.signal || !audio.MOODS.truth) {
        throw new Error('Audio moods missing');
      }
      const quality = await import('@/lib/quality');
      if (!quality.QUALITY_CONFIG.high || !quality.QUALITY_CONFIG.performance) {
        throw new Error('Quality tiers missing');
      }
    },
  },

  /* ---------------- 04 · ASSEMBLY ---------------- */
  {
    stage: 'assembly',
    label: 'Fetching and parsing authored 3D assets',
    timeoutMs: 30000,
    run: async () => {
      const assets = await import('@/lib/assets');
      await assets.preloadAllModels();
    },
  },
  {
    stage: 'assembly',
    label: 'Settling the eleven-station corridor',
    timeoutMs: 8000,
    run: async () => {
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      });
      void document.documentElement.offsetHeight; // force a real layout pass
    },
  },

  /* ---------------- 05 · ARRIVAL ---------------- */
  {
    stage: 'arrival',
    label: 'Committing visit session',
    timeoutMs: 4000,
    run: async ({ setReturning }) => {
      const state = commitVisitSession();
      // Reflect the *pre-commit* returning status in the UI (this visit may reset it).
      setReturning(state.returning);
    },
  },
  {
    stage: 'arrival',
    label: 'Settling final frame',
    timeoutMs: 8000,
    run: async () => {
      if (document.readyState !== 'complete') {
        await new Promise<void>((resolve) => {
          window.addEventListener('load', () => resolve(), { once: true });
        });
      }
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      });
      void document.documentElement.offsetHeight;
    },
  },
];

export const LOADER_TASK_COUNT = TASKS.length;

function stageIdToIndex(id: LoaderStageId): number {
  return LOADER_STAGES.findIndex((s) => s.id === id);
}

/**
 * Execute all loader stages sequentially, each task weighted equally and
 * reported the moment it genuinely settles.
 */
export async function runLoaderTasks({ onUpdate, isCancelled }: LoaderRunOptions): Promise<LoaderResult> {
  const total = TASKS.length;
  let done = 0;
  let returning = readVisitState().returning;
  const failures: LoaderFailure[] = [];
  let currentStage: LoaderStageId = 'unknown';

  const emit = (label: string, ready: boolean) => {
    onUpdate({
      stageIndex: stageIdToIndex(currentStage),
      progress: done / total,
      taskLabel: label,
      done,
      total,
      returning,
      failures: [...failures],
      ready,
    });
  };

  // Initial honest snapshot: nothing completed yet.
  emit(TASKS[0]?.label ?? 'Starting', false);

  for (let i = 0; i < TASKS.length; i++) {
    if (isCancelled?.()) break;
    const task = TASKS[i];
    currentStage = task.stage;
    emit(task.label, false);
    try {
      await timeout(
        task.run({
          setReturning: (v) => {
            returning = v;
          },
        }),
        task.timeoutMs ?? 15000,
        task.label,
      );
    } catch (error) {
      failures.push({
        stage: task.stage,
        task: task.label,
        message: error instanceof Error ? error.message : 'Unknown failure',
      });
    }
    done += 1;
    if (isCancelled?.()) break;
    // Emit right after the real task settles.
    const nextLabel = TASKS[i + 1]?.label ?? 'Ready';
    const nextStage = TASKS[i + 1]?.stage ?? 'arrival';
    currentStage = nextStage;
    onUpdate({
      stageIndex: stageIdToIndex(nextStage),
      progress: done / total,
      taskLabel: nextLabel,
      done,
      total,
      returning,
      failures: [...failures],
      ready: done === total,
    });
  }

  return { returning, visitedBefore: returning, failures };
}

/** Small helper for the loader UI to describe a task count. */
export function formatLoaderStage(stageIndex: number): LoaderStage {
  return LOADER_STAGES[Math.min(Math.max(stageIndex, 0), LOADER_STAGES.length - 1)];
}
