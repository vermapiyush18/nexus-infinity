'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGlb } from '@/lib/assets';
import { FUTURE_AMBITIONS } from '@/data/story';
import { useExperience } from '@/lib/store';
import { APERTURE_FRAGMENT, APERTURE_VERTEX } from '@/lib/three/worldShaders';
import { DustField } from '../shared/DustField';
import { EnergyRing, Glow, SignalWaves, VolumetricBeam } from '../shared/Primitives';
import { PulseLight } from './shared';

const PORTALS: Array<{ pos: [number, number, number]; r: number }> = [
  { pos: [-6.2, 4.4, 3.5], r: 2.0 },
  { pos: [5.6, 5.2, 0.4], r: 2.2 },
  { pos: [-4.2, 6.0, -4.6], r: 2.5 },
  { pos: [4.8, 6.8, -9.6], r: 2.8 },
  { pos: [-2.6, 7.6, -15.2], r: 3.1 },
  { pos: [2.2, 8.4, -21.5], r: 3.5 },
];

const PORTAL_COLORS = ['#56E8FF', '#397BFF', '#7655D9', '#D5B27A', '#A96C4C', '#F2F4F8'];

function LockedPortal({ index }: { index: number }) {
  const spec = PORTALS[index];
  const color = PORTAL_COLORS[index % PORTAL_COLORS.length];
  const ring = useRef<THREE.Group>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 0.35 },
      uColorA: { value: new THREE.Color(color) },
      uColorB: { value: new THREE.Color('#101B31') },
      uDeep: { value: new THREE.Color('#03040A') },
    }),
    [color],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const active = useExperience.getState().activeFuturePortal === FUTURE_AMBITIONS[index].id;
    uniforms.uTime.value = t;
    const target = active ? 1.15 : 0.36 + Math.sin(t * 0.6 + index) * 0.08;
    uniforms.uPower.value += (target - uniforms.uPower.value) * Math.min(1, delta * 3);
    if (ring.current) ring.current.rotation.z += Math.min(delta, 0.05) * (active ? 0.5 : 0.1);
  });

  return (
    <group position={spec.pos}>
      <group
        ref={ring}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = '';
        }}
        onClick={(e) => {
          e.stopPropagation();
          const st = useExperience.getState();
          const id = FUTURE_AMBITIONS[index].id;
          st.setFuturePortal(st.activeFuturePortal === id ? null : id);
        }}
      >
        <mesh>
          <torusGeometry args={[spec.r, 0.09, 10, 96]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.5} metalness={0.7} roughness={0.28} toneMapped={false} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <torusGeometry args={[spec.r * 1.08, 0.025, 6, 96]} />
          <meshBasicMaterial color="#D5B27A" transparent opacity={0.5} toneMapped={false} />
        </mesh>
        {/* four lock anchors */}
        {[0, 1, 2, 3].map((k) => {
          const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
          return (
            <mesh key={k} position={[Math.cos(a) * spec.r * 1.08, Math.sin(a) * spec.r * 1.08, 0]}>
              <octahedronGeometry args={[0.13, 0]} />
              <meshBasicMaterial color={color} toneMapped={false} />
            </mesh>
          );
        })}
      </group>
      <mesh position={[0, 0, -0.15]}>
        <circleGeometry args={[spec.r * 0.94, 48]} />
        <shaderMaterial
          vertexShader={APERTURE_VERTEX}
          fragmentShader={APERTURE_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <Glow position={[0, 0, -0.4]} scale={[spec.r * 2.9, spec.r * 2.9]} color={color} opacity={0.18} />
    </group>
  );
}

/**
 * Chapter 08 — Unwritten Future. An unfinished orbital arc
 * (`future-horizon.glb`) and six deliberately locked light portals receding
 * into a golden-blue dawn. Nothing here claims to be achieved.
 */
export function StationFuture() {
  const { scene } = useGlb('futureHorizon');
  const horizon = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (horizon.current) {
      horizon.current.position.y = 0.6 + Math.sin(t * 0.18) * 0.2;
      horizon.current.rotation.z = Math.sin(t * 0.12) * 0.02;
    }
    void t;
  });

  return (
    <group>
      {/* dawn atmosphere */}
      <Glow position={[0, 6, -26]} scale={[64, 46]} color="#D5B27A" opacity={0.2} />
      <Glow position={[-14, 8, -30]} scale={[42, 34]} color="#397BFF" opacity={0.17} />
      <Glow position={[16, 4, -28]} scale={[36, 28]} color="#7655D9" opacity={0.14} />
      <Glow position={[0, 3, -16]} scale={[28, 24]} color="#56E8FF" opacity={0.1} />

      {/* warm-blue horizon seam */}
      <VolumetricBeam position={[0, 2.2, -30]} rotation={[0, 0, Math.PI / 2]} args={[0.7, 2.8, 52]} color="#D5B27A" opacity={0.12} mode={0} />
      <VolumetricBeam position={[0, 2.4, -32]} rotation={[0, 0, Math.PI / 2]} args={[0.9, 3.6, 62]} color="#397BFF" opacity={0.1} mode={0} />

      {/* authored unfinished arc */}
      <group ref={horizon} position={[0, 0.6, -13]}>
        <group scale={0.56} rotation={[0.06, 0.1, 0.04]}>
          {scene ? <primitive object={scene} /> : null}
        </group>
      </group>

      {/* six locked portals */}
      {PORTALS.map((_, i) => (
        <LockedPortal key={i} index={i} />
      ))}

      {/* fragile approach rings under the traveller */}
      <EnergyRing position={[0, -1.4, 0]} rotation={[-Math.PI / 2, 0, 0]} inner={4.6} outer={4.9} color="#397BFF" colorB="#D5B27A" opacity={0.34} speed={0.05} arcs={3} base={0.08} segments={128} />
      <SignalWaves position={[0, 8.6, -21.5]} rotation={[0, 0, 0]} size={12} color="#D5B27A" rings={2.2} speed={0.1} opacity={0.12} thickness={0.025} />

      <DustField count={620} spread={[22, 13, 26]} shape="box" color="#397BFF" colorB="#D5B27A" size={4} opacity={0.42} speed={0.25} seed={89} twinkle={0.9} />
      <DustField count={320} spread={[12, 8, 12]} shape="sphere" color="#F2F4F8" colorB="#56E8FF" size={2.6} opacity={0.38} speed={0.35} seed={91} twinkle={1} />

      <PulseLight position={[0, 5, 8]} color="#D5B27A" intensity={34} distance={42} speed={0.35} />
      <PulseLight position={[-10, 6, -4]} color="#397BFF" intensity={30} distance={40} speed={0.3} min={0.45} />
      <pointLight position={[10, 7, -12]} color="#56E8FF" intensity={24} distance={36} decay={2} />
    </group>
  );
}
