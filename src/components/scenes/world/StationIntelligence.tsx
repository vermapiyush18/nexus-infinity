'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGlb, findPart } from '@/lib/assets';
import { PLASMA_FRAGMENT, PLASMA_VERTEX } from '@/lib/three/worldShaders';
import { useExperience } from '@/lib/store';
import { DustField } from '../shared/DustField';
import { EnergyRing, Glow, SignalWaves, TickRing, VolumetricBeam } from '../shared/Primitives';
import { PulseLight, StationDais, chapterProgress } from './shared';

const MODES = [
  { a: '#A6E8FF', b: '#43D9FF', hot: '#F4F8FF', crown: 0.24, pulse: 0.7 },
  { a: '#A6E8FF', b: '#A6E8FF', hot: '#F4F8FF', crown: 0.38, pulse: 0.95 },
  { a: '#D9B77A', b: '#D9B77A', hot: '#F4F8FF', crown: 0.52, pulse: 1.15 },
  { a: '#43D9FF', b: '#F4F8FF', hot: '#D9B77A', crown: 0.7, pulse: 1.35 },
];

/**
 * Chapter 04 — Intelligence Awakening. Authored neural cage
 * (`intelligence-core.glb`) around a breathing plasma core. The four
 * machine-learning concepts (Signal, Weights, Learning, Inference) visibly
 * reconfigure the core spectrum, crown speed and pulse energy.
 */
export function StationIntelligence() {
  const { scene } = useGlb('intelligenceCore');
  const group = useRef<THREE.Group>(null);
  const cage = useRef<THREE.Object3D | null>(null);
  const crownA = useRef<THREE.Object3D | null>(null);
  const crownB = useRef<THREE.Object3D | null>(null);
  const pollution = useRef(0);

  useEffect(() => {
    if (!group.current || !scene) return;
    cage.current = findPart(group.current, 'Cage');
    crownA.current = findPart(group.current, 'CrownA');
    crownB.current = findPart(group.current, 'CrownB');
  }, [scene]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 1 },
      uColorA: { value: new THREE.Color('#A6E8FF') },
      uColorB: { value: new THREE.Color('#43D9FF') },
      uColorHot: { value: new THREE.Color('#F4F8FF') },
    }),
    [],
  );

  const tmpA = useMemo(() => new THREE.Color(), []);
  const tmpB = useMemo(() => new THREE.Color(), []);
  const tmpH = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = chapterProgress('intelligence');
    const dt = Math.min(delta, 0.05);
    const mode = MODES[useExperience.getState().coreConcept % MODES.length];

    uniforms.uTime.value = t;
    const targetPower = (0.82 + p * 0.25) * mode.pulse;
    uniforms.uPower.value += (targetPower - uniforms.uPower.value) * Math.min(1, dt * 2.2);
    tmpA.set(mode.a);
    tmpB.set(mode.b);
    tmpH.set(mode.hot);
    uniforms.uColorA.value.lerp(tmpA, Math.min(1, dt * 2.2));
    uniforms.uColorB.value.lerp(tmpB, Math.min(1, dt * 2.2));
    uniforms.uColorHot.value.lerp(tmpH, Math.min(1, dt * 2.2));

    if (group.current) {
      group.current.position.y = 3.3 + Math.sin(t * 0.28) * 0.14;
    }
    if (cage.current) {
      cage.current.rotation.y -= dt * (0.05 + mode.crown * 0.14);
      cage.current.rotation.x = Math.sin(t * 0.17) * 0.08;
    }
    if (crownA.current) {
      crownA.current.rotation.y += dt * mode.crown;
      crownA.current.rotation.x += dt * 0.06;
    }
    if (crownB.current) {
      crownB.current.rotation.z -= dt * (mode.crown * 0.7 + 0.04);
      crownB.current.rotation.y += dt * 0.05;
    }
    void pollution;
  });

  return (
    <group>
      <Glow position={[0, 3.4, -10]} scale={[38, 38]} color="#A6E8FF" opacity={0.14} />
      <Glow position={[0, 3.4, -8]} scale={[24, 24]} color="#43D9FF" opacity={0.12} />

      <StationDais radius={9.6} color="#43D9FF" y={-0.2} ticks={64} />
      <TickRing radius={11.4} count={72} length={0.42} width={0.05} color="#D9B77A" opacity={0.3} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.15, 0]} longEvery={6} />

      {/* two vertical data conduits root the cortex into the dais */}
      <VolumetricBeam position={[-4.6, 6.2, -1.5]} args={[0.1, 0.5, 12.4]} color="#43D9FF" opacity={0.18} mode={1} />
      <VolumetricBeam position={[4.6, 6.2, -1.5]} args={[0.1, 0.5, 12.4]} color="#A6E8FF" opacity={0.2} mode={1} />

      <group ref={group} position={[0, 3.3, 0]}>
        <group scale={1.06}>
          {scene ? <primitive object={scene} /> : null}
          <mesh>
            <sphereGeometry args={[1.75, 48, 48]} />
            <shaderMaterial
              vertexShader={PLASMA_VERTEX}
              fragmentShader={PLASMA_FRAGMENT}
              uniforms={uniforms}
              toneMapped={false}
            />
          </mesh>
          <EnergyRing inner={2.35} outer={2.62} color="#43D9FF" colorB="#F4F8FF" opacity={0.72} speed={0.14} arcs={3} base={0.12} segments={96} />
          <EnergyRing rotation={[0.9, 0.2, 0.4]} inner={3.0} outer={3.16} color="#D9B77A" colorB="#43D9FF" opacity={0.46} speed={-0.09} arcs={4} base={0.08} segments={96} />
        </group>
        <Glow scale={[11, 11]} color="#43D9FF" opacity={0.24} />
        <Glow scale={[5.5, 5.5]} color="#F4F8FF" opacity={0.34} />
      </group>

      {/* outward pulse rings — stronger at the Inference concept */}
      <SignalWaves position={[0, 3.3, 0]} rotation={[0, 0, 0]} size={13} color="#43D9FF" rings={2.4} speed={0.14} opacity={0.2} thickness={0.03} />

      <DustField count={560} spread={[16, 11, 14]} shape="sphere" color="#43D9FF" colorB="#A6E8FF" size={3.8} opacity={0.44} speed={0.42} seed={61} twinkle={0.9} />
      <DustField count={280} spread={[22, 14, 18]} shape="box" color="#F4F8FF" colorB="#A6E8FF" size={2.4} opacity={0.34} speed={0.3} seed={67} />

      <PulseLight position={[0, 3.4, 3.8]} color="#43D9FF" intensity={46} distance={38} speed={0.75} />
      <PulseLight position={[-7, 4.5, 2]} color="#A6E8FF" intensity={26} distance={30} speed={0.5} min={0.45} />
      <PulseLight position={[7, 5, -2]} color="#D9B77A" intensity={20} distance={28} speed={0.35} min={0.4} />
    </group>
  );
}
