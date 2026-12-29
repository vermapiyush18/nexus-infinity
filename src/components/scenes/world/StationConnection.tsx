'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGlb, findPart } from '@/lib/assets';
import { APERTURE_FRAGMENT, APERTURE_VERTEX } from '@/lib/three/worldShaders';
import { DustField } from '../shared/DustField';
import { EnergyRing, Glow, SignalWaves, TickRing, VolumetricBeam } from '../shared/Primitives';
import { PulseLight, StationDais, chapterProgress } from './shared';

/**
 * Chapter 10 — Next Connection. Authored signal gate (`signal-gate.glb`)
 * with turning armatures around a warm flowing aperture. Calm, open and
 * unhurried — the quiet threshold after the reveal.
 */
export function StationConnection() {
  const { scene } = useGlb('signalGate');
  const root = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Object3D | null>(null);
  const orbit = useRef<THREE.Object3D | null>(null);

  useEffect(() => {
    if (!root.current || !scene) return;
    ring.current = findPart(root.current, 'GateRing');
    orbit.current = findPart(root.current, 'GateOrbit');
  }, [scene]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 1 },
      uColorA: { value: new THREE.Color('#43D9FF') },
      uColorB: { value: new THREE.Color('#D9B77A') },
      uDeep: { value: new THREE.Color('#030711') },
    }),
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const p = chapterProgress('connection');
    uniforms.uTime.value = t;
    uniforms.uPower.value = 0.85 + Math.sin(t * 0.5) * 0.1 + p * 0.25;
    if (root.current) {
      root.current.position.y = 4.0 + Math.sin(t * 0.24) * 0.12;
    }
    if (ring.current) ring.current.rotation.z += dt * 0.07;
    if (orbit.current) {
      orbit.current.rotation.z -= dt * 0.16;
      orbit.current.rotation.x = Math.sin(t * 0.2) * 0.12;
    }
  });

  return (
    <group>
      {/* warm open horizon */}
      <Glow position={[0, 4.2, -16]} scale={[52, 42]} color="#D9B77A" opacity={0.18} />
      <Glow position={[-10, 5, -18]} scale={[30, 28]} color="#43D9FF" opacity={0.14} />
      <Glow position={[11, 3.6, -17]} scale={[26, 24]} color="#A6E8FF" opacity={0.13} />

      <StationDais radius={11.2} color="#43D9FF" y={-2.4} ticks={64} />
      <TickRing radius={13.4} count={88} length={0.46} width={0.055} color="#D9B77A" opacity={0.3} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.34, 0]} longEvery={8} />
      <EnergyRing position={[0, -2.3, 0]} rotation={[-Math.PI / 2, 0, 0]} inner={12.0} outer={12.4} color="#43D9FF" colorB="#D9B77A" opacity={0.5} speed={0.04} arcs={4} base={0.1} segments={160} />

      {/* flowing aperture behind the gate */}
      <group position={[0, 4.0, -0.8]}>
        <mesh>
          <circleGeometry args={[4.55, 64]} />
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
        <Glow scale={[17, 17]} color="#D9B77A" opacity={0.22} />
        <EnergyRing inner={4.7} outer={4.94} color="#D9B77A" colorB="#F4F8FF" opacity={0.62} speed={0.05} arcs={3} base={0.12} segments={128} />
      </group>

      <group ref={root} position={[0, 4.0, 0]}>
        <group scale={0.98}>{scene ? <primitive object={scene} /> : null}</group>
        <Glow scale={[15, 15]} color="#43D9FF" opacity={0.16} />
      </group>

      {/* calm radial signals */}
      <SignalWaves position={[0, 4.0, 0.8]} size={16} color="#43D9FF" rings={2.2} speed={0.09} opacity={0.16} thickness={0.025} />
      <VolumetricBeam position={[0, 11, -0.8]} args={[0.16, 0.9, 14]} color="#D9B77A" opacity={0.12} mode={1} />

      <DustField count={520} spread={[22, 13, 18]} shape="box" color="#D9B77A" colorB="#43D9FF" size={3.6} opacity={0.38} speed={0.22} seed={113} twinkle={0.8} />
      <DustField count={240} spread={[14, 9, 14]} shape="sphere" color="#F4F8FF" colorB="#A6E8FF" size={2.4} opacity={0.32} speed={0.3} seed={127} />

      <PulseLight position={[0, 4.6, 6]} color="#43D9FF" intensity={36} distance={40} speed={0.4} />
      <PulseLight position={[0, 4.6, -2]} color="#D9B77A" intensity={30} distance={36} speed={0.32} min={0.5} />
      <pointLight position={[-9, 6, 2]} color="#A6E8FF" intensity={22} distance={30} decay={2} />
    </group>
  );
}
