'use client';

import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { useExperience } from '@/lib/store';
import { QUALITY_CONFIG, QUALITY_ORDER } from '@/lib/quality';
import {
  IconCheck,
  IconMap,
  IconMotion,
  IconPause,
  IconPlay,
  IconQuality,
  IconSkip,
  IconSoundOff,
  IconSoundOn,
  IconVolume,
} from '@/components/ui/Icons';

type Panel = 'volume' | 'quality' | null;

export function ControlDock() {
  const autopilot = useExperience((s) => s.autopilot);
  const setAutopilot = useExperience((s) => s.setAutopilot);
  const soundOn = useExperience((s) => s.soundOn);
  const setSoundOn = useExperience((s) => s.setSoundOn);
  const volume = useExperience((s) => s.volume);
  const setVolume = useExperience((s) => s.setVolume);
  const quality = useExperience((s) => s.quality);
  const setQuality = useExperience((s) => s.setQuality);
  const reducedMotion = useExperience((s) => s.reducedMotion);
  const setReducedMotion = useExperience((s) => s.setReducedMotion);
  const worldMapOpen = useExperience((s) => s.worldMapOpen);
  const setWorldMap = useExperience((s) => s.setWorldMap);
  const chapterIndex = useExperience((s) => s.chapterIndex);
  const skipPrologue = useExperience((s) => s.skipPrologue);

  const [panel, setPanel] = useState<Panel>(null);
  const dockRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!panel) return;
    const onDown = (event: PointerEvent) => {
      if (dockRef.current && !dockRef.current.contains(event.target as Node)) setPanel(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPanel(null);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [panel]);

  const togglePanel = (next: Exclude<Panel, null>) => setPanel((p) => (p === next ? null : next));

  return (
    <div className="control-dock" ref={dockRef} role="toolbar" aria-label="Experience controls">
      {/* Cinematic tour */}
      <button
        type="button"
        className={clsx('dock-btn', autopilot && 'is-on')}
        onClick={() => setAutopilot(!autopilot)}
        aria-pressed={autopilot}
        aria-label={autopilot ? 'Pause cinematic tour' : 'Start cinematic tour'}
      >
        {autopilot ? <IconPause size={15} /> : <IconPlay size={15} />}
        <span className="dock-tour-label">{autopilot ? 'Pause tour' : 'Cinematic tour'}</span>
        <span className="dock-tip" aria-hidden="true">
          {autopilot ? 'Pause tour' : 'Cinematic tour'}
        </span>
      </button>

      <span className="dock-divider" aria-hidden="true" />

      {/* Sound toggle */}
      <button
        type="button"
        className={clsx('dock-btn', soundOn && 'is-on')}
        onClick={() => setSoundOn(!soundOn)}
        aria-pressed={soundOn}
        aria-label={soundOn ? 'Mute sound' : 'Turn sound on'}
      >
        {soundOn ? <IconSoundOn size={16} /> : <IconSoundOff size={16} />}
        <span className="dock-tip" aria-hidden="true">
          Sound: {soundOn ? 'on' : 'off'}
        </span>
      </button>

      {/* Volume panel */}
      <button
        type="button"
        className={clsx('dock-btn', panel === 'volume' && 'is-on')}
        onClick={() => togglePanel('volume')}
        aria-expanded={panel === 'volume'}
        aria-haspopup="dialog"
        aria-label="Volume"
      >
        <IconVolume size={16} />
        <span className="dock-tip" aria-hidden="true">
          Volume
        </span>
      </button>

      {/* World map */}
      <button
        type="button"
        className={clsx('dock-btn', worldMapOpen && 'is-on')}
        onClick={() => setWorldMap(!worldMapOpen)}
        aria-expanded={worldMapOpen}
        aria-haspopup="dialog"
        aria-label="Open world map"
      >
        <IconMap size={16} />
        <span className="dock-tip" aria-hidden="true">
          World map (M)
        </span>
      </button>

      {/* Quality */}
      <button
        type="button"
        className={clsx('dock-btn', panel === 'quality' && 'is-on')}
        onClick={() => togglePanel('quality')}
        aria-expanded={panel === 'quality'}
        aria-haspopup="menu"
        aria-label={`Render quality: ${QUALITY_CONFIG[quality].label}`}
      >
        <IconQuality size={16} />
        <span className="dock-tip" aria-hidden="true">
          Quality · {QUALITY_CONFIG[quality].label}
        </span>
      </button>

      {/* Reduced motion → editorial edition */}
      <button
        type="button"
        className={clsx('dock-btn', reducedMotion && 'is-on')}
        onClick={() => setReducedMotion(true)}
        aria-pressed={reducedMotion}
        aria-label="Switch to reduced-motion editorial edition"
      >
        <IconMotion size={16} />
        <span className="dock-tip" aria-hidden="true">
          Reduced motion · editorial edition
        </span>
      </button>

      {chapterIndex === 0 && (
        <>
          <span className="dock-divider" aria-hidden="true" />
          <button
            type="button"
            className="dock-btn"
            onClick={skipPrologue}
            aria-label="Skip First Contact and go to Chapter 02 — Birth of the Universe"
          >
            <IconSkip size={15} />
            <span className="dock-tip" aria-hidden="true">
              Skip to Chapter 02
            </span>
          </button>
        </>
      )}

      {panel === 'volume' && (
        <div className="dock-panel" role="dialog" aria-label="Volume control">
          <div className="mono-label" style={{ marginBottom: '0.55rem' }}>
            Ambient volume
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="dock-range"
            aria-label="Ambient volume"
          />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '0.5rem',
            }}
          >
            <span className="mono-label" aria-live="polite">
              {Math.round(volume * 100)}%
            </span>
            <button type="button" className="btn btn-ghost" style={{ padding: '0.45rem 0.8rem' }} onClick={() => setSoundOn(!soundOn)}>
              {soundOn ? 'Mute' : 'Unmute'}
            </button>
          </div>
          <p className="fine-note" style={{ marginTop: '0.6rem', fontSize: '0.66rem' }}>
            All audio is synthesised live in your browser. Nothing plays until you turn sound on.
          </p>
        </div>
      )}

      {panel === 'quality' && (
        <div className="dock-panel" role="menu" aria-label="Render quality">
          <div className="mono-label" style={{ marginBottom: '0.45rem' }}>
            Render quality
          </div>
          {QUALITY_ORDER.map((tier) => {
            const cfg = QUALITY_CONFIG[tier];
            const activeTier = tier === quality;
            return (
              <button
                key={tier}
                type="button"
                role="menuitemradio"
                aria-checked={activeTier}
                className={clsx('dock-option', activeTier && 'is-active')}
                onClick={() => setQuality(tier)}
              >
                <span>
                  <span style={{ fontWeight: 500 }}>{cfg.label}</span>
                  <small>{cfg.description}</small>
                </span>
                {activeTier && <IconCheck size={15} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
