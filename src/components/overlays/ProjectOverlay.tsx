'use client';

import { useState, type CSSProperties } from 'react';
import { useExperience } from '@/lib/store';
import { PROJECTS, projectIndex } from '@/data/projects';
import type { Project } from '@/types';
import { Overlay, CloseButton } from './Overlay';
import { VoxAlarmSchematic } from './VoxAlarmSchematic';
import { Insignia } from '@/components/identity/Insignia';
import { IconArrowUpRight } from '@/components/ui/Icons';

function ProjectMedia({ project }: { project: Project }) {
  const images = project.media.filter((m) => m.type === 'image' && m.src);
  const schematic = project.media.find((m) => m.type === 'schematic');
  const [active, setActive] = useState(0);

  if (images.length > 0) {
    const current = images[Math.min(active, images.length - 1)];
    return (
      <div className="project-media">
        <figure className="media-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={current.src} alt={current.alt} loading="lazy" decoding="async" />
          <figcaption>{current.caption}</figcaption>
        </figure>
        {images.length > 1 && (
          <div className="media-thumbs" role="group" aria-label={`${project.title} screenshots`}>
            {images.map((img, i) => (
              <button
                key={img.src}
                type="button"
                className={`media-thumb${i === active ? ' is-active' : ''}`}
                onClick={() => setActive(i)}
                aria-label={`Show screenshot ${i + 1}: ${img.caption}`}
                aria-pressed={i === active}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.src} alt="" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        )}
        <p className="fine-note" style={{ marginTop: 0 }}>
          Captured from the live public project. Click a thumbnail to change the view, or open the live site for the full
          experience.
        </p>
      </div>
    );
  }

  if (schematic) {
    return (
      <div className="project-media">
        <div className="schematic-frame">
          <VoxAlarmSchematic />
        </div>
        <span className="schematic-tag">Authored schematic — not a device screenshot</span>
        <p className="fine-note" style={{ marginTop: 0 }}>
          {schematic.caption} It maps the documented architecture: Compose UI → Room → AlarmManager → receiver →
          foreground service → TextToSpeech / MediaPlayer, with outcome logging and re-arm hooks.
        </p>
      </div>
    );
  }

  return (
    <div className="project-media">
      <div className="media-empty">
        <Insignia size={46} variant="mono" className="text-mist" />
        <p className="mono-label" style={{ marginTop: '0.9rem' }}>
          Public archive · README-derived record
        </p>
        <h3 className="display" style={{ fontSize: '1.5rem', margin: '0.4rem 0 0.5rem' }}>
          {project.title}
        </h3>
        <p>
          Included from the public GitHub profile linked in this archive. The description is taken from the repository
          README; no UI capture ships with this portfolio, so none is shown.
        </p>
      </div>
    </div>
  );
}

function ProjectSheet({ project, onClose }: { project: Project; onClose: () => void }) {
  const style = { '--p-accent': project.accent } as CSSProperties;
  const index = projectIndex(project.id);

  return (
    <div className="project-sheet" style={style}>
      <div className="project-head">
        <div>
          <p className="eyebrow" style={{ color: project.accent }}>
            CASE {index} / {String(PROJECTS.length).padStart(2, '0')} · {project.category}
          </p>
          <h2
            id="project-title"
            className="display"
            style={{ fontSize: 'clamp(1.9rem, 4.2vw, 3.1rem)', margin: '0.45rem 0 0.3rem' }}
          >
            {project.title}
          </h2>
          <p style={{ margin: '0 0 0.7rem', color: 'var(--mist)', fontSize: '0.94rem' }}>{project.subtitle}</p>
          <span className="chip chip-dot" style={{ color: project.accent }}>
            {project.statusLabel}
          </span>
        </div>
        <CloseButton onClick={onClose} label={`Close ${project.title} case study`} />
      </div>

      <div className="project-scroll">
        <div>
          <h3>Overview</h3>
          {project.overview.map((para, i) => (
            <p key={i}>{para}</p>
          ))}

          <h3>Purpose</h3>
          <p>{project.purpose}</p>

          {project.features && project.features.length > 0 && (
            <>
              <h3>What it does</h3>
              <div className="feature-grid">
                {project.features.map((f) => (
                  <div className="feature-item" key={f.title}>
                    <strong>{f.title}</strong>
                    <span>{f.detail}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {project.services && project.services.length > 0 && (
            <>
              <h3>Services</h3>
              <ul className="service-list">
                {project.services.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </>
          )}

          <h3>Technologies</h3>
          <div className="tech-tags">
            {project.technologies.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>

          {project.notes && project.notes.length > 0 && (
            <div className="project-notes">
              <div className="mono-label" style={{ marginBottom: '0.5rem', color: 'var(--gold)' }}>
                Verification &amp; honest notes
              </div>
              {project.notes.map((note, i) => (
                <p key={i}>{note}</p>
              ))}
            </div>
          )}

          <div className="project-links">
            {project.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`btn ${link.kind === 'live' ? 'btn-primary' : 'btn-ghost'}`}
              >
                {link.label}
                <IconArrowUpRight size={13} />
              </a>
            ))}
          </div>
        </div>

        <ProjectMedia project={project} />
      </div>

      <div className="project-foot">
        <span className="mono-label">
          {project.statusKind === 'live'
            ? 'Live installation'
            : project.statusKind === 'built'
              ? 'Signed release build'
              : project.statusKind === 'archive'
                ? 'Archive installation'
                : 'Concept'}{' '}
          · selected from the Creator’s Forge
        </span>
        <button type="button" className="btn btn-quiet" onClick={onClose}>
          Return to the Forge
        </button>
      </div>
    </div>
  );
}

export function ProjectOverlay() {
  const activeProjectId = useExperience((s) => s.activeProjectId);
  const closeProject = useExperience((s) => s.closeProject);

  if (!activeProjectId) return null;
  const project = PROJECTS.find((p) => p.id === activeProjectId);
  if (!project) return null;

  return (
    <Overlay onClose={closeProject} labelledBy="project-title">
      <ProjectSheet key={project.id} project={project} onClose={closeProject} />
    </Overlay>
  );
}
