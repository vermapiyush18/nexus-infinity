'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGlb, tintGlbMaterials } from '@/lib/assets';
import { PROJECTS } from '@/data/projects';
import { useExperience } from '@/lib/store';
import { DustField } from '../shared/DustField';
import { EnergyRing, Glow, TickRing, VolumetricBeam } from '../shared/Primitives';
import { PulseLight, ShardSwarm, chapterProgress } from './shared';

const ARCHIVE_TINTS = ['#56E8FF', '#D5B27A'];

function RelicOnDais({
  index,
  projectId,
  angle,
}: {
  index: number;
  projectId: string;
  angle: number;
}) {
  const project = PROJECTS.find((p) => p.id === projectId);
  const key = project?.installation === 'veyra' ? 'relicVeyra' : project?.installation === 'voxalarm' ? 'relicVoxAlarm' : 'relicArchive';
  const isArchive = key === 'relicArchive';
  const { scene } = useGlb(key, isArchive);
  const openProject = useExperience((s) => s.openProject);
  const holder = useRef<THREE.Group>(null);
  const radius = 5.6;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  const tint = ARCHIVE_TINTS[index % ARCHIVE_TINTS.length];

  useEffect(() => {
    if (!scene || !isArchive) return;
    tintGlbMaterials(scene, { glowColor: tint, glowIntensity: 2.3, trimColor: index % 2 === 0 ? '#397BFF' : '#D5B27A' });
  }, [scene, isArchive, tint, index]);

  useEffect(() => {
    const el = holder.current;
    return () => {
      if (el) document.body.style.cursor = '';
    };
  }, []);

  useFrame((state) => {
    if (!holder.current) return;
    const t = state.clock.elapsedTime;
    holder.current.position.y = 1.2 + Math.sin(t * 0.5 + index * 1.4) * 0.14;
    holder.current.rotation.y = angle * -0.4 + Math.sin(t * 0.3 + index) * 0.12;
  });

  return (
    <group position={[x, 0, z]}>
      {/* pedestal */}
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[1.75, 2.05, 0.84, 8]} />
        <meshStandardMaterial color="#0b0f19" metalness={0.82} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.86, 0]}>
        <cylinderGeometry args={[1.5, 1.68, 0.12, 8]} />
        <meshStandardMaterial color="#A96C4C" metalness={0.95} roughness={0.28} emissive="#2a0d03" emissiveIntensity={0.4} />
      </mesh>
      <group
        ref={holder}
        position={[0, 1.2, 0]}
        scale={0.88}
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
          if (projectId) openProject(projectId);
        }}
      >
        {scene ? <primitive object={scene} /> : null}
      </group>
      <Glow position={[0, 2.8, 0]} scale={[5.2, 5.2]} color={project?.accent ?? '#D5B27A'} opacity={0.16} />
      <pointLight position={[0, 3.6, 1.6]} color={project?.accent ?? '#D5B27A'} intensity={9} distance={10} decay={2} />
    </group>
  );
}

/**
 * Chapter 07 — Creator's Forge. An authored forge dais (`forge-dais.glb`)
 * carries the four verified project relics: VEYRA prism, VoxAlarm voice
 * monolith and two archive cores. Embers drift through warm copper air.
 */
export function StationForge() {
  const { scene: dais } = useGlb('forgeDais');
  const crucible = useRef<THREE.Mesh>(null);
  const daisGroup = useRef<THREE.Group>(null);

  const relicAngles = useMemo(() => PROJECTS.map((_, i) => (i / PROJECTS.length) * Math.PI * 2 + Math.PI / 4), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = chapterProgress('forge');
    if (crucible.current) {
      crucible.current.rotation.y += Math.min(delta, 0.05) * 0.4;
      const s = 1 + Math.sin(t * 1.1) * 0.05 + p * 0.08;
      crucible.current.scale.setScalar(s);
    }
    if (daisGroup.current) daisGroup.current.rotation.y = Math.sin(t * 0.14) * 0.06;
  });

  return (
    <group>
      <Glow position={[0, 4, -13]} scale={[40, 40]} color="#A96C4C" opacity={0.16} />
      <Glow position={[0, 3, -9]} scale={[22, 22]} color="#D5B27A" opacity={0.14} />

      <TickRing radius={12.4} count={88} length={0.46} width={0.055} color="#D5B27A" opacity={0.3} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.42, 0]} longEvery={8} />
      <EnergyRing position={[0, -0.4, 0]} rotation={[-Math.PI / 2, 0, 0]} inner={11.1} outer={11.5} color="#A96C4C" colorB="#D5B27A" opacity={0.5} speed={0.04} arcs={4} base={0.1} segments={160} />

      <group position={[0, -0.35, 0]} ref={daisGroup}>
        <group scale={1.18}>{dais ? <primitive object={dais} /> : null}</group>
      </group>

      {/* crucible flame over the dais centre */}
      <group position={[0, 3.6, 0]}>
        <mesh ref={crucible}>
          <octahedronGeometry args={[0.82, 0]} />
          <meshStandardMaterial color="#D5B27A" emissive="#A96C4C" emissiveIntensity={2.8} metalness={0.3} roughness={0.25} toneMapped={false} />
        </mesh>
        <Glow scale={[7.5, 7.5]} color="#D5B27A" opacity={0.34} />
        <EnergyRing rotation={[1.1, 0.2, 0.3]} inner={1.5} outer={1.64} color="#D5B27A" colorB="#F2F4F8" opacity={0.6} speed={0.12} arcs={2} base={0.14} segments={96} />
        <EnergyRing rotation={[0.4, 1.1, 0.2]} inner={2.1} outer={2.22} color="#A96C4C" colorB="#D5B27A" opacity={0.44} speed={-0.07} arcs={3} base={0.1} segments={96} />
      </group>
      <VolumetricBeam position={[0, 9.5, 0]} args={[0.2, 1.4, 14]} color="#D5B27A" opacity={0.16} mode={1} />
      <VolumetricBeam position={[0, 5.5, -1.5]} args={[1.3, 5.8, 10]} color="#A96C4C" opacity={0.08} mode={0} />

      {PROJECTS.map((project, i) => (
        <RelicOnDais key={project.id} index={i} projectId={project.id} angle={relicAngles[i]} />
      ))}

      {/* ember stream and drifting forge residue */}
      <DustField count={680} spread={[12, 8, 11]} shape="box" color="#D5B27A" colorB="#A96C4C" size={4.4} opacity={0.6} speed={0.85} seed={97} twinkle={1} />
      <group position={[0, 1.2, 0]}>
        <ShardSwarm count={18} spread={[9, 5, 8]} color="#A96C4C" seed={31} size={0.32} opacity={0.72} center={[0, 0, 0]} />
      </group>

      <PulseLight position={[0, 4.2, 4]} color="#A96C4C" intensity={54} distance={42} speed={0.7} />
      <PulseLight position={[0, 5, 0]} color="#D5B27A" intensity={36} distance={24} speed={0.9} min={0.5} />
      <pointLight position={[-8, 5, 5]} color="#D5B27A" intensity={24} distance={30} decay={2} />
    </group>
  );
}
