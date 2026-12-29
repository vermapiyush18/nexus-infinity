'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PLASMA_FRAGMENT, PLASMA_VERTEX, GAS_FRAGMENT, GAS_VERTEX } from '@/lib/three/worldShaders';
import { DustField } from '../shared/DustField';
import { EnergyRing, Glow, TickRing, VolumetricBeam } from '../shared/Primitives';
import { PulseLight, chapterProgress } from './shared';

/**
 * Chapter 02 — Birth of the Universe: a protostar compressor. Plasma core,
 * volumetric shells, a 1,800-particle accretion disc, twin polar jets and
 * layered bloom halos. Fully procedural and original.
 */
export function StationBirth() {
  const group = useRef<THREE.Group>(null);
  const shellA = useRef<THREE.Mesh>(null);
  const shellB = useRef<THREE.Mesh>(null);
  const disc = useRef<THREE.Group>(null);

  const plasmaUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 0.9 },
      uColorA: { value: new THREE.Color('#0B1E38') },
      uColorB: { value: new THREE.Color('#A6E8FF') },
      uColorHot: { value: new THREE.Color('#F4E4C4') },
    }),
    [],
  );
  const shellAUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0.15 },
      uColorA: { value: new THREE.Color('#A6E8FF') },
      uColorB: { value: new THREE.Color('#A6E8FF') },
    }),
    [],
  );
  const shellBUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0.09 },
      uColorA: { value: new THREE.Color('#A6E8FF') },
      uColorB: { value: new THREE.Color('#D9B77A') },
    }),
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = chapterProgress('birth');
    plasmaUniforms.uTime.value = t;
    plasmaUniforms.uPower.value = 0.72 + p * 0.55 + Math.sin(t * 0.7) * 0.08;
    shellAUniforms.uTime.value = t;
    shellBUniforms.uTime.value = t;
    if (shellA.current) shellA.current.rotation.y += delta * 0.045;
    if (shellB.current) {
      shellB.current.rotation.y -= delta * 0.03;
      shellB.current.rotation.x = Math.sin(t * 0.12) * 0.14;
    }
    if (disc.current) {
      disc.current.rotation.y += delta * 0.075;
    }
    if (group.current) group.current.position.y = 3.4 + Math.sin(t * 0.24) * 0.12;
  });

  return (
    <group ref={group} position={[0, 3.4, 0]}>
      {/* distant nebula anchor glows */}
      <Glow position={[-17, 8, -26]} scale={[36, 24]} color="#A6E8FF" opacity={0.06} />
      <Glow position={[19, 4, -30]} scale={[30, 22]} color="#A6E8FF" opacity={0.06} />
      <Glow position={[0, -1, -18]} scale={[26, 18]} color="#D9B77A" opacity={0.04} />

      {/* Twin polar jets */}
      <group>
        <VolumetricBeam position={[0, 17, -0.6]} args={[0.16, 1.35, 34]} color="#43D9FF" opacity={0.2} mode={0} />
        <VolumetricBeam position={[0, -17, -0.6]} rotation={[Math.PI, 0, 0]} args={[0.16, 1.35, 34]} color="#D9B77A" opacity={0.16} mode={0} />
        <VolumetricBeam position={[0, 10, -0.6]} args={[0.5, 0.5, 30]} color="#A6E8FF" opacity={0.06} mode={1} />
      </group>

      {/* Accretion disc and rings */}
      <group ref={disc} rotation={[0.26, 0, -0.12]}>
        <DustField count={1700} spread={[15, 1.2, 15]} shape="disc" color="#D9B77A" colorB="#43D9FF" size={6.2} opacity={0.44} speed={0.7} seed={44} twinkle={0.85} />
        <EnergyRing inner={4.2} outer={4.52} color="#D9B77A" colorB="#F4F8FF" opacity={0.72} speed={0.075} arcs={3} base={0.14} segments={160} />
        <EnergyRing inner={6.6} outer={6.92} color="#43D9FF" colorB="#F4F8FF" opacity={0.5} speed={-0.05} arcs={4} base={0.1} segments={160} />
        <EnergyRing inner={9.4} outer={9.68} color="#A6E8FF" colorB="#A6E8FF" opacity={0.42} speed={0.04} arcs={5} base={0.1} segments={160} />
        <TickRing radius={11.4} count={72} length={0.5} width={0.055} color="#D9B77A" opacity={0.36} longEvery={6} />
      </group>

      {/* Plasma core */}
      <mesh>
        <sphereGeometry args={[1.75, 64, 64]} />
        <shaderMaterial
          vertexShader={PLASMA_VERTEX}
          fragmentShader={PLASMA_FRAGMENT}
          uniforms={plasmaUniforms}
          toneMapped={false}
        />
      </mesh>
      <Glow scale={[8, 8]} color="#F4E4C4" opacity={0.16} />
      <Glow scale={[16, 16]} color="#A6E8FF" opacity={0.09} />

      {/* Nebula volumetric shells */}
      <mesh ref={shellA}>
        <sphereGeometry args={[3.6, 48, 48]} />
        <shaderMaterial
          vertexShader={GAS_VERTEX}
          fragmentShader={GAS_FRAGMENT}
          uniforms={shellAUniforms}
          transparent
          depthWrite={false}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={shellB}>
        <sphereGeometry args={[6.1, 40, 40]} />
        <shaderMaterial
          vertexShader={GAS_VERTEX}
          fragmentShader={GAS_FRAGMENT}
          uniforms={shellBUniforms}
          transparent
          depthWrite={false}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <PulseLight color="#A6E8FF" intensity={40} distance={42} speed={0.6} />
      <PulseLight position={[6, 2, 4]} color="#D9B77A" intensity={26} distance={30} speed={0.45} min={0.5} />
      <pointLight position={[-6, -3, 6]} color="#43D9FF" intensity={14} distance={26} decay={2} />
    </group>
  );
}
