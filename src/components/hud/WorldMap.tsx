'use client';

import type { CSSProperties } from 'react';
import clsx from 'clsx';
import { useExperience } from '@/lib/store';
import { CHAPTERS } from '@/data/story';
import { DOMAINS } from '@/data/domains';
import { SOCIALS } from '@/data/profile';
import type { DomainId } from '@/types';
import { Overlay, CloseButton } from '@/components/overlays/Overlay';

/**
 * World Map dialog — chapter index, direct domain entry and (after the
 * identity reveal) direct contact links. Open with the dock, `M`, or the
 * mobile rail's map button.
 */
export function WorldMap() {
  const open = useExperience((s) => s.worldMapOpen);
  const chapterIndex = useExperience((s) => s.chapterIndex);
  const revealed = useExperience((s) => s.revealed);
  const setWorldMap = useExperience((s) => s.setWorldMap);

  if (!open) return null;
  const close = () => setWorldMap(false);

  const jump = (index: number, domainId?: DomainId) => {
    if (!revealed && index > 9) return;
    const st = useExperience.getState();
    st.goToChapter(index, { smooth: Boolean(domainId) ? false : undefined });
    if (domainId) {
      // goToChapter closes overlays and scrolls on the next tick; enter the
      // domain right after so its dossier opens over the Chapter 04 hub.
      window.setTimeout(() => {
        useExperience.getState().enterDomain(domainId);
      }, 120);
    }
  };

  return (
    <Overlay onClose={close} labelledBy="world-map-title">
      <div className="world-map-panel">
        <div className="world-map-head">
          <div>
            <p className="eyebrow" style={{ color: 'var(--cyan)' }}>
              World map · navigation
            </p>
            <h2
              id="world-map-title"
              className="display"
              style={{ fontSize: 'clamp(1.7rem, 3.4vw, 2.6rem)', margin: '0.4rem 0 0.3rem' }}
            >
              Everything in this universe.
            </h2>
            <p style={{ margin: 0, color: 'var(--mist)', fontSize: '0.88rem', lineHeight: 1.55 }}>
              Jump to any chapter, or step straight through one of the seven domain gates. Press Esc to close.
            </p>
          </div>
          <CloseButton onClick={close} label="Close world map" />
        </div>

        <div className="world-map-body">
          <section className="wm-section">
            <h3>Eleven chapters</h3>
            <div className="wm-chapters">
              {CHAPTERS.map((c, i) => {
                const active = i === chapterIndex;
                const locked = !revealed && i > 9;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={clsx('wm-chapter', active && 'is-active', locked && 'is-locked')}
                    style={{ '--wm-accent': c.accent[0] } as CSSProperties}
                    onClick={() => jump(i)}
                    disabled={locked}
                    aria-current={active ? 'step' : undefined}
                    aria-label={`${c.number === 'PROLOGUE' ? 'Prologue' : `Chapter ${c.number}`}: ${c.title}${locked ? ' (locked until the Creator Reveal)' : ''}`}
                  >
                    <span className="wm-num">{c.number}</span>
                    <span>
                      <span className="wm-title">{c.title}</span>
                      <span className="wm-line">{c.worldMapLine}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="wm-section">
            <h3>Seven domains · jump straight in</h3>
            <div className="wm-domains">
              {DOMAINS.map((d) => (
                <button key={d.id} type="button" className="wm-domain" onClick={() => jump(4, d.id)}>
                  {d.index} · {d.name.replace(/^The\s/, '')}
                </button>
              ))}
            </div>
          </section>

          <section className="wm-section">
            <h3>Direct signal</h3>
            {revealed ? (
              <div className="wm-contact">
                {SOCIALS.map((s) => (
                  <a
                    key={s.id}
                    href={s.href}
                    className="btn btn-ghost"
                    style={{ padding: '0.6rem 1rem' }}
                    target={s.href.startsWith('http') ? '_blank' : undefined}
                    rel={s.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            ) : (
              <p className="fine-note" style={{ marginTop: 0 }}>
                The direct contact channels unlock after the Creator Reveal — reach Chapter 10 · Next Connection
                once Chapter 09 has revealed its creator.
              </p>
            )}
          </section>
        </div>
      </div>
    </Overlay>
  );
}
