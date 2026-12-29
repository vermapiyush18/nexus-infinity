'use client';

import type { CSSProperties } from 'react';
import { CHAPTERS } from '@/data/story';
import { PROFILE, SOCIALS } from '@/data/profile';
import { useExperience } from '@/lib/store';
import { IconArrowUpRight, IconMail } from '@/components/ui/Icons';
import { ContactForm } from './ContactForm';

const chapter = CHAPTERS[10];

const KIND_LABEL: Record<string, string> = {
  email: 'EMAIL',
  linkedin: 'LINKEDIN',
  github: 'GITHUB',
  studio: 'STUDIO',
};

/**
 * Chapter 10 — Next Connection. Every channel is a real, working link; the
 * composer only prepares a mailto draft. Gated so no contact detail enters the
 * DOM before the Chapter 09 reveal has happened.
 */
export function PortalSection() {
  const revealed = useExperience((s) => s.revealed);
  const chapterIndex = useExperience((s) => s.chapterIndex);

  if (!revealed || chapterIndex < 10) return null;

  const accent = { '--accent-a': chapter.accent[0], '--accent-b': chapter.accent[1] } as CSSProperties;
  const year = new Date().getFullYear();

  return (
    <div className="section-scroll portal-scroll" aria-label="Chapter 10 — Next Connection and contact">
      <div className="portal-layout" style={accent}>
        <div>
          <p className="eyebrow" style={{ color: chapter.accent[0] }}>
            CHAPTER {chapter.number} · NEXT CONNECTION
          </p>
          <h2 className="chapter-heading">
            Leave your <span className="accent">signal.</span>
          </h2>
          <p className="chapter-lede">
            The universe goes quiet again — but every ending carries a signal. If something here resonated, a
            collaboration, a role, a question or simply a hello, these channels are real and answer to a real person.
          </p>

          <div className="signal-links">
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
                    <span className="sl-kind">{KIND_LABEL[social.kind] ?? social.kind}</span>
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
            Direct line: <a href={`mailto:${PROFILE.email}`} style={{ color: 'var(--cyan)' }}>{PROFILE.email}</a> · Based
            in {PROFILE.locationLine}. The composer beside this sends nothing on its own — it prepares a draft in your
            own email app so you stay in control of every word.
          </p>
        </div>

        <div className="contact-card interactive-block">
          <h3>Send a signal</h3>
          <p className="cc-sub">
            Tell me what you are building, what you need, or simply say hello. Your message goes straight to my inbox
            once you send it from your email app.
          </p>
          <ContactForm />
        </div>
      </div>

      <div className="portal-foot">
        <span className="mono-label">
          © {year} {PROFILE.name} · NEXUS INFINITY
        </span>
        <span className="mono-label">
          NEXUS is a fictional narrative guide · Real builds, honestly described
        </span>
      </div>
    </div>
  );
}
