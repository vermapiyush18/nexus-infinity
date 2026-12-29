'use client';

import type { CSSProperties } from 'react';
import { CHAPTERS } from '@/data/story';
import { useChapterStage } from '@/hooks/useChapterStage';

const chapter = CHAPTERS[1];
const BEATS = ['Light', 'Geometry', 'Time'];

/**
 * Chapter 02 — Birth of the Universe. A prose interlude beside the protostar
 * compressor: plasma, accretion disc and twin polar jets. Clearly framed as
 * speculative fiction.
 */
export function BirthSection() {
  const stage = useChapterStage('birth', [0.22, 0.5, 0.76]);
  const accent = { '--accent-a': chapter.accent[0], '--accent-b': chapter.accent[1] } as CSSProperties;

  return (
    <div className="chapter-copy v2-copy" style={accent}>
      <div style={{ maxWidth: '35rem' }}>
        <p className="eyebrow" style={{ color: chapter.accent[0] }}>
          CHAPTER {chapter.number} · THE BEGINNING
        </p>
        <h2 className="chapter-heading">
          Birth of the <span className="accent">Universe</span>
        </h2>
        <p className="chapter-lede">
          Before the engine, before the vault, before any gate opened — a single point refused to stay still. Light
          folded into geometry, geometry cooled into time, and the corridor of stations took its first breath.
        </p>

        <div className="v2-meta-row" aria-label="Chapter themes">
          {BEATS.map((beat, index) => (
            <span key={beat} className="v2-meta-chip" style={index < stage ? { color: 'var(--cyan)', borderColor: 'rgba(67, 217, 255,0.35)' } : undefined}>
              <i aria-hidden="true" />
              {beat}
            </span>
          ))}
        </div>

        <div className="v2-honesty-note">
          <div>
            <strong>Fiction, clearly marked</strong>
            The Birth of the Universe is a speculative opening image — an original plasma and particle simulation, not
            an astrophysical model. Real study and shipped work begin at the Vault and the Forge.
          </div>
        </div>

        <div className="scroll-cue" style={{ marginTop: '1.5rem' }}>
          <span className="scroll-cue-line" />
          Continue toward the Void Engine
        </div>
      </div>
    </div>
  );
}
