'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DustField } from './shared/DustField';
import { EnergyRing, Glow, TickRing, VolumetricBeam } from './shared/Primitives';
import { useCinematicCamera } from '@/lib/three/useCinematicCamera';
import { scrollState } from '@/lib/scroll';
import { NOISE_GLSL } from '@/lib/three/glsl';
import { makeGradientEnv } from '@/lib/three/textures';
import { useQualityConfig, seededRandom } from '@/hooks/useQuality';
import { useExperience } from '@/lib/store';

/* ------------------------------------------------------------------ */
/* Portal membrane shader                                              */
/* ------------------------------------------------------------------ */

const portalVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const portalFragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uActive;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  varying vec2 vUv;
  ${NOISE_GLSL}
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float a = atan(p.y, p.x);
    float swirl = a + r * 2.2 - uTime * (0.05 + uActive * 0.35);
    float n = fbm(vec3(cos(swirl) * (1.2 + r * 1.4), sin(swirl) * (1.2 + r * 1.4), r * 2.0 - uTime * 0.05 + uActive));
    float n2 = fbm(vec3(p * 3.0 + vec2(uTime * 0.05, -uTime * 0.04), uTime * 0.1));
    float rim = smoothstep(0.72, 0.96, r) * smoothstep(1.02, 0.94, r);
    float glow = smoothstep(0.2, 0.95, 0.5 + 0.5 * n) * uActive;
    float spokes = pow(0.5 + 0.5 * sin(a * 14.0 + uTime * 0.6 + n2 * 4.0), 6.0) * uActive * smoothstep(0.1, 0.9, r);
    vec3 col = mix(vec3(0.01, 0.018, 0.045), uColorA * 0.6, uActive * 0.45);
    col += uColorB * glow * 0.9 * (0.35 + r);
    col += uColorC * spokes * 0.5;
    col += uColorB * rim * (0.5 + uActive * 1.7);
    col += uColorA * smoothstep(0.6, 0.0, r) * uActive * 0.4;
    col *= smoothstep(1.0, 0.97, r);
    float alpha = smoothstep(1.0, 0.975, r) * (0.86 + 0.14 * uActive);
    gl_FragColor = vec4(col, alpha);
  }
`;

function PortalMembrane({ activeRef }: { activeRef: React.RefObject<number> }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uActive: { value: 0 },
      uColorA: { value: new THREE.Color('#43D9FF') },
      uColorB: { value: new THREE.Color('#43D9FF') },
      uColorC: { value: new THREE.Color('#A6E8FF') },
    }),
    [],
  );
  useFrame((state) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value = state.clock.elapsedTime;
    mat.current.uniforms.uActive.value = activeRef.current ?? 0;
  });
  return (
    <mesh position={[0, 0, -0.25]} renderOrder={0}>
      <circleGeometry args={[7.7, 72]} />
      <shaderMaterial ref={mat} vertexShader={portalVertex} fragmentShader={portalFragment} uniforms={uniforms} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Floating architectural fragments                                    */
/* ------------------------------------------------------------------ */

interface Slab {
  base: [number, number, number];
  scale: [number, number, number];
  rot: [number, number, number];
  speed: number;
  phase: number;
  warm: boolean;
}

function FloatingSlabs({ slabs }: { slabs: Slab[] }) {
  const refs = useRef<Array<THREE.Mesh | null>>([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const s = slabs[i];
      mesh.position.y = s.base[1] + Math.sin(t * 0.22 * s.speed + s.phase) * 0.7;
      mesh.rotation.x = s.rot[0] + Math.sin(t * 0.1 + s.phase) * 0.08;
      mesh.rotation.y = s.rot[1] + t * 0.03 * s.speed;
      mesh.rotation.z = s.rot[2] + Math.cos(t * 0.08 + s.phase) * 0.05;
    });
  });
  return (
    <>
      {slabs.map((s, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={s.base}
          scale={s.scale}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={s.warm ? '#071426' : '#071426'} metalness={0.9} roughness={0.34} emissive={s.warm ? '#3B2D1A' : '#071426'} emissiveIntensity={0.7} envMapIntensity={1.1} />
        </mesh>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

export function VoidEngineScene() {
  const cfg = useQualityConfig();
  const activeRef = useRef(0);
  const ringsRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Group>(null);
  const coreLight = useRef<THREE.PointLight>(null);
  const envTex = useMemo(() => makeGradientEnv('#1E5F86', '#071426', '#030711'), []);

  const slabs = useMemo<Slab[]>(() => {
    const rand = seededRandom(23);
    return Array.from({ length: 12 }).map((_, i) => {
      const side = i % 2 === 0 ? 1 : -1;
      return {
        base: [side * (13 + rand() * 12), 3 + rand() * 15, -12 + rand() * 24] as [number, number, number],
        scale: [1.6 + rand() * 2.6, 0.5 + rand() * 0.7, 1.2 + rand() * 1.8] as [number, number, number],
        rot: [(rand() - 0.5) * 0.3, (rand() - 0.5) * 0.9, (rand() - 0.5) * 0.45] as [number, number, number],
        speed: 0.6 + rand() * 0.7,
        phase: rand() * 6.28,
        warm: i === 2 || i === 7,
      };
    });
  }, []);

  // Frame update — must run before the camera rig below.
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = useExperience.getState().gateActive ? 1 : 0;
    activeRef.current += (target - (activeRef.current ?? 0)) * (1 - Math.exp(-2.4 * dt));
    const a = activeRef.current;
    const t = state.clock.elapsedTime;
    const p = scrollState.byId.void ?? 0;
    const speed = 0.5 + p * 0.8 + a * 2.6;
    if (ringsRef.current) ringsRef.current.rotation.z = t * 0.05 * speed;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = -t * 0.07 * speed;
      outerRingRef.current.rotation.x = 0.42 + p * 0.2;
      outerRingRef.current.rotation.y = 0.3 + Math.sin(t * 0.1) * 0.1;
    }
    if (coreLight.current) coreLight.current.intensity = 700 + a * 1600 + Math.sin(t * 1.4) * 120;
  });

  useCinematicCamera(
    () => scrollState.byId.void ?? 0,
    (p, t) => {
      const a = activeRef.current;
      const ease = p * p * (3 - 2 * p);
      return {
        pos: [-7.5 + ease * 11.5 + Math.sin(t * 0.1) * 0.5, 4.3 + ease * 1.5 + Math.sin(t * 0.13) * 0.2, 39 - ease * 14 - a * 3.4],
        look: [0.2, 6.3 - ease * 0.4, 0],
        fov: 48 - ease * 4 + a * 4,
      };
    },
    { lambda: 2.2, parallax: 0.9, lookParallax: 0.6 },
  );

  const activate = () => useExperience.getState().activateGate();

  return (
    <>
      <color attach="background" args={['#030711']} />
      <fog attach="fog" args={['#030711', 26, 112]} />
      <primitive object={envTex} attach="environment" />
      <ambientLight intensity={0.55} color="#43D9FF" />
      <directionalLight position={[-14, 26, 16]} intensity={1.5} color="#F4F8FF" />
      <pointLight ref={coreLight} position={[0, 6.5, 7]} intensity={900} distance={70} decay={2} color="#43D9FF" />
      <pointLight position={[18, 12, 14]} intensity={420} distance={55} decay={2} color="#D9B77A" />

      {/* ============ THE GATE ============ */}
      <group position={[0, 6.5, 0]}>
        <PortalMembrane activeRef={activeRef} />
        <group ref={ringsRef}>
          {/* main structural ring */}
          <mesh
            onClick={activate}
            onPointerOver={() => {
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = '';
            }}
          >
            <torusGeometry args={[8.2, 0.5, 16, 128]} />
            <meshStandardMaterial color="#0B1E38" metalness={0.95} roughness={0.26} envMapIntensity={1.2} emissive="#071426" emissiveIntensity={0.5} />
          </mesh>
          {/* clamp blocks around the ring */}
          {Array.from({ length: 8 }).map((_, i) => {
            const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
            return (
              <group key={i} rotation={[0, 0, ang]}>
                <mesh position={[8.2, 0, 0]}>
                  <boxGeometry args={[1.25, 1.9, 1.5]} />
                  <meshStandardMaterial color="#0B1E38" metalness={0.9} roughness={0.32} envMapIntensity={1.1} />
                </mesh>
                <mesh position={[8.2, 0, 0.8]}>
                  <boxGeometry args={[0.16, 1.1, 0.06]} />
                  <meshBasicMaterial color="#43D9FF" toneMapped={false} />
                </mesh>
              </group>
            );
          })}
          <mesh rotation={[0, 0, 0.3]}>
            <torusGeometry args={[7.45, 0.07, 8, 128]} />
            <meshBasicMaterial color="#43D9FF" toneMapped={false} transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
          <mesh rotation={[0, 0, -0.5]}>
            <torusGeometry args={[9.15, 0.05, 8, 128]} />
            <meshBasicMaterial color="#A6E8FF" toneMapped={false} transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>
        <TickRing radius={10.4} count={96} length={0.5} width={0.055} color="#F4F8FF" opacity={0.42} longEvery={8} longFactor={2.2} />
        <EnergyRing inner={11.4} outer={11.62} color="#43D9FF" colorB="#F4F8FF" opacity={0.55} speed={0.07} arcs={3} base={0.12} pulse={activeRef} />
        <EnergyRing inner={12.3} outer={12.42} color="#A6E8FF" colorB="#F4F8FF" opacity={0.35} speed={-0.045} arcs={2} base={0.08} />

        <group ref={outerRingRef}>
          <mesh>
            <torusGeometry args={[13.6, 0.11, 8, 128]} />
            <meshStandardMaterial color="#D9B77A" metalness={1} roughness={0.22} emissive="#8A6A3F" emissiveIntensity={0.6} envMapIntensity={1.3} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0.5]}>
            <boxGeometry args={[1.7, 0.42, 0.42]} />
            <meshStandardMaterial color="#D9B77A" metalness={1} roughness={0.24} envMapIntensity={1.3} />
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 2]} position={[0, 0, 0.5]}>
            <boxGeometry args={[1.7, 0.42, 0.42]} />
            <meshStandardMaterial color="#D9B77A" metalness={1} roughness={0.24} envMapIntensity={1.3} />
          </mesh>
        </group>
      </group>

      {/* ============ BRIDGE / ENERGY PATHWAYS ============ */}
      <group position={[0, -2.6, 18]}>
        <mesh position={[0, -0.25, 0]}>
          <boxGeometry args={[9.2, 0.5, 46]} />
          <meshStandardMaterial color="#071426" metalness={0.85} roughness={0.38} envMapIntensity={0.9} />
        </mesh>
        {/* ribs */}
        {Array.from({ length: 17 }).map((_, i) => (
          <mesh key={i} position={[0, 0.04, -21 + i * 2.7]}>
            <boxGeometry args={[9.5, 0.12, 0.34]} />
            <meshStandardMaterial color="#0B1E38" metalness={0.9} roughness={0.3} emissive="#0B1E38" emissiveIntensity={0.9} />
          </mesh>
        ))}
        {/* glowing energy lanes */}
        {[-2.1, 2.1].map((x) => (
          <mesh key={x} position={[x, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.1, 44]} />
            <meshBasicMaterial color="#43D9FF" toneMapped={false} transparent opacity={0.75} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={i} position={[0, 0.035, -20 + i * 5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[4.2, 0.07]} />
            <meshBasicMaterial color="#A6E8FF" toneMapped={false} transparent opacity={0.45} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        ))}
        {/* side rails */}
        {[-4.55, 4.55].map((x) => (
          <mesh key={x} position={[x, 0.4, 0]}>
            <boxGeometry args={[0.16, 0.85, 46]} />
            <meshStandardMaterial color="#0B1E38" metalness={0.92} roughness={0.3} envMapIntensity={0.9} />
          </mesh>
        ))}
        {/* bridge support pillars descending into fog */}
        {[-10, 6, 22].map((z) => (
          <mesh key={z} position={[0, -9, z]}>
            <boxGeometry args={[3.4, 17.6, 2.2]} />
            <meshStandardMaterial color="#030711" metalness={0.7} roughness={0.55} />
          </mesh>
        ))}
      </group>

      {/* ============ MONOLITH PYLONS ============ */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 20, 0, -4]}>
          <mesh position={[0, 6, 0]}>
            <boxGeometry args={[7, 34, 7]} />
            <meshStandardMaterial color="#071426" metalness={0.88} roughness={0.38} envMapIntensity={0.9} />
          </mesh>
          <mesh position={[0, 31, 0]}>
            <boxGeometry args={[4.4, 16, 4.4]} />
            <meshStandardMaterial color="#0B1E38" metalness={0.9} roughness={0.3} envMapIntensity={1} />
          </mesh>
          <mesh position={[0, 41.5, 0]}>
            <coneGeometry args={[2.2, 7, 4]} />
            <meshStandardMaterial color="#0B1E38" metalness={0.9} roughness={0.28} />
          </mesh>
          {/* inner slit glow */}
          <mesh position={[-side * 3.56, 8, 0.2]}>
            <boxGeometry args={[0.08, 23, 0.5]} />
            <meshBasicMaterial color="#43D9FF" toneMapped={false} transparent opacity={0.85} />
          </mesh>
          <Glow position={[0, 45.5, 0]} scale={9} color="#43D9FF" opacity={0.6} />
          {/* fins */}
          {Array.from({ length: 6 }).map((_, i) => (
            <mesh key={i} position={[-side * 3.7, -6 + i * 5, 0]}>
              <boxGeometry args={[1.5, 0.22, 5.4]} />
              <meshStandardMaterial color="#0B1E38" metalness={0.9} roughness={0.3} emissive="#1E5F86" emissiveIntensity={0.5} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ============ VOLUMETRIC LIGHT ============ */}
      <VolumetricBeam args={[1.2, 6.5, 30]} position={[-7.5, 24, 2]} rotation={[0.12, 0, 0.24]} color="#A6E8FF" opacity={0.14} />
      <VolumetricBeam args={[1.2, 6.5, 30]} position={[7.5, 24, 2]} rotation={[0.12, 0, -0.24]} color="#A6E8FF" opacity={0.12} />
      <VolumetricBeam args={[0.7, 4.5, 46]} position={[0, 30, -8]} color="#43D9FF" opacity={0.12} />

      {/* ============ FLOATING ARCHITECTURE ============ */}
      <FloatingSlabs slabs={slabs} />

      {/* ============ DISTANT ENERGY ANOMALY ============ */}
      <group position={[34, 19, -72]}>
        <Glow scale={[24, 24]} color="#D9B77A" opacity={0.55} />
        <Glow scale={[7, 7]} color="#F4E4C4" opacity={0.85} />
        <mesh rotation={[0.6, 0.2, 0.4]}>
          <torusGeometry args={[4.2, 0.14, 8, 64]} />
          <meshBasicMaterial color="#D9B77A" toneMapped={false} transparent opacity={0.75} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>

      <DustField
        count={Math.round(720 * cfg.density)}
        spread={[46, 28, 46]}
        shape="box"
        color="#A6E8FF"
        colorB="#A6E8FF"
        size={5.4}
        opacity={0.6}
        speed={0.55}
        seed={31}
      />
      {/* low ground mist glow */}
      <Glow position={[0, -8, 6]} scale={[70, 16]} color="#1E5F86" opacity={0.4} />
    </>
  );
}
