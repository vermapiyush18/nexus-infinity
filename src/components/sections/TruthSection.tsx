'use client';

import type { CSSProperties } from 'react';
import clsx from 'clsx';
import { CHAPTERS } from '@/data/story';
import { useChapterStage } from '@/hooks/useChapterStage';
import { useExperience } from '@/lib/store';
import { IconArrowRight } from '@/components/ui/Icons';

const chapter = CHAPTERS[8];

/** Convergence status thresholds for the five gathered structures. */
const CONVERGENCE = [
  { id: 'engine', label: 'Engine', detail: 'The turning megastructure', at: 0.16 },
  { id: 'core', label: 'Core', detail: 'The awakened neural cage', at: 0.3 },
  { id: 'domains', label: 'Domains', detail: 'The seven gateways', at: 0.44 },
  { id: 'archive', label: 'Archive', detail: 'The Memory Vault', at: 0.58 },
  { id: 'forge', label: 'Forge', detail: "The Creator's Forge", at: 0.72 },
];

const METER_THRESHOLDS = CONVERGENCE.map((item) => item.at);
const CLOSING_THRESHOLD = 0.84;

/**
 * Chapter 08 — THE TRUTH. The convergence chapter. Every earlier station is
 * gathered into one lens; the copy asks who has been witnessing the journey,
 * without naming or showing the creator. The DOM half of the 3D convergence
 * is a live meter that follows the same scroll progress as StationTruth.
 */
export function TruthSection() {
  const stage = useChapterStage('truth', METER_THRESHOLDS);
  const closingStage = useChapterStage('truth', [CLOSING_THRESHOLD]);
  const goToChapter = useExperience((s) => s.goToChapter);
  const accent = { '--accent-a': chapter.accent[0], '--accent-b': chapter.accent[1] } as CSSProperties;

  return (
    <div className="chapter-copy v2-copy truth-copy" style={accent}>
      <div style={{ maxWidth: '36rem' }}>
        <p className="eyebrow" style={{ color: chapter.accent[0] }}>
          CHAPTER {chapter.number} · CONVERGENCE
        </p>
        <h2 className="chapter-heading">
          The <span className="accent">Truth</span>
        </h2>
        <p className="chapter-lede">
          Every station was a question. Every answer pointed to the next. The engine, the mind, the memory, the forge
          and the seven domains were never separate — watch them gather into one lens.
        </p>
      </div>

      <div className="convergence-meter" aria-label="Convergence status">
        <div className="convergence-head">
          <span className="mono-label">CONVERGENCE</span>
          <span className="mono-label convergence-count">{Math.min(stage, CONVERGENCE.length)} / {CONVERGENCE.length} GATHERED</span>
        </div>
        <ul className="convergence-list">
          {CONVERGENCE.map((item, index) => {
            const gathered = index < stage;
            return (
              <li key={item.id} className={clsx('convergence-item', gathered && 'is-gathered')}>
                <span className="convergence-dot" aria-hidden="true" />
                <span className="convergence-text">
                  <strong>{item.label}</strong>
                  <small>{item.detail}</small>
                </span>
                <span className="convergence-state">{gathered ? 'GATHERED' : 'DRIFTING'}</span>
              </li>
            );
          })}
        </ul>
        <div className="convergence-bar" aria-hidden="true">
          <span style={{ width: `${(Math.min(stage, CONVERGENCE.length) / CONVERGENCE.length) * 100}%` }} />
        </div>
      </div>

      <div className={clsx('truth-closing', closingStage >= 1 && 'is-on')}>
        <p>One question remains. The universe is about to answer it.</p>
        <button type="button" className="btn btn-primary truth-cta" disabled={closingStage < 1} onClick={() => goToChapter(9)}>
          Descend to the Creator Reveal
          <IconArrowRight size={13} />
        </button>
      </div>
    </div>
  );
}
