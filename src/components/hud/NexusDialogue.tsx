'use client';

import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { CHAPTERS } from '@/data/story';
import { scrollState } from '@/lib/scroll';
import { useExperience } from '@/lib/store';

/** How long (in chapter progress) the final line of a chapter lingers. */
const LAST_LINE_LIFE = 0.2;

function activeLineKey(chapterIndex: number, progress: number): string {
  const chapter = CHAPTERS[chapterIndex];
  if (!chapter || chapter.dialogue.length === 0) return '-1';
  const lines = chapter.dialogue;
  for (let i = 0; i < lines.length; i++) {
    const start = lines[i].at;
    const end = i < lines.length - 1 ? lines[i + 1].at - 0.012 : Math.min(1.01, start + LAST_LINE_LIFE);
    if (progress >= start && progress < end) return String(i);
  }
  return '-1';
}

/**
 * NEXUS speaks through a single subtle caption. Lines appear only inside
 * their progress window and never stack, so the glass stays clean.
 */
export function NexusDialogue() {
  const chapterIndex = useExperience((s) => s.chapterIndex);
  const [lineIndex, setLineIndex] = useState(-1);

  useEffect(() => {
    let raf = 0;
    let last = '';
    const tick = () => {
      const key = activeLineKey(chapterIndex, scrollState.byId[CHAPTERS[chapterIndex]?.id ?? ''] ?? 0);
      if (key !== last) {
        last = key;
        setLineIndex(Number(key));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [chapterIndex]);

  const chapter = CHAPTERS[chapterIndex];
  const line = chapter && lineIndex >= 0 ? chapter.dialogue[lineIndex] : undefined;
  // NEXUS steps back once the real person and real contact take the stage —
  // the floating caption would otherwise sit on top of readable content.
  const dialogueRetired = chapter?.id === 'reveal' || chapter?.id === 'connection';
  const hidden = !line || dialogueRetired;

  return (
    <div className={clsx('nexus-line', hidden && 'is-hidden')} aria-live="polite" aria-atomic="true">
      <span className="nexus-glyph" aria-hidden="true">
        N
      </span>
      <p>
        <span className="nexus-speaker">NEXUS</span>
        {line ? line.text : '\u00A0'}
      </p>
    </div>
  );
}
