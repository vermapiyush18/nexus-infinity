'use client';

import { useMemo, type CSSProperties } from 'react';
import dynamic from 'next/dynamic';
import clsx from 'clsx';
import { CHAPTERS } from '@/data/story';
import { useScrollDirector } from '@/hooks/useScrollDirector';
import { useExperience } from '@/lib/store';
import { Hud } from './hud/Hud';
import { WarpVeil } from './hud/WarpVeil';
import { WorldMap } from './hud/WorldMap';
import { DomainDossier } from './overlays/DomainDossier';
import { ProjectOverlay } from './overlays/ProjectOverlay';
import { MemoryOverlay } from './overlays/MemoryOverlay';
import { CanvasBoundary } from './CanvasBoundary';
import { PrologueSection } from './sections/PrologueSection';
import { BirthSection } from './sections/BirthSection';
import { VoidSection } from './sections/VoidSection';
import { CoreSection } from './sections/CoreSection';
import { DomainsSection } from './sections/DomainsSection';
import { VaultSection } from './sections/VaultSection';
import { ForgeSection } from './sections/ForgeSection';
import { FutureSection } from './sections/FutureSection';
import { TruthSection } from './sections/TruthSection';
import { CreatorRevealSection } from './sections/CreatorRevealSection';
import { PortalSection } from './sections/PortalSection';

const ExperienceCanvas = dynamic(() => import('./ExperienceCanvas'), {
  ssr: false,
  loading: () => null,
});

function ChapterContent({ id }: { id: string }) {
  switch (id) {
    case 'prologue':
    case 'first-contact':
      return <PrologueSection />;
    case 'birth':
      return <BirthSection />;
    case 'void-engine':
      return <VoidSection />;
    case 'intelligence':
      return <CoreSection />;
    case 'domains':
      return <DomainsSection />;
    case 'vault':
      return <VaultSection />;
    case 'forge':
      return <ForgeSection />;
    case 'future':
      return <FutureSection />;
    case 'truth':
      return <TruthSection />;
    case 'reveal':
      return <CreatorRevealSection />;
    case 'connection':
      return <PortalSection />;
    default:
      return null;
  }
}

/**
 * Chapters with dense control panels pin their copy to the top on phones so
 * the floating caption and bottom controls never cover interactive content.
 */
const MOBILE_TOP_ALIGN = new Set(['birth', 'intelligence', 'vault', 'forge', 'future', 'truth']);

/**
 * The immersive experience shell:
 *  - one fixed WebGL canvas behind everything,
 *  - a tall semantic scroll track (one section per chapter),
 *  - the HUD, overlays and warp transition layer.
 */
export default function Experience() {
  useScrollDirector();
  const bootActive = useExperience((s) => s.bootActive);

  const sections = useMemo(
    () =>
      CHAPTERS.map((chapter) => ({
        chapter,
        style: {
          '--chapter-h': `${chapter.heightVh}vh`,
          '--chapter-hm': `${chapter.mobileHeightVh ?? chapter.heightVh}vh`,
        } as CSSProperties,
      })),
    [],
  );

  return (
    <div className={clsx('experience-root', bootActive && 'is-booting')}>
      <div className="vignette-overlay" aria-hidden="true" />

      <CanvasBoundary>
        <ExperienceCanvas />
      </CanvasBoundary>

      <main id="main-content" className="scroll-track" tabIndex={-1}>
        {sections.map(({ chapter, style }) => (
          <section
            key={chapter.id}
            id={`chapter-${chapter.id}`}
            data-chapter={chapter.id}
            className="chapter-section"
            style={style}
            aria-label={`${chapter.number} — ${chapter.title}`}
          >
            <div className={clsx('chapter-sticky', MOBILE_TOP_ALIGN.has(chapter.id) && 'sticky-top-mobile')}>
              <ChapterContent id={chapter.id} />
            </div>
          </section>
        ))}
      </main>

      <Hud />
      <WarpVeil />
      <WorldMap />
      <DomainDossier />
      <ProjectOverlay />
      <MemoryOverlay />
    </div>
  );
}
