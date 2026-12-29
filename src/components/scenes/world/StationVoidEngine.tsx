'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGlb, findPart } from '@/lib/assets';
import { SINGULARITY_FRAGMENT, SINGULARITY_VERTEX } from '@/lib/three/worldShaders';
import { DustField } from '../shared/DustField';
import { EnergyRing, Glow, TickRing, VolumetricBeam } from '../shared/Primitives';
import { PulseLight, StationDais, chapterProgress } from './shared';

/**
 * Chapter 03 — Void Engine. Authored megastructure (`void-engine.glb`) with
 * three counter-rotating gyroscopic rotors, a gravitational singularity
 * shader at its heart, furnace glow and slow orbital machinery.
 */
export function StationVoidEngine() {
  const { scene } = useGlb('voidEngine');
  const frame = useRef<THREE.Group>(null);
  const rotorA = useRef<THREE.Object3D | null>(null);
  const rotorB = useRef<THREE.Object3D | null>(null);
  const rotorC = useRef<THREE.Object3D | null>(null);
  const singularity = useRef<THREE.Mesh>(null);

  useEffect(() => {
    if (!frame.current || !scene) return;
    rotorA.current = findPart(frame.current, 'RotorA');
    rotorB.current = findPart(frame.current, 'RotorB');
    rotorC.current = findPart(frame.current, 'RotorC');
  }, [scene]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 1 },
      uDeep: { value: new THREE.Color('#03040A') },
      uAccent: { value: new THREE.Color('#56E8FF') },
      uHot: { value: new THREE.Color('#D5B27A') },
    }),
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = chapterProgress('void');
    const dt = Math.min(delta, 0.05);
    uniforms.uTime.value = t;
    uniforms.uPower.value = 0.9 + Math.sin(t * 0.5) * 0.12 + p * 0.25;
    if (frame.current) {
      frame.current.rotation.y += dt * 0.018;
      frame.current.position.y = 3.2 + Math.sin(t * 0.22) * 0.16;
    }
    if (rotorA.current) rotorA.current.rotation.z += dt * (0.18 + p * 0.1);
    if (rotorB.current) {
      rotorB.current.rotation.x += dt * 0.12;
      rotorB.current.rotation.y -= dt * 0.07;
    }
    if (rotorC.current) rotorC.current.rotation.z -= dt * 0.26;
    if (singularity.current) {
      const s = 1 + Math.sin(t * 0.8) * 0.03;
      singularity.current.scale.setScalar(s);
      singularity.current.rotation.z = t * 0.1;
    }
  });

  return (
    <group>
      {/* distant accretion halo */}
      <Glow position={[0, 3.4, -8]} scale={[46, 46]} color="#D5B27A" opacity={0.11} />
      <Glow position={[0, 3.4, -6]} scale={[26, 26]} color="#56E8FF" opacity={0.13} />

      {/* warm furnace wash lights the far side of the engine */}
      <VolumetricBeam position={[0, 3.2, -12]} rotation={[0, 0, Math.PI / 2]} args={[0.3, 4.2, 30]} color="#A96C4C" opacity={0.12} mode={1} />

      <StationDais radius={12.5} color="#D5B27A" y={-6.4} ticks={64} />
      <TickRing radius={14.6} count={96} length={0.55} width={0.06} color="#56E8FF" opacity={0.28} rotation={[-Math.PI / 2, 0, 0]} position={[0, -6.35, 0]} longEvery={8} />
      <EnergyRing position={[0, -6.3, 0]} rotation={[-Math.PI / 2, 0, 0]} inner={15.6} outer={15.9} color="#D5B27A" colorB="#56E8FF" opacity={0.42} speed={0.03} arcs={4} base={0.1} segments={160} />

      <group ref={frame} position={[0, 3.2, 0]}>
        <group scale={0.74}>
          {scene ? <primitive object={scene} /> : null}

          {/* singularity heart */}
          <mesh ref={singularity}>
            <sphereGeometry args={[3.6, 48, 48]} />
            <shaderMaterial
              vertexShader={SINGULARITY_VERTEX}
              fragmentShader={SINGULARITY_FRAGMENT}
              uniforms={uniforms}
              toneMapped={false}
            />
          </mesh>

          {/* event horizon disc + accretion arcs */}
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <circleGeometry args={[3.75, 64]} />
            <meshBasicMaterial color="#03040A" side={THREE.DoubleSide} transparent opacity={0.92} />
          </mesh>
          <EnergyRing inner={4.1} outer={4.7} color="#D5B27A" colorB="#F2F4F8" opacity={0.82} speed={0.11} arcs={3} base={0.2} segments={160} />
          <EnergyRing rotation={[0.5, 0.32, 0]} inner={5.4} outer={5.65} color="#56E8FF" colorB="#F2F4F8" opacity={0.6} speed={-0.07} arcs={5} base={0.12} segments={160} />
          <EnergyRing rotation={[-0.72, 0.2, 0.5]} inner={7.1} outer={7.3} color="#A96C4C" colorB="#D5B27A" opacity={0.46} speed={0.05} arcs={4} base={0.1} segments={160} />
        </group>

        <Glow position={[0, 0, 0]} scale={[14, 14]} color="#D5B27A" opacity={0.22} />
        <Glow position={[0, 0, 0]} scale={[7, 7]} color="#F2F4F8" opacity={0.35} />
      </group>

      <DustField count={640} spread={[28, 18, 22]} shape="box" color="#D5B27A" colorB="#56E8FF" size={4.6} opacity={0.46} speed={0.34} seed={53} twinkle={0.8} />
      <DustField count={300} spread={[20, 12, 18]} shape="sphere" color="#F2F4F8" colorB="#7655D9" size={2.8} opacity={0.38} speed={0.5} seed={59} />

      <PulseLight position={[0, 3.4, 5]} color="#D5B27A" intensity={65} distance={50} speed={0.55} />
      <PulseLight position={[-11, 5, 6]} color="#56E8FF" intensity={38} distance={40} speed={0.4} min={0.4} />
      <pointLight position={[11, -2, -5]} color="#A96C4C" intensity={48} distance={44} decay={2} />
    </group>
  );
}
