'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getGlowTexture } from '@/lib/three/textures';
import { NOISE_GLSL } from '@/lib/three/glsl';

/* ------------------------------------------------------------------ */
/* Soft additive glow sprite                                           */
/* ------------------------------------------------------------------ */

interface GlowProps {
  position?: [number, number, number];
  scale?: number | [number, number];
  color?: string;
  opacity?: number;
  depthTest?: boolean;
}

export function Glow({ position = [0, 0, 0], scale = 3, color = '#43D9FF', opacity = 0.7, depthTest = true }: GlowProps) {
  const tex = useMemo(() => getGlowTexture(), []);
  const s: [number, number] = Array.isArray(scale) ? scale : [scale, scale];
  return (
    <sprite position={position} scale={[s[0], s[1], 1]}>
      <spriteMaterial
        map={tex}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        depthTest={depthTest}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </sprite>
  );
}

/* ------------------------------------------------------------------ */
/* Energy ring — animated comet arcs on a flat annulus                 */
/* ------------------------------------------------------------------ */

const ringVertex = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ringFragment = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform vec3 uColorB;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uSpeed;
  uniform float uArcs;
  uniform float uInner;
  uniform float uOuter;
  uniform float uBase;
  varying vec2 vPos;
  void main() {
    float r = length(vPos);
    float rn = clamp((r - uInner) / max(uOuter - uInner, 0.0001), 0.0, 1.0);
    float edge = smoothstep(0.0, 0.22, rn) * (1.0 - smoothstep(0.78, 1.0, rn));
    float a = atan(vPos.y, vPos.x) / 6.2831853 + 0.5;
    float d = fract(a * uArcs - uTime * uSpeed);
    // sharp head, fading tail
    float head = smoothstep(0.0, 0.035, d) * (1.0 - smoothstep(0.035, 0.55, d));
    float tail = pow(1.0 - smoothstep(0.0, 0.55, d), 2.0) * 0.35;
    float energy = head + tail;
    vec3 col = mix(uColor, uColorB, smoothstep(0.0, 1.0, head));
    float alpha = (uBase + energy * (1.0 - uBase)) * edge * uOpacity;
    gl_FragColor = vec4(col * (0.55 + energy * 1.6), alpha);
    if (alpha < 0.003) discard;
  }
`;

interface EnergyRingProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  inner?: number;
  outer?: number;
  color?: string;
  colorB?: string;
  opacity?: number;
  speed?: number;
  arcs?: number;
  base?: number;
  segments?: number;
  /** Optional pulse (0..1) driven externally via ref-like getter. */
  pulse?: { readonly current: number };
}

export function EnergyRing({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  inner = 4,
  outer = 4.25,
  color = '#43D9FF',
  colorB = '#F4F8FF',
  opacity = 0.9,
  speed = 0.08,
  arcs = 2,
  base = 0.16,
  segments = 128,
  pulse,
}: EnergyRingProps) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(color) },
      uColorB: { value: new THREE.Color(colorB) },
      uTime: { value: 0 },
      uOpacity: { value: opacity },
      uSpeed: { value: speed },
      uArcs: { value: arcs },
      uInner: { value: inner },
      uOuter: { value: outer },
      uBase: { value: base },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [color, colorB, opacity, speed, arcs, inner, outer, base],
  );
  useFrame((state) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value = state.clock.elapsedTime;
    mat.current.uniforms.uOpacity.value = opacity * (pulse ? 0.55 + pulse.current * 0.9 : 1);
  });
  return (
    <mesh position={position} rotation={rotation} renderOrder={3}>
      <ringGeometry args={[inner, outer, segments, 1]} />
      <shaderMaterial
        ref={mat}
        vertexShader={ringVertex}
        fragmentShader={ringFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Tick ring — instanced radial marks (instrument / instrument dial)   */
/* ------------------------------------------------------------------ */

interface TickRingProps {
  radius?: number;
  count?: number;
  length?: number;
  width?: number;
  depth?: number;
  color?: string;
  opacity?: number;
  /** Every Nth tick is emphasised. */
  longEvery?: number;
  longFactor?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Radial gap added to emphasised ticks. */
  longOffset?: number;
}

export function TickRing({
  radius = 6,
  count = 72,
  length = 0.3,
  width = 0.035,
  depth = 0.03,
  color = '#F4F8FF',
  opacity = 0.55,
  longEvery = 6,
  longFactor = 2.1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  longOffset = 0.12,
}: TickRingProps) {
  const mesh = useRef<THREE.InstancedMesh>(null);

  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);

  const setup = (inst: THREE.InstancedMesh | null) => {
    if (!inst) return;
    mesh.current = inst;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const isLong = longEvery > 0 && i % longEvery === 0;
      const len = length * (isLong ? longFactor : 1);
      const r = radius + (isLong ? longOffset : 0);
      dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
      dummy.rotation.set(0, 0, a);
      dummy.scale.set(len, isLong ? width * 1.7 : width, depth);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
  };

  return (
    <instancedMesh
      ref={setup}
      args={[geometry, undefined, count]}
      position={position}
      rotation={rotation}
      frustumCulled={false}
      renderOrder={3}
    >
      <meshBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

/* ------------------------------------------------------------------ */
/* Volumetric light cone / beam (additive gradient shader)             */
/* ------------------------------------------------------------------ */

const beamVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPos;
  void main() {
    vUv = uv;
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const beamFragment = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uMode; // 0 = cone (fade along v), 1 = vertical pillar
  varying vec2 vUv;
  varying vec3 vPos;
  ${NOISE_GLSL}
  void main() {
    float along = uMode < 0.5 ? vUv.y : 1.0 - abs(vUv.y - 0.5) * 2.0;
    float fade = smoothstep(0.0, 0.35, along) * (1.0 - smoothstep(0.65, 1.0, along));
    float n = 0.65 + 0.35 * snoise(vec3(vPos.x * 0.6, vPos.y * 0.35 - uTime * 0.12, vPos.z * 0.6));
    float streak = 0.75 + 0.25 * sin(vUv.x * 60.0 + uTime * 0.4);
    float edge = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 1.0, vUv.x));
    float alpha = fade * n * streak * edge * uOpacity;
    gl_FragColor = vec4(uColor * (0.9 + n * 0.4), alpha);
  }
`;

interface VolumetricBeamProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** [top radius, bottom radius, height] for cones; [radius, radius, height] for pillars. */
  args?: [number, number, number];
  color?: string;
  opacity?: number;
  mode?: 0 | 1;
  openEnded?: boolean;
}

export function VolumetricBeam({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  args = [0.3, 4, 14],
  color = '#43D9FF',
  opacity = 0.22,
  mode = 0,
  openEnded = true,
}: VolumetricBeamProps) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
      uMode: { value: mode },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [color, opacity, mode],
  );
  useFrame((state) => {
    if (mat.current) mat.current.uniforms.uTime.value = state.clock.elapsedTime;
  });
  return (
    <mesh position={position} rotation={rotation} renderOrder={1}>
      <cylinderGeometry args={[args[0], args[1], args[2], 32, 1, openEnded]} />
      <shaderMaterial
        ref={mat}
        vertexShader={beamVertex}
        fragmentShader={beamFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Pulsing signal wave rings (expanding rings)                         */
/* ------------------------------------------------------------------ */

const waveVertex = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const waveFragment = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uSpeed;
  uniform float uOpacity;
  uniform float uRings;
  uniform float uThickness;
  varying vec2 vPos;
  void main() {
    float r = length(vPos);
    float w = fract(r * uRings - uTime * uSpeed);
    float ring = smoothstep(0.0, uThickness, w) * (1.0 - smoothstep(uThickness, uThickness * 2.2, w));
    float fade = 1.0 - smoothstep(0.55, 1.0, r);
    float alpha = ring * fade * uOpacity;
    gl_FragColor = vec4(uColor * (1.0 + ring * 0.7), alpha);
    if (alpha < 0.003) discard;
  }
`;

interface SignalWavesProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  size?: number;
  color?: string;
  rings?: number;
  speed?: number;
  opacity?: number;
  thickness?: number;
  /** Optional intensity getter (0..1) for activation. */
  intensity?: { readonly current: number };
}

/** Expanding concentric waves on a disc — used for signals, portals, beacons. */
export function SignalWaves({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  size = 6,
  color = '#43D9FF',
  rings = 3.2,
  speed = 0.35,
  opacity = 0.5,
  thickness = 0.08,
  intensity,
}: SignalWavesProps) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
      uSpeed: { value: speed },
      uOpacity: { value: opacity },
      uRings: { value: rings },
      uThickness: { value: thickness },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [color, speed, opacity, rings, thickness],
  );
  useFrame((state) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value = state.clock.elapsedTime;
    mat.current.uniforms.uOpacity.value = opacity * (intensity ? intensity.current : 1);
  });
  return (
    <mesh position={position} rotation={rotation} renderOrder={2}>
      <planeGeometry args={[size * 2, size * 2, 1, 1]} />
      <shaderMaterial
        ref={mat}
        vertexShader={waveVertex}
        fragmentShader={waveFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}
