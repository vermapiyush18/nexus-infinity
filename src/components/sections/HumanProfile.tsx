'use client';

import type { CSSProperties } from 'react';
import {
  EDUCATION_TIMELINE,
  GOALS,
  INTERESTS,
  JOURNEY,
  MILESTONES,
  PROFILE,
  SKILL_GROUPS,
  SOCIALS,
} from '@/data/profile';
import { IconArrowUpRight, IconMail } from '@/components/ui/Icons';

const CARD_ACCENTS = ['#F0C58A', '#8555FF', '#397BFF', '#53E8FF'];

const GITHUB = SOCIALS.find((s) => s.id === 'github');
const LINKEDIN = SOCIALS.find((s) => s.id === 'linkedin');
const MAILTO = `mailto:${PROFILE.email}`;

/**
 * The full real-person profile. Rendered in the scrollable Chapter 08 panel
 * only after the reveal, and reused verbatim in the editorial edition.
 */
export function HumanProfile({ flush = false }: { flush?: boolean }) {
  const portrait = PROFILE.photos.primary;
  const stripPhotos = [PROFILE.photos.full, PROFILE.photos.alt, PROFILE.photos.primary];

  return (
    <div className="human-wrap" style={flush ? { padding: 0 } : undefined}>
      {/* ---------- hero ---------- */}
      <div className="human-hero">
        <figure className="human-portrait" style={{ margin: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={portrait.src}
            alt={portrait.alt}
            width={portrait.width}
            height={portrait.height}
            decoding="async"
          />
          <figcaption className="portrait-cap">
            <span>{portrait.caption}</span>
            <span>{PROFILE.locationLine}</span>
          </figcaption>
        </figure>

        <div>
          <p className="eyebrow" style={{ color: 'var(--gold)' }}>
            {PROFILE.education.status} · {PROFILE.education.shortDegree}
          </p>
          <h2 className="human-name">{PROFILE.name}</h2>
          <div className="human-role">
            {PROFILE.role.toUpperCase()} · {PROFILE.disciplines.join(' · ').toUpperCase()}
          </div>
          <div className="human-about">
            {PROFILE.about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="human-actions">
            <a href={MAILTO} className="btn btn-primary">
              <IconMail size={14} />
              Start a conversation
            </a>
            {GITHUB ? (
              <a href={GITHUB.href} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                GitHub
                <IconArrowUpRight size={13} />
              </a>
            ) : null}
            {LINKEDIN ? (
              <a href={LINKEDIN.href} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                LinkedIn
                <IconArrowUpRight size={13} />
              </a>
            ) : null}
          </div>
        </div>
      </div>

      {/* ---------- milestones ---------- */}
      <section className="human-block" aria-labelledby="human-milestones">
        <div className="block-head">
          <span className="num">01</span>
          <h3 id="human-milestones">Milestones on record</h3>
          <span className="line" aria-hidden="true" />
        </div>
        <div className="human-grid-2">
          {MILESTONES.map((milestone, index) => (
            <article
              key={milestone.id}
              className="h-info-card"
              style={{ '--card-accent': CARD_ACCENTS[index % CARD_ACCENTS.length] } as CSSProperties}
            >
              <div className="card-status">{milestone.status}</div>
              <h4>{milestone.title}</h4>
              <p>{milestone.detail}</p>
              {milestone.href && milestone.linkLabel ? (
                <a href={milestone.href} target="_blank" rel="noopener noreferrer" className="card-link">
                  {milestone.linkLabel}
                  <IconArrowUpRight size={12} />
                </a>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      {/* ---------- education ---------- */}
      <section className="human-block" aria-labelledby="human-education">
        <div className="block-head">
          <span className="num">02</span>
          <h3 id="human-education">Education &amp; formation</h3>
          <span className="line" aria-hidden="true" />
        </div>
        <div className="timeline">
          {EDUCATION_TIMELINE.map((item) => (
            <div className="timeline-item" key={item.title}>
              <div className="t-phase">{item.phase}</div>
              <div>
                <h4>{item.title}</h4>
                <p className="t-place">{item.place}</p>
                <p className="t-note">{item.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- toolkit ---------- */}
      <section className="human-block" aria-labelledby="human-toolkit">
        <div className="block-head">
          <span className="num">03</span>
          <h3 id="human-toolkit">Toolkit</h3>
          <span className="line" aria-hidden="true" />
        </div>
        <div className="human-grid-3">
          {SKILL_GROUPS.map((group) => (
            <article
              key={group.id}
              className="skill-group-card"
              style={{ '--sg-accent': group.accent } as CSSProperties}
            >
              <h4>{group.title}</h4>
              <p className="sg-note">{group.note}</p>
              <div className="sg-skills">
                {group.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- portraits ---------- */}
      <section className="human-block" aria-labelledby="human-portraits">
        <div className="block-head">
          <span className="num">04</span>
          <h3 id="human-portraits">Portraits</h3>
          <span className="line" aria-hidden="true" />
        </div>
        <div className="photo-strip">
          {stripPhotos.map((photo) => (
            <figure key={photo.src}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                loading="lazy"
                decoding="async"
              />
              <figcaption>{photo.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ---------- journey ---------- */}
      <section className="human-block" aria-labelledby="human-journey">
        <div className="block-head">
          <span className="num">05</span>
          <h3 id="human-journey">Journey so far</h3>
          <span className="line" aria-hidden="true" />
        </div>
        <div className="journey-list">
          {JOURNEY.map((step) => (
            <article className="journey-step" key={step.step}>
              <div className="j-step">{step.step}</div>
              <h4>{step.title}</h4>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- interests ---------- */}
      <section className="human-block" aria-labelledby="human-interests">
        <div className="block-head">
          <span className="num">06</span>
          <h3 id="human-interests">Interests</h3>
          <span className="line" aria-hidden="true" />
        </div>
        <div className="tag-cloud">
          {INTERESTS.map((interest) => (
            <span key={interest}>{interest}</span>
          ))}
        </div>
      </section>

      {/* ---------- goals ---------- */}
      <section className="human-block" aria-labelledby="human-goals">
        <div className="block-head">
          <span className="num">07</span>
          <h3 id="human-goals">Building toward</h3>
          <span className="line" aria-hidden="true" />
        </div>
        <ol className="goal-list">
          {GOALS.map((goal) => (
            <li key={goal}>{goal}</li>
          ))}
        </ol>
        <p className="fine-note">
          These are directions in progress — not claims of achievement. Every project status, test count and build
          detail on this site reflects a verified artefact; nothing is invented for the story.
        </p>
      </section>
    </div>
  );
}
