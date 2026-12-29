import type { Metadata } from 'next';
import ExperienceRoot from '@/components/ExperienceRoot';
import { CHAPTERS } from '@/data/story';
import { PROJECTS } from '@/data/projects';
import { DOMAINS } from '@/data/domains';
import { PROFILE, SOCIALS, SKILL_GROUPS } from '@/data/profile';
import { MEMORIES } from '@/data/memories';

export const metadata: Metadata = {
  title: 'NEXUS INFINITY — The Infinite Odyssey',
};

/** Tiny server-rendered fallback for no-JS crawlers and readers. */
function NoScriptFallback() {
  return (
    <noscript>
      <div
        style={{
          position: 'relative',
          zIndex: 400,
          background: '#030711',
          color: '#F4F8FF',
          padding: '48px 24px',
          maxWidth: 900,
          margin: '0 auto',
          lineHeight: 1.65,
        }}
      >
        <p style={{ fontFamily: 'monospace', fontSize: 12, letterSpacing: '0.2em', color: '#43D9FF' }}>
          NEXUS INFINITY · EDITORIAL EDITION (JAVASCRIPT DISABLED)
        </p>
        <h1 style={{ fontFamily: 'sans-serif', fontSize: 44, lineHeight: 1.05, margin: '16px 0' }}>
          The Infinite Odyssey. An Interactive Cinematic Universe.
        </h1>
        <p>
          This portfolio is built as an eleven-chapter, scroll-driven 3D universe. With JavaScript disabled the
          cinematic experience cannot run — the essential content is reproduced below.
        </p>
        <h2>The journey</h2>
        <ol>
          {CHAPTERS.map((c) => (
            <li key={c.id}>
              <strong>
                {c.number} — {c.title}:
              </strong>{' '}
              {c.worldMapLine}
            </li>
          ))}
        </ol>
        <h2>Seven domains</h2>
        <ul>
          {DOMAINS.map((d) => (
            <li key={d.id}>
              <strong>
                {d.index} · {d.name}:
              </strong>{' '}
              {d.summary}
            </li>
          ))}
        </ul>
        <h2>Memory Vault</h2>
        <ul>
          {MEMORIES.map((m) => (
            <li key={m.id}>
              <strong>
                {m.code} · {m.kicker}:
              </strong>{' '}
              {m.summary}
            </li>
          ))}
        </ul>
        <h2>Built works</h2>
        <ul>
          {PROJECTS.map((p) => (
            <li key={p.id}>
              <strong>{p.title}</strong> — {p.summary}{' '}
              {p.links.map((l) => (
                <a key={l.href} href={l.href} style={{ color: '#43D9FF', marginRight: 10 }}>
                  {l.label}
                </a>
              ))}
            </li>
          ))}
        </ul>
        <h2>Chapter 09 — Creator Reveal</h2>
        <p>
          <strong>
            {PROFILE.name} — {PROFILE.role}.
          </strong>{' '}
          {PROFILE.education.degree}, {PROFILE.education.institution} ({PROFILE.education.status}).{' '}
          {PROFILE.supportingLine}
        </p>
        <h2>Toolkit</h2>
        <ul>
          {SKILL_GROUPS.map((g) => (
            <li key={g.id}>
              <strong>{g.title}:</strong> {g.skills.join(', ')}
            </li>
          ))}
        </ul>
        <h2>Contact</h2>
        <ul>
          {SOCIALS.map((s) => (
            <li key={s.id}>
              {s.label}: <a href={s.href}>{s.display}</a>
            </li>
          ))}
        </ul>
      </div>
    </noscript>
  );
}

export default function Page() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to experience content
      </a>
      <NoScriptFallback />
      <ExperienceRoot />
    </>
  );
}
