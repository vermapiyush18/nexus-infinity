'use client';

import type { CSSProperties } from 'react';
import { CHAPTERS } from '@/data/story';
import { MEMORIES } from '@/data/memories';
import { useExperience } from '@/lib/store';

const chapter = CHAPTERS[5];

/**
 * Chapter 06 — eight memory fragments. The cards and the floating 3D shards
 * open the same memory sheet; nothing tells the creator's name.
 */
export function VaultSection() {
  const openMemory = useExperience((s) => s.openMemory);
  const accent = { '--accent-a': chapter.accent[0], '--accent-b': chapter.accent[1] } as CSSProperties;

  return (
    <div className="chapter-copy v2-copy chapter-fill vault-copy" style={accent}>
      <div style={{ maxWidth: '36rem' }}>
        <p className="eyebrow" style={{ color: chapter.accent[0] }}>
          CHAPTER {chapter.number} · MEMORY
        </p>
        <h2 className="chapter-heading">
          The Memory <span className="accent">Vault</span>
        </h2>
        <p className="chapter-lede">
          Eight fragments, kept in trust. Each one records a step in a real learning journey — no embellishment, no
          invented triumph. Touch a shard in the vault, or open a fragment below.
        </p>
      </div>

      <div className="memory-constellation">
        {MEMORIES.map((memory) => (
          <button
            key={memory.id}
            type="button"
            className="memory-chip"
            style={{ '--m-accent': memory.accent } as CSSProperties}
            onClick={() => openMemory(memory.id)}
            aria-label={`Open memory ${memory.code}: ${memory.title}`}
          >
            <span className="m-code">{memory.code}</span>
            <span className="m-title">{memory.title}</span>
            <span className="m-kicker">{memory.kicker}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
