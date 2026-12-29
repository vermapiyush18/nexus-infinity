'use client';

import type { CSSProperties } from 'react';
import { CHAPTERS } from '@/data/story';
import { PROJECTS } from '@/data/projects';
import type { ProjectStatusKind } from '@/types';
import { useExperience } from '@/lib/store';
import { IconArrowRight } from '@/components/ui/Icons';

const chapter = CHAPTERS[6];

const STATUS_LABEL: Record<ProjectStatusKind, string> = {
  live: 'LIVE',
  built: 'BUILT · PRE-RELEASE',
  archive: 'PUBLIC ARCHIVE',
  concept: 'CONCEPT',
};

/**
 * Chapter 07 — the Creator's Forge. The four real projects appear as 3D
 * installations in the scene and as case-file cards here. Every claim in the
 * overlay comes verbatim from the verified project registry.
 */
export function ForgeSection() {
  const openProject = useExperience((s) => s.openProject);
  const accent = { '--accent-a': chapter.accent[0], '--accent-b': chapter.accent[1] } as CSSProperties;

  return (
    <div className="chapter-copy v2-copy chapter-fill forge-copy" style={accent}>
      <div style={{ maxWidth: '36rem' }}>
        <p className="eyebrow" style={{ color: chapter.accent[0] }}>
          CHAPTER {chapter.number} · CREATION
        </p>
        <h2 className="chapter-heading">
          The Creator’s <span className="accent">Forge</span>
        </h2>
        <p className="chapter-lede">
          Nothing here is decoration. Four real builds hang in the fire — live products, a signed Android release and
          public archives. Select an installation, or open its case file below.
        </p>
      </div>

      <div className="forge-grid">
        {PROJECTS.map((project) => (
          <button
            key={project.id}
            type="button"
            className="forge-card"
            style={{ '--f-accent': project.accent } as CSSProperties}
            onClick={() => openProject(project.id)}
            aria-label={`Open case file for ${project.title}`}
          >
            <span className="forge-status">
              <i aria-hidden="true" />
              {STATUS_LABEL[project.statusKind]}
            </span>
            <span className="forge-name">{project.title}</span>
            <span className="forge-cat">{project.subtitle}</span>
            <span className="forge-open">
              Inspect case file
              <IconArrowRight size={11} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
