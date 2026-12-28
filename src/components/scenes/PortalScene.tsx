'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DustField } from './shared/DustField';
import { Glow, SignalWaves, TickRing, VolumetricBeam } from './shared/Primitives';
import { useCinematicCamera } from '@/lib/three/useCinematicCamera';
import { scrollState, smoothstep } from '@/lib/scroll';
import { makeGradientEnv } from '@/lib/three/textures';
import { useQualityConfig } from '@/hooks/useQuality';

/**
 * CHAPTER 09 — THE NEXT SIGNAL
 * A colossal beacon ring keeps transmitting into the dark. Message shards
 * orbit it in silence, waiting for the visitor's own signal.
 */
export function PortalScene() {
  const cfg = useQualityConfig();
  const envTex = useMemo(() => makeGradientEnv('#1c365c', '#0d1830', '#03050b'), []);
  const beacon = useRef<THREE.Group>(null);
  const outerRing = useRef<THREE.Group>(null);
  const innerRing = useRef<THREE.Group>(null);
  const shards = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const wavesRef = useRef(0.7);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = scrollState.byId['next-signal'] ?? 0;
    const e = smoothstep(0, 1, p);
    wavesRef.current = 0.45 + e * 0.45 + Math.sin(t * 0.7) * 0.06;
    if (beacon.current) {
      beacon.current.rotation.z = Math.sin(t * 0.16) * 0.05;
      beacon.current.position.y = 3.6 + Math.sin(t * 0.33) * 0.22 + e * 0.3;
    }
    if (outerRing.current) outerRing.current.rotation.z = t * 0.06;
    if (innerRing.current) innerRing.current.rotation.z = -t * 0.1;
    if (shards.current) {
      shards.current.rotation.y = t * 0.11;
      shards.current.rotation.x = Math.sin(t * 0.17) * 0.12;
      shards.current.children.forEach((child, i) => {
        child.rotation.x = t * (0.25 + i * 0.03) + i;
        child.rotation.z = t * (0.18 - i * 0.02) + i * 0.7;
        child.position.y = Math.sin(t * 0.5 + i * 1.7) * 0.55;
      });
    }
    if (core.current) {
      const s = 1 + Math.sin(t * 1.4) * 0.08;
      core.current.scale.setScalar(s);
    }
  });

  useCinematicCamera(
    () => scrollState.byId['next-signal'] ?? 0,
    (p, t) => {
      const e = smoothstep(0, 1, p);
      return {
        pos: [Math.sin(t * 0.06) * 0.9 + e * 0.6, 2.9 + Math.sin(t * 0.17) * 0.18, 20 - e * 3.2],
        look: [0, 3.6, -12],
        fov: 47 - e * 3,
      };
    },
    { lambda: 1.7, parallax: 0.65, lookParallax: 0.4 },
  );

  // message shards orbiting the beacon
  const shardSeeds = useMemo(
    () => [
      { a: 0.2, r: 7.4, y: 1.4, s: [0.9, 0.22, 0.9], c: '#53E8FF' },
      { a: 1.15, r: 8.6, y: -1.8, s: [0.7, 0.3, 1.2], c: '#f0c58a' },
      { a: 2.0, r: 6.8, y: 2.3, s: [1.1, 0.18, 0.7], c: '#8fb4ff' },
      { a: 2.85, r: 9.2, y: 0.4, s: [0.65, 0.26, 0.65], c: '#53E8FF' },
      { a: 3.7, r: 7.9, y: -2.4, s: [0.95, 0.2, 1.0], c: '#ffd9a8' },
      { a: 4.55, r: 8.8, y: 1.8, s: [0.8, 0.16, 1.25], c: '#8555FF' },
      { a: 5.4, r: 6.9, y: -0.6, s: [0.72, 0.28, 0.72], c: '#53E8FF' },
    ] as { a: number; r: number; y: number; s: [number, number, number]; c: string }[],
    [],
  );

  return (
    <>
      <color attach="background" args={['#03050c']} />
      <fog attach="fog" args={['#050914', 30, 120]} />
      <primitive object={envTex} attach="environment" />
      <ambientLight intensity={0.36} color="#4a5c8a" />
      <directionalLight position={[-8, 12, 10]} intensity={1.0} color="#cfe8ff" />
      <pointLight position={[0, 3.6, -4]} intensity={260} distance={70} decay={2} color="#6fe4ff" />

      {/* deep-space atmosphere */}
      <Glow position={[0, 4, -38]} scale={[120, 70]} color="#1b3c88" opacity={0.4} />
      <Glow position={[-22, 12, -44]} scale={[54, 54]} color="#4b2f8a" opacity={0.3} />
      <Glow position={[24, 1, -40]} scale={[46, 46]} color="#8a5a2c" opacity={0.22} />

      {/* ============ BEACON ============ */}
      <group ref={beacon} position={[0, 3.6, -12]}>
        {/* outer architectural ring */}
        <group ref={outerRing}>
          <mesh>
            <torusGeometry args={[6.2, 0.26, 18, 128]} />
            <meshStandardMaterial
              color="#17233d"
              metalness={0.96}
              roughness={0.24}
              emissive="#1b4f86"
              emissiveIntensity={0.7}
              envMapIntensity={1.35}
            />
          </mesh>
          {[0, 1, 2, 3].map((i) => {
            const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
            return (
              <mesh key={i} position={[Math.cos(a) * 6.2, Math.sin(a) * 6.2, 0]} rotation={[0, 0, a + Math.PI / 2]}>
                <boxGeometry args={[1.6, 0.5, 0.62]} />
                <meshStandardMaterial
                  color="#22314f"
                  metalness={0.95}
                  roughness={0.28}
                  emissive="#2a6fb8"
                  emissiveIntensity={0.6}
                />
              </mesh>
            );
          })}
          <TickRing radius={7.1} count={72} length={0.34} width={0.04} color="#8fdcff" opacity={0.5} longEvery={6} longFactor={2.2} />
        </group>

        {/* inner counter-rotating ring */}
        <group ref={innerRing}>
          <mesh>
            <torusGeometry args={[4.7, 0.11, 12, 128]} />
            <meshStandardMaterial
              color="#f0c58a"
              metalness={1}
              roughness={0.22}
              emissive="#8a5426"
              emissiveIntensity={0.9}
              envMapIntensity={1.4}
            />
          </mesh>
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 4.7, Math.sin(a) * 4.7, 0]} rotation={[0, 0, a]}>
                <boxGeometry args={[0.34, 0.1, 0.1]} />
                <meshBasicMaterial color="#ffe1b6" toneMapped={false} />
              </mesh>
            );
          })}
        </group>

        {/* signal core */}
        <mesh ref={core}>
          <icosahedronGeometry args={[0.9, 2]} />
          <meshStandardMaterial
            color="#dff8ff"
            metalness={0.7}
            roughness={0.12}
            emissive="#53e8ff"
            emissiveIntensity={2.6}
            toneMapped={false}
          />
        </mesh>
        <Glow scale={[13, 13]} color="#53e8ff" opacity={0.75} />
        <Glow scale={[5, 5]} color="#fff4e2" opacity={0.95} />

        {/* horizontal transmission disc */}
        <mesh rotation={[Math.PI / 2.1, 0, 0]}>
          <ringGeometry args={[1.6, 6.0, 96, 1]} />
          <meshBasicMaterial color="#53e8ff" transparent opacity={0.09} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        <SignalWaves position={[0, 0, 0.4]} size={22} color="#6fe4ff" rings={3.6} speed={0.24} opacity={0.5} thickness={0.035} intensity={wavesRef} />
        <VolumetricBeam position={[0, -7.5, 0]} args={[0.35, 1.6, 15]} color="#53e8ff" opacity={0.14} mode={1} />
      </group>

      {/* ============ MESSAGE SHARDS ============ */}
      <group ref={shards} position={[0, 3.6, -12]}>
        {shardSeeds.map((s, i) => (
          <group key={i} position={[Math.cos(s.a) * s.r, s.y, Math.sin(s.a) * s.r * 0.55 - 1.5]}>
            <mesh scale={s.s}>
              <boxGeometry args={[1.5, 1, 1.5]} />
              <meshStandardMaterial
                color="#0d1629"
                metalness={0.9}
                roughness={0.2}
                emissive={s.c}
                emissiveIntensity={0.55}
                envMapIntensity={1.2}
              />
            </mesh>
            <mesh scale={[s.s[0] * 1.04, s.s[1] * 1.5, s.s[2] * 1.04]}>
              <boxGeometry args={[1.5, 1, 1.5]} />
              <meshBasicMaterial color={s.c} wireframe toneMapped={false} transparent opacity={0.45} />
            </mesh>
            <Glow scale={[3.2, 3.2]} color={s.c} opacity={0.42} />
          </group>
        ))}
      </group>

      {/* distant orbital arcs */}
      <group position={[0, 3.6, -14]} rotation={[0.6, 0.2, 0]}>
        <mesh>
          <torusGeometry args={[26, 0.05, 8, 180, Math.PI * 1.2]} />
          <meshBasicMaterial color="#6f8dff" transparent opacity={0.16} toneMapped={false} />
        </mesh>
      </group>

      <DustField
        count={Math.round(760 * cfg.density)}
        spread={[52, 28, 46]}
        shape="box"
        color="#7fdcff"
        colorB="#f0c58a"
        size={4.6}
        opacity={0.56}
        speed={0.5}
        seed={909}
      />
    </>
  );
}
