'use client';

import { useEffect, useState } from 'react';
import { PROLOGUE } from '@/data/story';
import { scrollToChapterProgress } from '@/lib/scroll';
import { useChapterStage } from '@/hooks/useChapterStage';
import { useExperience } from '@/lib/store';
import { OriginSigil } from '@/components/identity/Mark';
import { IconArrowRight } from '@/components/ui/Icons';

const LINE_THRESHOLDS = PROLOGUE.lines.map((line) => line.at);

/**
 * Prologue — a quiet boot screen (no text spoilers, neutral NEXUS mark) that
 * asks for one gesture before enabling ambient sound. Scrolling past the boot
 * card also begins the transmission.
 */
export function PrologueSection() {
  const stage = useChapterStage('prologue', LINE_THRESHOLDS);
  const uplink = useExperience((s) => s.uplink);
  const establishUplink = useExperience((s) => s.establishUplink);
  const skipPrologue = useExperience((s) => s.skipPrologue);
  const [typed, setTyped] = useState(0);

  const activeIndex = Math.min(Math.max(stage - 1, 0), PROLOGUE.lines.length - 1);
  const activeLine = PROLOGUE.lines[activeIndex];
  const typing = stage >= 1 && typed < activeLine.text.length;

  useEffect(() => {
    if (stage < 1) {
      setTyped(0);
      return;
    }
    setTyped(0);
    let raf = 0;
    let start = 0;
    const step = (now: number) => {
      if (!start) start = now;
      const next = Math.min(activeLine.text.length, Math.floor((now - start) / 24));
      setTyped(next);
      if (next < activeLine.text.length) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [stage, activeLine.text.length]);

  const begin = () => {
    if (!uplink) establishUplink();
    scrollToChapterProgress('prologue', 0.04, true);
  };

  return (
    <>
      <button
        type="button"
        className="skip-intro btn btn-ghost"
        style={{ padding: '0.55rem 0.9rem' }}
        onClick={skipPrologue}
      >
        {PROLOGUE.skipLabel}
        <IconArrowRight size={12} />
      </button>

      <div className="chapter-copy" style={{ display: 'flex', justifyContent: 'center' }}>
        {stage < 1 ? (
          <div className="prologue-boot">
            <OriginSigil size={46} />
            <h1 className="prologue-title">
              NEXUS INFINITY
              <span>A LIVING UNIVERSE</span>
            </h1>
            <button type="button" className="btn btn-primary" onClick={begin}>
              {uplink ? 'UPLINK ESTABLISHED · BEGIN' : PROLOGUE.bootLabel}
            </button>
            <p className="fine-note" style={{ textAlign: 'center', margin: 0 }}>
              {PROLOGUE.bootNote}
            </p>
            <span className="scroll-cue">
              <span className="scroll-cue-line" />
              {PROLOGUE.scrollHint}
            </span>
          </div>
        ) : (
          <div className="prologue-boot" style={{ minHeight: '42svh', justifyContent: 'center' }}>
            <OriginSigil size={34} />
            <div className="prologue-lines" aria-label="Incoming transmission">
              {PROLOGUE.lines.map((line, index) => {
                if (index > stage - 1) return null;
                const isActive = index === stage - 1;
                const text = isActive ? line.text.slice(0, typed) : line.text;
                return (
                  <p
                    key={line.text}
                    className={`prologue-line tone-${line.tone}${isActive && typing ? ' typed-caret' : ''}`}
                  >
                    {text}
                  </p>
                );
              })}
            </div>
            {!typing && stage < PROLOGUE.lines.length ? (
              <span className="scroll-cue">
                <span className="scroll-cue-line" />
                {PROLOGUE.scrollHint}
              </span>
            ) : null}
            {stage >= PROLOGUE.lines.length && !typing ? (
              <span className="scroll-cue">
                <span className="scroll-cue-line" />
                Descend into the Void Engine
              </span>
            ) : null}
          </div>
        )}
      </div>
    </>
  );
}
