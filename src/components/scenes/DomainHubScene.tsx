'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DustField } from './shared/DustField';
import { EnergyRing, Glow, TickRing } from './shared/Primitives';
import { useCinematicCamera } from '@/lib/three/useCinematicCamera';
import { scrollState } from '@/lib/scroll';
import { NOISE_GLSL } from '@/lib/three/glsl';
import { useQualityConfig } from '@/hooks/useQuality';
import { useExperience } from '@/lib/store';
import { DOMAINS } from '@/data/domains';
import type { DomainId } from '@/types';

const gateVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const gateFragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uFocus;
  uniform float uHover;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uBg;
  varying vec2 vUv;
  ${NOISE_GLSL}
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;
    float a = atan(p.y, p.x);
    float swirl = a + r * 2.6 - uTime * (0.08 + uFocus * 0.25);
    float n = fbm(vec3(cos(swirl) * (1.0 + r * 1.2), sin(swirl) * (1.0 + r * 1.2), r * 1.6 - uTime * 0.12));
    float n2 = fbm(vec3(p * 3.2, uTime * 0.15 + uFocus));
    float rim = smoothstep(0.78, 0.97, r);
    float energy = smoothstep(0.15, 0.95, 0.5 + 0.5 * n) * (0.35 + uFocus * 0.85 + uHover * 0.4);
    float spokes = pow(0.5 + 0.5 * sin(a * 12.0 + uTime * 0.5 + n2 * 4.0), 7.0) * smoothstep(0.1, 0.85, r) * (uFocus + uHover * 0.5);
    vec3 col = mix(uBg, uColorA * 0.8, energy * 0.9);
    col += uColorB * spokes * 0.75;
    col += uColorB * rim * (0.35 + uFocus * 1.1);
    col += uColorA * smoothstep(0.55, 0.0, r) * (0.25 + energy * 0.8);
    col *= 0.55 + uFocus * 0.65 + uHover * 0.25;
    gl_FragColor = vec4(col, smoothstep(1.0, 0.93, r) * (0.72 + uFocus * 0.28));
  }
`;

const GATE_RADIUS = 2.05;
const SPACING = 4.55;

function PortalGate({
  index,
  focusRef,
  colorA,
  colorB,
  bg,
  domainId,
}: {
  index: number;
  focusRef: React.RefObject<number>;
  colorA: string;
  colorB: string;
  bg: string;
  domainId: DomainId;
}) {
  const group = useRef<THREE.Group>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const state = useRef({ hover: 0, targeting: false });

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uFocus: { value: 0 },
      uHover: { value: 0 },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uBg: { value: new THREE.Color(bg) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useFrame((stateObj, delta) => {
    const dt = Math.min(delta, 0.05);
    const focus = focusRef.current ?? 0;
    const dist = Math.abs(index - focus);
    const f = Math.max(0, 1 - dist * 0.65);
    const hoverTarget = state.current.targeting ? 1 : 0;
    state.current.hover += (hoverTarget - state.current.hover) * (1 - Math.exp(-8 * dt));

    const g = group.current;
    if (g) {
      const baseScale = 0.72 + f * 0.42 + state.current.hover * 0.08;
      g.scale.setScalar(baseScale);
      g.position.z = -dist * 1.6 + f * 1.2;
      g.position.y = 6.2 + Math.sin(stateObj.clock.elapsedTime * 0.6 + index * 1.3) * 0.16 * (1 - f * 0.6);
      g.rotation.y = (index - focus) * -0.24;
    }
    if (mat.current) {
      mat.current.uniforms.uTime.value = stateObj.clock.elapsedTime;
      mat.current.uniforms.uFocus.value = f;
      mat.current.uniforms.uHover.value = state.current.hover;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = stateObj.clock.elapsedTime * (0.05 + f * 0.12) * (index % 2 === 0 ? 1 : -1);
    }
  });

  return (
    <group
      ref={group}
      position={[0, 6.2, 0]}
      onClick={(e) => {
        e.stopPropagation();
        useExperience.getState().enterDomain(domainId);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        state.current.targeting = true;
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        state.current.targeting = false;
        document.body.style.cursor = '';
      }}
    >
      {/* membrane */}
      <mesh renderOrder={1}>
        <circleGeometry args={[GATE_RADIUS, 56]} />
        <shaderMaterial
          ref={mat}
          vertexShader={gateVertex}
          fragmentShader={gateFragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* ring housing */}
      <mesh>
        <torusGeometry args={[GATE_RADIUS + 0.18, 0.17, 14, 96]} />
        <meshStandardMaterial color="#131c2e" metalness={0.95} roughness={0.28} emissive={colorA} emissiveIntensity={0.22} envMapIntensity={1.1} />
      </mesh>
      <mesh ref={ringRef}>
        <torusGeometry args={[GATE_RADIUS + 0.46, 0.032, 8, 96]} />
        <meshBasicMaterial color={colorB} toneMapped={false} transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      {/* four clamps */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        return (
          <mesh key={i} position={[Math.cos(a) * (GATE_RADIUS + 0.18), Math.sin(a) * (GATE_RADIUS + 0.18), 0]} rotation={[0, 0, a]}>
            <boxGeometry args={[0.62, 0.42, 0.5]} />
            <meshStandardMaterial color="#1c2740" metalness={0.95} roughness={0.3} envMapIntensity={1.1} />
          </mesh>
        );
      })}
      {/* keystone */}
      <mesh position={[0, GATE_RADIUS + 0.75, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.3, 0.3, 0.18]} />
        <meshBasicMaterial color={colorB} toneMapped={false} />
      </mesh>
      <Glow position={[0, 0, -0.4]} scale={[8.5, 8.5]} color={colorA} opacity={0.42} />
    </group>
  );
}

export function DomainHubScene() {
  const cfg = useQualityConfig();
  const focusRef = useRef(0);
  const ringRef = useRef<THREE.Group>(null);
  const hubRef = useRef<THREE.Group>(null);
  const initialized = useRef(false);

  useCinematicCamera(
    () => scrollState.byId.domains ?? 0,
    (p, t) => {
      const ease = p * p * (3 - 2 * p);
      return {
        pos: [Math.sin(t * 0.08) * 1.4, 6.6 + ease * 1.0 + Math.sin(t * 0.11) * 0.3, 26.5 - ease * 4.2],
        look: [0, 6.1 - ease * 0.2, 0],
        fov: 47 - ease * 2,
      };
    },
    { lambda: 2.0, parallax: 0.8, lookParallax: 0.5 },
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollState.byId.domains ?? 0;
    const active = useExperience.getState().activeDomain;
    // focus drifts from gate 0 to gate 6 across the chapter, pausing while a domain is open
    const target = active ? DOMAINS.findIndex((d) => d.id === active) : p * (DOMAINS.length - 1);
    if (!initialized.current) {
      focusRef.current = target;
      initialized.current = true;
    } else {
      focusRef.current += (target - (focusRef.current ?? 0)) * (1 - Math.exp(-3.4 * dt));
    }
    const focus = focusRef.current ?? 0;
    if (ringRef.current) {
      ringRef.current.position.x = -focus * SPACING;
      ringRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.15) * 0.015;
      ringRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.12;
    }
    if (hubRef.current) {
      hubRef.current.rotation.z = state.clock.elapsedTime * 0.1;
      hubRef.current.rotation.x = 1.05 + Math.sin(state.clock.elapsedTime * 0.2) * 0.06;
    }
  });

  return (
    <>
      <color attach="background" args={['#04040f']} />
      <fog attach="fog" args={['#04040f', 30, 82]} />
      <ambientLight intensity={0.5} color="#3f4d90" />
      <pointLight position={[0, 14, 16]} intensity={900} distance={80} decay={2} color="#8fb4ff" />
      <pointLight position={[-20, 4, 6]} intensity={450} distance={60} decay={2} color="#7655d9" />
      <pointLight position={[20, 10, 4]} intensity={450} distance={60} decay={2} color="#56e8ff" />

      {/* The Nexus hub — a slow gyroscopic arch behind the gates */}
      <group position={[0, 6.2, -9]}>
        <group ref={hubRef}>
          <mesh>
            <torusGeometry args={[15.5, 0.12, 8, 160]} />
            <meshStandardMaterial color="#18223c" metalness={0.95} roughness={0.3} emissive="#33407a" emissiveIntensity={0.5} envMapIntensity={1.1} />
          </mesh>
        </group>
        <TickRing radius={13.4} count={110} length={0.4} width={0.045} color="#8f9bff" opacity={0.35} longEvery={10} longFactor={2.2} rotation={[0, 0, 0]} />
        <EnergyRing inner={17} outer={17.2} color="#7655d9" colorB="#dfe8ff" opacity={0.42} speed={0.06} arcs={2} base={0.1} />
        <EnergyRing inner={18.2} outer={18.3} color="#56e8ff" colorB="#ffffff" opacity={0.3} speed={-0.04} arcs={3} base={0.08} />
        <Glow scale={[36, 36]} color="#3c2a9a" opacity={0.42} />
        <Glow scale={[18, 18]} color="#2f6fff" opacity={0.3} />
      </group>

      {/* Seven gates on an arc */}
      <group ref={ringRef}>
        {DOMAINS.map((d, i) => (
          <group key={d.id} position={[i * SPACING, 0, 0]}>
            <PortalGate
              index={i}
              focusRef={focusRef}
              colorA={d.palette.primary}
              colorB={d.palette.secondary}
              bg={d.palette.background}
              domainId={d.id}
            />
          </group>
        ))}
      </group>

      {/* Floor reflection plane */}
      <mesh position={[0, -3.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial color="#05060f" metalness={0.92} roughness={0.34} envMapIntensity={0.6} />
      </mesh>
      <Glow position={[0, -3.2, -2]} scale={[90, 26]} color="#2b2f8a" opacity={0.32} />

      <DustField
        count={Math.round(600 * cfg.density)}
        spread={[44, 22, 34]}
        shape="box"
        color="#5c57d6"
        colorB="#7fe6ff"
        size={5.2}
        opacity={0.55}
        speed={0.45}
        seed={93}
      />
    </>
  );
}
