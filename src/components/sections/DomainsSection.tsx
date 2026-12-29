'use client';

import type { CSSProperties } from 'react';
import { DOMAINS } from '@/data/domains';
import { CHAPTERS, DOMAINS_HUB } from '@/data/story';
import { useExperience } from '@/lib/store';
import { IconArrowRight } from '@/components/ui/Icons';

/**
 * Chapter 05 — the hub. Seven compact "docking" cards mirror the seven
 * clickable 3D gates floating in the centre of the scene; selecting either
 * route opens the domain dossier and swaps the live canvas to that world.
 * Copy stays at the top and the cards dock at the bottom so the gate ring
 * remains visible between them.
 */
export function DomainsSection() {
  const enterDomain = useExperience((s) => s.enterDomain);
  const chapter = CHAPTERS[4];
  const accent = { '--accent-a': chapter.accent[0], '--accent-b': chapter.accent[1] } as CSSProperties;

  return (
    <div className="chapter-copy v2-copy chapter-fill domains-copy" style={accent}>
      <div style={{ maxWidth: '46rem' }}>
        <p className="eyebrow" style={{ color: chapter.accent[0] }}>
          {DOMAINS_HUB.kicker}
        </p>
        <h2 className="chapter-heading domains-heading">
          Seven dimensions.
          <br />
          <span className="accent">One mind.</span>
        </h2>
        <p className="chapter-lede">{DOMAINS_HUB.intro}</p>
      </div>

      <div className="domain-orbits" role="group" aria-label="Seven domains">
        {DOMAINS.map((domain) => (
          <button
            key={domain.id}
            type="button"
            className="domain-card"
            style={{ '--d-accent': domain.palette.primary } as CSSProperties}
            onClick={() => enterDomain(domain.id)}
            aria-label={`Enter domain ${domain.index}: ${domain.name} — ${domain.epithet}`}
          >
            <span className="d-index">DOMAIN {domain.index}</span>
            <span className="d-name">{domain.name}</span>
            <span className="d-epithet">{domain.epithet}</span>
            <span className="d-enter">
              {DOMAINS_HUB.enterLabel}
              <IconArrowRight size={11} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
