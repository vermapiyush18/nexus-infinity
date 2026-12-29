'use client';

import { useEffect, type CSSProperties } from 'react';
import clsx from 'clsx';
import { useExperience, selectScrollLocked } from '@/lib/store';
import { CHAPTERS } from '@/data/story';
import { DOMAIN_BY_ID } from '@/data/domains';
import { Insignia } from '@/components/identity/Insignia';
import { ChapterRail, MobileRail } from './ChapterRail';
import { ControlDock } from './ControlDock';
import { NexusDialogue } from './NexusDialogue';

/**
 * Discreet fixed HUD. Pre-reveal the brand shows the Nexus Helm and the
 * neutral wordmark; the ceremonial final insignia and creator name only mount
 * once Chapter 09 reveals them.
 */
export function Hud() {
  const chapterIndex = useExperience((s) => s.chapterIndex);
  const revealed = useExperience((s) => s.revealed);
  const dimmed = useExperience(selectScrollLocked);
  const activeDomain = useExperience((s) => s.activeDomain);
  const goToChapter = useExperience((s) => s.goToChapter);

  const chapter = CHAPTERS[Math.min(Math.max(chapterIndex, 0), CHAPTERS.length - 1)];
  const domain = activeDomain ? DOMAIN_BY_ID[activeDomain] : null;

  // Keyboard shortcut: M toggles the world map (ignored while typing or when
  // another overlay is open).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
        return;
      }
      if (event.key !== 'm' && event.key !== 'M') return;
      const st = useExperience.getState();
      if (st.worldMapOpen) {
        st.setWorldMap(false);
      } else if (!st.activeDomain && !st.activeProjectId && !st.activeMemoryId) {
        st.setWorldMap(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const subline = domain ? `DOMAIN OPEN · ${domain.name.replace(/^The\s/, '').toUpperCase()}` : 'SCROLL TO CONTINUE';

  return (
    <div className={clsx('hud', dimmed && 'is-dimmed')} data-revealed={revealed ? 'true' : 'false'}>
      <button
        type="button"
        className={clsx('hud-brand', revealed && 'is-revealed')}
        onClick={() => goToChapter(0)}
        aria-label={revealed ? 'PIYUSH VERMA — return to the Prologue' : 'NEXUS INFINITY — return to the Prologue'}
      >
        {revealed ? <Insignia size={30} variant="final" /> : <Insignia size={30} variant="primary" />}
        <span className="hud-brand-name">
          {revealed ? (
            <>
              <strong>PIYUSH VERMA</strong>
              <span>THE CREATOR · NEXUS INFINITY</span>
            </>
          ) : (
            <>
              <strong>NEXUS INFINITY</strong>
              <span>THE INFINITE ODYSSEY</span>
            </>
          )}
        </span>
      </button>

      <ChapterRail />
      <MobileRail />

      <div className="chapter-tag" style={{ '--tag-accent': chapter.accent[0] } as CSSProperties}>
        <span className="chapter-tag-num">{chapter.number}</span>
        <span>
          <span className="chapter-tag-title">{chapter.title}</span>
          <span className="chapter-tag-sub">{subline}</span>
        </span>
      </div>

      <NexusDialogue />
      <ControlDock />
    </div>
  );
}
