'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DustField } from './shared/DustField';
import { EnergyRing, Glow, TickRing, VolumetricBeam } from './shared/Primitives';
import { useCinematicCamera } from '@/lib/three/useCinematicCamera';
import { scrollState } from '@/lib/scroll';
import { makeGradientEnv } from '@/lib/three/textures';
import { useQualityConfig } from '@/hooks/useQuality';
import { useExperience } from '@/lib/store';
import { PROJECTS } from '@/data/projects';
import type { Project } from '@/types';

/* ------------------------------------------------------------------ */
/* One forge installation                                             */
/* ------------------------------------------------------------------ */

function Installation({ project, index, position }: { project: Project; index: number; position: [number, number, number] }) {
  const root = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const state = useRef({ hover: 0, targeting: false });
  const accent = useMemo(() => new THREE.Color(project.accent), [project.accent]);

  useFrame((s, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = s.clock.elapsedTime;
    const target = state.current.targeting ? 1 : 0;
    state.current.hover += (target - state.current.hover) * (1 - Math.exp(-8 * dt));
    const h = state.current.hover;
    const g = root.current;
    if (g) {
      g.position.y = position[1] + Math.sin(t * 0.6 + index * 1.9) * 0.22 + h * 0.35;
      g.scale.setScalar(1 + h * 0.14);
    }
    if (spin.current) {
      spin.current.rotation.y = Math.sin(t * 0.35 + index) * 0.4 + h * 0.5;
      spin.current.rotation.z = index % 2 === 0 ? t * 0.06 : -t * 0.06;
    }
  });

  const hoverIn = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    state.current.targeting = true;
    document.body.style.cursor = 'pointer';
  };
  const hoverOut = () => {
    state.current.targeting = false;
    document.body.style.cursor = '';
  };
  const activate = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    useExperience.getState().openProject(project.id);
  };

  return (
    <group position={[position[0], 0, position[2]]}>
      <group
        ref={root}
        position={[0, position[1], 0]}
        onPointerOver={hoverIn}
        onPointerOut={hoverOut}
        onClick={activate}
      >
        <group ref={spin}>
          {project.installation === 'veyra' && (
            <>
              <mesh>
                <torusGeometry args={[1.75, 0.14, 14, 72]} />
                <meshStandardMaterial color="#0f3b33" metalness={0.95} roughness={0.22} emissive="#56e8ff" emissiveIntensity={0.45} envMapIntensity={1.3} />
              </mesh>
              <mesh position={[0, 0, -0.4]}>
                <cylinderGeometry args={[1.5, 1.5, 0.12, 48]} />
                <meshStandardMaterial color="#06110f" metalness={0.9} roughness={0.25} />
              </mesh>
              {/* V emblem */}
              <mesh position={[-0.42, 0.05, 0.08]} rotation={[0, 0, -0.5]}>
                <boxGeometry args={[0.3, 1.75, 0.22]} />
                <meshStandardMaterial color="#cdfff2" metalness={0.85} roughness={0.18} emissive="#56e8ff" emissiveIntensity={0.95} />
              </mesh>
              <mesh position={[0.42, 0.05, 0.08]} rotation={[0, 0, 0.5]}>
                <boxGeometry args={[0.3, 1.75, 0.22]} />
                <meshStandardMaterial color="#cdfff2" metalness={0.85} roughness={0.18} emissive="#56e8ff" emissiveIntensity={0.95} />
              </mesh>
              <mesh position={[0, -0.62, 0.1]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[0.5, 0.5, 0.2]} />
                <meshStandardMaterial color="#a96c4c" metalness={1} roughness={0.22} emissive="#5a3320" emissiveIntensity={0.5} />
              </mesh>
            </>
          )}

          {project.installation === 'voxalarm' && (
            <>
              <mesh>
                <boxGeometry args={[1.45, 2.85, 0.22]} />
                <meshStandardMaterial color="#120b26" metalness={0.94} roughness={0.18} emissive="#3b1d7a" emissiveIntensity={0.55} envMapIntensity={1.35} />
              </mesh>
              <mesh position={[0, 0.55, 0.13]}>
                <planeGeometry args={[0.75, 0.75]} />
                <meshBasicMaterial color="#7655d9" toneMapped={false} transparent opacity={0.9} />
              </mesh>
              {/* sound waves */}
              {[0.95, 1.25, 1.55].map((r, i) => (
                <mesh key={i} position={[0, 0.55, 0.02]} rotation={[0, 0, -Math.PI / 4]}>
                  <torusGeometry args={[r, 0.035, 6, 32, Math.PI / 2]} />
                  <meshBasicMaterial color="#7655d9" toneMapped={false} transparent opacity={0.8 - i * 0.2} blending={THREE.AdditiveBlending} depthWrite={false} />
                </mesh>
              ))}
              {[-0.45, -0.85].map((y, i) => (
                <mesh key={i} position={[0, y, 0.13]}>
                  <planeGeometry args={[0.95 - i * 0.2, 0.07]} />
                  <meshBasicMaterial color="#d5b27a" toneMapped={false} transparent opacity={0.75} />
                </mesh>
              ))}
              <mesh position={[0, -1.05, 0.13]}>
                <circleGeometry args={[0.16, 24]} />
                <meshBasicMaterial color="#d5b27a" toneMapped={false} />
              </mesh>
            </>
          )}

          {project.installation === 'archive' && (
            <>
              <mesh>
                <icosahedronGeometry args={[1.25, 1]} />
                <meshStandardMaterial
                  color="#0d1424"
                  metalness={0.95}
                  roughness={0.2}
                  emissive={accent}
                  emissiveIntensity={0.35}
                  flatShading
                  envMapIntensity={1.3}
                />
              </mesh>
              <lineSegments>
                <edgesGeometry args={[new THREE.IcosahedronGeometry(1.27, 1)]} />
                <lineBasicMaterial color={accent} toneMapped={false} transparent opacity={0.9} />
              </lineSegments>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[1.85, 0.035, 8, 64]} />
                <meshBasicMaterial color={accent} toneMapped={false} transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} />
              </mesh>
              <mesh rotation={[1.2, 0.4, 0]}>
                <torusGeometry args={[2.05, 0.022, 8, 64]} />
                <meshBasicMaterial color="#f0f5ff" toneMapped={false} transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} />
              </mesh>
              {[0, 1, 2].map((i) => {
                const a = (i / 3) * Math.PI * 2 + 0.5;
                return (
                  <mesh key={i} position={[Math.cos(a) * 1.9, Math.sin(a) * 0.6, Math.sin(a) * 1.2]} rotation={[0, 0, 0.6]}>
                    <octahedronGeometry args={[0.24, 0]} />
                    <meshBasicMaterial color={accent} toneMapped={false} />
                  </mesh>
                );
              })}
            </>
          )}
        </group>

        <Glow position={[0, 0, -0.9]} scale={[8.5, 8.5]} color={project.accent} opacity={0.45} />
        <pointLight color={project.accent} intensity={65} distance={11} decay={2} />
      </group>

      {/* pedestal */}
      <group position={[0, 2.1, position[2] * 0.3]}>
        <mesh>
          <cylinderGeometry args={[1.55, 1.95, 0.5, 6]} />
          <meshStandardMaterial color="#0d1322" metalness={0.92} roughness={0.3} envMapIntensity={1.1} />
        </mesh>
        <mesh position={[0, 0.27, 0]}>
          <cylinderGeometry args={[1.2, 1.35, 0.12, 6]} />
          <meshStandardMaterial color="#1a2338" metalness={0.95} roughness={0.24} emissive={project.accent} emissiveIntensity={0.2} envMapIntensity={1.2} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.82, 0.045, 8, 6]} />
          <meshBasicMaterial color={project.accent} toneMapped={false} transparent opacity={0.85} />
        </mesh>
        <VolumetricBeam args={[0.35, 1.7, 12]} position={[0, 6.2, 0]} color={project.accent} opacity={0.16} mode={0} />
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

export function ForgeScene() {
  const cfg = useQualityConfig();
  const envTex = useMemo(() => makeGradientEnv('#3c2b1c', '#12131f', '#03040a'), []);
  const coreRef = useRef<THREE.Group>(null);
  const layout = useMemo(() => {
    const n = PROJECTS.length;
    const span = Math.min(15.6, Math.max(0, (n - 1) * 4.8));
    return PROJECTS.map((p, i) => {
      const x = n === 1 ? 0 : -span / 2 + (span * i) / (n - 1);
      const y = 6.2 + (i % 2 === 0 ? 0.15 : -0.35);
      const z = -0.6 + Math.cos((i / Math.max(n - 1, 1) - 0.5) * 1.6) * 1.6;
      return { project: p, position: [x + 2.2, y, z] as [number, number, number] };
    });
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.18;
      coreRef.current.rotation.x = 0.3 + Math.sin(t * 0.25) * 0.08;
    }
  });

  useCinematicCamera(
    () => scrollState.byId.forge ?? 0,
    (p, t) => {
      const ease = p * p * (3 - 2 * p);
      return {
        pos: [1.2 - ease * 1.8 + Math.sin(t * 0.08) * 0.7, 6.6 + ease * 0.7 + Math.sin(t * 0.12) * 0.2, 25.5 - ease * 5.4],
        look: [1.2, 6.1, 0],
        fov: 47 - ease * 3,
      };
    },
    { lambda: 2.0, parallax: 0.75, lookParallax: 0.45 },
  );

  return (
    <>
      <color attach="background" args={['#07060b']} />
      <fog attach="fog" args={['#07060b', 28, 92]} />
      <primitive object={envTex} attach="environment" />
      <ambientLight intensity={0.4} color="#5c4d7a" />
      <directionalLight position={[-12, 20, 14]} intensity={1.6} color="#ffd6a4" />
      <directionalLight position={[14, 8, 10]} intensity={0.7} color="#86c8ff" />
      <pointLight position={[2, 8, 8]} intensity={480} distance={50} decay={2} color="#d5b27a" />

      {/* ============ FORGE HALL ============ */}
      {/* great arch */}
      <group position={[2, 6.5, -9]}>
        <mesh>
          <torusGeometry args={[10.5, 0.55, 14, 96, Math.PI]} />
          <meshStandardMaterial color="#171c2c" metalness={0.92} roughness={0.32} emissive="#2a1a10" emissiveIntensity={0.4} envMapIntensity={1.1} />
        </mesh>
        <mesh position={[0, -0.2, 0.5]}>
          <torusGeometry args={[9.4, 0.06, 8, 96, Math.PI]} />
          <meshBasicMaterial color="#d5b27a" toneMapped={false} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        <group ref={coreRef} position={[0, 5.6, -1]}>
          <mesh>
            <torusGeometry args={[1.9, 0.12, 10, 64]} />
            <meshStandardMaterial color="#a96c4c" metalness={1} roughness={0.22} emissive="#7a431f" emissiveIntensity={0.8} envMapIntensity={1.4} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 3]}>
            <torusGeometry args={[2.5, 0.05, 8, 72]} />
            <meshBasicMaterial color="#56e8ff" toneMapped={false} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
          <Glow scale={[10, 10]} color="#ff9a4d" opacity={0.7} />
          <Glow scale={[4, 4]} color="#fff1dc" opacity={0.95} />
        </group>
      </group>

      {/* pillars */}
      {[-15, -8.5, 8.5, 15].map((x, i) => (
        <group key={i} position={[x, 0, -5 + (i % 2) * 2]}>
          <mesh position={[0, 10, 0]}>
            <boxGeometry args={[1.5, 30, 1.5]} />
            <meshStandardMaterial color="#0d1220" metalness={0.9} roughness={0.34} envMapIntensity={1.0} />
          </mesh>
          <mesh position={[x < 0 ? 0.78 : -0.78, 11, 0]}>
            <boxGeometry args={[0.06, 18, 0.4]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#d5b27a' : '#56e8ff'} toneMapped={false} transparent opacity={0.75} />
          </mesh>
          <mesh position={[0, 22, 0]}>
            <boxGeometry args={[2.4, 0.7, 2.4]} />
            <meshStandardMaterial color="#1a2237" metalness={0.92} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* hanging chains / rods with lights */}
      {[-5.5, 0.8, 6.2].map((x, i) => (
        <group key={i} position={[x + 1.5, 21, -2]}>
          <mesh position={[0, -2.5, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 5, 6]} />
            <meshStandardMaterial color="#2a3550" metalness={0.9} roughness={0.35} />
          </mesh>
          <mesh position={[0, -5.2, 0]}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshBasicMaterial color="#ffe6c2" toneMapped={false} />
          </mesh>
          <Glow position={[0, -5.2, 0]} scale={[4.5, 4.5]} color="#d5b27a" opacity={0.6} />
        </group>
      ))}

      <VolumetricBeam args={[1.4, 7, 34]} position={[-8.5, 18, -2]} color="#d5b27a" opacity={0.13} />
      <VolumetricBeam args={[1.4, 7, 34]} position={[9.5, 18, -2]} color="#56e8ff" opacity={0.1} />
      <VolumetricBeam args={[0.8, 4, 30]} position={[2.2, 18, 2]} color="#d5b27a" opacity={0.12} />

      {/* forge floor */}
      <mesh position={[0, -2.6, -6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 110]} />
        <meshStandardMaterial color="#07090f" metalness={0.93} roughness={0.32} envMapIntensity={0.9} />
      </mesh>
      <mesh position={[2.2, -2.55, -2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[7.2, 7.45, 96]} />
        <meshBasicMaterial color="#d5b27a" transparent opacity={0.45} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <TickRing radius={9} count={72} length={0.5} width={0.05} color="#ffd3a1" opacity={0.35} longEvery={6} position={[2.2, -2.54, -2]} rotation={[-Math.PI / 2, 0, 0]} />
      <EnergyRing inner={10.5} outer={10.75} color="#d5b27a" colorB="#ffffff" opacity={0.3} speed={0.05} arcs={2} position={[2.2, -2.5, -2]} rotation={[-Math.PI / 2, 0, 0]} />
      <Glow position={[2, -2.4, -4]} scale={[80, 24]} color="#6b3f22" opacity={0.42} />

      {/* ============ INSTALLATIONS ============ */}
      {layout.map((item, i) => (
        <Installation key={item.project.id} project={item.project} index={i} position={item.position} />
      ))}

      <DustField
        count={Math.round(680 * cfg.density)}
        spread={[36, 20, 32]}
        shape="box"
        color="#a96c4c"
        colorB="#ffe6c2"
        size={4.6}
        opacity={0.62}
        speed={1.1}
        seed={121}
      />
      <DustField
        count={Math.round(260 * cfg.density)}
        spread={[40, 22, 26]}
        shape="box"
        color="#56e8ff"
        colorB="#f2f4f8"
        size={3.6}
        opacity={0.4}
        speed={0.5}
        seed={122}
      />
    </>
  );
}
