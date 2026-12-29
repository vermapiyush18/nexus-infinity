'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGlb } from '@/lib/assets';
import { APERTURE_FRAGMENT, APERTURE_VERTEX } from '@/lib/three/worldShaders';
import { DustField } from '../shared/DustField';
import { EnergyRing, Glow, TickRing, VolumetricBeam } from '../shared/Primitives';
import { PulseLight, StationDais, chapterProgress } from './shared';

const LENS: [number, number, number] = [0, 4.4, 0.6];

interface BeaconSpec {
  key: 'voidEngine' | 'intelligenceCore' | 'domainGate' | 'vaultTablet' | 'forgeDais';
  label: string;
  scale: number;
  color: string;
  angle: number;
  radius: number;
  yScale: number;
}

const BEACONS: BeaconSpec[] = [
  { key: 'voidEngine', label: 'ENGINE', scale: 0.085, color: '#D9B77A', angle: Math.PI * 0.5, radius: 11.6, yScale: 0.72 },
  { key: 'intelligenceCore', label: 'CORE', scale: 0.18, color: '#43D9FF', angle: Math.PI * 0.5 + 1.257, radius: 11.2, yScale: 0.72 },
  { key: 'domainGate', label: 'DOMAINS', scale: 0.2, color: '#A6E8FF', angle: Math.PI * 0.5 + 2.513, radius: 11.8, yScale: 0.72 },
  { key: 'vaultTablet', label: 'ARCHIVE', scale: 0.3, color: '#B8C7D8', angle: Math.PI * 0.5 + 3.77, radius: 10.8, yScale: 0.72 },
  { key: 'forgeDais', label: 'FORGE', scale: 0.22, color: '#D9B77A', angle: Math.PI * 0.5 + 5.027, radius: 11.4, yScale: 0.72 },
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / Math.max(edge1 - edge0, 0.0001)));
  return t * t * (3 - 2 * t);
}

/**
 * Chapter 08 — The Truth (Convergence).
 *
 * Five beacons carrying miniatures of the earlier stations — engine, neural
 * core, domain gate, archive tablet, forge dais — orbit a wide ring and, as
 * the chapter progresses, spiral inward to gather around a single shared lens
 * above a light corridor aimed at the reveal station. The place where every
 * question converges; nothing here names or shows the creator.
 */
export function StationTruth() {
  const engine = useGlb('voidEngine');
  const intelligence = useGlb('intelligenceCore');
  const gate = useGlb('domainGate');
  const tablet = useGlb('vaultTablet');
  const forge = useGlb('forgeDais');
  const scenes = useMemo(
    () => [engine.scene, intelligence.scene, gate.scene, tablet.scene, forge.scene],
    [engine.scene, intelligence.scene, gate.scene, tablet.scene, forge.scene],
  );

  const nodeRefs = useRef<Array<THREE.Group | null>>([]);
  const beamRefs = useRef<Array<THREE.Mesh | null>>([]);
  const lensRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Group>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 0.4 },
      uColorA: { value: new THREE.Color('#43D9FF') },
      uColorB: { value: new THREE.Color('#D9B77A') },
      uDeep: { value: new THREE.Color('#030711') },
    }),
    [],
  );

  const tmpStart = useMemo(() => new THREE.Vector3(), []);
  const tmpEnd = useMemo(() => new THREE.Vector3(LENS[0], LENS[1], LENS[2]), []);
  const tmpDir = useMemo(() => new THREE.Vector3(), []);
  const tmpQuat = useMemo(() => new THREE.Quaternion(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useEffect(() => {
    // Reset refs when the GLB scenes arrive; nothing to dispose (shared cache).
  }, [scenes]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = Math.min(1, Math.max(0, chapterProgress('truth')));
    // Convergence completes near p = 0.82, then holds around the lens.
    const k = smoothstep(0.04, 0.82, p);
    const tighten = 1 - k * 0.8;

    uniforms.uTime.value = t;
    uniforms.uPower.value = 0.35 + k * 0.8 + Math.sin(t * 0.7) * 0.05;

    if (lensRef.current) {
      lensRef.current.scale.setScalar(0.65 + k * 0.45 + Math.sin(t * 0.6) * 0.015);
    }
    if (haloRef.current) haloRef.current.rotation.z = t * 0.06;

    for (let i = 0; i < BEACONS.length; i++) {
      const spec = BEACONS[i];
      const node = nodeRefs.current[i];
      if (!node) continue;
      const angle = spec.angle + k * 1.15 + t * 0.025;
      const r = spec.radius * tighten;
      const x = Math.cos(angle) * r;
      const y = LENS[1] + Math.sin(angle) * r * spec.yScale;
      const z = LENS[2] - 2.4 + k * 2.0 + Math.sin(t * 0.4 + i) * 0.08;
      node.position.set(x, y, z);
      const appear = Math.min(1, Math.max(0, p * 9 - i * 0.35));
      node.scale.setScalar(0.001 + appear * (0.7 + k * 0.3));
      node.rotation.y = t * (0.16 + i * 0.03);
      node.rotation.z = Math.sin(t * 0.3 + i) * 0.08;

      // Beam from beacon to the shared lens.
      const beam = beamRefs.current[i];
      if (beam) {
        tmpStart.set(x, y, z);
        tmpDir.copy(tmpEnd).sub(tmpStart);
        const len = tmpDir.length();
        beam.position.copy(tmpStart).addScaledVector(tmpDir, 0.5);
        tmpQuat.setFromUnitVectors(up, tmpDir.normalize());
        beam.quaternion.copy(tmpQuat);
        beam.scale.set(1, len, 1);
        const mat = beam.material as THREE.MeshBasicMaterial;
        mat.opacity = appear * (0.1 + k * 0.34) * (0.8 + 0.2 * Math.sin(t * 2 + i));
      }
    }
  });

  return (
    <group>
      {/* deep atmospheric washes */}
      <Glow position={[0, 5.4, -12]} scale={[46, 46]} color="#D9B77A" opacity={0.11} />
      <Glow position={[-8, 4.4, -9]} scale={[34, 34]} color="#43D9FF" opacity={0.12} />
      <Glow position={[8, 4.2, -9]} scale={[30, 30]} color="#A6E8FF" opacity={0.1} />

      <StationDais radius={11.8} color="#D9B77A" y={-2.4} ticks={56} />

      {/* wide convergence guide ring */}
      <EnergyRing
        position={[0, 4.4, -1.8]}
        rotation={[0, 0, 0]}
        inner={11.6}
        outer={11.84}
        color="#43D9FF"
        colorB="#F4F8FF"
        opacity={0.34}
        speed={0.045}
        arcs={3}
        base={0.1}
        segments={160}
      />
      <TickRing
        radius={12.6}
        count={88}
        length={0.44}
        width={0.05}
        color="#D9B77A"
        opacity={0.26}
        position={[0, 4.4, -1.8]}
        longEvery={8}
      />

      {/* light corridor down the axis toward the reveal station */}
      <group position={[0, 4.4, -15]}>
        <VolumetricBeam position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} args={[0.28, 1.15, 32]} color="#D9B77A" opacity={0.14} mode={1} />
        <VolumetricBeam position={[-1.6, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]} args={[0.12, 0.5, 30]} color="#43D9FF" opacity={0.12} mode={0} />
        <VolumetricBeam position={[1.6, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]} args={[0.12, 0.5, 30]} color="#A6E8FF" opacity={0.12} mode={0} />
      </group>

      {/* the shared lens */}
      <group ref={lensRef} position={LENS}>
        <mesh>
          <circleGeometry args={[2.6, 72]} />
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
        <Glow scale={[11, 11]} color="#D9B77A" opacity={0.22} />
        <Glow scale={[5.5, 5.5]} color="#43D9FF" opacity={0.24} />
        <mesh>
          <torusGeometry args={[2.72, 0.075, 10, 120]} />
          <meshStandardMaterial color="#D9B77A" metalness={0.96} roughness={0.22} emissive="#D9B77A" emissiveIntensity={1.1} toneMapped={false} />
        </mesh>
        <mesh>
          <torusGeometry args={[3.15, 0.035, 8, 120, Math.PI * 1.4]} />
          <meshStandardMaterial color="#43D9FF" emissive="#43D9FF" emissiveIntensity={1.7} roughness={0.3} toneMapped={false} />
        </mesh>
        <group ref={haloRef}>
          {[0, 1, 2, 3].map((i) => {
            const a = (i / 4) * Math.PI * 2 + 0.4;
            return (
              <mesh key={i} position={[Math.cos(a) * 3.45, Math.sin(a) * 3.45, 0]}>
                <octahedronGeometry args={[0.16, 0]} />
                <meshBasicMaterial color={i % 2 === 0 ? '#43D9FF' : '#D9B77A'} toneMapped={false} />
              </mesh>
            );
          })}
        </group>
        {/* aperture iris blades */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0.04]} rotation={[0, 0, a + 0.6]}>
              <planeGeometry args={[1.15, 0.04]} />
              <meshBasicMaterial color="#B8C7D8" transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
            </mesh>
          );
        })}
      </group>

      {/* converging beacons: miniature earlier stations */}
      {BEACONS.map((spec, i) => {
        const scene = scenes[i];
        return (
          <group
            key={spec.key}
            ref={(el) => {
              nodeRefs.current[i] = el;
            }}
            position={[0, 4.4, -1.8]}
          >
            <group scale={spec.scale}>{scene ? <primitive object={scene} /> : null}</group>
            <Glow scale={[3.2, 3.2]} color={spec.color} opacity={0.28} />
            <mesh>
              <octahedronGeometry args={[0.14, 0]} />
              <meshBasicMaterial color={spec.color} toneMapped={false} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, 0]}>
              <ringGeometry args={[0.85, 0.94, 40]} />
              <meshBasicMaterial color={spec.color} transparent opacity={0.42} side={THREE.DoubleSide} toneMapped={false} />
            </mesh>
          </group>
        );
      })}

      {/* beams joining each beacon to the lens */}
      {BEACONS.map((spec, i) => (
        <mesh
          key={`beam-${spec.key}`}
          ref={(el) => {
            beamRefs.current[i] = el;
          }}
        >
          <cylinderGeometry args={[0.024, 0.055, 1, 6]} />
          <meshBasicMaterial
            color={i % 2 === 0 ? '#D9B77A' : '#43D9FF'}
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}

      <DustField count={360} spread={[26, 16, 20]} shape="box" color="#D9B77A" colorB="#43D9FF" size={3.2} opacity={0.38} speed={0.24} seed={211} twinkle={0.8} />
      <DustField count={180} spread={[12, 9, 12]} shape="sphere" color="#F4F8FF" colorB="#A6E8FF" size={2.4} opacity={0.32} speed={0.36} seed={223} />

      <PulseLight position={[0, 4.6, 4]} color="#D9B77A" intensity={36} distance={36} speed={0.45} />
      <PulseLight position={[-8, 4.2, -1]} color="#43D9FF" intensity={22} distance={28} speed={0.32} min={0.45} />
      <PulseLight position={[8, 4.2, -1]} color="#A6E8FF" intensity={22} distance={28} speed={0.38} min={0.45} />
    </group>
  );
}
