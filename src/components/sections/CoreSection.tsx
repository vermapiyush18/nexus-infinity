'use client';

import type { CSSProperties, KeyboardEvent } from 'react';
import clsx from 'clsx';
import { CHAPTERS, CORE_CONCEPTS, CORE_NOTE } from '@/data/story';
import { useExperience } from '@/lib/store';

const chapter = CHAPTERS[3];

/**
 * Chapter 04 — Intelligence Awakening. Four real machine-learning ideas.
 * Selecting a concept reconfigures the live 3D core (see StationIntelligence).
 */
export function CoreSection() {
  const active = useExperience((s) => s.coreConcept);
  const setCoreConcept = useExperience((s) => s.setCoreConcept);
  const concept = CORE_CONCEPTS[Math.min(Math.max(active, 0), CORE_CONCEPTS.length - 1)];
  const accent = { '--accent-a': chapter.accent[0], '--accent-b': chapter.accent[1] } as CSSProperties;

  const onTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
      return;
    }
    event.preventDefault();
    const dir = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
    const next = (active + dir + CORE_CONCEPTS.length) % CORE_CONCEPTS.length;
    setCoreConcept(next);
    const list = event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    list[next]?.focus();
  };

  return (
    <div className="chapter-copy v2-copy chapter-fill core-copy" style={accent}>
      <div style={{ maxWidth: '34rem' }}>
        <p className="eyebrow" style={{ color: chapter.accent[0] }}>
          CHAPTER {chapter.number} · INTELLIGENCE AWAKENING
        </p>
        <h2 className="chapter-heading">
          The Intelligence <span className="accent">Awakening</span>
        </h2>
        <p className="chapter-lede">
          Four ideas turn raw signals into something that looks like thought. Choose one — the core beside you will
          reorganise itself around your choice.
        </p>
      </div>

      <div style={{ maxWidth: '35rem' }}>
        <div
          className="concept-tabs"
          role="tablist"
          aria-label="Machine-learning concepts"
          onKeyDown={onTabKey}
        >
          {CORE_CONCEPTS.map((item, index) => {
            const selected = index === active;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`concept-tab-${item.id}`}
                aria-selected={selected}
                aria-controls="concept-panel"
                tabIndex={selected ? 0 : -1}
                className={clsx('concept-tab', selected && 'is-active')}
                onClick={() => setCoreConcept(index)}
              >
                <span className="num">{String(index + 1).padStart(2, '0')}</span>
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          className="concept-card"
          id="concept-panel"
          role="tabpanel"
          aria-labelledby={`concept-tab-${concept.id}`}
          aria-live="polite"
          key={concept.id}
        >
          <h3>{concept.headline}</h3>
          <p>{concept.body}</p>
          <p className="nexus-echo">NEXUS — {concept.nexus}</p>
        </div>

        <p className="fine-note">{CORE_NOTE}</p>
      </div>
    </div>
  );
}
