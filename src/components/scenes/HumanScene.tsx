'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DustField } from './shared/DustField';
import { Glow, TickRing } from './shared/Primitives';
import { useCinematicCamera } from '@/lib/three/useCinematicCamera';
import { scrollState, smoothstep } from '@/lib/scroll';
import { makeGradientEnv, getGlowTexture } from '@/lib/three/textures';
import { useQualityConfig } from '@/hooks/useQuality';

/**
 * CHAPTER 08 — THE HUMAN BEHIND THE UNIVERSE
 * The cold cosmos warms. A copper dawn horizon, a still reflecting pool and
 * slow halo rings give the content panel a human, grounded atmosphere.
 */
export function HumanScene() {
  const cfg = useQualityConfig();
  const envTex = useMemo(() => makeGradientEnv('#8A6A3F', '#0B1E38', '#030711'), []);
  const glow = useMemo(() => getGlowTexture(), []);
  const haloA = useRef<THREE.Mesh>(null);
  const haloB = useRef<THREE.Mesh>(null);
  const haloGroup = useRef<THREE.Group>(null);
  const sunRef = useRef<THREE.Group>(null);
  const sparkRefs = useRef<Array<THREE.Sprite | null>>([]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = scrollState.byId.human ?? 0;
    const drift = smoothstep(0, 1, p);
    if (haloA.current) haloA.current.rotation.z = t * 0.05 + drift * 0.5;
    if (haloB.current) haloB.current.rotation.z = -t * 0.035 - drift * 0.3;
    if (haloGroup.current) {
      haloGroup.current.position.y = 4.4 + Math.sin(t * 0.22) * 0.18 + drift * 0.4;
      haloGroup.current.rotation.x = 0.12 + Math.sin(t * 0.17) * 0.04;
    }
    if (sunRef.current) {
      const s = 1 + Math.sin(t * 0.35) * 0.025;
      sunRef.current.scale.set(s, s, 1);
    }
    sparkRefs.current.forEach((sp, i) => {
      if (!sp) return;
      const a = t * (0.18 + i * 0.02) + i * 1.1;
      const r = 2.4 + (i % 3) * 0.9;
      sp.position.set(Math.cos(a) * r * 1.7, 3.6 + Math.sin(a * 1.3) * 0.9, Math.sin(a) * 2.2);
      const m = sp.material as THREE.SpriteMaterial;
      m.opacity = 0.35 + 0.3 * Math.sin(t * 0.9 + i);
    });
  });

  useCinematicCamera(
    () => scrollState.byId.human ?? 0,
    (p, t) => {
      const e = smoothstep(0, 1, p);
      return {
        pos: [Math.sin(t * 0.05) * 0.9, 2.7 + e * 0.5 + Math.sin(t * 0.13) * 0.12, 19 - e * 2.2],
        look: [0, 3.4, -22],
        fov: 46 - e * 2,
      };
    },
    { lambda: 1.7, parallax: 0.7, lookParallax: 0.4 },
  );

  return (
    <>
      <color attach="background" args={['#030711']} />
      <fog attach="fog" args={['#3B2D1A', 24, 92]} />
      <primitive object={envTex} attach="environment" />
      <ambientLight intensity={0.34} color="#3D5878" />
      <directionalLight position={[6, 10, 10]} intensity={0.9} color="#F4E4C4" />
      <pointLight position={[-8, 5, -12]} intensity={90} distance={60} decay={2} color="#D9B77A" />
      <pointLight position={[10, 4, -16]} intensity={60} distance={50} decay={2} color="#A6E8FF" />

      {/* ============ COPPER DAWN ============ */}
      <group position={[0, 5.2, -64]}>
        <group ref={sunRef}>
          <mesh>
            <circleGeometry args={[7.5, 72]} />
            <meshBasicMaterial color="#F4E4C4" toneMapped={false} fog={false} />
          </mesh>
          <Glow scale={[46, 46]} color="#D9B77A" opacity={0.6} depthTest={false} />
          <Glow scale={[18, 18]} color="#F4E4C4" opacity={0.9} depthTest={false} />
        </group>
      </group>
      <Glow position={[0, 5, -62]} scale={[180, 26]} color="#D9B77A" opacity={0.34} depthTest={false} />
      <Glow position={[0, 8, -60]} scale={[150, 30]} color="#43D9FF" opacity={0.26} depthTest={false} />

      {/* ============ HALO RINGS ============ */}
      <group ref={haloGroup} position={[0, 4.4, -28]}>
        <mesh ref={haloA}>
          <torusGeometry args={[12.5, 0.075, 12, 160, Math.PI * 1.62]} />
          <meshStandardMaterial
            color="#D9B77A"
            metalness={1}
            roughness={0.26}
            emissive="#8A6A3F"
            emissiveIntensity={0.9}
            envMapIntensity={1.3}
            transparent
            opacity={0.9}
          />
        </mesh>
        <mesh ref={haloB} rotation={[0, 0, Math.PI * 0.9]}>
          <torusGeometry args={[15.4, 0.045, 10, 160, Math.PI * 1.35]} />
          <meshStandardMaterial
            color="#F4F8FF"
            metalness={1}
            roughness={0.22}
            emissive="#43D9FF"
            emissiveIntensity={0.8}
            envMapIntensity={1.3}
            transparent
            opacity={0.62}
          />
        </mesh>
        <TickRing radius={13.6} count={64} length={0.3} width={0.035} color="#D9B77A" opacity={0.38} longEvery={8} longFactor={2.2} />
        <TickRing radius={17.5} count={40} length={0.22} width={0.03} color="#A6E8FF" opacity={0.24} longEvery={5} longFactor={2} />
      </group>

      {/* warm breathing core glow behind the rings */}
      <sprite position={[0, 4.5, -30]} scale={[22, 22, 1]}>
        <spriteMaterial map={glow} color="#D9B77A" transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>

      {/* ============ REFLECTING POOL ============ */}
      <mesh position={[0, -1.4, -26]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[220, 150]} />
        <meshStandardMaterial color="#030711" metalness={0.94} roughness={0.24} envMapIntensity={1.05} />
      </mesh>
      {/* golden light path on the water */}
      <mesh position={[0, -1.34, -36]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.5, 58]} />
        <meshBasicMaterial color="#D9B77A" transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, -1.32, -30]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.6, 48]} />
        <meshBasicMaterial color="#F4E4C4" transparent opacity={0.24} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>

      {/* horizon mist band */}
      <Glow position={[0, 0.4, -40]} scale={[150, 14]} color="#D9B77A" opacity={0.2} depthTest={false} />

      {/* floating warm sparks */}
      {Array.from({ length: 7 }).map((_, i) => (
        <sprite key={i} ref={(el) => { sparkRefs.current[i] = el; }} position={[0, 4, -12]}>
          <spriteMaterial
            map={glow}
            color={i % 2 === 0 ? '#F4E4C4' : '#D9B77A'}
            transparent
            opacity={0.4}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </sprite>
      ))}

      {/* ember / dust motes */}
      <DustField
        count={Math.round(520 * cfg.density)}
        spread={[34, 14, 30]}
        shape="box"
        color="#D9B77A"
        colorB="#F4E4C4"
        size={5}
        opacity={0.62}
        speed={0.4}
        seed={808}
      />
    </>
  );
}
