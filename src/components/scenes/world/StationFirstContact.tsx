'use client';

import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGlb, findPart } from '@/lib/assets';
import { EnergyRing, SignalWaves, VolumetricBeam, Glow } from '../shared/Primitives';
import { DustField } from '../shared/DustField';
import { PulseLight, StationDais } from './shared';

/**
 * Chapter 01 — First Contact: a lone derelict listening probe adrift inside a
 * slow field of signal rings. Authored GLB (`listener-probe.glb`) with
 * procedural wavefronts and a dim cyan beacon.
 */
export function StationFirstContact() {
  const { scene } = useGlb('listenerProbe');
  const root = useRef<THREE.Group>(null);
  const dish = useRef<THREE.Object3D | null>(null);

  useEffect(() => {
    if (!root.current || !scene) return;
    dish.current = findPart(root.current, 'ProbeDish');
  }, [scene]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (root.current) {
      root.current.position.y = 2.35 + Math.sin(t * 0.32) * 0.16;
      root.current.rotation.z = Math.sin(t * 0.21) * 0.035;
      root.current.rotation.y = 0.14 + Math.sin(t * 0.18) * 0.08;
    }
    if (dish.current) {
      dish.current.rotation.y = 0.18 + Math.sin(t * 0.38) * 0.32;
      dish.current.rotation.x = -0.42 + Math.sin(t * 0.27) * 0.06;
    }
    void delta;
  });

  return (
    <group>
      {/* broken orbital debris arc behind the probe */}
      <group position={[0, 3.2, -10]}>
        <mesh rotation={[0.18, 0.1, 0.35]}>
          <torusGeometry args={[19, 0.14, 8, 96, Math.PI * 1.15]} />
          <meshStandardMaterial color="#0d1626" metalness={0.85} roughness={0.42} />
        </mesh>
        <mesh rotation={[0.18, 0.1, 0.35]}>
          <torusGeometry args={[19.4, 0.035, 6, 96, Math.PI * 0.7]} />
          <meshStandardMaterial color="#D5B27A" metalness={0.95} roughness={0.28} emissive="#3a250d" emissiveIntensity={0.4} />
        </mesh>
      </group>

      {/* far beacon streak */}
      <VolumetricBeam position={[-17, 8, -22]} rotation={[0, 0, Math.PI / 2.35]} args={[0.1, 2.6, 26]} color="#56E8FF" opacity={0.11} mode={0} />

      <StationDais radius={8.4} color="#56E8FF" y={-0.4} ticks={44} />

      <group ref={root} position={[0, 2.35, 0]} scale={1.04}>
        {scene ? <primitive object={scene} /> : null}
        <Glow position={[0, 0.3, 2.2]} scale={[7, 7]} color="#56E8FF" opacity={0.2} />
        <Glow position={[-5.2, 0.1, 0.2]} scale={[4.4, 4.4]} color="#397BFF" opacity={0.24} />
      </group>

      {/* Four expanding wavefronts emitted by the probe */}
      <SignalWaves position={[0, 2.7, 1.6]} size={17} color="#56E8FF" rings={3.1} speed={0.16} opacity={0.42} thickness={0.035} />
      <SignalWaves position={[0, 2.7, -1.2]} size={23} color="#397BFF" rings={2.2} speed={0.1} opacity={0.22} thickness={0.028} />

      <EnergyRing position={[0, 2.4, -2.5]} rotation={[0.12, 0.06, 0.2]} inner={9.2} outer={9.36} color="#56E8FF" colorB="#F2F4F8" opacity={0.5} speed={0.045} arcs={2} base={0.12} />
      <EnergyRing position={[0, 2.4, -4.5]} rotation={[-0.16, 0.08, -0.3]} inner={13.5} outer={13.62} color="#397BFF" colorB="#56E8FF" opacity={0.38} speed={-0.035} arcs={3} base={0.1} />

      <DustField count={220} spread={[20, 11, 14]} shape="box" color="#56E8FF" colorB="#F2F4F8" size={3.1} opacity={0.42} speed={0.3} seed={31} />

      <PulseLight position={[-1.8, 3.4, 3.2]} color="#56E8FF" intensity={22} distance={26} speed={0.7} />
      <PulseLight position={[4, 2.5, -2]} color="#397BFF" intensity={16} distance={24} speed={0.4} min={0.4} />
    </group>
  );
}
