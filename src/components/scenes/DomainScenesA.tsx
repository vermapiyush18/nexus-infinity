'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DustField } from './shared/DustField';
import { EnergyRing, Glow, TickRing } from './shared/Primitives';
import { useCinematicCamera } from '@/lib/three/useCinematicCamera';
import { scrollState } from '@/lib/scroll';
import { NOISE_GLSL } from '@/lib/three/glsl';
import { makeGradientEnv } from '@/lib/three/textures';
import { createGearGeometry } from '@/lib/three/gear';
import { useQualityConfig, seededRandom } from '@/hooks/useQuality';

const dp = () => scrollState.byId.domains ?? 0;

/* ================================================================== */
/* 01 — THE INTELLIGENCE REALM                                         */
/* ================================================================== */

export function IntelligenceWorld() {
  const cfg = useQualityConfig();
  const pulseRef = useRef<THREE.InstancedMesh>(null);
  const tunnelRef = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const { lineGeo, nodeGeo, layers, pulses } = useMemo(() => {
    const rand = seededRandom(101);
    const count = 9;
    const perRing = 14;
    const layersArr: THREE.Vector3[][] = [];
    for (let l = 0; l < count; l++) {
      const z = 10 - l * 4.01;
      const ring: THREE.Vector3[] = [];
      const radius = 3.7 + Math.sin(l * 0.9) * 0.65;
      for (let i = 0; i < perRing; i++) {
        const a = (i / perRing) * Math.PI * 2 + l * 0.22;
        ring.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, z));
      }
      layersArr.push(ring);
    }
    const pos: number[] = [];
    const col: number[] = [];
    for (let l = 0; l < count - 1; l++) {
      const a = layersArr[l];
      const b = layersArr[l + 1];
      for (let i = 0; i < perRing; i++) {
        const p0 = a[i];
        const p1 = b[i];
        const p2 = b[(i + 1) % perRing];
        const p3 = b[(i + perRing - 1) % perRing];
        for (const q of [p1, p2, p3]) {
          pos.push(p0.x, p0.y, p0.z, q.x, q.y, q.z);
          const c0 = 0.25 + l * 0.05;
          const c1 = 0.45 + l * 0.05;
          col.push(c0, c0 + 0.15, c0 + 0.45, c1 * 0.4, c1, c1 + 0.25);
        }
      }
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    lg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));

    const npos: number[] = [];
    const ncol: number[] = [];
    layersArr.forEach((ring) => {
      ring.forEach((p, i) => {
        npos.push(p.x, p.y, p.z);
        const bright = i % 4 === 0 ? 1 : 0.5;
        ncol.push(0.35 * bright, 0.85 * bright, 1.0 * bright);
      });
    });
    const ng = new THREE.BufferGeometry();
    ng.setAttribute('position', new THREE.Float32BufferAttribute(npos, 3));
    ng.setAttribute('color', new THREE.Float32BufferAttribute(ncol, 3));

    const pulseList: Array<{ i: number; j: number; t: number; speed: number }> = [];
    for (let k = 0; k < 26; k++) {
      pulseList.push({
        i: 1 + Math.floor(rand() * (count - 2)),
        j: Math.floor(rand() * perRing),
        t: rand(),
        speed: 0.35 + rand() * 0.5,
      });
    }
    return { lineGeo: lg, nodeGeo: ng, layers: layersArr, pulses: pulseList };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const perRing = 14;
    const mesh = pulseRef.current;
    if (mesh) {
      pulses.forEach((pu, k) => {
        pu.t = (pu.t + dt * pu.speed) % 1;
        const layer = Math.min(Math.floor(pu.t * 8), 7);
        const frac = pu.t * 8 - layer;
        const a = layers[layer][pu.j];
        const b = layers[layer + 1][pu.j];
        dummy.position.lerpVectors(a, b, frac);
        const s = 0.085 + Math.sin(frac * Math.PI) * 0.1;
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        mesh.setMatrixAt(k, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      void perRing;
    }
    if (tunnelRef.current) {
      tunnelRef.current.rotation.z = t * 0.025;
    }
  });

  useCinematicCamera(
    dp,
    (p, t) => {
      const ease = p * p * (3 - 2 * p);
      return {
        pos: [Math.sin(t * 0.11) * 0.9, Math.cos(t * 0.09) * 0.55, 16.5 - ease * 6.5],
        look: [Math.sin(t * 0.07) * 0.3, 0, -14],
        fov: 54 - ease * 6,
        roll: Math.sin(t * 0.1) * 0.035,
      };
    },
    { lambda: 1.8, parallax: 1.0, lookParallax: 0.8 },
  );

  return (
    <>
      <color attach="background" args={['#030816']} />
      <fog attach="fog" args={['#030816', 16, 52]} />
      <ambientLight intensity={0.5} color="#3c62c8" />
      <group ref={tunnelRef}>
        <lineSegments geometry={lineGeo} renderOrder={1}>
          <lineBasicMaterial vertexColors transparent opacity={0.42} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </lineSegments>
        <points geometry={nodeGeo} renderOrder={2}>
          <pointsMaterial
            size={0.24}
            vertexColors
            transparent
            opacity={0.95}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            sizeAttenuation
            toneMapped={false}
          />
        </points>
        <instancedMesh ref={pulseRef} args={[undefined, undefined, pulses.length]} frustumCulled={false} renderOrder={3}>
          <sphereGeometry args={[1, 10, 10]} />
          <meshBasicMaterial color="#e8fcff" toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} transparent />
        </instancedMesh>
        {/* layer rings */}
        {Array.from({ length: 6 }).map((_, l) => (
          <mesh key={l} position={[0, 0, 10 - l * 8.02]} renderOrder={1}>
            <torusGeometry args={[3.72 + Math.sin(l * 1.8) * 0.62, 0.028, 6, 96]} />
            <meshBasicMaterial color="#56e8ff" transparent opacity={0.32} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </mesh>
        ))}
      </group>
      {/* distant synapse bloom */}
      <group position={[0, 0, -30]}>
        <Glow scale={[26, 26]} color="#2f6fff" opacity={0.6} />
        <Glow scale={[10, 10]} color="#8fefff" opacity={0.8} />
        <TickRing radius={5} count={40} length={0.5} width={0.05} color="#7fe0ff" opacity={0.4} longEvery={5} />
        <EnergyRing inner={6} outer={6.25} color="#56e8ff" colorB="#ffffff" opacity={0.6} speed={0.09} arcs={2} />
      </group>
      <DustField
        count={Math.round(520 * cfg.density)}
        spread={[18, 12, 44]}
        shape="box"
        color="#3a6ee0"
        colorB="#9ff0ff"
        size={4.6}
        opacity={0.6}
        speed={0.7}
        seed={13}
      />
    </>
  );
}

/* ================================================================== */
/* 02 — THE DATA OCEAN                                                 */
/* ================================================================== */

const oceanVertex = /* glsl */ `
  uniform float uTime;
  varying float vElev;
  varying vec2 vUv;
  varying float vDist;
  ${NOISE_GLSL}
  void main() {
    vUv = uv;
    vec3 pos = position;
    float swell = snoise(vec3(pos.x * 0.03, pos.y * 0.035, uTime * 0.13)) * 2.2;
    float chop = fbm(vec3(pos.x * 0.075, pos.y * 0.06, uTime * 0.26)) * 1.5;
    pos.z += swell + chop;
    vElev = swell + chop;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vDist = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const oceanFragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  varying float vElev;
  varying vec2 vUv;
  varying float vDist;
  ${NOISE_GLSL}
  void main() {
    float crest = smoothstep(0.9, 2.9, vElev);
    float trough = smoothstep(-2.2, 0.2, vElev);
    vec3 deep = vec3(0.012, 0.055, 0.095);
    vec3 mid = vec3(0.02, 0.22, 0.3);
    vec3 glow = vec3(0.45, 0.92, 1.0);
    vec3 col = mix(deep, mid, 0.35 + trough * 0.65);
    col += glow * crest * 0.85;
    // flowing data grid — thin circuit lines riding the surface
    vec2 g = fract(vec2(vUv.x * 70.0, vUv.y * 120.0 + uTime * 0.8));
    float grid = smoothstep(0.94, 1.0, g.x) + smoothstep(0.95, 1.0, g.y);
    float packet = smoothstep(0.55, 1.0, snoise(vec3(floor(vUv * vec2(70.0, 120.0)), uTime * 0.8)));
    col += vec3(0.2, 0.75, 0.9) * grid * packet * 0.75 * smoothstep(70.0, 8.0, vDist);
    // shimmer streaks
    float streak = pow(snoise(vec3(vUv.x * 9.0, vUv.y * 38.0 - uTime * 0.6, 2.0)), 4.0);
    col += vec3(0.55, 0.95, 1.0) * streak * 0.8 * smoothstep(1.0, 3.0, vElev);
    float fog = smoothstep(34.0, 120.0, vDist);
    col = mix(col, vec3(0.015, 0.043, 0.07), fog);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function DataWorld() {
  const cfg = useQualityConfig();
  const oceanMat = useRef<THREE.ShaderMaterial>(null);
  const streamRef = useRef<THREE.Group>(null);
  const barRef = useRef<THREE.Group>(null);
  const oceanUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  const bars = useMemo(() => {
    const rand = seededRandom(207);
    return Array.from({ length: 14 }).map((_, i) => ({
      x: 3.5 + i * 0.62,
      h: 1.2 + Math.pow(rand(), 1.6) * 5.2,
      z: -7 + (rand() - 0.5) * 1.2,
      phase: rand() * 6.28,
    }));
  }, []);

  const streams = useMemo(() => {
    const rand = seededRandom(311);
    return Array.from({ length: 9 }).map((_, i) => {
      const pts: THREE.Vector3[] = [];
      const x0 = -22 + i * 5.4 + rand() * 2;
      const z0 = 12 - rand() * 14;
      for (let k = 0; k < 5; k++) {
        pts.push(new THREE.Vector3(x0 + Math.sin(k * 1.3 + i) * 3.2, 3.6 + k * 0.35 + rand() * 1.2, z0 - k * 11));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      return {
        curve,
        geo: new THREE.TubeGeometry(curve, 48, 0.028 + rand() * 0.03, 5, false),
        speed: 0.03 + rand() * 0.05,
        phase: rand(),
      };
    });
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (oceanMat.current) oceanMat.current.uniforms.uTime.value = t;
    if (streamRef.current) {
      streamRef.current.children.forEach((child, i) => {
        const s = streams[i];
        child.position.y = Math.sin(t * 0.5 + s.phase * 6) * 0.25;
      });
    }
    if (barRef.current) {
      barRef.current.children.forEach((child, i) => {
        const b = bars[i];
        const k = 1 + Math.sin(t * 0.7 + b.phase) * 0.08;
        child.scale.y = k;
        void delta;
      });
    }
  });

  useCinematicCamera(
    dp,
    (p, t) => {
      const ease = p * p * (3 - 2 * p);
      return {
        pos: [-1.5 + Math.sin(t * 0.08) * 1.1, 4.1 + ease * 1.2 + Math.sin(t * 0.14) * 0.2, 20 - ease * 5],
        look: [2.6, 2.2 + ease * 0.6, -16],
        fov: 50 - ease * 3,
        roll: Math.sin(t * 0.07) * 0.02,
      };
    },
    { lambda: 1.8, parallax: 0.8, lookParallax: 0.6 },
  );

  return (
    <>
      <color attach="background" args={['#030a12']} />
      <fog attach="fog" args={['#030a12', 24, 100]} />
      <ambientLight intensity={0.6} color="#2b7d94" />
      <directionalLight position={[-10, 16, 8]} intensity={1.1} color="#9fe9ff" />
      <pointLight position={[8, 6, -4]} intensity={300} distance={40} decay={2} color="#56e8ff" />

      {/* ocean */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.8, -38]} renderOrder={0}>
        <planeGeometry args={[190, 130, 110, 78]} />
        <shaderMaterial ref={oceanMat} vertexShader={oceanVertex} fragmentShader={oceanFragment} uniforms={oceanUniforms} toneMapped={false} />
      </mesh>

      {/* horizon glow */}
      <group position={[0, 4, -98]}>
        <Glow scale={[140, 34]} color="#56e8ff" opacity={0.32} />
        <Glow scale={[60, 14]} color="#9ff4ff" opacity={0.4} />
      </group>

      {/* analytical bar array rising from the sea */}
      <group ref={barRef} position={[0, -0.4, 0]}>
        {bars.map((b, i) => (
          <group key={i} position={[b.x, 0, b.z]}>
            <mesh position={[0, b.h / 2, 0]} scale={[1, 1, 1]}>
              <boxGeometry args={[0.36, b.h, 0.36]} />
              <meshStandardMaterial
                color="#0d2b3a"
                metalness={0.6}
                roughness={0.25}
                transparent
                opacity={0.82}
                emissive="#1d7d9c"
                emissiveIntensity={0.55}
              />
            </mesh>
            <mesh position={[0, b.h + 0.04, 0]}>
              <boxGeometry args={[0.46, 0.09, 0.46]} />
              <meshBasicMaterial color={i % 3 === 0 ? '#d9fbff' : '#56e8ff'} toneMapped={false} />
            </mesh>
            <Glow position={[0, b.h, 0]} scale={[2.2, 2.2]} color="#56e8ff" opacity={0.5} />
          </group>
        ))}
      </group>

      {/* floating analytical panes */}
      {[
        { pos: [-7.5, 7.2, -11] as [number, number, number], rot: [0, 0.38, 0] as [number, number, number], size: [5.2, 3.2] as [number, number] },
        { pos: [7.2, 10.5, -16] as [number, number, number], rot: [0, -0.34, 0] as [number, number, number], size: [4.2, 2.6] as [number, number] },
      ].map((pane, i) => (
        <group key={i} position={pane.pos} rotation={pane.rot}>
          <mesh>
            <planeGeometry args={pane.size} />
            <meshBasicMaterial color="#0a2f42" transparent opacity={0.38} side={THREE.DoubleSide} />
          </mesh>
          <lineSegments>
            <edgesGeometry args={[new THREE.PlaneGeometry(pane.size[0], pane.size[1])]} />
            <lineBasicMaterial color="#56e8ff" transparent opacity={0.75} toneMapped={false} />
          </lineSegments>
          {/* mini line chart */}
          <mesh position={[0, 0.1, 0.01]}>
            <planeGeometry args={[pane.size[0] * 0.72, 0.035]} />
            <meshBasicMaterial color="#56e8ff" toneMapped={false} transparent opacity={0.8} />
          </mesh>
          <mesh position={[-pane.size[0] * 0.12, 0.1, 0.008]} rotation={[0, 0, 0.32]}>
            <planeGeometry args={[pane.size[0] * 0.36, 0.035]} />
            <meshBasicMaterial color="#56e8ff" toneMapped={false} transparent opacity={0.8} />
          </mesh>
          <mesh position={[pane.size[0] * 0.18, 0.16, 0.006]} rotation={[0, 0, -0.38]}>
            <planeGeometry args={[pane.size[0] * 0.3, 0.035]} />
            <meshBasicMaterial color="#56e8ff" toneMapped={false} transparent opacity={0.65} />
          </mesh>
        </group>
      ))}

      {/* luminous data streams arcing across the ocean */}
      <group ref={streamRef}>
        {streams.map((s, i) => (
          <mesh key={i} geometry={s.geo}>
            <meshBasicMaterial color={i % 2 === 0 ? '#56e8ff' : '#56e8ff'} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </mesh>
        ))}
      </group>

      <DustField
        count={Math.round(560 * cfg.density)}
        spread={[40, 16, 46]}
        shape="box"
        color="#2f9fd8"
        colorB="#8ff5e6"
        size={4.8}
        opacity={0.55}
        speed={0.55}
        seed={41}
      />
    </>
  );
}

/* ================================================================== */
/* 03 — THE MACHINE KINGDOM                                            */
/* ================================================================== */

export function MachineWorld() {
  const cfg = useQualityConfig();
  const gearA = useRef<THREE.Mesh>(null);
  const gearB = useRef<THREE.Mesh>(null);
  const gearC = useRef<THREE.Mesh>(null);
  const pistonRefs = useRef<Array<THREE.Mesh | null>>([]);
  const envTex = useMemo(() => makeGradientEnv('#2a3f6b', '#141824', '#050508'), []);
  const geos = useMemo(
    () => ({
      a: createGearGeometry(20, 4.4, 5.2, 0.9, 1.25, 5),
      b: createGearGeometry(12, 2.6, 3.35, 0.8, 0.75, 4),
      c: createGearGeometry(10, 2.0, 2.62, 0.7, 0.55, 3),
    }),
    [],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const w = 0.24 + (scrollState.byId.domains ?? 0) * 0.12;
    const a = t * w;
    if (gearA.current) gearA.current.rotation.z = a;
    if (gearB.current) gearB.current.rotation.z = -a * (20 / 12) + 0.16;
    if (gearC.current) gearC.current.rotation.z = -a * (20 / 10) - 0.22;
    pistonRefs.current.forEach((p, i) => {
      if (!p) return;
      p.position.y = 8.2 + Math.sin(t * (1.1 + i * 0.17) + i * 2.1) * 0.75;
    });
  });

  useCinematicCamera(
    dp,
    (p, t) => {
      const ease = p * p * (3 - 2 * p);
      return {
        pos: [-2.2 + ease * 3.2 + Math.sin(t * 0.08) * 0.6, 4.6 + ease * 1.2 + Math.sin(t * 0.12) * 0.2, 24.5 - ease * 5.2],
        look: [0.8, 6.0, 0],
        fov: 44 - ease * 3,
      };
    },
    { lambda: 2.0, parallax: 0.7, lookParallax: 0.45 },
  );

  return (
    <>
      <color attach="background" args={['#07080d']} />
      <fog attach="fog" args={['#07080d', 26, 88]} />
      <primitive object={envTex} attach="environment" />
      <ambientLight intensity={0.42} color="#4a5678" />
      <directionalLight position={[-12, 18, 14]} intensity={2.1} color="#ffd9a8" />
      <directionalLight position={[14, 6, 8]} intensity={1.0} color="#7fc8ff" />
      <pointLight position={[0, 4, 8]} intensity={300} distance={36} decay={2} color="#a96c4c" />

      {/* main gear train */}
      <group position={[0, 6.0, 0]}>
        <mesh ref={gearA} geometry={geos.a}>
          <meshStandardMaterial color="#c48a55" metalness={1} roughness={0.28} envMapIntensity={1.5} />
        </mesh>
        <mesh ref={gearB} geometry={geos.b} position={[7.25, 3.3, 0.5]}>
          <meshStandardMaterial color="#9fb4d2" metalness={1} roughness={0.24} envMapIntensity={1.5} />
        </mesh>
        <mesh ref={gearC} geometry={geos.c} position={[-6.65, -2.65, -0.45]}>
          <meshStandardMaterial color="#3f5a7e" metalness={0.98} roughness={0.32} envMapIntensity={1.4} />
        </mesh>
        {/* hubs */}
        <mesh position={[0, 0, 0.55]}>
          <cylinderGeometry args={[0.95, 1.05, 0.5, 32]} />
          <meshStandardMaterial color="#e2b27a" metalness={1} roughness={0.22} envMapIntensity={1.5} />
        </mesh>
        <mesh position={[7.25, 3.3, 1.02]}>
          <cylinderGeometry args={[0.55, 0.62, 0.4, 24]} />
          <meshStandardMaterial color="#d7deea" metalness={1} roughness={0.2} envMapIntensity={1.5} />
        </mesh>
        <mesh position={[-6.65, -2.65, 0.05]}>
          <cylinderGeometry args={[0.42, 0.48, 0.36, 24]} />
          <meshStandardMaterial color="#9fb4d2" metalness={1} roughness={0.24} envMapIntensity={1.5} />
        </mesh>
        {/* energy glow behind gears */}
        <Glow position={[0, 0, -2]} scale={[26, 26]} color="#ff8a3c" opacity={0.32} />
        <Glow position={[7, 3.5, 0]} scale={[12, 12]} color="#56e8ff" opacity={0.28} />
        <mesh position={[0, 0, -2.2]}>
          <torusGeometry args={[9.6, 0.09, 8, 128]} />
          <meshBasicMaterial color="#d5b27a" transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>

      {/* background industrial arches + pistons */}
      <group position={[0, 0, -9]}>
        {[-11, 0, 11].map((x, i) => (
          <group key={i} position={[x, 8, 0]}>
            <mesh>
              <torusGeometry args={[5.4, 0.42, 10, 48, Math.PI]} />
              <meshStandardMaterial color="#141a28" metalness={0.9} roughness={0.36} envMapIntensity={0.9} />
            </mesh>
            <mesh position={[0, 5.4, 0]}>
              <boxGeometry args={[0.5, 1.6, 0.9]} />
              <meshStandardMaterial color="#1c2740" metalness={0.9} roughness={0.3} />
            </mesh>
          </group>
        ))}
        {[-7.5, 5.2, 14.5].map((x, i) => (
          <group key={i} position={[x, 6.5, 1]}>
            <mesh>
              <cylinderGeometry args={[0.62, 0.62, 5.2, 24]} />
              <meshStandardMaterial color="#161d2e" metalness={0.92} roughness={0.3} envMapIntensity={1.0} />
            </mesh>
            <mesh
              ref={(el) => {
                pistonRefs.current[i] = el;
              }}
              position={[0, 8.2, 0]}
            >
              <cylinderGeometry args={[0.4, 0.4, 4.4, 20]} />
              <meshStandardMaterial color="#c9a06e" metalness={1} roughness={0.22} envMapIntensity={1.4} />
            </mesh>
            <mesh position={[0, 2.9, 0]}>
              <torusGeometry args={[0.75, 0.12, 8, 32]} />
              <meshBasicMaterial color="#d5b27a" toneMapped={false} transparent opacity={0.65} />
            </mesh>
          </group>
        ))}
      </group>

      {/* platform floor */}
      <mesh position={[0, -2.4, -4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 90]} />
        <meshStandardMaterial color="#090c13" metalness={0.9} roughness={0.4} envMapIntensity={0.7} />
      </mesh>
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} position={[-32 + i * 8, -2.35, -14]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.1, 50]} />
          <meshBasicMaterial color="#d5b27a" transparent opacity={0.22} toneMapped={false} />
        </mesh>
      ))}
      <Glow position={[0, -2.2, -6]} scale={[80, 22]} color="#7a4a26" opacity={0.35} />

      <DustField
        count={Math.round(380 * cfg.density)}
        spread={[34, 20, 30]}
        shape="box"
        color="#d5b27a"
        colorB="#7fd9ff"
        size={4.2}
        opacity={0.5}
        speed={0.6}
        seed={63}
      />
    </>
  );
}

/* ================================================================== */
/* 04 — THE COSMIC FRONTIER                                            */
/* ================================================================== */

const planetVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vView;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPos = normalize(position);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const planetFragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vView;
  ${NOISE_GLSL}
  void main() {
    float turb = fbm(vPos * vec3(2.2, 3.4, 2.2) + vec3(uTime * 0.02, 0.0, 0.0));
    float bands = sin(vPos.y * 16.0 + turb * 3.4) * 0.5 + 0.5;
    float bands2 = sin(vPos.y * 42.0 + turb * 6.0) * 0.5 + 0.5;
    vec3 c1 = vec3(0.78, 0.5, 0.28);
    vec3 c2 = vec3(0.22, 0.13, 0.3);
    vec3 c3 = vec3(0.95, 0.82, 0.64);
    vec3 c4 = vec3(0.28, 0.42, 0.82);
    vec3 base = mix(c2, c1, smoothstep(0.25, 0.72, bands));
    base = mix(base, c4, smoothstep(0.55, 0.9, bands2) * 0.35);
    base = mix(base, c3, smoothstep(0.8, 1.0, bands * bands2) * 0.5);
    vec3 lightDir = normalize(vec3(-0.72, 0.28, 0.62));
    float diff = clamp(dot(normalize(vNormal), lightDir), 0.0, 1.0);
    float rim = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0), 3.0);
    vec3 col = base * (0.09 + diff * 1.05);
    col += vec3(1.0, 0.72, 0.45) * rim * 0.65 * (0.3 + diff);
    // night-side faint city/storm lights
    float storm = pow(clamp(snoise(vPos * 7.0 + vec3(3.0, uTime * 0.03, 0.0)), 0.0, 1.0), 5.0);
    col += vec3(0.35, 0.7, 1.0) * storm * (1.0 - diff) * 0.55;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function CosmicWorld() {
  const cfg = useQualityConfig();
  const planetMat = useRef<THREE.ShaderMaterial>(null);
  const moonA = useRef<THREE.Group>(null);
  const moonB = useRef<THREE.Group>(null);
  const planetUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const ringTilt = useMemo(() => new THREE.Euler(1.28, 0.12, 0.36), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (planetMat.current) planetMat.current.uniforms.uTime.value = t;
    if (moonA.current) moonA.current.rotation.set(0.3, t * 0.14, 0.2);
    if (moonB.current) moonB.current.rotation.set(-0.4, -t * 0.09 + 1.6, 0.5);
  });

  useCinematicCamera(
    dp,
    (p, t) => {
      const ease = p * p * (3 - 2 * p);
      return {
        pos: [-7.5 + ease * 3.4 + Math.sin(t * 0.06) * 0.8, 3.0 + ease * 1.3 + Math.sin(t * 0.1) * 0.25, 27 - ease * 5.6],
        look: [2.4, 5.0, -10],
        fov: 44 - ease * 3,
        roll: Math.sin(t * 0.05) * 0.015,
      };
    },
    { lambda: 1.7, parallax: 0.8, lookParallax: 0.5 },
  );

  return (
    <>
      <color attach="background" args={['#03040e']} />
      <fog attach="fog" args={['#03040e', 40, 150]} />
      <ambientLight intensity={0.35} color="#3b4a8c" />
      <directionalLight position={[-30, 12, 20]} intensity={1.4} color="#ffd2a1" />

      {/* distant sun */}
      <group position={[-46, 22, -110]}>
        <Glow scale={[90, 90]} color="#ff9a4d" opacity={0.55} />
        <Glow scale={[30, 30]} color="#fff0d4" opacity={0.95} />
      </group>

      {/* ringed giant planet */}
      <group position={[8.5, 5.2, -16]}>
        <mesh>
          <sphereGeometry args={[8.2, 72, 72]} />
          <shaderMaterial ref={planetMat} vertexShader={planetVertex} fragmentShader={planetFragment} uniforms={planetUniforms} toneMapped={false} />
        </mesh>
        {/* atmosphere halo */}
        <mesh scale={1.045}>
          <sphereGeometry args={[8.2, 48, 48]} />
          <meshBasicMaterial color="#d5b27a" transparent opacity={0.07} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        {/* rings */}
        <group rotation={ringTilt}>
          {[
            { i: 11.2, o: 11.5, c: '#d5b27a', op: 0.5 },
            { i: 11.9, o: 13.4, c: '#a96c4c', op: 0.36 },
            { i: 13.8, o: 14.05, c: '#f2f4f8', op: 0.42 },
            { i: 14.5, o: 16.2, c: '#7655d9', op: 0.22 },
            { i: 16.9, o: 17.05, c: '#d5b27a', op: 0.3 },
          ].map((r, i) => (
            <mesh key={i} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[r.i, r.o, 160]} />
              <meshBasicMaterial color={r.c} transparent opacity={r.op} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
            </mesh>
          ))}
        </group>

        {/* moons */}
        <group ref={moonA}>
          <mesh position={[14.4, 0.6, 4.2]}>
            <sphereGeometry args={[0.72, 28, 28]} />
            <meshStandardMaterial color="#b9c2d6" metalness={0.3} roughness={0.7} emissive="#2b3350" emissiveIntensity={0.4} />
          </mesh>
        </group>
        <group ref={moonB}>
          <mesh position={[-11.5, 2.4, -5.5]}>
            <sphereGeometry args={[0.46, 24, 24]} />
            <meshStandardMaterial color="#e2b27a" metalness={0.5} roughness={0.5} emissive="#3a2413" emissiveIntensity={0.5} />
          </mesh>
        </group>
      </group>

      {/* orbital architecture silhouettes */}
      <group position={[-5.5, 12.5, -22]} rotation={[0.3, 0.4, 0.5]}>
        <mesh>
          <torusGeometry args={[4.2, 0.16, 8, 72]} />
          <meshStandardMaterial color="#232c44" metalness={0.9} roughness={0.35} />
        </mesh>
        <mesh>
          <boxGeometry args={[10.5, 0.22, 0.22]} />
          <meshStandardMaterial color="#2a3550" metalness={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[4.2, 0, 0]}>
          <boxGeometry args={[1.4, 1.1, 0.7]} />
          <meshStandardMaterial color="#1a2338" metalness={0.9} roughness={0.3} emissive="#0f2c4a" emissiveIntensity={0.6} />
        </mesh>
        <Glow position={[4.2, 0, 0]} scale={[3.2, 3.2]} color="#56e8ff" opacity={0.65} />
      </group>
      <group position={[-15, 2.5, -8]} rotation={[0.2, -0.5, 1.0]}>
        <mesh>
          <torusGeometry args={[2.6, 0.11, 8, 64]} />
          <meshStandardMaterial color="#a96c4c" metalness={0.95} roughness={0.3} emissive="#4a2a15" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[2.6, 0, 0]}>
          <sphereGeometry args={[0.34, 16, 16]} />
          <meshBasicMaterial color="#ffe0b8" toneMapped={false} />
        </mesh>
      </group>

      <DustField
        count={Math.round(1000 * cfg.density)}
        spread={[70, 46, 60]}
        shape="box"
        color="#8fa6ff"
        colorB="#ffd7ad"
        size={4.4}
        opacity={0.72}
        speed={0.3}
        seed={77}
      />
      <DustField
        count={Math.round(200 * cfg.density)}
        spread={[40, 26, 40]}
        shape="box"
        color="#ffffff"
        colorB="#f2f4f8"
        size={7}
        opacity={0.8}
        speed={0.2}
        seed={78}
      />
    </>
  );
}
