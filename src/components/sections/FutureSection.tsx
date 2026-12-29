'use client';

import type { CSSProperties } from 'react';
import clsx from 'clsx';
import { CHAPTERS, FUTURE_AMBITIONS } from '@/data/story';
import { useExperience } from '@/lib/store';
import { IconLock } from '@/components/ui/Icons';

const chapter = CHAPTERS[7];

/**
 * Chapter 08 — the Unwritten Future. Six ambitions are shown as deliberately
 * locked portals. Selecting one (in 3D or here) opens an honest note about
 * what it is: a direction, not an achievement.
 */
export function FutureSection() {
  const activePortal = useExperience((s) => s.activeFuturePortal);
  const setFuturePortal = useExperience((s) => s.setFuturePortal);
  const accent = { '--accent-a': chapter.accent[0], '--accent-b': chapter.accent[1] } as CSSProperties;
  const active = FUTURE_AMBITIONS.find((item) => item.id === activePortal) ?? null;

  return (
    <div className="chapter-copy v2-copy chapter-fill future-copy" style={accent}>
      <div style={{ maxWidth: '36rem' }}>
        <p className="eyebrow" style={{ color: chapter.accent[0] }}>
          CHAPTER {chapter.number} · TOMORROW
        </p>
        <h2 className="chapter-heading">
          The Unwritten <span className="accent">Future</span>
        </h2>
        <p className="chapter-lede">
          A civilization under construction. These six portals are locked on purpose — each one is a direction being
          worked toward, never a result being claimed.
        </p>
      </div>

      <div>
        <div className="future-grid">
          {FUTURE_AMBITIONS.map((ambition) => {
            const selected = ambition.id === activePortal;
            return (
              <button
                key={ambition.id}
                type="button"
                className={clsx('future-portal', selected && 'is-active')}
                onClick={() => setFuturePortal(selected ? null : ambition.id)}
                aria-expanded={selected}
                aria-label={`${ambition.portalLabel} — ${selected ? 'hide' : 'show'} ambition details`}
              >
                <span className="fp-index">{ambition.index}</span>
                <span className="fp-label">{ambition.portalLabel}</span>
                <span className="fp-state">
                  <IconLock size={11} />
                  {ambition.id === 'meaningfulproducts' ? 'Unwritten' : 'Locked'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="future-detail-wrap" aria-live="polite">
          {active ? (
            <div className="future-detail" key={active.id}>
              <h3>
                {active.index} · {active.title}
              </h3>
              <p>{active.detail}</p>
              <p className="portal-note">
                <IconLock size={13} />
                <span>{active.portalNote}</span>
              </p>
            </div>
          ) : (
            <p className="fine-note" style={{ marginTop: '0.8rem' }}>
              Select a portal — in the sky or above — to read what it means. None of these is presented as achieved.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
