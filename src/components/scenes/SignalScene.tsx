'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DustField } from './shared/DustField';
import { EnergyRing, Glow, SignalWaves, TickRing, VolumetricBeam } from './shared/Primitives';
import { useCinematicCamera } from '@/lib/three/useCinematicCamera';
import { scrollState, smoothstep } from '@/lib/scroll';
import { useQualityConfig } from '@/hooks/useQuality';

/**
 * PROLOGUE — THE SIGNAL.
 * Near-black void. Dust slowly emerges; a distant signal wakes; a colossal
 * structure surfaces from the fog as the camera drifts toward it. The intro
 * unfolds on a timer, accelerated by scroll.
 */
const INTRO_SECONDS = 11;

export function SignalScene() {
  const cfg = useQualityConfig();
  const t0 = useRef<number | null>(null);
  const introRef = useRef(0);
  const spin = useRef<THREE.Group>(null);
  const arcsRef = useRef<THREE.Group>(null);
  const mat = useMemo(
    () => ({
      metal: new THREE.MeshStandardMaterial({
        color: '#071426',
        metalness: 0.92,
        roughness: 0.42,
        transparent: true,
        opacity: 0,
      }),
      dark: new THREE.MeshStandardMaterial({
        color: '#030711',
        metalness: 0.7,
        roughness: 0.55,
        transparent: true,
        opacity: 0,
      }),
      edge: new THREE.MeshBasicMaterial({ color: '#43D9FF', transparent: true, opacity: 0 }),
      ember: new THREE.MeshBasicMaterial({ color: '#D9B77A', transparent: true, opacity: 0 }),
    }),
    [],
  );

  useCinematicCamera(
    () => scrollState.byId.prologue ?? 0,
    (p, t) => {
      if (t0.current === null) t0.current = t;
      const intro = smoothstep(0, INTRO_SECONDS, t - t0.current);
      const ease = p * p * (3 - 2 * p);
      const drift = (t - t0.current) * 0.02;
      return {
        pos: [
          Math.sin(t * 0.07) * 1.3 + Math.sin(t * 0.043 + 1.2) * 0.6,
          1.9 + Math.sin(t * 0.09) * 0.3 + ease * 1.7,
          31 - intro * 8 - ease * 15 - drift,
        ],
        look: [0.5, 2.8 + ease * 1.3, -42],
        fov: 42 + ease * 9,
      };
    },
    { lambda: 1.6, parallax: 0.7, lookParallax: 0.5 },
  );

  useFrame((state) => {
    if (t0.current === null) t0.current = state.clock.elapsedTime;
    const intro = smoothstep(0, INTRO_SECONDS, state.clock.elapsedTime - t0.current);
    introRef.current = intro;
    mat.metal.opacity = intro * 0.95;
    mat.dark.opacity = intro * 0.9;
    mat.edge.opacity = intro * 0.5;
    mat.ember.opacity = intro * 0.85;
    if (spin.current) {
      spin.current.rotation.z = state.clock.elapsedTime * 0.02;
      spin.current.rotation.x = 0.16 + Math.sin(state.clock.elapsedTime * 0.05) * 0.03;
    }
    if (arcsRef.current) {
      arcsRef.current.rotation.z = -state.clock.elapsedTime * 0.014;
    }
  });

  return (
    <>
      <color attach="background" args={['#030711']} />
      <fog attach="fog" args={['#030711', 34, 150]} />
      <ambientLight intensity={0.35} color="#1E5F86" />
      <pointLight position={[0, 5, -20]} intensity={900} distance={80} decay={2} color="#A6E8FF" />
      <pointLight position={[26, 10, -50]} intensity={600} distance={90} decay={2} color="#D9B77A" />

      {/* Colossal structure surfacing from the fog */}
      <group position={[1, 3, -76]}>
        <group ref={spin}>
          <mesh material={mat.metal}>
            <torusGeometry args={[26, 0.85, 12, 110]} />
          </mesh>
          <mesh material={mat.metal} position={[-6, 2, -16]} rotation={[0.1, 0.3, 0.2]}>
            <torusGeometry args={[19, 0.55, 10, 90]} />
          </mesh>
          <mesh material={mat.metal} position={[0, 0, 4]} rotation={[0, 0, 0]}>
            <boxGeometry args={[3.2, 58, 3.2]} />
          </mesh>
          <mesh material={mat.dark} position={[14, -6, 2]} rotation={[0, 0, -0.18]}>
            <boxGeometry args={[5, 34, 5]} />
          </mesh>
          <mesh material={mat.dark} position={[-15, -8, 2]} rotation={[0, 0, 0.16]}>
            <boxGeometry args={[4.5, 30, 4.5]} />
          </mesh>
          {/* rim light arcs */}
          <mesh material={mat.edge} position={[0, 0, 0.9]}>
            <torusGeometry args={[26, 0.07, 6, 120]} />
          </mesh>
          {/* small ember lights on the structure */}
          {[
            [12, 12, 2],
            [-13, 10, 2],
            [20, -5, 2],
            [-21, -6, 2],
            [4, 22, 2],
          ].map((p, i) => (
            <Glow key={i} position={p as [number, number, number]} scale={5.5} color="#D9B77A" opacity={0.55} />
          ))}
        </group>
        <group ref={arcsRef}>
          {Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <mesh key={i} material={mat.dark} position={[Math.cos(a) * 36, Math.sin(a) * 36, -6]} rotation={[0, 0, a + Math.PI / 2]}>
                <boxGeometry args={[7, 1.4, 1.4]} />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* The signal — a distant energy source that wakes up */}
      <group position={[0, 4.2, -38]}>
        <SignalPulse introRef={introRef} />
        <VolumetricBeam args={[0.12, 0.5, 46]} position={[0, 6, -2]} color="#A6E8FF" opacity={0.34} mode={1} />
        <Glow scale={[10, 10]} color="#43D9FF" opacity={0.55} />
        <Glow scale={[26, 26]} color="#43D9FF" opacity={0.28} />
        <mesh>
          <sphereGeometry args={[0.32, 16, 16]} />
          <meshBasicMaterial color="#F4F8FF" toneMapped={false} />
        </mesh>
      </group>

      {/* Distant ember anomaly */}
      <group position={[30, 17, -62]}>
        <Glow scale={[16, 16]} color="#D9B77A" opacity={0.5} />
        <Glow scale={[5, 5]} color="#F4E4C4" opacity={0.75} />
        <mesh material={mat.ember}>
          <sphereGeometry args={[0.6, 16, 16]} />
        </mesh>
      </group>

      {/* Fine cosmic dust emerging from darkness */}
      <DustField
        count={Math.round(760 * cfg.density)}
        spread={[46, 26, 52]}
        shape="box"
        color="#A6E8FF"
        colorB="#A6E8FF"
        size={5.2}
        opacity={0.62}
        speed={0.5}
        seed={11}
      />
      <group position={[0, 5, -38]}>
        <TickRing radius={4.2} count={48} length={0.14} width={0.03} color="#A6E8FF" opacity={0.3} longEvery={4} />
      </group>
      <group position={[0, 5, -38]}>
        <EnergyRing inner={5.2} outer={5.26} color="#43D9FF" colorB="#F4F8FF" opacity={0.22} speed={0.05} arcs={1} base={0.1} />
      </group>
    </>
  );
}

function SignalPulse({ introRef }: { introRef: React.RefObject<number> }) {
  const waves = useRef(0);
  const beacon = useRef(0);
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    const intro = introRef.current ?? 0;
    waves.current = intro * (0.55 + 0.25 * Math.sin(state.clock.elapsedTime * 1.1));
    beacon.current = intro;
    if (group.current) {
      const s = 0.5 + intro * 0.5;
      group.current.scale.setScalar(s);
      group.current.visible = intro > 0.01;
    }
  });
  return (
    <group ref={group}>
      <SignalWaves position={[0, 0, -1]} size={13} color="#A6E8FF" rings={2.4} speed={0.26} opacity={0.8} thickness={0.045} intensity={waves} />
      {/* crisp pulse rings that expand and vanish */}
      <PulseRings />
    </group>
  );
}

function PulseRings() {
  const refs = useRef<Array<THREE.Mesh | null>>([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const phase = (t * 0.22 + i / 3) % 1;
      const s = 1.2 + phase * 9;
      mesh.scale.setScalar(s);
      const m = mesh.material as THREE.MeshBasicMaterial;
      m.opacity = (1 - phase) * (1 - phase) * 0.55;
    });
  });
  return (
    <>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={[0, 0, -0.6]}
        >
          <ringGeometry args={[0.96, 1, 64]} />
          <meshBasicMaterial
            color="#A6E8FF"
            transparent
            opacity={0.4}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      ))}
    </>
  );
}
