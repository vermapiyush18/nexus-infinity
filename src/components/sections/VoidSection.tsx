'use client';

import type { CSSProperties } from 'react';
import { CHAPTERS } from '@/data/story';

const chapter = CHAPTERS[2];

/** Chapter 03 — Void Engine. The first megastructure on the Meridian. */
export function VoidSection() {
  const accent = { '--accent-a': chapter.accent[0], '--accent-b': chapter.accent[1] } as CSSProperties;
  return (
    <div className="chapter-copy v2-copy" style={accent}>
      <div style={{ maxWidth: '34rem' }}>
        <p className="eyebrow" style={{ color: chapter.accent[0] }}>
          CHAPTER {chapter.number} · THE ENGINE
        </p>
        <h2 className="chapter-heading">
          The Void <span className="accent">Engine</span>
        </h2>
        <p className="chapter-lede">
          An impossible structure turns in the dark — older than the stars around it, patient as gravity. Three
          gyroscopic rings counter-rotate around a singularity it was never meant to explain. It was not discovered. It
          was remembered.
        </p>

        <div className="v2-meta-row">
          <span className="v2-meta-chip">
            <i aria-hidden="true" />
            Authored GLB · void-engine.glb
          </span>
          <span className="v2-meta-chip">
            <i aria-hidden="true" />
            Singularity shader
          </span>
        </div>

        <div className="v2-honesty-note">
          <div>
            <strong>The Void Engine is fiction</strong>
            It is an original procedural 3D artwork — not a claim about any real machine, energy source or technology.
          </div>
        </div>

        <div className="scroll-cue" style={{ marginTop: '1.5rem' }}>
          <span className="scroll-cue-line" />
          Keep scrolling
        </div>
      </div>
    </div>
  );
}
