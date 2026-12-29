'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DustField } from './shared/DustField';
import { EnergyRing, Glow, TickRing, VolumetricBeam } from './shared/Primitives';
import { useCinematicCamera } from '@/lib/three/useCinematicCamera';
import { scrollState, smoothstep } from '@/lib/scroll';
import { NOISE_GLSL } from '@/lib/three/glsl';
import { useQualityConfig, seededRandom } from '@/hooks/useQuality';
import { useExperience } from '@/lib/store';

/* ------------------------------------------------------------------ */
/* Core shader                                                         */
/* ------------------------------------------------------------------ */

const coreVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPos = position;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const coreFragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uMode;
  uniform float uWake;
  uniform float uPower;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  ${NOISE_GLSL}
  void main() {
    float fres = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0), 2.2);
    vec3 q = normalize(vPos);
    float n1 = fbm(q * 2.4 + vec3(0.0, uTime * 0.16, uTime * 0.09));
    float n2 = fbm(q * 5.0 - vec3(uTime * 0.22, 0.0, uTime * 0.12));
    float veins = smoothstep(0.1, 0.75, n1 * 0.6 + n2 * 0.5 + 0.5);
    vec3 deep = vec3(0.02, 0.06, 0.2);
    vec3 cyan = vec3(0.3, 0.86, 1.0);
    vec3 blue = vec3(0.16, 0.36, 1.0);
    vec3 warm = vec3(1.0, 0.66, 0.36);
    vec3 base = mix(deep, blue, veins);
    base = mix(base, cyan, pow(veins, 3.0) * 0.85);
    float coreGlow = smoothstep(0.15, 1.0, fres) * 1.6;
    vec3 col = base * (0.55 + uPower * 0.9) + cyan * coreGlow;
    // mode accents: 0 signal (cyan), 1 weights (blue), 2 learning (warm error), 3 inference (white-gold output)
    vec3 modeAccent = uMode < 0.5 ? cyan
      : uMode < 1.5 ? vec3(0.36, 0.55, 1.0)
      : uMode < 2.5 ? warm
      : vec3(1.0, 0.92, 0.78);
    col += modeAccent * fres * (0.45 + uWake * 0.7);
    col *= 0.75 + uPower * 0.5;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const auraVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const auraFragment = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float fres = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.6);
    gl_FragColor = vec4(uColor * fres * 1.8, fres * uOpacity);
  }
`;

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

const NODE_LAYERS = 4;
const NODES_PER_LAYER = 9;
const CORE_X = 4.4;
const CORE_Y = 5.6;

interface Pulse {
  from: THREE.Vector3;
  to: THREE.Vector3;
  t: number;
  speed: number;
}

export function IntelligenceCoreScene() {
  const cfg = useQualityConfig();
  const group = useRef<THREE.Group>(null);
  const coreMat = useRef<THREE.ShaderMaterial>(null);
  const auraMat = useRef<THREE.ShaderMaterial>(null);
  const innerShell = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Group>(null);
  const ringB = useRef<THREE.Group>(null);
  const ringC = useRef<THREE.Group>(null);
  const beams = useRef<THREE.Group>(null);
  const pulseMesh = useRef<THREE.InstancedMesh>(null);
  const modeRef = useRef(0);
  const wakeRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMode: { value: 0 },
      uWake: { value: 0 },
      uPower: { value: 0.6 },
    }),
    [],
  );
  const auraUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#43D9FF') },
      uOpacity: { value: 0.5 },
    }),
    [],
  );

  // ---- neural lattice ---------------------------------------------------
  const lattice = useMemo(() => {
    const rand = seededRandom(71);
    const layers: THREE.Vector3[][] = [];
    for (let l = 0; l < NODE_LAYERS; l++) {
      const layer: THREE.Vector3[] = [];
      const z = -4.6 + l * 2.4 + 1.4;
      const count = l === 0 ? 6 : NODES_PER_LAYER;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + l * 0.55;
        const r = 4.3 + (rand() - 0.5) * 1.5 + (l === 1 || l === 2 ? 0.6 : 0);
        layer.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r * 0.86, z + (rand() - 0.5) * 0.9));
      }
      layers.push(layer);
    }

    // connections between successive layers
    const edges: Array<{ a: THREE.Vector3; b: THREE.Vector3; w: number }> = [];
    for (let l = 0; l < NODE_LAYERS - 1; l++) {
      for (const a of layers[l]) {
        for (const b of layers[l + 1]) {
          const d = a.distanceTo(b);
          if (d < 7.4 && rand() > 0.28) edges.push({ a, b, w: 0.35 + rand() * 0.65 });
        }
      }
    }

    const positions: number[] = [];
    const colors: number[] = [];
    for (const e of edges) {
      positions.push(e.a.x, e.a.y, e.a.z, e.b.x, e.b.y, e.b.z);
      const c = 0.35 + e.w * 0.65;
      colors.push(0.2 * c, 0.55 * c, 1.0 * c, 0.45 * c, 0.9 * c, 1.0 * c);
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    lineGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    // node point clouds
    const nodePositions: number[] = [];
    const nodeColors: number[] = [];
    const nodeList: THREE.Vector3[] = [];
    layers.forEach((layer, l) => {
      for (const p of layer) {
        nodeList.push(p);
        nodePositions.push(p.x, p.y, p.z);
        const t = l / (NODE_LAYERS - 1);
        nodeColors.push(0.35 + t * 0.45, 0.8 + t * 0.15, 1.0, 1);
      }
    });
    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute('position', new THREE.Float32BufferAttribute(nodePositions, 3));
    nodeGeo.setAttribute('color', new THREE.Float32BufferAttribute(nodeColors, 4));

    const pulses: Pulse[] = Array.from({ length: 22 }).map(() => {
      const e = edges[Math.floor(rand() * edges.length)];
      return { from: e.a.clone(), to: e.b.clone(), t: rand(), speed: 0.35 + rand() * 0.55 };
    });

    return { lineGeo, nodeGeo, edges, pulses, layers, nodeList };
  }, []);

  const lineMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.32,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );

  const nodeMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.26,
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
        toneMapped: false,
      }),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = scrollState.byId.core ?? 0;
    const concept = useExperience.getState().coreConcept;

    // Smooth mode & wake transition
    modeRef.current += (concept - modeRef.current) * (1 - Math.exp(-3.2 * dt));
    const wakeTarget = smoothstep(0.02, 0.3, p);
    wakeRef.current += (wakeTarget - wakeRef.current) * (1 - Math.exp(-2.2 * dt));
    const wake = wakeRef.current;
    const mode = modeRef.current;

    if (coreMat.current) {
      coreMat.current.uniforms.uTime.value = t;
      coreMat.current.uniforms.uMode.value = mode;
      coreMat.current.uniforms.uWake.value = wake;
      coreMat.current.uniforms.uPower.value = 0.45 + wake * 0.55 + Math.sin(t * 1.6) * 0.06;
    }
    if (auraMat.current) {
      const warm = mode > 1.5 && mode < 2.5;
      const gold = mode >= 2.5;
      auraMat.current.uniforms.uColor.value.set(warm ? '#D9B77A' : gold ? '#F4E4C4' : '#43D9FF');
      auraMat.current.uniforms.uOpacity.value = 0.32 + wake * 0.45 + Math.sin(t * 1.2) * 0.06;
    }
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.12) * 0.1;
      group.current.scale.setScalar(0.82 + wake * 0.18);
    }
    if (innerShell.current) {
      innerShell.current.rotation.y = t * 0.18;
      innerShell.current.rotation.x = t * 0.07;
      const breathe = 1 + Math.sin(t * 2.1) * 0.02;
      innerShell.current.scale.setScalar(breathe);
    }
    if (ringA.current) {
      ringA.current.rotation.z = t * (0.12 + wake * 0.14);
      ringA.current.rotation.x = 0.5 + Math.sin(t * 0.2) * 0.12;
    }
    if (ringB.current) {
      ringB.current.rotation.z = -t * (0.16 + wake * 0.12);
      ringB.current.rotation.y = 0.4 + t * 0.08;
    }
    if (ringC.current) {
      ringC.current.rotation.x = 1.1 + Math.sin(t * 0.17) * 0.25;
      ringC.current.rotation.y = t * 0.1;
      ringC.current.visible = mode > 0.5;
    }
    if (beams.current) {
      beams.current.visible = mode > 2.2;
      const k = clamp(mode - 2.2, 0, 1);
      beams.current.children.forEach((child, i) => {
        child.scale.setScalar(0.8 + k * 0.25 + Math.sin(t * 2 + i) * 0.03);
      });
    }

    // lattice behaviour per mode
    lineMat.opacity = 0.2 + wake * 0.14 + (mode > 0.5 && mode < 1.5 ? 0.18 : 0) + wake * 0.08 * Math.sin(t * 0.8);
    nodeMat.size = 0.22 + wake * 0.06 + (mode > 0.5 && mode < 1.5 ? 0.06 : 0);

    // pulses travel through the lattice; inference pushes them outward, signal draws them inward
    if (pulseMesh.current) {
      const n = lattice.pulses.length;
      for (let i = 0; i < n; i++) {
        const pu = lattice.pulses[i];
        const speed = pu.speed * (0.55 + wake * 0.75) * (mode > 2.5 ? 1.6 : mode > 1.5 && mode < 2.5 ? 0.85 : 1);
        const tt = (pu.t + dt * speed) % 1;
        pu.t = tt;
        const eased = mode > 1.5 && mode < 2.5 ? (Math.sin(tt * Math.PI) > 0 ? tt : 1 - tt) : tt;
        dummy.position.lerpVectors(pu.from, pu.to, eased);
        const s = (0.1 + Math.sin(eased * Math.PI) * 0.16) * (0.5 + wake * 0.6);
        dummy.scale.setScalar(Math.max(s, 0.001));
        dummy.updateMatrix();
        pulseMesh.current.setMatrixAt(i, dummy.matrix);
      }
      pulseMesh.current.instanceMatrix.needsUpdate = true;
      pulseMesh.current.visible = wake > 0.05;
    }
  });

  useCinematicCamera(
    () => scrollState.byId.core ?? 0,
    (p, t) => {
      const ease = p * p * (3 - 2 * p);
      const orbitA = 0.42 + Math.sin(t * 0.08) * 0.1;
      return {
        pos: [CORE_X - 6.8 + ease * 2.6, CORE_Y + 0.4 + ease * 1.4 + Math.sin(t * 0.11) * 0.35, 19.5 - ease * 4.6],
        look: [CORE_X - 1.5 - ease * 0.6, CORE_Y - 0.1, 0],
        fov: 46 - ease * 3,
        roll: Math.sin(t * 0.06) * 0.01 + orbitA * 0.0,
      };
    },
    { lambda: 2.2, parallax: 0.9, lookParallax: 0.55 },
  );

  const groupPos: [number, number, number] = [CORE_X, CORE_Y, 0];

  return (
    <>
      <color attach="background" args={['#030711']} />
      <fog attach="fog" args={['#030711', 24, 84]} />
      <ambientLight intensity={0.55} color="#43D9FF" />
      <pointLight position={[CORE_X, CORE_Y, 6]} intensity={650} distance={50} decay={2} color="#43D9FF" />
      <pointLight position={[CORE_X - 12, CORE_Y + 8, 8]} intensity={300} distance={60} decay={2} color="#D9B77A" />

      {/* ============ THE CORE ASSEMBLY ============ */}
      <group position={groupPos}>
        <group ref={group}>
          {/* energy core */}
          <mesh renderOrder={1}>
            <sphereGeometry args={[2.35, 64, 64]} />
            <shaderMaterial
              ref={coreMat}
              vertexShader={coreVertex}
              fragmentShader={coreFragment}
              uniforms={coreUniforms}
              toneMapped={false}
            />
          </mesh>
          {/* aura shell */}
          <mesh scale={1.24} renderOrder={2}>
            <icosahedronGeometry args={[2.35, 5]} />
            <shaderMaterial
              ref={auraMat}
              vertexShader={auraVertex}
              fragmentShader={auraFragment}
              uniforms={auraUniforms}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
          {/* wireframe shell */}
          <mesh ref={innerShell} scale={1.42}>
            <icosahedronGeometry args={[2.35, 2]} />
            <meshBasicMaterial color="#A6E8FF" wireframe transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </mesh>

          {/* gyroscope rings */}
          <group ref={ringA}>
            <mesh>
              <torusGeometry args={[3.5, 0.1, 12, 128]} />
              <meshStandardMaterial color="#0B1E38" metalness={0.95} roughness={0.25} emissive="#1E5F86" emissiveIntensity={0.9} envMapIntensity={1.1} />
            </mesh>
            <mesh rotation={[0, 0, 0]}>
              <torusGeometry args={[3.5, 0.028, 8, 128]} />
              <meshBasicMaterial color="#43D9FF" toneMapped={false} transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
          </group>
          <group ref={ringB}>
            <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
              <torusGeometry args={[4.15, 0.075, 10, 128]} />
              <meshStandardMaterial color="#D9B77A" metalness={1} roughness={0.22} emissive="#8A6A3F" emissiveIntensity={0.6} envMapIntensity={1.2} />
            </mesh>
            {[0, 1, 2].map((i) => {
              const a = (i / 3) * Math.PI * 2;
              return (
                <mesh key={i} position={[Math.cos(a) * 4.15, Math.sin(a) * 4.15, 0]} rotation={[0, 0, a]}>
                  <boxGeometry args={[0.62, 0.36, 0.5]} />
                  <meshStandardMaterial color="#D9B77A" metalness={1} roughness={0.25} envMapIntensity={1.2} />
                </mesh>
              );
            })}
          </group>
          <group ref={ringC}>
            <mesh rotation={[1.2, 0.2, 0.4]}>
              <torusGeometry args={[5.0, 0.045, 8, 128]} />
              <meshBasicMaterial color="#A6E8FF" toneMapped={false} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
          </group>

          <TickRing radius={5.9} count={72} length={0.28} width={0.035} color="#F4F8FF" opacity={0.4} longEvery={6} longFactor={2.2} />
          <EnergyRing inner={6.4} outer={6.56} color="#43D9FF" colorB="#F4F8FF" opacity={0.5} speed={0.1} arcs={2} base={0.1} />
          <EnergyRing inner={7.1} outer={7.16} color="#A6E8FF" colorB="#F4F8FF" opacity={0.28} speed={-0.06} arcs={1} base={0.06} />

          <Glow scale={[22, 22]} color="#A6E8FF" opacity={0.32} />
          <Glow scale={[9, 9]} color="#43D9FF" opacity={0.42} />

          {/* output beams for inference mode */}
          <group ref={beams} visible={false}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const a = (i / 8) * Math.PI * 2;
              return (
                <VolumetricBeam
                  key={i}
                  position={[Math.cos(a) * 3.4, Math.sin(a) * 3.4, 0]}
                  rotation={[0, 0, a - Math.PI / 2]}
                  args={[0.06, 0.5, 8]}
                  color="#F4E4C4"
                  opacity={0.42}
                  mode={1}
                />
              );
            })}
          </group>
        </group>

        {/* ============ NEURAL LATTICE ============ */}
        <lineSegments geometry={lattice.lineGeo} material={lineMat} renderOrder={2} />
        <points geometry={lattice.nodeGeo} material={nodeMat} renderOrder={3} />
        <instancedMesh
          ref={pulseMesh}
          args={[undefined, undefined, lattice.pulses.length]}
          frustumCulled={false}
          renderOrder={4}
        >
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial color="#F4F8FF" toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.95} />
        </instancedMesh>
      </group>

      <DustField
        count={Math.round(520 * cfg.density)}
        spread={[36, 24, 36]}
        shape="box"
        color="#43D9FF"
        colorB="#F4F8FF"
        size={5.4}
        opacity={0.55}
        speed={0.45}
        seed={57}
      />
      <Glow position={[CORE_X, -9, -10]} scale={[70, 24]} color="#1E5F86" opacity={0.42} />
    </>
  );
}

function clamp(v: number, a: number, b: number): number {
  return v < a ? a : v > b ? b : v;
}
