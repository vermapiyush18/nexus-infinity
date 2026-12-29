'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import clsx from 'clsx';
import { Insignia } from '@/components/identity/Insignia';
import {
  LOADER_STAGES,
  LOADER_TASK_COUNT,
  runLoaderTasks,
  type LoaderFailure,
  type LoaderSnapshot,
} from '@/lib/loader';
import { IconArrowRight, IconMotion } from '@/components/ui/Icons';

interface NexusLoaderProps {
  onEnter: (options: { sound: boolean }) => void;
  onSkip: () => void;
  onOpenEditorial: () => void;
  /** True while the loader performs its exit dissolve. */
  leaving?: boolean;
}

const INITIAL: LoaderSnapshot = {
  stageIndex: 0,
  progress: 0,
  taskLabel: 'Initialising signal',
  done: 0,
  total: LOADER_TASK_COUNT,
  returning: false,
  failures: [],
  ready: false,
};

/**
 * NEXUS INFINITY 2.0 loading theatre.
 *
 * Five stages (Unknown → Signal → Awakening → Intelligence Core → Entry), with
 * progress computed entirely from real tasks in `lib/loader.ts`. Skipping is
 * always available, failures degrade gracefully, and the Entry threshold lets
 * the visitor choose sound or silence.
 */
export function NexusLoader({ onEnter, onSkip, onOpenEditorial, leaving = false }: NexusLoaderProps) {
  const [snapshot, setSnapshot] = useState<LoaderSnapshot>(INITIAL);
  const [runId, setRunId] = useState(0);
  const [chosen, setChosen] = useState(false);
  const liveRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    setSnapshot({ ...INITIAL, failures: [], ready: false });
    setChosen(false);
    runLoaderTasks({
      onUpdate: (next) => {
        if (!cancelled) setSnapshot(next);
      },
      isCancelled: () => cancelled,
    }).catch((error: unknown) => {
      if (cancelled) return;
      setSnapshot((prev) => ({
        ...prev,
        failures: [
          ...prev.failures,
          {
            stage: 'entry',
            task: 'Loader routine',
            message: error instanceof Error ? error.message : 'Unexpected loader failure',
          },
        ],
        ready: true,
        progress: 1,
      }));
    });
    return () => {
      cancelled = true;
    };
  }, [runId]);

  // Move keyboard focus to the primary entry control once ready.
  useEffect(() => {
    if (!snapshot.ready || chosen) return;
    const id = window.setTimeout(() => {
      document.getElementById('loader-enter-silent')?.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(id);
  }, [snapshot.ready, chosen]);

  const stage = LOADER_STAGES[Math.min(Math.max(snapshot.stageIndex, 0), LOADER_STAGES.length - 1)];
  const pct = Math.min(100, Math.max(0, Math.round(snapshot.progress * 100)));
  const failures: LoaderFailure[] = snapshot.failures;
  const degraded = failures.length > 0;
  const hasFatal = failures.length >= 3;

  const enter = (sound: boolean) => {
    if (!snapshot.ready || chosen || leaving) return;
    setChosen(true);
    onEnter({ sound });
  };

  const retry = () => {
    if (leaving) return;
    setRunId((n) => n + 1);
  };

  return (
    <div
      className={clsx('nx-loader', leaving && 'is-leaving', snapshot.returning && 'is-returning')}
      role="dialog"
      aria-modal="true"
      aria-label="NEXUS INFINITY loading sequence"
      data-stage={stage.id}
      data-ready={snapshot.ready ? 'true' : 'false'}
    >
      <div className="nx-loader-backdrop" aria-hidden="true">
        <div className="nx-loader-stars" />
        <div className="nx-loader-aurora" />
      </div>

      {/* Skip is present from the very first frame */}
      <button type="button" className="nx-loader-skip" onClick={onSkip} disabled={leaving}>
        Skip loading
        <IconArrowRight size={12} />
      </button>

      <div className="nx-loader-frame">
        <header className="nx-loader-head">
          <div className="nx-loader-brand">
            <Insignia size={34} variant="primary" title="NEXUS INFINITY Meridian Seal" />
            <div className="nx-loader-brand-text">
              <strong>NEXUS INFINITY</strong>
              <span>THE LONG MERIDIAN</span>
            </div>
          </div>
          <span className="nx-loader-version">2.0</span>
        </header>

        <div className="nx-loader-body">
          {/* ---------- left: orbital theatre ---------- */}
          <div className="nx-loader-orbit" aria-hidden="true">
            <div className="nx-orbit-ring r1" />
            <div className="nx-orbit-ring r2" />
            <div className="nx-orbit-ring r3" />
            <div className="nx-orbit-axis" />
            <div className="nx-orbit-core">
              <Insignia size={110} variant={snapshot.ready ? 'final' : 'animated'} />
            </div>
            <div className="nx-orbit-readout">
              <span>{String(stage.index).padStart(2, '0')} / 05</span>
              <span>{pct}%</span>
            </div>
          </div>

          {/* ---------- right: stage + tasks ---------- */}
          <div className="nx-loader-panel">
            <p className="nx-loader-kicker">
              STAGE {stage.index} OF 5 · {stage.id.toUpperCase()}
            </p>
            <h1 className="nx-loader-title">{stage.name}</h1>
            <p className="nx-loader-caption">{stage.caption}</p>

            <div
              className="nx-loader-progress"
              role="progressbar"
              aria-label="Loading progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-valuetext={`${pct}% — ${snapshot.taskLabel}`}
            >
              <div className="nx-loader-progress-fill" style={{ '--p': `${pct}%` } as CSSProperties} />
            </div>

            <div className="nx-loader-status" aria-live="polite" aria-atomic="true">
              <span className="nx-loader-task">
                {snapshot.ready ? 'All real tasks settled' : snapshot.taskLabel}
              </span>
              <span className="nx-loader-count">
                {snapshot.done} / {snapshot.total} tasks
              </span>
            </div>

            <ol className="nx-loader-stages" aria-label="Loading stages">
              {LOADER_STAGES.map((s, i) => {
                const done = snapshot.ready || i < snapshot.stageIndex;
                const active = !snapshot.ready && i === snapshot.stageIndex;
                return (
                  <li
                    key={s.id}
                    className={clsx('nx-stage', done && 'is-done', active && 'is-active')}
                    aria-current={active ? 'step' : undefined}
                  >
                    <span className="nx-stage-index">{String(i + 1).padStart(2, '0')}</span>
                    <span className="nx-stage-name">{s.name}</span>
                    <span className="nx-stage-dot" aria-hidden="true" />
                  </li>
                );
              })}
            </ol>

            {/* ---------- entry threshold ---------- */}
            {snapshot.ready ? (
              <div className="nx-loader-entry" data-testid="loader-entry">
                {degraded ? (
                  <div className={clsx('nx-loader-warning', hasFatal && 'is-fatal')} role="status">
                    <strong>
                      {hasFatal ? 'Several resources could not be prepared.' : 'Some optional resources were skipped.'}
                    </strong>
                    <ul>
                      {failures.slice(0, 4).map((f) => (
                        <li key={`${f.task}-${f.message}`}>
                          {f.task}: {f.message}
                        </li>
                      ))}
                    </ul>
                    <div className="nx-loader-warning-actions">
                      <button type="button" className="btn btn-ghost" onClick={retry}>
                        Retry loading
                      </button>
                      <button type="button" className="btn btn-ghost" onClick={onOpenEditorial}>
                        Open calm edition
                      </button>
                    </div>
                  </div>
                ) : null}

                <div className="nx-loader-enter-actions">
                  <button
                    type="button"
                    id="loader-enter-silent"
                    className="btn btn-primary nx-loader-enter-btn"
                    onClick={() => enter(false)}
                    disabled={chosen || leaving}
                  >
                    Enter the Meridian
                    <IconArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost nx-loader-enter-btn"
                    onClick={() => enter(true)}
                    disabled={chosen || leaving}
                  >
                    Enter with sound
                  </button>
                </div>

                <div className="nx-loader-entry-foot">
                  <button type="button" className="nx-loader-text-btn" onClick={onOpenEditorial}>
                    <IconMotion size={13} />
                    Open calm editorial edition
                  </button>
                  <span className="nx-loader-session-note">
                    {snapshot.returning
                      ? 'Welcome back — cached resources were reused.'
                      : 'Progress reflects real asset decoding. Sound starts only when selected.'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="nx-loader-wait" aria-hidden="true">
                <span className="nx-loader-pulse" />
                <span>
                  {snapshot.returning
                    ? 'Returning visit — cached assets are reused without cinematic dwell.'
                    : 'Real resources only. No artificial delay is added to this sequence.'}
                </span>
              </div>
            )}
          </div>
        </div>

        <footer className="nx-loader-foot">
          <span>NEXUS IS A FICTIONAL NARRATIVE GUIDE · REAL WORK, HONESTLY DESCRIBED</span>
          <span ref={liveRef} className="sr-only" aria-live="polite">
            {snapshot.ready ? 'Loading complete. Entry choices are available.' : snapshot.taskLabel}
          </span>
          <span>ORIGINAL 3D ASSETS · PROCEDURAL AUDIO</span>
        </footer>
      </div>
    </div>
  );
}
