'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DustField } from './shared/DustField';
import { Glow, SignalWaves, TickRing, VolumetricBeam } from './shared/Primitives';
import { useCinematicCamera } from '@/lib/three/useCinematicCamera';
import { scrollState } from '@/lib/scroll';
import { makeGradientEnv } from '@/lib/three/textures';
import { useQualityConfig, seededRandom } from '@/hooks/useQuality';
import { useExperience } from '@/lib/store';
import { FUTURE_AMBITIONS } from '@/data/story';

interface Tower {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  solid: number;
  floors: number;
  lit: number;
  warm: boolean;
}

function Crane({ position, height, span, rotation }: { position: [number, number, number]; height: number; span: number; rotation: number }) {
  const jib = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (jib.current) jib.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.12 + rotation) * 0.35;
  });
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[0.42, height, 0.42]} />
        <meshStandardMaterial color="#0B1E38" metalness={0.9} roughness={0.35} emissive="#0B1E38" emissiveIntensity={0.4} />
      </mesh>
      {Array.from({ length: Math.floor(height / 2.4) }).map((_, i) => (
        <mesh key={i} position={[0, i * 2.4 + 1, 0]} rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[0.62, 0.09, 0.62]} />
          <meshStandardMaterial color="#1E5F86" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}
      <group ref={jib} position={[0, height, 0]}>
        <mesh position={[span * 0.34, 0, 0]}>
          <boxGeometry args={[span, 0.32, 0.32]} />
          <meshStandardMaterial color="#0B1E38" metalness={0.9} roughness={0.32} emissive="#1E5F86" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[-span * 0.14, 0.02, 0]}>
          <boxGeometry args={[span * 0.3, 0.42, 0.42]} />
          <meshStandardMaterial color="#1E5F86" metalness={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.6, 0]}>
          <boxGeometry args={[0.28, 3.4, 0.28]} />
          <meshStandardMaterial color="#0B1E38" metalness={0.9} roughness={0.32} />
        </mesh>
        <mesh position={[span * 0.74, -1.6, 0]}>
          <boxGeometry args={[0.05, 3.2, 0.05]} />
          <meshBasicMaterial color="#D9B77A" toneMapped={false} transparent opacity={0.8} />
        </mesh>
        <mesh position={[span * 0.74, -3.3, 0]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.34, 0.34, 0.34]} />
          <meshBasicMaterial color="#F4E4C4" toneMapped={false} />
        </mesh>
        <Glow position={[span * 0.74, -3.3, 0]} scale={[2.6, 2.6]} color="#D9B77A" opacity={0.85} />
        <mesh position={[span * 0.74, 0.16, 0]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshBasicMaterial color="#D9B77A" toneMapped={false} />
        </mesh>
        <Glow position={[span * 0.74, 0.16, 0]} scale={[1.8, 1.8]} color="#D9B77A" opacity={0.9} />
      </group>
    </group>
  );
}

function LockedPortal({ index, position }: { index: number; position: [number, number, number] }) {
  const arc = useRef<THREE.Mesh>(null);
  const target = useRef({ hover: 0, on: false });
  const group = useRef<THREE.Group>(null);
  const accent = index === 0 ? '#43D9FF' : index === 1 ? '#D9B77A' : '#A6E8FF';

  useFrame((s, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = s.clock.elapsedTime;
    if (arc.current) arc.current.rotation.z = t * (0.08 + index * 0.03) + index;
    target.current.hover += ((target.current.on ? 1 : 0) - target.current.hover) * (1 - Math.exp(-8 * dt));
    if (group.current) {
      group.current.position.y = position[1] + Math.sin(t * 0.5 + index * 2.1) * 0.3;
      group.current.scale.setScalar(1 + target.current.hover * 0.08);
    }
  });

  const ambition = FUTURE_AMBITIONS[index];
  return (
    <group
      ref={group}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        target.current.on = true;
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        target.current.on = false;
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        useExperience.getState().setFuturePortal(ambition?.id ?? null);
      }}
    >
      <group rotation={[0, -0.25 + index * 0.2, 0]}>
        <mesh ref={arc}>
          <torusGeometry args={[2.05, 0.13, 12, 80, Math.PI * 1.55]} />
          <meshStandardMaterial color="#0B1E38" metalness={0.95} roughness={0.26} emissive={accent} emissiveIntensity={0.3} envMapIntensity={1.2} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI * 0.7]}>
          <torusGeometry args={[2.05, 0.04, 8, 64, Math.PI * 1.5]} />
          <meshBasicMaterial color={accent} toneMapped={false} transparent opacity={0.28} />
        </mesh>
        <TickRing radius={2.5} count={28} length={0.22} width={0.035} color={accent} opacity={0.4} longEvery={4} longFactor={2} />
        {/* centre lock diamond */}
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.42, 0.42, 0.42]} />
          <meshStandardMaterial color="#071426" metalness={0.9} roughness={0.22} emissive={accent} emissiveIntensity={0.45} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.62, 0.62, 0.62]} />
          <meshBasicMaterial color={accent} wireframe toneMapped={false} transparent opacity={0.7} />
        </mesh>
        <Glow scale={[7, 7]} color={accent} opacity={0.28} />
        <VolumetricBeam args={[0.3, 1.4, 9]} position={[0, -5.4, 0]} color={accent} opacity={0.14} mode={0} />
      </group>
    </group>
  );
}

export function FutureScene() {
  const cfg = useQualityConfig();
  const envTex = useMemo(() => makeGradientEnv('#1E5F86', '#0B1E38', '#030711'), []);
  const sunWaves = useRef(0.5);

  const towers = useMemo<Tower[]>(() => {
    const rand = seededRandom(606);
    const list: Tower[] = [];
    for (let i = 0; i < 16; i++) {
      const row = i % 2;
      const x = -26 + (i % 8) * 7.4 + (rand() - 0.5) * 2.8 + row * 3.2;
      const z = -16 - row * 14 - rand() * 8;
      const h = 5 + Math.pow(rand(), 1.5) * 17 + (row === 0 ? 2 : 6);
      list.push({
        x,
        z,
        w: 2.2 + rand() * 1.8,
        d: 2.2 + rand() * 1.8,
        h,
        solid: h * (0.42 + rand() * 0.22),
        floors: Math.floor(h / 1.5),
        lit: rand(),
        warm: rand() > 0.35,
      });
    }
    return list;
  }, []);

  useFrame((state) => {
    sunWaves.current = 0.55 + Math.sin(state.clock.elapsedTime * 0.6) * 0.15;
  });

  useCinematicCamera(
    () => scrollState.byId.future ?? 0,
    (p, t) => {
      const ease = p * p * (3 - 2 * p);
      return {
        pos: [Math.sin(t * 0.07) * 1.6, 7.6 + ease * 1.4 + Math.sin(t * 0.11) * 0.3, 30 - ease * 6.5],
        look: [-1.5, 8.2 + ease * 0.4, -22],
        fov: 52 - ease * 4,
      };
    },
    { lambda: 1.8, parallax: 0.8, lookParallax: 0.45 },
  );

  return (
    <>
      <color attach="background" args={['#030711']} />
      <fog attach="fog" args={['#030711', 26, 118]} />
      <primitive object={envTex} attach="environment" />
      <ambientLight intensity={0.42} color="#43D9FF" />
      <directionalLight position={[-20, 12, -40]} intensity={1.7} color="#F4E4C4" />
      <directionalLight position={[16, 14, 12]} intensity={0.5} color="#A6E8FF" />

      {/* ============ DAWN HORIZON ============ */}
      <group position={[-13, 6.2, -92]}>
        <mesh>
          <circleGeometry args={[11, 64]} />
          <meshBasicMaterial color="#F4E4C4" toneMapped={false} />
        </mesh>
        <Glow scale={[88, 88]} color="#D9B77A" opacity={0.52} />
        <Glow scale={[34, 34]} color="#F4E4C4" opacity={0.9} />
      </group>
      <Glow position={[-6, 3, -84]} scale={[190, 44]} color="#D9B77A" opacity={0.32} />
      <Glow position={[0, 4, -84]} scale={[230, 30]} color="#43D9FF" opacity={0.34} />
      <SignalWaves position={[-13, 6, -90]} size={44} color="#D9B77A" rings={2.6} speed={0.16} opacity={0.22} thickness={0.03} intensity={sunWaves} />

      {/* misty ground / basin */}
      <mesh position={[0, -1.2, -34]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[260, 190]} />
        <meshStandardMaterial color="#030711" metalness={0.9} roughness={0.36} envMapIntensity={0.8} />
      </mesh>
      <mesh position={[-6, -1.1, -60]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 80]} />
        <meshBasicMaterial color="#D9B77A" transparent opacity={0.14} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* ============ HALF-BUILT CITY ============ */}
      {towers.map((tw, i) => {
        const solidTop = tw.solid;
        const scaffoldH = tw.h - tw.solid;
        return (
          <group key={i} position={[tw.x, -1.2, tw.z]}>
            {/* completed base */}
            <mesh position={[0, solidTop / 2, 0]}>
              <boxGeometry args={[tw.w, solidTop, tw.d]} />
              <meshStandardMaterial color="#071426" metalness={0.85} roughness={0.38} envMapIntensity={1.0} />
            </mesh>
            {/* lit windows — thin emissive strips */}
            {Array.from({ length: Math.min(Math.floor(tw.solid / 1.6), 7) }).map((_, k) => {
              if ((k + Math.floor(tw.lit * 10)) % 3 === 0) return null;
              return (
                <mesh key={k} position={[0, 0.9 + k * 1.55, tw.d / 2 + 0.02]}>
                  <planeGeometry args={[tw.w * (0.42 + ((k * 7 + i) % 3) * 0.14), 0.14]} />
                  <meshBasicMaterial color={tw.warm ? '#F4E4C4' : '#F4F8FF'} toneMapped={false} transparent opacity={0.85} />
                </mesh>
              );
            })}
            {/* scaffold frame on unfinished floors */}
            {scaffoldH > 0.8 && (
              <group position={[0, solidTop, 0]} rotation={[0, ((i % 3) - 1) * 0.08, 0]}>
                {[
                  [-1, -1],
                  [1, -1],
                  [-1, 1],
                  [1, 1],
                ].map(([sx, sz], k) => (
                  <mesh key={k} position={[(sx * tw.w) / 2, scaffoldH / 2, (sz * tw.d) / 2]}>
                    <boxGeometry args={[0.14, scaffoldH, 0.14]} />
                    <meshStandardMaterial color="#1E5F86" metalness={0.9} roughness={0.3} emissive="#1E5F86" emissiveIntensity={0.5} />
                  </mesh>
                ))}
                {Array.from({ length: Math.max(1, Math.floor(scaffoldH / 2.2)) }).map((_, k) => (
                  <group key={k} position={[0, ((k + 1) / (Math.floor(scaffoldH / 2.2) + 1)) * scaffoldH, 0]}>
                    <mesh>
                      <boxGeometry args={[tw.w + 0.16, 0.1, 0.1]} />
                      <meshStandardMaterial color="#1E5F86" metalness={0.9} roughness={0.3} />
                    </mesh>
                    <mesh rotation={[0, Math.PI / 2, 0]}>
                      <boxGeometry args={[tw.d + 0.16, 0.1, 0.1]} />
                      <meshStandardMaterial color="#1E5F86" metalness={0.9} roughness={0.3} />
                    </mesh>
                  </group>
                ))}
                {/* top beacon on a few */}
                {i % 4 === 0 && (
                  <>
                    <mesh position={[0, scaffoldH, 0]}>
                      <sphereGeometry args={[0.14, 10, 10]} />
                      <meshBasicMaterial color="#D9B77A" toneMapped={false} />
                    </mesh>
                    <Glow position={[0, scaffoldH, 0]} scale={[2.4, 2.4]} color="#D9B77A" opacity={0.85} />
                  </>
                )}
              </group>
            )}
          </group>
        );
      })}

      {/* cranes */}
      <Crane position={[-19, -1.2, -20]} height={23} span={18} rotation={0.5} />
      <Crane position={[18.5, -1.2, -32]} height={27} span={21} rotation={-2.3} />

      {/* ============ LOCKED PORTALS ============ */}
      <LockedPortal index={0} position={[-10.5, 15.5, -22]} />
      <LockedPortal index={1} position={[1.5, 18.6, -30]} />
      <LockedPortal index={2} position={[12.5, 14.8, -24]} />

      {/* foreground floating blueprint beams */}
      {[
        { p: [-13, 3.4, 6] as [number, number, number], r: [0.3, 0.5, 0.2] as [number, number, number], s: [5.5, 0.16, 0.16] as [number, number, number] },
        { p: [-11.2, 2.2, 4] as [number, number, number], r: [0.1, 0.7, -0.3] as [number, number, number], s: [3.4, 0.1, 0.1] as [number, number, number] },
        { p: [13.5, 4.2, 3] as [number, number, number], r: [-0.2, -0.4, 0.35] as [number, number, number], s: [4.2, 0.12, 0.12] as [number, number, number] },
      ].map((b, i) => (
        <mesh key={i} position={b.p} rotation={b.r} scale={b.s}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#1E5F86" metalness={0.9} roughness={0.3} emissive="#D9B77A" emissiveIntensity={0.25} transparent opacity={0.8} />
        </mesh>
      ))}

      <DustField
        count={Math.round(680 * cfg.density)}
        spread={[48, 22, 46]}
        shape="box"
        color="#D9B77A"
        colorB="#F4F8FF"
        size={4.8}
        opacity={0.55}
        speed={0.55}
        seed={131}
      />
    </>
  );
}
