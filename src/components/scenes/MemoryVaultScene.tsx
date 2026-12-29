'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DustField } from './shared/DustField';
import { EnergyRing, Glow, TickRing } from './shared/Primitives';
import { useCinematicCamera } from '@/lib/three/useCinematicCamera';
import { scrollState } from '@/lib/scroll';
import { makeGradientEnv } from '@/lib/three/textures';
import { useQualityConfig, seededRandom } from '@/hooks/useQuality';
import { useExperience } from '@/lib/store';
import { MEMORIES } from '@/data/memories';
import type { Memory } from '@/types';

/* ------------------------------------------------------------------ */
/* Floating archive shards                                             */
/* ------------------------------------------------------------------ */

function MemoryShard({ memory, index, base }: { memory: Memory; index: number; base: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const state = useRef({ hover: 0, targeting: false });
  const accent = useMemo(() => new THREE.Color(memory.accent), [memory.accent]);
  const geo = useMemo(() => new THREE.OctahedronGeometry(0.62, 0), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(geo), [geo]);

  useFrame((s, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = s.clock.elapsedTime;
    const target = state.current.targeting ? 1 : 0;
    state.current.hover += (target - state.current.hover) * (1 - Math.exp(-8 * dt));
    const h = state.current.hover;
    const g = group.current;
    if (g) {
      g.position.y = base[1] + Math.sin(t * 0.7 + index * 1.7) * 0.32;
      g.position.x = base[0] + Math.sin(t * 0.3 + index) * 0.18;
      g.scale.setScalar(1 + h * 0.28);
    }
    if (inner.current) {
      inner.current.rotation.y = t * 0.45 + index;
      inner.current.rotation.x = Math.sin(t * 0.4 + index) * 0.3;
    }
  });

  return (
    <group
      ref={group}
      position={base}
      onPointerOver={(e) => {
        e.stopPropagation();
        state.current.targeting = true;
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        state.current.targeting = false;
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        useExperience.getState().openMemory(memory.id);
      }}
    >
      <group ref={inner}>
        <mesh geometry={geo}>
          <meshStandardMaterial
            color="#071426"
            metalness={0.9}
            roughness={0.18}
            emissive={accent}
            emissiveIntensity={0.65}
            envMapIntensity={1.25}
            transparent
            opacity={0.92}
          />
        </mesh>
        <lineSegments geometry={edges}>
          <lineBasicMaterial color={accent} toneMapped={false} transparent opacity={0.95} />
        </lineSegments>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.08, 0.025, 6, 48]} />
          <meshBasicMaterial color={accent} toneMapped={false} transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>
      <Glow scale={[4.2, 4.2]} color={memory.accent} opacity={0.5} />
      <pointLight color={memory.accent} intensity={18} distance={7} decay={2} />
      {/* ordinal marker */}
      <mesh position={[0, 1.4, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.12, 0.12, 0.12]} />
        <meshBasicMaterial color="#F4F8FF" toneMapped={false} />
      </mesh>
      <group visible={false} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

const SHARD_POSITIONS: Array<[number, number, number]> = [
  [-1.7, 5.6, 5.2],
  [1.9, 4.6, 2.4],
  [-2.6, 4.2, -0.2],
  [2.5, 6.2, -2.4],
  [-1.4, 5.2, -5.0],
  [2.0, 4.0, -7.6],
  [-2.2, 6.0, -10.2],
  [0.8, 5.0, -12.8],
];

export function MemoryVaultScene() {
  const cfg = useQualityConfig();
  const envTex = useMemo(() => makeGradientEnv('#1E5F86', '#0B1E38', '#030711'), []);
  const coreRef = useRef<THREE.Group>(null);
  const shardGroup = useRef<THREE.Group>(null);

  const tablets = useMemo(() => {
    const rand = seededRandom(404);
    const list: Array<{ x: number; y: number; z: number; w: number; h: number; tilt: number; accent: string; rotY: number }> = [];
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 15; i++) {
        const z = 12 - i * 3.5;
        const h = 6.2 + rand() * 3.8;
        list.push({
          x: side * (7.6 + rand() * 1.4),
          y: 1.2 + h / 2 + rand() * 0.8,
          z: z + (rand() - 0.5) * 0.8,
          w: 2.1 + rand() * 0.9,
          h,
          tilt: (rand() - 0.5) * 0.14,
          accent: rand() > 0.72 ? '#D9B77A' : rand() > 0.4 ? '#A6E8FF' : '#43D9FF',
          rotY: side * -0.42 + (rand() - 0.5) * 0.2,
        });
      }
    }
    return list;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (coreRef.current) {
      coreRef.current.rotation.z = t * 0.08;
      coreRef.current.rotation.x = 0.4 + Math.sin(t * 0.2) * 0.1;
    }
    if (shardGroup.current) {
      shardGroup.current.rotation.y = Math.sin(t * 0.1) * 0.05;
    }
  });

  useCinematicCamera(
    () => scrollState.byId.vault ?? 0,
    (p, t) => {
      const ease = p * p * (3 - 2 * p);
      return {
        pos: [Math.sin(t * 0.1) * 0.7, 5.4 + ease * 1.0 + Math.sin(t * 0.13) * 0.25, 20.5 - ease * 7.5],
        look: [0.2, 5.2, -10],
        fov: 50 - ease * 5,
        roll: Math.sin(t * 0.07) * 0.018,
      };
    },
    { lambda: 1.9, parallax: 0.85, lookParallax: 0.5 },
  );

  return (
    <>
      <color attach="background" args={['#030711']} />
      <fog attach="fog" args={['#030711', 22, 74]} />
      <primitive object={envTex} attach="environment" />
      <ambientLight intensity={0.55} color="#43D9FF" />
      <directionalLight position={[-10, 20, 8]} intensity={1.3} color="#F4F8FF" />
      <pointLight position={[0, 8, 0]} intensity={500} distance={48} decay={2} color="#A6E8FF" />
      <pointLight position={[0, 4, -16]} intensity={700} distance={60} decay={2} color="#D9B77A" />

      {/* archive canyon tablets */}
      {tablets.map((tb, i) => (
        <group key={i} position={[tb.x, tb.y, tb.z]} rotation={[0, tb.rotY, tb.tilt]}>
          <mesh>
            <boxGeometry args={[tb.w, tb.h, 0.16]} />
            <meshStandardMaterial
              color="#071426"
              metalness={0.75}
              roughness={0.22}
              transparent
              opacity={0.72}
              emissive={tb.accent}
              emissiveIntensity={0.16}
              envMapIntensity={1.1}
            />
          </mesh>
          {/* etched archive rows */}
          {Array.from({ length: 6 }).map((_, k) => (
            <mesh key={k} position={[k % 2 === 0 ? -0.2 : 0.22, tb.h / 2 - 1.1 - (k * (tb.h - 2)) / 6, 0.09]}>
              <planeGeometry args={[tb.w * (0.35 + ((i + k) % 3) * 0.18), 0.05]} />
              <meshBasicMaterial color={tb.accent} toneMapped={false} transparent opacity={0.55} />
            </mesh>
          ))}
          <lineSegments>
            <edgesGeometry args={[new THREE.BoxGeometry(tb.w, tb.h, 0.16)]} />
            <lineBasicMaterial color={tb.accent} toneMapped={false} transparent opacity={0.4} />
          </lineSegments>
        </group>
      ))}

      {/* floor reflection */}
      <mesh position={[0, -1.2, -10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[80, 100]} />
        <meshStandardMaterial color="#030711" metalness={0.94} roughness={0.28} envMapIntensity={0.8} />
      </mesh>
      {[-3.4, 0, 3.4].map((x) => (
        <mesh key={x} position={[x, -1.18, -14]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.05, 70]} />
          <meshBasicMaterial color="#43D9FF" transparent opacity={0.28} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}

      {/* memory shards */}
      <group ref={shardGroup}>
        {MEMORIES.map((m, i) => (
          <MemoryShard key={m.id} memory={m} index={i} base={SHARD_POSITIONS[i % SHARD_POSITIONS.length]} />
        ))}
      </group>

      {/* the unindexed archive — far core */}
      <group position={[0, 5.6, -24]}>
        <group ref={coreRef}>
          <mesh>
            <torusGeometry args={[4.6, 0.12, 10, 96]} />
            <meshStandardMaterial color="#D9B77A" metalness={1} roughness={0.24} emissive="#8A6A3F" emissiveIntensity={0.6} envMapIntensity={1.3} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[3.6, 0.07, 8, 96]} />
            <meshBasicMaterial color="#A6E8FF" toneMapped={false} transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>
        <Glow scale={[20, 20]} color="#43D9FF" opacity={0.5} />
        <Glow scale={[8, 8]} color="#F4E4C4" opacity={0.85} />
        <mesh>
          <sphereGeometry args={[0.85, 24, 24]} />
          <meshBasicMaterial color="#F4E4C4" toneMapped={false} />
        </mesh>
        <TickRing radius={6.2} count={60} length={0.32} width={0.04} color="#F4F8FF" opacity={0.4} longEvery={5} />
        <EnergyRing inner={7.4} outer={7.56} color="#D9B77A" colorB="#F4F8FF" opacity={0.45} speed={0.07} arcs={2} />
      </group>

      <DustField
        count={Math.round(640 * cfg.density)}
        spread={[22, 16, 44]}
        shape="box"
        color="#A6E8FF"
        colorB="#F4E4C4"
        size={4.8}
        opacity={0.55}
        speed={0.5}
        seed={61}
      />
      <Glow position={[0, -1.1, -8]} scale={[60, 20]} color="#1E5F86" opacity={0.32} />
    </>
  );
}
