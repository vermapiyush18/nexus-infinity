'use client';

import { useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bloom, ChromaticAberration, EffectComposer, Noise, ToneMapping, Vignette } from '@react-three/postprocessing';
import { BlendFunction, ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { useExperience } from '@/lib/store';
import { QUALITY_CONFIG } from '@/lib/quality';
import { CHAPTERS } from '@/data/story';
import type { SceneId } from '@/types';

import { SignalScene } from '@/components/scenes/SignalScene';
import { VoidEngineScene } from '@/components/scenes/VoidEngineScene';
import { IntelligenceCoreScene } from '@/components/scenes/IntelligenceCoreScene';
import { DomainHubScene } from '@/components/scenes/DomainHubScene';
import { IntelligenceWorld, DataWorld, MachineWorld, CosmicWorld } from '@/components/scenes/DomainScenesA';
import { DigitalWorld, QuantumWorld, CreationWorld } from '@/components/scenes/DomainScenesB';
import { MemoryVaultScene } from '@/components/scenes/MemoryVaultScene';
import { ForgeScene } from '@/components/scenes/ForgeScene';
import { FutureScene } from '@/components/scenes/FutureScene';
import { RevelationScene } from '@/components/scenes/RevelationScene';
import { HumanScene } from '@/components/scenes/HumanScene';
import { PortalScene } from '@/components/scenes/PortalScene';

/**
 * Maps every scene id from the data layer to its React Three Fiber scene.
 * To add a new scene: create the component, add it here, and reference its
 * id from a chapter or domain entry.
 */
const SCENES: Record<SceneId, React.ComponentType> = {
  signal: SignalScene,
  void: VoidEngineScene,
  core: IntelligenceCoreScene,
  domains: DomainHubScene,
  intelligence: IntelligenceWorld,
  data: DataWorld,
  machine: MachineWorld,
  cosmic: CosmicWorld,
  digital: DigitalWorld,
  quantum: QuantumWorld,
  creation: CreationWorld,
  vault: MemoryVaultScene,
  forge: ForgeScene,
  future: FutureScene,
  revelation: RevelationScene,
  human: HumanScene,
  portal: PortalScene,
};

function ActiveScene({ scene }: { scene: SceneId }) {
  const Scene = SCENES[scene] ?? SignalScene;
  return <Scene key={scene} />;
}

function PostFX({ quality }: { quality: 'high' | 'balanced' | 'performance' }) {
  const cfg = QUALITY_CONFIG[quality];
  const aberration = useMemo(
    () => new THREE.Vector2(quality === 'high' ? 0.00055 : 0.00035, quality === 'high' ? 0.0007 : 0.00045),
    [quality],
  );
  if (!cfg.postprocessing) return null;
  return (
    <EffectComposer multisampling={0} enableNormalPass={false} frameBufferType={THREE.HalfFloatType}>
      <Bloom
        intensity={quality === 'high' ? 0.85 : 0.62}
        luminanceThreshold={0.22}
        luminanceSmoothing={0.32}
        mipmapBlur
        radius={0.72}
      />
      <ChromaticAberration
        offset={aberration}
        radialModulation
        modulationOffset={0.62}
        blendFunction={BlendFunction.NORMAL}
      />
      {quality === 'high' ? (
        <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.16} />
      ) : null}
      <Vignette offset={0.26} darkness={0.62} eskil={false} blendFunction={BlendFunction.NORMAL} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}

export default function ExperienceCanvas() {
  const quality = useExperience((s) => s.quality);
  const chapterIndex = useExperience((s) => s.chapterIndex);
  const activeDomain = useExperience((s) => s.activeDomain);
  const setWebglOk = useExperience((s) => s.setWebglOk);
  const cfg = QUALITY_CONFIG[quality];

  const chapterScene = CHAPTERS[Math.min(Math.max(chapterIndex, 0), CHAPTERS.length - 1)]?.scene ?? 'signal';
  const scene: SceneId = activeDomain ?? chapterScene;

  useEffect(() => {
    // If the GPU drops the context (driver reset, memory pressure) we route to
    // the editorial experience rather than leaving a dead black canvas.
    const canvas = document.querySelector<HTMLCanvasElement>('.canvas-shell canvas');
    if (!canvas) return;
    const onLost = (event: Event) => {
      event.preventDefault();
      setWebglOk(false);
    };
    canvas.addEventListener('webglcontextlost', onLost, false);
    return () => canvas.removeEventListener('webglcontextlost', onLost, false);
  }, [setWebglOk]);

  const glSettings = useMemo(
    () => ({
      antialias: cfg.antialias,
      alpha: false,
      stencil: false,
      powerPreference: 'high-performance' as const,
      preserveDrawingBuffer: false,
    }),
    [cfg.antialias],
  );

  return (
    <div className="canvas-shell" aria-hidden="true">
      <Canvas
        dpr={cfg.dpr}
        frameloop="always"
        flat
        gl={glSettings}
        camera={{ fov: 46, near: 0.1, far: 420, position: [0, 4, 20] }}
        onCreated={({ gl }) => {
          gl.setClearColor('#030409', 1);
          gl.domElement.setAttribute('tabindex', '-1');
        }}
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <ActiveScene scene={scene} />
        <PostFX quality={quality} />
      </Canvas>
    </div>
  );
}
