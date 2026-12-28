import { CHAPTERS, CHAPTER_IDS } from '@/data/story';

/**
 * High-frequency experience state shared between the DOM scroll layer and the
 * R3F render loop. Kept OUTSIDE React state so scrolling never triggers
 * re-renders. React only hears about coarse events (chapter change, reveal).
 */
export interface ScrollSnapshot {
  /** Active chapter index (0..9). */
  chapterIndex: number;
  /** Sticky-progress of the active chapter, 0..1. */
  progress: number;
  /** Whole-page scroll progress 0..1. */
  global: number;
  /** Section height (px) of the active chapter. */
  sectionHeight: number;
  /** Normalised, smoothed scroll velocity. */
  velocity: number;
  /** Pointer in -1..1 (y up). */
  pointerX: number;
  pointerY: number;
  /** Per-chapter progress keyed by chapter id. */
  byId: Record<string, number>;
  /** Progress through the revelation chapter specifically. */
  truth: number;
  /** True once the layout has been measured. */
  ready: boolean;
}

export const scrollState: ScrollSnapshot = {
  chapterIndex: 0,
  progress: 0,
  global: 0,
  sectionHeight: 1,
  velocity: 0,
  pointerX: 0,
  pointerY: 0,
  byId: Object.fromEntries(CHAPTER_IDS.map((id) => [id, 0])),
  truth: 0,
  ready: false,
};

/** Non-reactive runtime flags for one-time triggers. */
export const scrollRuntime = {
  warpSuppressed: true,
  revealSoundPlayed: false,
  lastChapter: -1,
  lastScrollY: 0,
  lastTime: 0,
  rawVelocity: 0,
  pointerTargetX: 0,
  pointerTargetY: 0,
  prologueAutoStarted: false,
};

export interface ChapterMetrics {
  id: string;
  index: number;
  top: number;
  height: number;
}

export function measureChapterMetrics(): ChapterMetrics[] {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]'));
  const scrollY = window.scrollY;
  const metrics: ChapterMetrics[] = [];
  for (const node of nodes) {
    const id = node.dataset.chapter ?? '';
    const index = CHAPTER_IDS.indexOf(id);
    if (index < 0) continue;
    const rect = node.getBoundingClientRect();
    metrics.push({ id, index, top: rect.top + scrollY, height: Math.max(rect.height, 1) });
  }
  return metrics.sort((a, b) => a.index - b.index);
}

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Compute the active chapter and every chapter's sticky progress from current
 * scroll. A chapter is active while the viewport centre falls inside its
 * section; sticky progress spans the section minus one viewport height.
 */
export function computeScroll(
  metrics: ChapterMetrics[],
  scrollY: number,
  viewportHeight: number,
  pointerX: number,
  pointerY: number,
  velocity: number,
): { chapterIndex: number; changed: boolean; progress: number; global: number; sectionHeight: number } {
  const mid = scrollY + viewportHeight * 0.5;
  let chapterIndex = 0;
  let progress = 0;
  let sectionHeight = 1;

  for (let i = 0; i < metrics.length; i++) {
    const m = metrics[i];
    const pinnedSpan = Math.max(m.height - viewportHeight, 1);
    const p = clamp01((scrollY - m.top) / pinnedSpan);
    scrollState.byId[m.id] = p;
    if (mid >= m.top && mid < m.top + m.height) {
      chapterIndex = m.index;
      progress = p;
      sectionHeight = m.height;
    }
  }

  // If scrolled above the first section or below the last, clamp gracefully.
  const docHeight = Math.max(
    document.documentElement.scrollHeight - viewportHeight,
    1,
  );
  const global = clamp01(scrollY / docHeight);
  const changed = chapterIndex !== scrollState.chapterIndex;
  scrollState.chapterIndex = chapterIndex;
  scrollState.progress = progress;
  scrollState.global = global;
  scrollState.sectionHeight = sectionHeight;
  scrollState.velocity = velocity;
  scrollState.pointerX = pointerX;
  scrollState.pointerY = pointerY;
  scrollState.truth = scrollState.byId.truth ?? 0;
  scrollState.ready = true;

  return { chapterIndex, changed, progress, global, sectionHeight };
}

/** Scroll a chapter's top to the viewport top. */
export function scrollToChapter(chapterIndex: number, smooth = true): boolean {
  const id = CHAPTERS[chapterIndex]?.id;
  if (!id) return false;
  const node = document.querySelector<HTMLElement>(`[data-chapter="${id}"]`);
  if (!node) return false;
  const top = node.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: top + 2, behavior: smooth ? 'smooth' : 'auto' });
  return true;
}

/** Scroll so that a chapter reaches an exact sticky-progress value (0..1). */
export function scrollToChapterProgress(chapterId: string, progress: number, smooth = false): boolean {
  const node = chapterNode(chapterId);
  if (!node) return false;
  const top = node.getBoundingClientRect().top + window.scrollY;
  const span = Math.max(node.offsetHeight - window.innerHeight, 1);
  const clamped = Math.min(1, Math.max(0, progress));
  // keep the viewport centre inside the chapter even for very short sections
  const target = top + span * clamped + (clamped === 0 ? 1 : 0);
  window.scrollTo({ top: target, behavior: smooth ? 'smooth' : 'auto' });
  return true;
}

export function chapterNode(id: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-chapter="${id}"]`);
}
