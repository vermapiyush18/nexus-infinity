'use client';

import type { CSSProperties } from 'react';
import clsx from 'clsx';
import { useExperience } from '@/lib/store';
import { DOMAINS, DOMAIN_BY_ID } from '@/data/domains';
import { DOMAINS_HUB } from '@/data/story';
import { PROJECTS } from '@/data/projects';
import { Overlay, CloseButton } from './Overlay';
import { IconArrowRight } from '@/components/ui/Icons';

/**
 * Domain dossier — the DOM twin of the 3D gates. Opening a domain switches
 * the live 3D scene behind this sheet to that domain's environment.
 */
export function DomainDossier() {
  const activeDomain = useExperience((s) => s.activeDomain);
  const exitDomain = useExperience((s) => s.exitDomain);
  const stepDomain = useExperience((s) => s.stepDomain);
  const enterDomain = useExperience((s) => s.enterDomain);

  if (!activeDomain) return null;
  const domain = DOMAIN_BY_ID[activeDomain];
  if (!domain) return null;
  const index = DOMAINS.indexOf(domain);
  const next = DOMAINS[(index + 1) % DOMAINS.length];
  const related = PROJECTS.filter((p) => domain.relatedProjectIds?.includes(p.id));
  const style = { '--d-accent': domain.palette.primary } as CSSProperties;

  const openRelated = (id: string) => {
    const st = useExperience.getState();
    st.exitDomain();
    st.openProject(id);
  };

  return (
    <Overlay onClose={exitDomain} labelledBy="dossier-title">
      <div key={domain.id} className="dossier" style={style}>
        <div className="dossier-head">
          <div>
            <p className="eyebrow" style={{ color: domain.palette.primary }}>
              DOMAIN {domain.index} / 07 · {DOMAINS_HUB.hubStatus}
            </p>
            <h2
              id="dossier-title"
              className="display"
              style={{ fontSize: 'clamp(1.8rem, 3.8vw, 2.9rem)', margin: '0.45rem 0 0.3rem' }}
            >
              {domain.name}
            </h2>
            <p style={{ margin: 0, color: 'var(--mist)', fontSize: '0.92rem' }}>{domain.epithet}</p>
          </div>
          <CloseButton onClick={exitDomain} label={`Close ${domain.name} dossier`} />
        </div>

        <div className="dossier-body">
          <div className="dossier-col">
            <h3>Inside this dimension</h3>
            <p>{domain.summary}</p>
            <p>{domain.experience}</p>
            <div className="dossier-traits" aria-label="Represents">
              {domain.represents.map((trait) => (
                <span key={trait} className="chip">
                  {trait}
                </span>
              ))}
            </div>

            {related.length > 0 && (
              <>
                <h3>Built in this universe</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.9rem' }}>
                  {related.map((p) => (
                    <button key={p.id} type="button" className="btn btn-ghost" onClick={() => openRelated(p.id)}>
                      Inspect {p.title}
                      <IconArrowRight size={13} />
                    </button>
                  ))}
                </div>
              </>
            )}

            {domain.honesty && (
              <div className="dossier-honesty">
                <strong>Honest boundary</strong>
                {domain.honesty}
              </div>
            )}
          </div>

          <div className="dossier-col">
            <h3>Traces in the real world</h3>
            {domain.signals.map((sig) => (
              <div className="signal-group" key={sig.label}>
                <div className="sg-label">{sig.label}</div>
                <ul>
                  {sig.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
            <blockquote className="dossier-quote">“{domain.nexusLine}”</blockquote>
            <p className="mono-label" style={{ marginTop: '0.55rem' }}>
              — NEXUS, on {domain.name.replace(/^The\s/, '')}
            </p>
          </div>
        </div>

        <div className="dossier-foot">
          <div className="dossier-switcher" role="group" aria-label="Switch domain">
            {DOMAINS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={clsx('dossier-dot', item.id === domain.id && 'is-active')}
                aria-label={`View ${item.name}`}
                aria-current={item.id === domain.id ? 'true' : undefined}
                title={item.name}
                onClick={() => {
                  if (item.id !== domain.id) enterDomain(item.id);
                }}
              />
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button type="button" className="btn btn-ghost" onClick={exitDomain}>
              {DOMAINS_HUB.returnLabel}
            </button>
            <button type="button" className="btn btn-cyan" onClick={() => stepDomain(1)}>
              {DOMAINS_HUB.nextLabel} · {next.index}
              <IconArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </Overlay>
  );
}
