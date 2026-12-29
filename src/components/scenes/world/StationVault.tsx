'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGlb } from '@/lib/assets';
import { MEMORIES } from '@/data/memories';
import { DustField } from '../shared/DustField';
import { EnergyRing, Glow, TickRing, VolumetricBeam } from '../shared/Primitives';
import { PulseLight, ShardSwarm, StationDais, chapterProgress } from './shared';

/**
 * Chapter 06 — Memory Vault. Eight authored obelisk tablets
 * (`vault-tablet.glb`), one per truthful fragment, flank a sealed identity
 * vessel that carries no name and no photograph yet. Gold inlay, drifting
 * crystal shards and quiet archival light.
 */
export function StationVault() {
  const { scene } = useGlb('vaultTablet');
  const vessel = useRef<THREE.Group>(null);
  const tabletGroups = useMemo(() => {
    if (!scene) return [];
    return MEMORIES.map(() => scene.clone(true));
  }, [scene]);
  const placed = useMemo(() => {
    const out: Array<{ pos: [number, number, number]; rot: [number, number, number] }> = [];
    const perSide = Math.ceil(MEMORIES.length / 2);
    for (let i = 0; i < MEMORIES.length; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      const z = 6.5 - row * 4.3;
      const x = side * (8.8 + (row % 2) * 1.1);
      out.push({
        pos: [x, 0.25, z],
        rot: [0, side * -0.62, 0],
      });
    }
    void perSide;
    return out;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = chapterProgress('vault');
    if (vessel.current) {
      vessel.current.position.y = 2.6 + Math.sin(t * 0.42) * 0.18;
      vessel.current.rotation.y = Math.sin(t * 0.25) * 0.16;
    }
    void delta;
    void p;
  });

  return (
    <group>
      <Glow position={[0, 4, -14]} scale={[40, 40]} color="#D5B27A" opacity={0.12} />
      <Glow position={[0, 3, -10]} scale={[22, 22]} color="#56E8FF" opacity={0.11} />

      <StationDais radius={10.4} color="#D5B27A" y={-0.2} ticks={64} />
      <TickRing radius={12.4} count={80} length={0.46} width={0.055} color="#56E8FF" opacity={0.26} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.14, 0]} longEvery={8} />
      <EnergyRing position={[0, -0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} inner={10.9} outer={11.25} color="#D5B27A" colorB="#56E8FF" opacity={0.5} speed={0.035} arcs={5} base={0.1} segments={160} />

      {/* twin processional rows of authored tablets */}
      {tabletGroups.map((tablet, i) => {
        const p = placed[i];
        return (
          <group key={i} position={p.pos} rotation={p.rot}>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[2.7, 0.24, 1.7]} />
              <meshStandardMaterial color="#0b1424" metalness={0.85} roughness={0.36} />
            </mesh>
            <group scale={0.86}>{<primitive object={tablet} />}</group>
            <pointLight position={[0, 3.4, 1.6]} color={i % 2 === 0 ? '#D5B27A' : '#56E8FF'} intensity={5} distance={8} decay={2} />
          </group>
        );
      })}

      {/* sealed identity vessel — deliberately empty of name and image */}
      <group ref={vessel} position={[0, 2.6, -2]}>
        <mesh>
          <cylinderGeometry args={[1.25, 1.65, 5.2, 8]} />
          <meshStandardMaterial
            color="#071426"
            metalness={0.7}
            roughness={0.14}
            transparent
            opacity={0.62}
            emissive="#0d2e5a"
            emissiveIntensity={0.4}
          />
        </mesh>
        <mesh position={[0, 2.72, 0]}>
          <cylinderGeometry args={[0.9, 1.3, 0.36, 8]} />
          <meshStandardMaterial color="#D5B27A" metalness={0.97} roughness={0.2} emissive="#2a1906" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0, -2.72, 0]}>
          <cylinderGeometry args={[1.8, 2.05, 0.42, 8]} />
          <meshStandardMaterial color="#0d1627" metalness={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[0, 2.98, 0]}>
          <cylinderGeometry args={[0.3, 0.52, 0.42, 8]} />
          <meshStandardMaterial color="#A96C4C" metalness={0.96} roughness={0.24} />
        </mesh>
        <EnergyRing rotation={[Math.PI / 2, 0, 0]} position={[0, 0.4, 0]} inner={2.05} outer={2.24} color="#D5B27A" colorB="#F2F4F8" opacity={0.7} speed={0.09} arcs={2} base={0.14} segments={96} />
        <EnergyRing rotation={[1.2, 0.4, 0.2]} position={[0, -0.6, 0]} inner={2.5} outer={2.64} color="#56E8FF" colorB="#D5B27A" opacity={0.46} speed={-0.06} arcs={3} base={0.1} segments={96} />
        <Glow scale={[7, 9]} color="#56E8FF" opacity={0.18} />
      </group>
      <VolumetricBeam position={[0, 10, -2]} args={[0.16, 0.7, 12]} color="#D5B27A" opacity={0.14} mode={1} />

      <group position={[0, 3.8, 0]}>
        <ShardSwarm count={34} spread={[11, 5.5, 9]} color="#D5B27A" seed={41} size={0.42} opacity={0.78} center={[0, 0, 0]} />
      </group>
      <ShardSwarm count={16} spread={[7, 4, 6]} color="#56E8FF" seed={43} size={0.3} opacity={0.65} center={[0, 2.8, -2]} />

      <DustField count={420} spread={[20, 12, 16]} shape="box" color="#D5B27A" colorB="#56E8FF" size={3.4} opacity={0.4} speed={0.28} seed={79} twinkle={0.85} />
      <DustField count={180} spread={[9, 7, 9]} shape="sphere" color="#F2F4F8" colorB="#D5B27A" size={2.4} opacity={0.34} speed={0.4} seed={83} />

      <PulseLight position={[0, 4, 5]} color="#D5B27A" intensity={38} distance={36} speed={0.45} />
      <PulseLight position={[-8, 5, 1]} color="#56E8FF" intensity={22} distance={28} speed={0.35} min={0.4} />
      <PulseLight position={[8, 5, 1]} color="#56E8FF" intensity={22} distance={28} speed={0.35} min={0.4} />
    </group>
  );
}
