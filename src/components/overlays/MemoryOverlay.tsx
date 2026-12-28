'use client';

import type { CSSProperties } from 'react';
import { useExperience } from '@/lib/store';
import { MEMORIES } from '@/data/memories';
import { Overlay, CloseButton } from './Overlay';
import { IconArrowLeft, IconArrowRight } from '@/components/ui/Icons';

export function MemoryOverlay() {
  const activeMemoryId = useExperience((s) => s.activeMemoryId);
  const closeMemory = useExperience((s) => s.closeMemory);
  const openMemory = useExperience((s) => s.openMemory);

  if (!activeMemoryId) return null;
  const index = MEMORIES.findIndex((m) => m.id === activeMemoryId);
  const memory = MEMORIES[index];
  if (!memory) return null;
  const prev = MEMORIES[(index - 1 + MEMORIES.length) % MEMORIES.length];
  const next = MEMORIES[(index + 1) % MEMORIES.length];
  const style = { '--m-accent': memory.accent } as CSSProperties;

  return (
    <Overlay onClose={closeMemory} labelledBy="memory-title">
      <div key={memory.id} className="memory-sheet" style={style}>
        <div className="dossier-head">
          <div>
            <p className="eyebrow" style={{ color: memory.accent }}>
              {memory.code} / {String(MEMORIES.length).padStart(2, '0')} · {memory.kicker}
            </p>
            <h2
              id="memory-title"
              className="display"
              style={{ fontSize: 'clamp(1.7rem, 3.4vw, 2.5rem)', margin: '0.45rem 0 0.35rem' }}
            >
              {memory.title}
            </h2>
            <p style={{ margin: 0, color: 'var(--mist)', fontSize: '0.9rem', lineHeight: 1.55 }}>{memory.summary}</p>
          </div>
          <CloseButton onClick={closeMemory} label={`Close memory: ${memory.title}`} />
        </div>

        <div className="memory-body">
          {memory.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <div className="memory-facts">
            {memory.facts.map((fact) => (
              <div className="memory-fact" key={fact.label}>
                <span>{fact.label}</span>
                <strong>{fact.value}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="project-foot">
          <span className="mono-label">
            Fragment {index + 1} of {MEMORIES.length}
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            <button type="button" className="btn btn-ghost" onClick={() => openMemory(prev.id)} aria-label={`Previous memory: ${prev.title}`}>
              <IconArrowLeft size={13} />
              Previous
            </button>
            <button type="button" className="btn btn-cyan" onClick={() => openMemory(next.id)} aria-label={`Next memory: ${next.title}`}>
              Next
              <IconArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </Overlay>
  );
}
