'use client';

import type { CSSProperties } from 'react';
import clsx from 'clsx';
import { CHAPTERS } from '@/data/story';
import { useExperience } from '@/lib/store';

/** Desktop chapter rail — eleven nodes (PROLOGUE + Chapters 01–10). */
export function ChapterRail() {
  const chapterIndex = useExperience((s) => s.chapterIndex);
  const revealed = useExperience((s) => s.revealed);
  const goToChapter = useExperience((s) => s.goToChapter);

  return (
    <nav className="chapter-rail" aria-label="Chapters">
      {CHAPTERS.map((c, i) => {
        const active = i === chapterIndex;
        const done = i < chapterIndex;
        const locked = !revealed && i > 9;
        return (
          <button
            key={c.id}
            type="button"
            className={clsx('rail-item', active && 'is-active', done && 'is-done', locked && 'is-locked')}
            style={{ '--rail-accent': c.accent[0] } as CSSProperties}
            onClick={() => {
              if (!locked) goToChapter(i);
            }}
            disabled={locked}
            aria-label={`${c.number === 'PROLOGUE' ? 'Prologue' : `Chapter ${c.number}`}: ${c.title}${locked ? ' (locked until the Creator Reveal)' : ''}`}
            aria-current={active ? 'step' : undefined}
          >
            <span className="rail-label">
              {c.number} · {c.shortTitle}
            </span>
            <span className="rail-dot" />
          </button>
        );
      })}
    </nav>
  );
}

/** Compact bottom rail for tablet / mobile viewports. */
export function MobileRail() {
  const chapterIndex = useExperience((s) => s.chapterIndex);
  const revealed = useExperience((s) => s.revealed);
  const goToChapter = useExperience((s) => s.goToChapter);

  return (
    <nav className="mobile-rail" aria-label="Chapters">
      {CHAPTERS.map((c, i) => {
        const active = i === chapterIndex;
        const done = i < chapterIndex;
        return (
          <button
            key={c.id}
            type="button"
            className={clsx(active && 'is-active', done && 'is-done', !revealed && i > 9 && 'is-locked')}
            style={{ '--rail-accent': c.accent[0] } as CSSProperties}
            onClick={() => {
              if (revealed || i <= 9) goToChapter(i);
            }}
            disabled={!revealed && i > 9}
            aria-label={`${c.number === 'PROLOGUE' ? 'Prologue' : `Chapter ${c.number}`}: ${c.title}${!revealed && i > 9 ? ' (locked until the Creator Reveal)' : ''}`}
            aria-current={active ? 'step' : undefined}
          >
            <i />
          </button>
        );
      })}
    </nav>
  );
}
