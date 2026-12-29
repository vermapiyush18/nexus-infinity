'use client';

import { PROLOGUE } from '@/data/story';
import { useChapterStage } from '@/hooks/useChapterStage';
import { Insignia } from '@/components/identity/Insignia';

const LINE_THRESHOLDS = PROLOGUE.lines.map((line) => line.at);

/**
 * Chapter 01 — First Contact. The opening plate of the Long Meridian: the
 * Meridian Seal, the title, and a three-line signal that resolves as the
 * visitor begins to scroll. No profile details exist here.
 */
export function PrologueSection() {
  const stage = useChapterStage('first-contact', LINE_THRESHOLDS);
  const allLines = stage >= PROLOGUE.lines.length;

  return (
    <div className="v2-opening" aria-label="Chapter 01 — First Contact">
      <div className="v2-opening-seal">
        <Insignia size={72} variant="primary" title="NEXUS INFINITY — The Meridian Seal" />
      </div>

      <p className="v2-opening-sub">CHAPTER 01 · FIRST CONTACT</p>
      <h1 className="v2-opening-title">
        NEXUS
        <br />
        INFINITY
      </h1>
      <p className="v2-opening-sub" style={{ color: 'var(--cyan)', letterSpacing: '0.4em' }}>
        THE LONG MERIDIAN
      </p>

      <div className="v2-opening-rule" aria-hidden="true" />

      <p className="v2-opening-copy">
        One continuous descent through ten stations of an imagined universe. The NEXUS narrative is fiction — the work
        it leads toward is real, and every claim about it can be checked.
      </p>

      <div className="v2-opening-lines" aria-live="polite">
        {PROLOGUE.lines.map((line, index) =>
          index < stage ? (
            <p key={line.text} className={`v2-opening-line tone-${line.tone}`}>
              {line.text}
            </p>
          ) : null,
        )}
      </div>

      <span className="scroll-cue" style={{ marginTop: '0.2rem' }}>
        <span className="scroll-cue-line" />
        {allLines ? 'Descend to the Birth of the Universe' : PROLOGUE.scrollHint}
      </span>
    </div>
  );
}
