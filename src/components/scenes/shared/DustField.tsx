'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface DustFieldProps {
  count?: number;
  /** Spread radius (sphere / disc) or half-extents (box). */
  spread?: number | [number, number, number];
  shape?: 'sphere' | 'box' | 'disc';
  color?: string;
  colorB?: string;
  size?: number;
  opacity?: number;
  speed?: number;
  seed?: number;
  /** Fade range for near/far particles (camera-space), optional. */
  fade?: [number, number];
  /** Restrict particle brightness per point variance. */
  twinkle?: number;
}

const vertex = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uDrift;
  uniform float uTwinkle;
  varying float vAlpha;
  varying float vMix;
  void main() {
    vec3 p = position;
    float ph = aPhase * 6.2831853;
    p.x += sin(uTime * 0.07 + ph + position.y * 0.12) * uDrift;
    p.y += cos(uTime * 0.06 + ph * 1.3 + position.x * 0.1) * uDrift * 0.8;
    p.z += sin(uTime * 0.05 + ph * 0.7 + position.y * 0.08) * uDrift;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = mix(1.0, 0.6 + 0.4 * sin(uTime * (0.35 + aPhase * 1.4) + ph * 3.1), uTwinkle);
    // Fade and size-clamp particles that drift close to the lens: a single
    // near-camera additive point can otherwise cover the whole frame.
    float dist = -mv.z;
    vAlpha = tw * smoothstep(1.4, 6.5, dist);
    vMix = aPhase;
    gl_PointSize = min(uSize * aScale * uPixelRatio * (260.0 / max(dist, 0.6)), 48.0 * uPixelRatio);
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform vec3 uColorB;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vMix;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float core = smoothstep(0.5, 0.0, d);
    core = pow(core, 2.4);
    vec3 col = mix(uColor, uColorB, smoothstep(0.15, 0.9, vMix));
    gl_FragColor = vec4(col, core * vAlpha * uOpacity);
    if (gl_FragColor.a < 0.003) discard;
  }
`;

/**
 * Additive particle field used for cosmic dust, energy motes and snow-like
 * data points. Single draw call, seeded distribution, GPU-animated drift.
 */
export function DustField({
  count = 600,
  spread = 30,
  shape = 'sphere',
  color = '#A6E8FF',
  colorB,
  size = 7,
  opacity = 0.75,
  speed = 1,
  seed = 7,
  twinkle = 1,
}: DustFieldProps) {
  const material = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const n = Math.max(1, Math.floor(count));
    const positions = new Float32Array(n * 3);
    const scales = new Float32Array(n);
    const phases = new Float32Array(n);
    let s = seed >>> 0;
    const rand = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = 0; i < n; i++) {
      let x: number;
      let y: number;
      let z: number;
      if (shape === 'box') {
        const [hx, hy, hz] = Array.isArray(spread) ? spread : [spread, spread, spread];
        x = (rand() * 2 - 1) * hx;
        y = (rand() * 2 - 1) * hy;
        z = (rand() * 2 - 1) * hz;
      } else if (shape === 'disc') {
        const r = Array.isArray(spread) ? spread[0] : spread;
        const a = rand() * Math.PI * 2;
        const rr = Math.pow(rand(), 0.65) * r;
        x = Math.cos(a) * rr;
        y = (rand() - 0.5) * (Array.isArray(spread) ? spread[1] * 0.2 : r * 0.08);
        z = Math.sin(a) * rr;
      } else {
        const r = Array.isArray(spread) ? spread[0] : spread;
        const u = rand() * 2 - 1;
        const a = rand() * Math.PI * 2;
        const rr = Math.cbrt(rand()) * r;
        const sq = Math.sqrt(Math.max(0, 1 - u * u));
        x = rr * sq * Math.cos(a);
        y = rr * u;
        z = rr * sq * Math.sin(a);
      }
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      scales[i] = 0.35 + Math.pow(rand(), 2.2) * 1.9;
      phases[i] = rand();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 500);
    return geo;
  }, [count, spread, shape, seed]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: size },
      uPixelRatio: { value: 1 },
      uColor: { value: new THREE.Color(color) },
      uColorB: { value: new THREE.Color(colorB ?? color) },
      uOpacity: { value: opacity },
      uDrift: { value: 0.4 * speed },
      uTwinkle: { value: twinkle },
    }),
    [color, colorB, size, opacity, speed, twinkle],
  );

  useFrame((state) => {
    const mat = material.current;
    if (!mat) return;
    mat.uniforms.uTime.value = state.clock.elapsedTime * (0.6 + speed * 0.4);
    mat.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
    mat.uniforms.uOpacity.value = opacity;
  });

  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={2}>
      <shaderMaterial
        ref={material}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}
