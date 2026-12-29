'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollState } from '@/lib/scroll';
import { EnergyRing, TickRing } from '../shared/Primitives';

/** Current sticky progress (0..1) of a chapter id, read inside useFrame only. */
export function chapterProgress(id: string): number {
  return scrollState.byId[id] ?? 0;
}

/** Soft pulsing point light driven by a sine; keeps stations feeling alive. */
export function PulseLight({
  position,
  color,
  intensity = 18,
  distance = 34,
  speed = 0.8,
  min = 0.55,
}: {
  position?: [number, number, number];
  color: string;
  intensity?: number;
  distance?: number;
  speed?: number;
  min?: number;
}) {
  const light = useRef<THREE.PointLight>(null);
  useFrame((state) => {
    if (!light.current) return;
    const t = state.clock.elapsedTime;
    light.current.intensity = intensity * (min + (1 - min) * (0.5 + 0.5 * Math.sin(t * speed)));
  });
  return <pointLight ref={light} position={position} color={color} intensity={intensity} distance={distance} decay={2} />;
}

/** A quiet observatory dais shared by several stations. */
export function StationDais({
  radius = 8,
  color = '#56E8FF',
  y = 0,
  ticks = 56,
}: {
  radius?: number;
  color?: string;
  y?: number;
  ticks?: number;
}) {
  return (
    <group position={[0, y, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]}>
        <circleGeometry args={[radius * 0.78, 64]} />
        <meshStandardMaterial color="#060a13" metalness={0.85} roughness={0.36} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
        <ringGeometry args={[radius * 0.78, radius * 0.94, 96]} />
        <meshStandardMaterial color="#172238" metalness={0.95} roughness={0.28} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.045, 0]}>
        <ringGeometry args={[radius * 0.94, radius, 96]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.3} metalness={0.4} roughness={0.3} />
      </mesh>
      <TickRing
        radius={radius * 1.08}
        count={ticks}
        length={0.26}
        width={0.035}
        color={color}
        opacity={0.36}
        rotation={[-Math.PI / 2, 0, 0]}
      />
      <EnergyRing
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, 0]}
        inner={radius * 0.78}
        outer={radius * 0.86}
        color={color}
        colorB="#F2F4F8"
        opacity={0.55}
        speed={0.05}
        arcs={2}
        base={0.08}
      />
    </group>
  );
}

/**
 * Instanced crystal shards — original geometry (elongated octahedra) scattered
 * around a station, bobbing slowly. Used in Vault, Forge and domain worldlets.
 */
export function ShardSwarm({
  count = 26,
  spread = 10,
  color = '#56E8FF',
  seed = 3,
  size = 1,
  opacity = 0.85,
  center = [0, 2, 0],
}: {
  count?: number;
  spread?: number | [number, number, number];
  color?: string;
  seed?: number;
  size?: number;
  opacity?: number;
  center?: [number, number, number];
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => {
    const g = new THREE.OctahedronGeometry(0.18, 0);
    g.scale(0.62, 2.6, 0.62);
    return g;
  }, []);
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0b1626',
        emissive: new THREE.Color(color),
        emissiveIntensity: 1.15,
        metalness: 0.7,
        roughness: 0.2,
        transparent: true,
        opacity,
      }),
    [color, opacity],
  );
  const items = useMemo(() => {
    let s = seed >>> 0;
    const rand = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const [sx, sy, sz] = Array.isArray(spread) ? spread : [spread, spread, spread];
    return Array.from({ length: count }, () => ({
      base: new THREE.Vector3((rand() * 2 - 1) * sx, (rand() * 2 - 1) * sy + center[1], (rand() * 2 - 1) * sz + center[2]),
      rot: new THREE.Euler(rand() * 1.4 - 0.7, rand() * Math.PI, rand() * 1.4 - 0.7),
      scale: (0.4 + Math.pow(rand(), 1.8) * 1.2) * size,
      phase: rand() * Math.PI * 2,
      speed: 0.3 + rand() * 0.5,
    }));
  }, [count, spread, seed, size, center]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (!mesh.current) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      dummy.position.set(
        it.base.x + Math.sin(t * it.speed + it.phase) * 0.35,
        it.base.y + Math.cos(t * it.speed * 0.8 + it.phase) * 0.55,
        it.base.z,
      );
      dummy.rotation.set(it.rot.x + t * 0.1, it.rot.y + t * 0.22, it.rot.z);
      dummy.scale.set(it.scale, it.scale, it.scale);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={mesh} args={[geo, mat, count]} frustumCulled={false} />;
}

/** Hover helper: reports pointer hover to canvas cursor. */
export function useHoverCursor(): [boolean, (v: boolean) => void] {
  const hovered = useRef(false);
  const set = (v: boolean) => {
    hovered.current = v;
    if (typeof document !== 'undefined') document.body.style.cursor = v ? 'pointer' : '';
  };
  return [hovered.current, set];
}
