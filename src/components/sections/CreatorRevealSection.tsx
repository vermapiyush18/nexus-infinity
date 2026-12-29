'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import clsx from 'clsx';
import { REVELATION } from '@/data/story';
import { useChapterStage } from '@/hooks/useChapterStage';
import { useExperience } from '@/lib/store';
import { Insignia } from '@/components/identity/Insignia';
import { HumanProfile } from './HumanProfile';

const B = REVELATION.beats;

/**
 * Stage thresholds for the DOM half of the Chapter 09 Creator Reveal. Each
 * stage index equals the number of thresholds passed:
 *  1–4  pre-reveal lines             5  "IDENTITY CONFIRMED"
 *  6    name letters begin lock      7  role ("THE CREATOR BEHIND NEXUS INFINITY")
 *  8    disciplines                  9  tagline
 * 10    profile layer opens         11–13 closing lines
 */
const THRESHOLDS = [
  B.line1,
  B.line2,
  B.line3,
  B.line4,
  B.monogramStart,
  B.nameStart,
  B.nameLock,
  B.nameSub,
  B.nameTagline,
  B.profileStart,
  REVELATION.postLines[0].at,
  REVELATION.postLines[1].at,
  REVELATION.postLines[2].at,
];

const NAME_ROWS = [REVELATION.nameLine1, REVELATION.nameLine2];
const CHAR_DELAY_MS = 55;

/**
 * Chapter 09 — CREATOR REVEAL. The DOM half of the identity choreography.
 *
 * Non-negotiable gating: the creator's name does not exist anywhere in the
 * rendered DOM until scroll progress crosses `beats.nameStart` (0.64), at
 * which point the 3D Nexus Helm has crested and the letters lock into place.
 * The full profile mounts only after `beats.profileStart` (0.84) and sits in
 * its own scrollable layer with a path onward to Chapter 10.
 */
export function CreatorRevealSection() {
  const stage = useChapterStage('reveal', THRESHOLDS);
  const goToChapter = useExperience((s) => s.goToChapter);
  const showName = stage >= 6;
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!showName) {
      setArmed(false);
      return;
    }
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setArmed(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [showName]);

  const preIndex = stage >= 1 && stage <= 4 ? stage - 1 : -1;
  const preLine = preIndex >= 0 ? REVELATION.preLines[preIndex] : null;
  const monogramLabelOn = stage === 5;
  const chapterMarkOn = stage >= 1 && stage <= 4;
  const nameRoleOn = stage >= 7;
  const nameDiscOn = stage >= 8;
  const nameTaglineOn = stage >= 9;
  const profileOn = stage >= 10;
  const postCount = Math.max(0, Math.min(REVELATION.postLines.length, stage - 10));

  let letterCursor = 0;

  return (
    <>
      <div className="truth-overlay">
        <div className={clsx('truth-chapter-mark', chapterMarkOn && 'is-on')}>CHAPTER 09 · CREATOR REVEAL</div>

        <div className={clsx('truth-line', !preLine && 'is-hidden')} aria-live="polite">
          {preLine ? preLine.text : '\u00A0'}
        </div>

        <div className={clsx('truth-monogram-label', monogramLabelOn && 'is-on')}>{REVELATION.monogramLabel}</div>

        {showName ? (
          <div
            className="truth-name"
            role="heading"
            aria-level={2}
            aria-label={`${REVELATION.nameLine1} ${REVELATION.nameLine2}`}
          >
            {NAME_ROWS.map((row, rowIndex) => (
              <div className="name-row" key={rowIndex} aria-hidden="true">
                {row.split('').map((letter, j) => {
                  const delay = letterCursor * CHAR_DELAY_MS;
                  letterCursor += 1;
                  return (
                    <span
                      key={`${rowIndex}-${j}`}
                      className={clsx('name-letter', armed && 'is-locked')}
                      style={{ '--char-delay': `${delay}ms` } as CSSProperties}
                    >
                      {letter}
                    </span>
                  );
                })}
              </div>
            ))}

            <div className={clsx('name-role', nameRoleOn && 'is-on')}>{REVELATION.role}</div>
            <div className={clsx('name-disciplines', nameDiscOn && 'is-on')}>{REVELATION.disciplines}</div>
            <div className={clsx('name-tagline', nameTaglineOn && 'is-on')}>{REVELATION.supportingLine}</div>
          </div>
        ) : null}

        <div className="truth-post" aria-live="polite">
          {REVELATION.postLines.map((line, index) => (
            <p
              key={line.text}
              className={clsx(index < postCount && 'is-on', index === REVELATION.postLines.length - 1 && 'is-last')}
            >
              {line.text}
            </p>
          ))}
        </div>
      </div>

      {profileOn ? (
        <div className="reveal-profile-layer" aria-label="Piyush Verma — profile after the Creator Reveal">
          <div className="reveal-profile-scroll">
            <div className="reveal-profile-badge">
              <span className="reveal-profile-badge-id">
                <Insignia size={22} variant="final" />
                CHAPTER 09 · THE CREATOR REVEALED
              </span>
              <button
                type="button"
                className="reveal-profile-continue"
                onClick={() => goToChapter(10)}
              >
                Continue to Next Connection
                <span aria-hidden="true">→</span>
              </button>
            </div>

            <div className="reveal-profile-post" aria-live="polite">
              {REVELATION.postLines.map((line, index) => (
                <p
                  key={line.text}
                  className={clsx(
                    'reveal-profile-post-line',
                    index < postCount && 'is-on',
                    index === REVELATION.postLines.length - 1 && 'is-last',
                  )}
                >
                  {line.text}
                </p>
              ))}
            </div>

            <HumanProfile />
          </div>
        </div>
      ) : null}
    </>
  );
}
