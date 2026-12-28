'use client';

import type { CSSProperties } from 'react';
import { CHAPTERS } from '@/data/story';

const chapter = CHAPTERS[1];

/** Chapter 01 — the first quiet statement of the universe. */
export function VoidSection() {
  const accent = { '--accent-a': chapter.accent[0], '--accent-b': chapter.accent[1] } as CSSProperties;
  return (
    <div className="chapter-copy" style={accent}>
      <div style={{ maxWidth: '34rem' }}>
        <p className="eyebrow" style={{ color: chapter.accent[0] }}>
          CHAPTER {chapter.number} · THE BEGINNING
        </p>
        <h2 className="chapter-heading">
          The Void <span className="accent">Engine</span>
        </h2>
        <p className="chapter-lede">
          An impossible structure turns in the dark — older than the stars around it, patient as gravity. It was not
          discovered. It was remembered. And now it has noticed you.
        </p>
        <div className="scroll-cue" style={{ marginTop: '1.6rem' }}>
          <span className="scroll-cue-line" />
          Keep scrolling
        </div>
      </div>
    </div>
  );
}
