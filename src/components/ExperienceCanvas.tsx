'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, ChromaticAberration, EffectComposer, Noise, ToneMapping, Vignette } from '@react-three/postprocessing';
import { BlendFunction, ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { useExperience } from '@/lib/store';
import { scrollState } from '@/lib/scroll';
import { QUALITY_CONFIG } from '@/lib/quality';
import { DOMAIN_WORLDS, CAMERA_KNOTS, LOOK_KNOTS, cameraKnotAt, fovAt, stationZ } from '@/world/layout';

import { PersistentCosmos } from './scenes/world/PersistentCosmos';
import { BootScene } from './scenes/world/BootScene';
import { StationFirstContact } from './scenes/world/StationFirstContact';
import { StationBirth } from './scenes/world/StationBirth';
import { StationVoidEngine } from './scenes/world/StationVoidEngine';
import { StationIntelligence } from './scenes/world/StationIntelligence';
import { StationDomains } from './scenes/world/StationDomains';
import { DomainWorldlets } from './scenes/world/DomainWorldlets';
import { StationVault } from './scenes/world/StationVault';
import { StationForge } from './scenes/world/StationForge';
import { StationFuture } from './scenes/world/StationFuture';
import { StationTruth } from './scenes/world/StationTruth';
import { StationReveal } from './scenes/world/StationReveal';
import { StationConnection } from './scenes/world/StationConnection';
import type { QualityTier } from '@/types';

/**
 * The eleven stations of The Infinite Odyssey (PROLOGUE + Chapters 01–10), in
 * chapter order. Every station stays mounted for the lifetime of the
 * experience — the camera travels between them along one spline, so nothing
 * ever remounts or cuts.
 */
const STATIONS: React.ComponentType[] = [
  StationFirstContact,
  StationBirth,
  StationVoidEngine,
  StationIntelligence,
  StationDomains,
  StationVault,
  StationForge,
  StationFuture,
  StationTruth,
  StationReveal,
  StationConnection,
];

/** Camera pose the live 3D boot frames before handing off to the Prologue. */
const BOOT_CAMERA = { pos: [-2.6, 2.5, 10.4] as [number, number, number], look: [-1.4, 2.15, 2.0] as [number, number, number], fov: 42 };

function Stations({ chapterIndex, flying }: { chapterIndex: number; flying: boolean }) {
  return (
    <>
      {STATIONS.map((Station, i) => (
        <group
          key={i}
          position={[0, 0, stationZ(i)]}
          visible={!flying && Math.abs(i - chapterIndex) <= 1}
          userData={{ station: i }}
        >
          <Station />
        </group>
      ))}
    </>
  );
}

/**
 * One continuous camera dolly. It samples the 31-knot Meridian spline from the
 * shared scroll snapshot, and — when a domain worldlet is open — blends along
 * a damped flight toward that worldlet's dedicated coordinates. Coming back
 * blends onto the spline again without a cut.
 */
function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const posCurve = useMemo(
    () => new THREE.CatmullRomCurve3(CAMERA_KNOTS.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, 'centripetal'),
    [],
  );
  const lookCurve = useMemo(
    () => new THREE.CatmullRomCurve3(LOOK_KNOTS.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, 'centripetal'),
    [],
  );
  const currentPos = useRef(new THREE.Vector3());
  const currentLook = useRef(new THREE.Vector3());
  const desiredPos = useRef(new THREE.Vector3());
  const desiredLook = useRef(new THREE.Vector3());
  const initialized = useRef(false);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);
  const right = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const lastFov = useRef(0);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const chapterIndex = scrollState.chapterIndex;
    const progress = scrollState.progress;
    const domain = useExperience.getState().activeDomain;
    const total = CAMERA_KNOTS.length - 1;

    // 1 — target pose on the Meridian spline
    const u = Math.min(1, Math.max(0, cameraKnotAt(chapterIndex, progress) / total));
    posCurve.getPoint(u, desiredPos.current);
    lookCurve.getPoint(u, desiredLook.current);
    let targetFov = fovAt(chapterIndex, progress);

    // 2 — or the active domain worldlet
    if (domain) {
      const spec = DOMAIN_WORLDS[domain];
      desiredPos.current.set(
        spec.center[0] + spec.camera[0],
        spec.center[1] + spec.camera[1],
        spec.center[2] + spec.camera[2],
      );
      desiredLook.current.set(spec.center[0] + spec.look[0], spec.center[1] + spec.look[1], spec.center[2] + spec.look[2]);
      targetFov = 46;
    }

    // 2b — the live 3D boot frames the forming Nexus Helm. When the loader
    // begins its exit (`bootLeaving`), the spline target above resumes, so the
    // camera glides from the boot hero pose straight into the Prologue — no cut.
    const boot = useExperience.getState();
    if (boot.bootActive && !boot.bootLeaving && !domain) {
      desiredPos.current.set(BOOT_CAMERA.pos[0], BOOT_CAMERA.pos[1], BOOT_CAMERA.pos[2]);
      desiredLook.current.set(BOOT_CAMERA.look[0], BOOT_CAMERA.look[1], BOOT_CAMERA.look[2]);
      targetFov = BOOT_CAMERA.fov;
    }

    if (!initialized.current) {
      initialized.current = true;
      currentPos.current.copy(desiredPos.current);
      currentLook.current.copy(desiredLook.current);
    } else {
      // Long flights to a domain worldlet use a slightly harder pull so the
      // arrival still feels cinematic, while scroll motion stays buttery.
      // During the boot handoff a slightly firmer pull eases the camera back
      // onto the Prologue spline within the loader exit dissolve.
      const flight = domain ? 2.1 : boot.bootActive && boot.bootLeaving ? 4.6 : 3.4;
      const k = 1 - Math.exp(-flight * dt);
      currentPos.current.lerp(desiredPos.current, k);
      currentLook.current.lerp(desiredLook.current, k);
    }

    // 3 — pointer parallax (small, cinematic, never enough to lose the subject)
    const px = scrollState.pointerX;
    const py = scrollState.pointerY;
    tmp.copy(currentLook.current).sub(currentPos.current).normalize();
    right.crossVectors(tmp, up).normalize();
    tmpLook
      .copy(currentPos.current)
      .addScaledVector(right, px * 1.15)
      .addScaledVector(up, py * 0.65);

    camera.position.copy(tmpLook);
    tmp.copy(currentLook.current).addScaledVector(right, px * 0.42).addScaledVector(up, py * 0.24);
    camera.up.set(0, 1, 0);
    camera.lookAt(tmp);

    const fovAlpha = 1 - Math.exp(-2.4 * dt);
    const nextFov = lastFov.current === 0 ? targetFov : camera.fov + (targetFov - camera.fov) * fovAlpha;
    lastFov.current = targetFov;
    if (Math.abs(nextFov - camera.fov) > 0.002) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

function PostFX({ quality }: { quality: QualityTier }) {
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
      {quality === 'high' ? <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.16} /> : null}
      <Vignette offset={0.26} darkness={0.62} eskil={false} blendFunction={BlendFunction.NORMAL} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}

/**
 * Persistent single-WebGL-canvas runtime for NEXUS INFINITY 3.0.
 * One <Canvas>, one cosmos, eleven stations, one camera. The canvas is never
 * unmounted between chapters, and the 3D boot sequence shares it with the
 * Prologue so the loader hands off without a cut.
 */
export default function ExperienceCanvas() {
  const quality = useExperience((s) => s.quality);
  const chapterIndex = useExperience((s) => s.chapterIndex);
  const activeDomain = useExperience((s) => s.activeDomain);
  const cfg = QUALITY_CONFIG[quality];

  useEffect(() => {
    // If the GPU drops the context (driver reset, memory pressure) route to
    // the editorial edition rather than leaving a dead black canvas.
    const canvas = document.querySelector<HTMLCanvasElement>('.canvas-shell canvas');
    if (!canvas) return;
    const onLost = (event: Event) => {
      event.preventDefault();
      useExperience.getState().setWebglOk(false);
    };
    canvas.addEventListener('webglcontextlost', onLost, false);
    return () => canvas.removeEventListener('webglcontextlost', onLost, false);
  }, [quality]);

  const glSettings = useMemo(
    () => ({
      antialias: cfg.antialias,
      alpha: false,
      stencil: false,
      depth: true,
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
        camera={{ fov: 46, near: 0.1, far: 520, position: [-3.4, 2.7, 12] }}
        onCreated={({ gl }) => {
          gl.setClearColor('#030711', 1);
          gl.domElement.setAttribute('tabindex', '-1');
        }}
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <PersistentCosmos />
        <CameraRig />
        <Stations chapterIndex={chapterIndex} flying={Boolean(activeDomain)} />
        <BootScene />
        {activeDomain ? <DomainWorldlets active={activeDomain} /> : null}
        <PostFX quality={quality} />
      </Canvas>
    </div>
  );
}
