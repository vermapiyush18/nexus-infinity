'use client';

import type { CSSProperties } from 'react';
import { CHAPTERS, REVELATION } from '@/data/story';
import { DOMAINS } from '@/data/domains';
import { MEMORIES } from '@/data/memories';
import { PROJECTS } from '@/data/projects';
import { PROFILE, SOCIALS } from '@/data/profile';
import { useExperience } from '@/lib/store';
import { Insignia } from '@/components/identity/Insignia';
import { IconArrowUpRight, IconMail, IconPlay } from '@/components/ui/Icons';
import { VoxAlarmSchematic } from '@/components/overlays/VoxAlarmSchematic';
import { ContactForm } from '@/components/sections/ContactForm';
import { HumanProfile } from '@/components/sections/HumanProfile';

const NAV = [
  { href: '#story', label: 'Story' },
  { href: '#creator', label: 'Creator' },
  { href: '#domains', label: 'Domains' },
  { href: '#vault', label: 'Vault' },
  { href: '#work', label: 'Work' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
];

/** Decorative orbital plate for the editorial hero (static, no motion loops). */
function OrbitArt() {
  return (
    <svg className="ed-orbit-art" viewBox="0 0 800 800" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ed-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#43D9FF" stopOpacity="0.5" />
          <stop offset="45%" stopColor="#A6E8FF" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#030711" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ed-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#43D9FF" />
          <stop offset="100%" stopColor="#D9B77A" />
        </linearGradient>
      </defs>
      <circle cx="400" cy="400" r="300" fill="url(#ed-core)" />
      <circle cx="400" cy="400" r="286" fill="none" stroke="rgba(201,211,230,0.22)" strokeWidth="1" strokeDasharray="2 10" />
      <circle cx="400" cy="400" r="218" fill="none" stroke="url(#ed-ring)" strokeOpacity="0.55" strokeWidth="1.2" />
      <circle cx="400" cy="400" r="150" fill="none" stroke="rgba(67, 217, 255,0.28)" strokeWidth="1" />
      <ellipse cx="400" cy="400" rx="350" ry="112" fill="none" stroke="rgba(217, 183, 122,0.42)" strokeWidth="1.2" transform="rotate(-24 400 400)" />
      <ellipse cx="400" cy="400" rx="300" ry="92" fill="none" stroke="rgba(166, 232, 255,0.5)" strokeWidth="1.2" strokeDasharray="6 9" transform="rotate(36 400 400)" />
      <ellipse cx="400" cy="400" rx="252" ry="78" fill="none" stroke="rgba(67, 217, 255,0.32)" strokeWidth="1" transform="rotate(98 400 400)" />
      {/* core */}
      <rect x="352" y="352" width="96" height="96" rx="10" transform="rotate(45 400 400)" fill="#030711" stroke="#D9B77A" strokeOpacity="0.65" strokeWidth="1.5" />
      <rect x="378" y="378" width="44" height="44" rx="6" transform="rotate(45 400 400)" fill="#43D9FF" fillOpacity="0.16" stroke="#43D9FF" strokeWidth="1.4" />
      <circle cx="400" cy="400" r="7" fill="#F4F8FF" />
      {/* orbit nodes */}
      {[
        [640, 236, 7, '#43D9FF'],
        [188, 548, 6, '#D9B77A'],
        [566, 612, 5, '#A6E8FF'],
        [250, 212, 5, '#A6E8FF'],
        [704, 430, 4, '#D9B77A'],
        [120, 380, 4, '#43D9FF'],
        [486, 132, 4, '#F4F8FF'],
      ].map(([cx, cy, r, fill], index) => (
        <g key={index}>
          <circle cx={cx} cy={cy} r={Number(r) * 3.2} fill={String(fill)} opacity="0.12" />
          <circle cx={cx} cy={cy} r={r} fill={String(fill)} />
        </g>
      ))}
      {/* tick marks */}
      {Array.from({ length: 48 }).map((_, index) => {
        const angle = (index / 48) * Math.PI * 2;
        const inner = index % 4 === 0 ? 262 : 272;
        return (
          <line
            key={index}
            x1={400 + Math.cos(angle) * inner}
            y1={400 + Math.sin(angle) * inner}
            x2={400 + Math.cos(angle) * 282}
            y2={400 + Math.sin(angle) * 282}
            stroke="rgba(201,211,230,0.34)"
            strokeWidth={index % 4 === 0 ? 1.4 : 0.8}
          />
        );
      })}
    </svg>
  );
}

/**
 * Editorial edition — the full portfolio without WebGL or heavy motion.
 * Shown automatically when WebGL is unavailable, when the visitor prefers
 * reduced motion, or via `?editorial=1` / the HUD toggle. It reuses the same
 * verified data, VoxAlarm schematic, project media and contact composer.
 */
export default function EditorialExperience() {
  const webglOk = useExperience((s) => s.webglOk);
  const reducedMotion = useExperience((s) => s.reducedMotion);
  const forceEditorial = useExperience((s) => s.forceEditorial);
  const setReducedMotion = useExperience((s) => s.setReducedMotion);
  const setForceEditorial = useExperience((s) => s.setForceEditorial);
  const year = new Date().getFullYear();

  const canGoImmersive = webglOk !== false;
  const editionNote = webglOk === false
    ? 'WebGL is unavailable on this device, so the editorial edition is shown.'
    : reducedMotion
      ? 'Reduced-motion preference is on — this calm editorial edition replaces the animated 3D experience.'
      : 'You are viewing the editorial edition of NEXUS INFINITY.';

  const enterImmersive = () => {
    setReducedMotion(false);
    setForceEditorial(false);
    try {
      // Drop the editorial URL override so a refresh keeps the immersive
      // edition the visitor just chose.
      const url = new URL(window.location.href);
      if (url.searchParams.has('editorial')) {
        url.searchParams.delete('editorial');
        window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
      }
    } catch {
      /* history API unavailable — state still switches */
    }
    window.requestAnimationFrame(() => window.scrollTo({ top: 0 }));
  };

  return (
    <div className="editorial" id="top">
      <header className="ed-topbar">
        <a className="ed-brand" href="#top" aria-label="NEXUS INFINITY editorial edition — back to top">
          <Insignia size={30} variant="final" />
          <span className="ed-brand-text">
            <strong>PIYUSH VERMA</strong>
            <span>NEXUS INFINITY · EDITORIAL EDITION</span>
          </span>
        </a>

        <nav className="ed-nav" aria-label="Editorial sections">
          {NAV.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ed-topbar-actions">
          {canGoImmersive ? (
            <button type="button" className="btn btn-ghost ed-immersive-btn" onClick={enterImmersive}>
              <IconPlay size={12} />
              {reducedMotion || forceEditorial ? 'Enter immersive edition' : 'Open immersive edition'}
            </button>
          ) : (
            <span className="mono-label">Editorial edition</span>
          )}
        </div>
      </header>

      <nav className="ed-mobile-nav" aria-label="Editorial sections (compact)">
        {NAV.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>

      <main id="main-content" tabIndex={-1}>
        {/* ============ HERO ============ */}
        <section className="ed-hero" aria-labelledby="ed-hero-title">
          <OrbitArt />
          <div className="ed-hero-inner">
            <p className="eyebrow" style={{ color: 'var(--cyan)' }}>
              NEXUS INFINITY · EDITORIAL EDITION
            </p>
            <h1 className="ed-title" id="ed-hero-title">
              A Living Universe.
              <span className="l2">One Creator.</span>
            </h1>
            <p className="chapter-lede" style={{ maxWidth: '56ch', fontSize: '1.04rem' }}>
              This is the calm, complete edition of NEXUS INFINITY — the full portfolio without the 3D flight.
              Same story, same verified work, same person, set as a clear document. {editionNote}
            </p>
            <div className="human-actions" style={{ marginTop: '1.8rem' }}>
              <a href="#creator" className="btn btn-primary">
                Meet the creator
              </a>
              <a href="#work" className="btn btn-ghost">
                See the work
                <IconArrowUpRight size={13} />
              </a>
              <a href="#contact" className="btn btn-ghost">
                <IconMail size={13} />
                Send a signal
              </a>
            </div>
            <p className="fine-note" style={{ marginTop: '1.2rem' }}>
              The immersive edition adds a scroll-driven WebGL universe, procedural sound and a staged identity
              reveal at Chapter 09 after Chapter 08 · The Truth. NEXUS is a fictional narrative guide — every project, link and detail here is real.
            </p>
          </div>
        </section>

        {/* ============ STORY ============ */}
        <section className="ed-section" id="story" aria-labelledby="ed-story-title">
          <div className="ed-section-inner">
            <div className="ed-section-head">
              <div>
                <p className="eyebrow" style={{ color: 'var(--cyan)' }}>
                  01 · THE STORY
                </p>
                <h2 id="ed-story-title">Eleven movements. One universe.</h2>
              </div>
              <p>
                In the immersive edition, each chapter is a scroll-driven environment. Here is the whole route, in
                order — from the first signal to the invitation to leave your own.
              </p>
            </div>
            <div className="ed-domain-grid">
              {CHAPTERS.map((chapter) => (
                <article
                  key={chapter.id}
                  className="ed-domain"
                  style={{ '--d-accent': chapter.accent[0] } as CSSProperties}
                >
                  <span className="mono-label" style={{ color: chapter.accent[0] }}>
                    {chapter.number === 'PROLOGUE' ? 'PROLOGUE' : `CHAPTER ${chapter.number}`}
                  </span>
                  <h3>{chapter.title}</h3>
                  <p>{chapter.worldMapLine}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ============ CREATOR / REVEAL ============ */}
        <section className="ed-section" id="creator" aria-labelledby="ed-creator-title">
          <div className="ed-section-inner">
            <div className="ed-section-head">
              <div>
                <p className="eyebrow" style={{ color: 'var(--gold)' }}>
                  02 · CHAPTER 09 — CREATOR REVEAL
                </p>
                <h2 id="ed-creator-title">The reveal.</h2>
              </div>
              <p>
                In the immersive edition, the creator’s name never appears in the interface, the page or the metadata
                until the climax of Chapter 09. Chapter 08 · The Truth gathers every earlier station into one lens without naming anyone — the reveal itself waits until Chapter 09. This edition presents the full portfolio at once.
              </p>
            </div>

            <div className="ed-reveal-still">
              <Insignia size={92} variant="final" />
              <div className="name-role is-on" style={{ marginTop: '1.1rem' }}>
                {REVELATION.role}
              </div>
              <p className="ed-name">{PROFILE.name.toUpperCase()}</p>
              <div className="name-disciplines is-on">{REVELATION.disciplines}</div>
              <p className="name-tagline is-on" style={{ marginBottom: 0 }}>
                {REVELATION.supportingLine}
              </p>
            </div>

            <p className="fine-note" style={{ marginTop: '1rem' }}>
              The 3D reveal — a ringed aperture, seven converging domain energies, the authored Nexus Helm relief,
              the single selected portrait and a staggered name lock — lives in the immersive edition. NEXUS is a
              fictional narrative guide; the person behind it is real.
            </p>
          </div>
        </section>

        {/* ============ DOMAINS ============ */}
        <section className="ed-section" id="domains" aria-labelledby="ed-domains-title">
          <div className="ed-section-inner">
            <div className="ed-section-head">
              <div>
                <p className="eyebrow" style={{ color: 'var(--cyan)' }}>
                  03 · SEVEN DOMAINS
                </p>
                <h2 id="ed-domains-title">Seven dimensions. One mind.</h2>
              </div>
              <p>
                Each domain is a lens on how this universe — and its creator — thinks. Every card states plainly what
                is real study or shipped work, and what is explicitly fiction or visual interpretation.
              </p>
            </div>

            <div className="ed-domain-grid">
              {DOMAINS.map((domain) => (
                <article
                  key={domain.id}
                  className="ed-domain"
                  style={{ '--d-accent': domain.palette.primary } as CSSProperties}
                >
                  <span className="mono-label" style={{ color: domain.palette.primary }}>
                    DOMAIN {domain.index}
                  </span>
                  <h3>{domain.name}</h3>
                  <p style={{ color: 'var(--ink)', fontSize: '0.8rem' }}>{domain.epithet}</p>
                  <p>{domain.summary}</p>
                  <div className="traits" aria-label="Represents">
                    {domain.represents.map((trait) => (
                      <span key={trait}>{trait}</span>
                    ))}
                  </div>
                  <details className="ed-details">
                    <summary>Readings &amp; traces</summary>
                    <p>{domain.experience}</p>
                    {domain.signals.map((signal) => (
                      <div key={signal.label} style={{ marginTop: '0.55rem' }}>
                        <div className="mono-label" style={{ marginBottom: 3 }}>
                          {signal.label}
                        </div>
                        <p style={{ margin: 0 }}>{signal.items.join(' · ')}</p>
                      </div>
                    ))}
                    <p className="dossier-quote" style={{ marginTop: '0.8rem' }}>
                      “{domain.nexusLine}”
                    </p>
                  </details>
                  {domain.honesty ? <p className="fine-note">{domain.honesty}</p> : null}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ============ VAULT ============ */}
        <section className="ed-section" id="vault" aria-labelledby="ed-vault-title">
          <div className="ed-section-inner">
            <div className="ed-section-head">
              <div>
                <p className="eyebrow" style={{ color: 'var(--gold)' }}>
                  04 · MEMORY VAULT
                </p>
                <h2 id="ed-vault-title">Eight fragments of a real journey.</h2>
              </div>
              <p>
                No embellishment, no invented triumphs: education, learning, skills and purpose, exactly as they stand
                today.
              </p>
            </div>

            <div className="human-grid-2">
              {MEMORIES.map((memory) => (
                <article
                  key={memory.id}
                  className="h-info-card"
                  style={{ '--card-accent': memory.accent } as CSSProperties}
                >
                  <div className="card-status">
                    {memory.code} · {memory.kicker}
                  </div>
                  <h4>{memory.title}</h4>
                  <p>{memory.summary}</p>
                  <details className="ed-details">
                    <summary>Read the fragment</summary>
                    {memory.paragraphs.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                    <div className="tech-tags" style={{ marginTop: '0.6rem' }}>
                      {memory.facts.map((fact) => (
                        <span key={fact.label}>
                          {fact.label}: {fact.value}
                        </span>
                      ))}
                    </div>
                  </details>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ============ WORK ============ */}
        <section className="ed-section" id="work" aria-labelledby="ed-work-title">
          <div className="ed-section-inner">
            <div className="ed-section-head">
              <div>
                <p className="eyebrow" style={{ color: 'var(--cyan)' }}>
                  05 · BUILT WORKS
                </p>
                <h2 id="ed-work-title">Real projects. Honest claims.</h2>
              </div>
              <p>
                Live products, a signed native Android build and public archives. Screenshots come from the live VEYRA
                STUDIO site; the VoxAlarm diagram is an authored schematic — not a device screenshot.
              </p>
            </div>

            <div className="ed-project-grid">
              {PROJECTS.map((project) => {
                const images = project.media.filter((m) => m.type === 'image' && m.src);
                const schematic = project.media.some((m) => m.type === 'schematic');
                const style = { '--p-accent': project.accent } as CSSProperties;
                return (
                  <article key={project.id} className="ed-project" style={style}>
                    {images.length > 0 ? (
                      <div className="ed-project-media">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={images[0].src} alt={images[0].alt} loading="lazy" decoding="async" />
                      </div>
                    ) : schematic ? (
                      <div className="ed-project-media ed-project-media-schematic">
                        <div className="schematic-frame">
                          <VoxAlarmSchematic />
                        </div>
                        <span className="schematic-tag">Authored schematic — not a device screenshot</span>
                      </div>
                    ) : (
                      <div className="ed-project-media ed-project-media-empty">
                        <span className="mono-label">PUBLIC ARCHIVE · README-DERIVED RECORD</span>
                        <strong>{project.title}</strong>
                        <span>No UI capture ships with this portfolio, so none is shown.</span>
                      </div>
                    )}

                    <div className="ed-project-body">
                      <div className="status">{project.statusLabel}</div>
                      <h3>{project.title}</h3>
                      <p style={{ color: 'var(--ink)', fontSize: '0.84rem', marginTop: '-0.25rem' }}>{project.subtitle}</p>
                      <p>{project.summary}</p>
                      {project.overview.map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                      ))}

                      <div className="mono-label" style={{ marginTop: '0.4rem', color: project.accent }}>
                        Purpose
                      </div>
                      <p style={{ margin: 0 }}>{project.purpose}</p>

                      {project.features && project.features.length > 0 ? (
                        <>
                          <div className="mono-label" style={{ marginTop: '0.7rem', color: project.accent }}>
                            What it does
                          </div>
                          <ul>
                            {project.features.map((feature) => (
                              <li key={feature.title}>
                                <strong style={{ color: 'var(--ink)', fontWeight: 600 }}>{feature.title}:</strong>{' '}
                                {feature.detail}
                              </li>
                            ))}
                          </ul>
                        </>
                      ) : null}

                      {project.services && project.services.length > 0 ? (
                        <>
                          <div className="mono-label" style={{ marginTop: '0.7rem', color: project.accent }}>
                            Services
                          </div>
                          <ul>
                            {project.services.map((service) => (
                              <li key={service}>{service}</li>
                            ))}
                          </ul>
                        </>
                      ) : null}

                      <div className="tech-tags" style={{ marginTop: '0.7rem' }}>
                        {project.technologies.map((tech) => (
                          <span key={tech}>{tech}</span>
                        ))}
                      </div>

                      {project.notes && project.notes.length > 0 ? (
                        <div className="project-notes">
                          <div className="mono-label" style={{ marginBottom: '0.45rem', color: 'var(--gold)' }}>
                            Verification &amp; honest notes
                          </div>
                          {project.notes.map((note, index) => (
                            <p key={index}>{note}</p>
                          ))}
                        </div>
                      ) : null}

                      <div className="ed-project-actions">
                        {project.links.map((link) => (
                          <a
                            key={link.href}
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`btn ${link.kind === 'live' ? 'btn-primary' : 'btn-ghost'}`}
                            style={{ padding: '0.65rem 1.05rem', fontSize: '0.62rem' }}
                          >
                            {link.label}
                            <IconArrowUpRight size={12} />
                          </a>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============ HUMAN ============ */}
        <section className="ed-section" id="about" aria-labelledby="ed-about-title">
          <div className="ed-section-inner">
            <div className="ed-section-head">
              <div>
                <p className="eyebrow" style={{ color: 'var(--gold)' }}>
                  06 · THE HUMAN BEHIND THE UNIVERSE
                </p>
                <h2 id="ed-about-title">The person behind the signal.</h2>
              </div>
              <p>
                Verified details, education, toolkit, the single selected portrait and directions in progress — the same
                profile shown in the Chapter 09 reveal panel of the immersive edition.
              </p>
            </div>
            <HumanProfile flush />
          </div>
        </section>

        {/* ============ CONTACT ============ */}
        <section className="ed-section" id="contact" aria-labelledby="ed-contact-title">
          <div className="ed-section-inner">
            <div className="ed-section-head">
              <div>
                <p className="eyebrow" style={{ color: 'var(--cyan)' }}>
                  07 · NEXT CONNECTION
                </p>
                <h2 id="ed-contact-title">Leave your signal.</h2>
              </div>
              <p>
                Every channel below is real and opens directly. The composer prepares an email draft in your own mail
                app — nothing is sent from this page.
              </p>
            </div>

            <div className="ed-split">
              <div>
                <div className="signal-links" style={{ marginTop: 0 }}>
                  {SOCIALS.map((social) => {
                    const external = social.href.startsWith('http');
                    return (
                      <a
                        key={social.id}
                        href={social.href}
                        className="signal-link"
                        target={external ? '_blank' : undefined}
                        rel={external ? 'noopener noreferrer' : undefined}
                        aria-label={`${social.label}: ${social.display}${external ? ' (opens in a new tab)' : ''}`}
                      >
                        <span>
                          <span className="sl-kind">{social.label}</span>
                          <span className="sl-display">{social.display}</span>
                        </span>
                        <span className="sl-arrow" aria-hidden="true">
                          {social.kind === 'email' ? <IconMail size={17} /> : <IconArrowUpRight size={17} />}
                        </span>
                      </a>
                    );
                  })}
                </div>
                <p className="fine-note">
                  Direct line: <a href={`mailto:${PROFILE.email}`} style={{ color: 'var(--cyan)' }}>{PROFILE.email}</a> ·
                  Based in {PROFILE.locationLine}.
                </p>
              </div>

              <div className="contact-card">
                <h3>Send a signal</h3>
                <p className="cc-sub">
                  Tell me what you are building, what you need, or simply say hello. Your message reaches my inbox
                  once you send it from your email app.
                </p>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="ed-footer">
        <span>
          © {year} {PROFILE.name} · NEXUS INFINITY — editorial edition
        </span>
        <span>
          NEXUS is a fictional narrative guide · Built with Next.js, React Three Fiber &amp; Web Audio
        </span>
      </footer>
    </div>
  );
}
