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
import { useQualityConfig, seededRandom } from '@/hooks/useQuality';

const dp = () => scrollState.byId.domains ?? 0;

/* ================================================================== */
/* 05 — THE DIGITAL REALM                                              */
/* ================================================================== */

const gridVertex = /* glsl */ `
  varying vec3 vPos;
  void main() {
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const gridFragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uColorB;
  varying vec3 vPos;
  float gridLine(vec2 p, float scale, float width) {
    vec2 g = abs(fract(p * scale - 0.5) - 0.5) / fwidth(p * scale);
    float l = min(g.x, g.y);
    return 1.0 - min(l / width, 1.0);
  }
  void main() {
    vec2 p = vPos.xz;
    float d = length(p);
    float minor = gridLine(p, 0.45, 1.2);
    float major = gridLine(p, 0.1, 1.6);
    float fade = smoothstep(64.0, 8.0, d);
    float pulse = 0.55 + 0.45 * sin(d * 0.45 - uTime * 1.4);
    vec3 col = mix(uColor, uColorB, 0.5 + 0.5 * sin(p.x * 0.12 + p.y * 0.09 + uTime * 0.3));
    float alpha = (minor * 0.3 + major * 0.65) * fade;
    gl_FragColor = vec4(col * (0.9 + pulse * 0.5), alpha);
  }
`;

export function DigitalWorld() {
  const cfg = useQualityConfig();
  const upperRef = useRef<THREE.InstancedMesh>(null);
  const lowerRef = useRef<THREE.InstancedMesh>(null);
  const scanRef = useRef<THREE.Mesh>(null);
  const gridMat = useRef<THREE.ShaderMaterial>(null);
  const envTex = useMemo(() => makeGradientEnv('#2a1d6b', '#120c33', '#04040d'), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const gridUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#8555FF') },
      uColorB: { value: new THREE.Color('#53E8FF') },
    }),
    [],
  );

  const city = useMemo(() => {
    const rand = seededRandom(505);
    const boxes: Array<{ x: number; z: number; h: number; w: number; d: number; hue: number }> = [];
    for (let row = 0; row < 13; row++) {
      const z = 8 - row * 4.1;
      for (let col = -4; col <= 4; col++) {
        const x = col * 3.35 + (rand() - 0.5) * 1.5;
        const avenue = Math.abs(x) < 2.6;
        if (avenue && rand() > 0.25) continue;
        const centerBias = 1 - Math.min(Math.abs(x) / 15, 1) * 0.45;
        const h = (1.6 + Math.pow(rand(), 1.8) * 10.5) * centerBias * (1 - row * 0.02);
        boxes.push({ x, z, h, w: 1.25 + rand() * 1.1, d: 1.15 + rand() * 0.9, hue: rand() });
      }
    }
    // Build merged edge geometry for above ground and mirrored below
    const boxEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    const base = boxEdges.attributes.position as THREE.BufferAttribute;
    const up: number[] = [];
    const down: number[] = [];
    const upCol: number[] = [];
    const downCol: number[] = [];
    const cA = new THREE.Color('#53E8FF');
    const cB = new THREE.Color('#8555FF');
    const cC = new THREE.Color('#c9b8ff');
    const col = new THREE.Color();
    for (const b of boxes) {
      col.copy(b.hue > 0.72 ? cB : cA).lerp(cC, b.hue * 0.45);
      for (let i = 0; i < base.count; i++) {
        const px = base.getX(i) * b.w + b.x;
        const py = (base.getY(i) + 0.5) * b.h;
        const pz = base.getZ(i) * b.d + b.z;
        up.push(px, py, pz);
        down.push(px, -py, pz);
        upCol.push(col.r, col.g, col.b);
        downCol.push(col.r * 0.75, col.g * 0.7, col.b * 0.95);
      }
    }
    const upGeo = new THREE.BufferGeometry();
    upGeo.setAttribute('position', new THREE.Float32BufferAttribute(up, 3));
    upGeo.setAttribute('color', new THREE.Float32BufferAttribute(upCol, 3));
    const downGeo = new THREE.BufferGeometry();
    downGeo.setAttribute('position', new THREE.Float32BufferAttribute(down, 3));
    downGeo.setAttribute('color', new THREE.Float32BufferAttribute(downCol, 3));
    return { boxes, upGeo, downGeo };
  }, []);

  // Fill instance matrices once (and for the mirrored twin).
  const setupInstances = (mirror: boolean) => (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return;
    city.boxes.forEach((b, i) => {
      dummy.position.set(b.x, mirror ? -b.h / 2 : b.h / 2, b.z);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  };

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (gridMat.current) gridMat.current.uniforms.uTime.value = t;
    if (scanRef.current) {
      scanRef.current.position.z = 10 - ((t * 9) % 62);
      const m = scanRef.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.32 + Math.sin(t * 2) * 0.08;
    }
    if (lowerRef.current) lowerRef.current.position.y = Math.sin(t * 0.5) * 0.04;
  });

  useCinematicCamera(
    dp,
    (p, t) => {
      const ease = p * p * (3 - 2 * p);
      return {
        pos: [Math.sin(t * 0.09) * 0.8, 6.6 - ease * 1.6 + Math.sin(t * 0.13) * 0.2, 21 - ease * 8],
        look: [0, 4.8, -18],
        fov: 52 - ease * 4,
        roll: Math.sin(t * 0.07) * 0.012,
      };
    },
    { lambda: 2.0, parallax: 0.7, lookParallax: 0.45 },
  );

  return (
    <>
      <color attach="background" args={['#050418']} />
      <fog attach="fog" args={['#050418', 26, 84]} />
      <primitive object={envTex} attach="environment" />
      <ambientLight intensity={0.5} color="#5a4bb0" />
      <directionalLight position={[-8, 20, 10]} intensity={1.3} color="#b9a6ff" />
      <pointLight position={[0, 10, -14]} intensity={700} distance={70} decay={2} color="#53E8FF" />
      <pointLight position={[0, -8, -6]} intensity={500} distance={60} decay={2} color="#8555FF" />

      {/* city above */}
      <instancedMesh ref={(m) => { upperRef.current = m; setupInstances(false)(m); }} args={[undefined, undefined, city.boxes.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#0c0b24" metalness={0.92} roughness={0.24} envMapIntensity={1.2} />
      </instancedMesh>
      {/* mirrored twin below */}
      <group position={[0, 0, 0]}>
        <instancedMesh ref={(m) => { lowerRef.current = m; setupInstances(true)(m); }} args={[undefined, undefined, city.boxes.length]} frustumCulled={false}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#080a1c" metalness={0.9} roughness={0.2} transparent opacity={0.55} envMapIntensity={0.8} />
        </instancedMesh>
      </group>

      {/* neon edges above + twin below */}
      <lineSegments geometry={city.upGeo} renderOrder={2}>
        <lineBasicMaterial vertexColors transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </lineSegments>
      <lineSegments geometry={city.downGeo} renderOrder={2} position={[0, -0.02, 0]}>
        <lineBasicMaterial vertexColors transparent opacity={0.28} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </lineSegments>

      {/* mirror plane / grid */}
      <mesh position={[0, 0, -14]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[110, 110]} />
        <shaderMaterial ref={gridMat} vertexShader={gridVertex} fragmentShader={gridFragment} uniforms={gridUniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      {/* scanning data plane moving through the city */}
      <mesh ref={scanRef} position={[0, 0.02, 8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 0.1]} />
        <meshBasicMaterial color="#9fefff" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>

      {/* horizon beacon */}
      <group position={[0, 6, -62]}>
        <Glow scale={[46, 46]} color="#8555FF" opacity={0.5} />
        <Glow scale={[14, 14]} color="#9fefff" opacity={0.8} />
        <EnergyRing inner={7} outer={7.2} color="#53E8FF" colorB="#ffffff" opacity={0.55} speed={0.08} arcs={2} />
      </group>

      <DustField
        count={Math.round(600 * cfg.density)}
        spread={[34, 20, 40]}
        shape="box"
        color="#8555FF"
        colorB="#53E8FF"
        size={5}
        opacity={0.6}
        speed={0.5}
        seed={85}
      />
    </>
  );
}

/* ================================================================== */
/* 06 — THE QUANTUM FRONTIER                                           */
/* ================================================================== */

const interferenceVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPos;
  void main() {
    vUv = uv;
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const interferenceFragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;
  varying vec3 vPos;
  ${NOISE_GLSL}
  void main() {
    vec2 p = vPos.xy;
    float d1 = length(p - vec2(-4.2, 1.6));
    float d2 = length(p - vec2(4.2, -1.6));
    float k = 2.1;
    float w1 = sin(d1 * k - uTime * 1.1);
    float w2 = sin(d2 * k - uTime * 1.1);
    float n = fbm(vec3(p * 0.16, uTime * 0.12));
    float interference = (w1 + w2) * 0.5;
    float bands = pow(abs(interference), 3.0);
    float radial = smoothstep(19.0, 3.0, length(p));
    float shimmer = smoothstep(0.45, 0.9, abs(sin(d1 * d2 * 0.09 + n * 3.0 + uTime * 0.5)));
    vec3 col = mix(uColorA, uColorB, smoothstep(-0.6, 0.6, interference + n * 0.4));
    float alpha = (bands * 0.55 + shimmer * 0.22 + 0.04) * radial;
    gl_FragColor = vec4(col * (0.8 + bands * 1.6), alpha);
  }
`;

export function QuantumWorld() {
  const cfg = useQualityConfig();
  const orbGroup = useRef<THREE.Group>(null);
  const ring1 = useRef<THREE.Group>(null);
  const cage = useRef<THREE.LineSegments>(null);
  const lobeA = useRef<THREE.Mesh>(null);
  const lobeB = useRef<THREE.Mesh>(null);
  const waveMat = useRef<THREE.ShaderMaterial>(null);
  const waveUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color('#B08CFF') },
      uColorB: { value: new THREE.Color('#53E8FF') },
    }),
    [],
  );
  const cageGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(4.6, 1)), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = dp();
    if (waveMat.current) waveMat.current.uniforms.uTime.value = t;
    if (orbGroup.current) orbGroup.current.rotation.y = t * (0.1 + p * 0.06);
    if (ring1.current) {
      ring1.current.rotation.x = 0.6 + Math.sin(t * 0.25) * 0.2;
      ring1.current.rotation.z = t * 0.2;
    }
    if (cage.current) {
      cage.current.rotation.y = t * 0.07;
      cage.current.rotation.x = 0.3 + Math.sin(t * 0.13) * 0.1;
    }
    if (lobeA.current) {
      lobeA.current.position.y = Math.sin(t * 0.6) * 0.6;
      lobeA.current.rotation.y = t * 0.4;
    }
    if (lobeB.current) {
      lobeB.current.position.x = Math.cos(t * 0.5) * 0.7;
      lobeB.current.rotation.x = t * 0.3;
    }
  });

  useCinematicCamera(
    dp,
    (p, t) => {
      const ease = p * p * (3 - 2 * p);
      return {
        pos: [Math.sin(t * 0.08) * 1.4, 9.2 + ease * 1.2 + Math.sin(t * 0.11) * 0.3, 23 - ease * 5],
        look: [2.6, 5.4, 0],
        fov: 46 - ease * 3,
        roll: Math.sin(t * 0.06) * 0.02,
      };
    },
    { lambda: 1.9, parallax: 0.9, lookParallax: 0.55 },
  );

  return (
    <>
      <color attach="background" args={['#070418']} />
      <fog attach="fog" args={['#070418', 24, 80]} />
      <ambientLight intensity={0.5} color="#5b4ab5" />
      <pointLight position={[2.5, 7, 7]} intensity={700} distance={46} decay={2} color="#B08CFF" />
      <pointLight position={[-8, 4, 5]} intensity={380} distance={50} decay={2} color="#53E8FF" />

      <group position={[2.8, 6.4, 0]}>
        <group ref={orbGroup}>
          {/* probability lobes */}
          <mesh ref={lobeA} scale={[1.05, 1.9, 1.05]}>
            <sphereGeometry args={[1.8, 40, 40]} />
            <meshStandardMaterial color="#3a2a86" metalness={0.7} roughness={0.2} emissive="#5b3cff" emissiveIntensity={0.55} transparent opacity={0.82} envMapIntensity={1.1} />
          </mesh>
          <mesh ref={lobeB} position={[1.2, 0, 0]} scale={[1.9, 1.0, 1.0]} rotation={[0, 0, 0.7]}>
            <sphereGeometry args={[1.4, 36, 36]} />
            <meshStandardMaterial color="#12435e" metalness={0.7} roughness={0.2} emissive="#53E8FF" emissiveIntensity={0.5} transparent opacity={0.7} envMapIntensity={1.1} />
          </mesh>
          {/* gyro rings */}
          <group ref={ring1}>
            <mesh>
              <torusGeometry args={[3.4, 0.07, 10, 128]} />
              <meshBasicMaterial color="#53E8FF" toneMapped={false} transparent opacity={0.75} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
          </group>
          <mesh rotation={[1.3, 0.4, 0]}>
            <torusGeometry args={[4.1, 0.06, 10, 128]} />
            <meshStandardMaterial color="#e2a36b" metalness={1} roughness={0.25} emissive="#5a3320" emissiveIntensity={0.5} envMapIntensity={1.2} />
          </mesh>
          <mesh rotation={[0.4, 0, 1.1]}>
            <torusGeometry args={[4.9, 0.03, 8, 128]} />
            <meshBasicMaterial color="#c9b8ff" toneMapped={false} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>
        <Glow scale={[22, 22]} color="#6a3cff" opacity={0.45} />
        <Glow scale={[8, 8]} color="#d9f2ff" opacity={0.7} />
        <lineSegments ref={cage} geometry={cageGeo}>
          <lineBasicMaterial color="#9f87ff" transparent opacity={0.26} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </lineSegments>
        <TickRing radius={5.9} count={64} length={0.3} width={0.035} color="#b9a6ff" opacity={0.42} longEvery={4} longFactor={2} />
      </group>

      {/* interference floor */}
      <mesh position={[2.4, 1.1, -4]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <planeGeometry args={[38, 30, 1, 1]} />
        <shaderMaterial ref={waveMat} vertexShader={interferenceVertex} fragmentShader={interferenceFragment} uniforms={waveUniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      {/* floating mirror plane overhead (uncertainty) */}
      <mesh position={[2.4, 15.5, -6]} rotation={[Math.PI / 2, 0, 0.4]} renderOrder={1}>
        <planeGeometry args={[30, 22, 1, 1]} />
        <shaderMaterial vertexShader={interferenceVertex} fragmentShader={interferenceFragment} uniforms={waveUniforms} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>

      <DustField
        count={Math.round(900 * cfg.density)}
        spread={[11, 9, 11]}
        shape="sphere"
        color="#8555FF"
        colorB="#9fefff"
        size={6.5}
        opacity={0.65}
        speed={0.9}
        seed={91}
      />
      <DustField
        count={Math.round(240 * cfg.density)}
        spread={[44, 26, 36]}
        shape="box"
        color="#5b4ad6"
        colorB="#b9a6ff"
        size={4.4}
        opacity={0.5}
        speed={0.4}
        seed={92}
      />
    </>
  );
}

/* ================================================================== */
/* 07 — THE CREATION DIMENSION                                         */
/* ================================================================== */

export function CreationWorld() {
  const cfg = useQualityConfig();
  const engineSpin = useRef<THREE.Group>(null);
  const outerRing = useRef<THREE.Group>(null);
  const monoliths = useRef<Array<THREE.Group | null>>([]);
  const envTex = useMemo(() => makeGradientEnv('#3a2a1e', '#141018', '#060509'), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = dp();
    if (engineSpin.current) engineSpin.current.rotation.z = t * (0.12 + p * 0.1);
    if (outerRing.current) {
      outerRing.current.rotation.z = -t * 0.06;
      outerRing.current.rotation.x = 0.3 + Math.sin(t * 0.11) * 0.06;
    }
    monoliths.current.forEach((m, i) => {
      if (!m) return;
      m.position.y = 5.2 + Math.sin(t * 0.6 + i * 1.7) * 0.35;
      m.rotation.y = Math.sin(t * 0.25 + i) * 0.28;
    });
  });

  useCinematicCamera(
    dp,
    (p, t) => {
      const ease = p * p * (3 - 2 * p);
      return {
        pos: [-1.4 + ease * 2.6 + Math.sin(t * 0.08) * 0.7, 5.4 + ease * 0.9 + Math.sin(t * 0.12) * 0.25, 24.5 - ease * 5.5],
        look: [2.4, 6.0, 0],
        fov: 46 - ease * 3,
      };
    },
    { lambda: 2.0, parallax: 0.8, lookParallax: 0.5 },
  );

  return (
    <>
      <color attach="background" args={['#06050d']} />
      <fog attach="fog" args={['#06050d', 26, 86]} />
      <primitive object={envTex} attach="environment" />
      <ambientLight intensity={0.45} color="#6a5a8a" />
      <directionalLight position={[-10, 16, 12]} intensity={1.8} color="#ffd9a8" />
      <directionalLight position={[12, 6, 8]} intensity={0.9} color="#7fe9ff" />
      <pointLight position={[2.4, 6.5, 4]} intensity={520} distance={44} decay={2} color="#ffb36b" />

      {/* ============ THE CREATION ENGINE ============ */}
      <group position={[2.6, 6.4, -3]}>
        <group ref={outerRing}>
          <mesh>
            <torusGeometry args={[9.4, 0.5, 16, 128]} />
            <meshStandardMaterial color="#1a1d2c" metalness={0.95} roughness={0.28} emissive="#2a1d10" emissiveIntensity={0.4} envMapIntensity={1.2} />
          </mesh>
          {Array.from({ length: 10 }).map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 9.4, Math.sin(a) * 9.4, 0]} rotation={[0, 0, a]}>
                <boxGeometry args={[0.85, 0.95, 1.1]} />
                <meshStandardMaterial color="#2a2f44" metalness={0.95} roughness={0.26} envMapIntensity={1.2} />
              </mesh>
            );
          })}
          <mesh>
            <torusGeometry args={[9.4, 0.04, 8, 128]} />
            <meshBasicMaterial color="#f0c58a" toneMapped={false} transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>

        <group ref={engineSpin}>
          <mesh>
            <torusGeometry args={[6.6, 0.16, 12, 128]} />
            <meshStandardMaterial color="#d9a16a" metalness={1} roughness={0.22} envMapIntensity={1.4} />
          </mesh>
          {[0, 1, 2].map((i) => {
            const a = (i / 3) * Math.PI * 2;
            return (
              <group key={i} rotation={[0, 0, a]}>
                <mesh position={[3.3, 0, 0]}>
                  <boxGeometry args={[6.2, 0.28, 0.4]} />
                  <meshStandardMaterial color="#263050" metalness={0.95} roughness={0.3} emissive="#14325a" emissiveIntensity={0.6} envMapIntensity={1.1} />
                </mesh>
                <mesh position={[6.6, 0, 0]}>
                  <sphereGeometry args={[0.42, 20, 20]} />
                  <meshBasicMaterial color="#9fefff" toneMapped={false} />
                </mesh>
              </group>
            );
          })}
          <mesh position={[0, 0, 0]}>
            <torusGeometry args={[1.4, 0.22, 12, 48]} />
            <meshStandardMaterial color="#f0c58a" metalness={1} roughness={0.2} envMapIntensity={1.4} />
          </mesh>
        </group>
        <Glow scale={[30, 30]} color="#ff9a4d" opacity={0.36} />
        <Glow scale={[12, 12]} color="#ffe2b8" opacity={0.5} />
        <TickRing radius={11} count={84} length={0.36} width={0.04} color="#ffd8a8" opacity={0.4} longEvery={7} longFactor={2.1} />
        <EnergyRing inner={12.2} outer={12.36} color="#f0c58a" colorB="#ffffff" opacity={0.42} speed={0.07} arcs={2} base={0.1} />
      </group>

      {/* ============ PRODUCT INSTALLATIONS ============ */}
      {/* VEYRA STUDIO monolith */}
      <group
        ref={(el) => {
          monoliths.current[0] = el;
        }}
        position={[-2.6, 5.2, 4.4]}
      >
        <mesh>
          <boxGeometry args={[2.5, 4.3, 0.34]} />
          <meshStandardMaterial color="#071712" metalness={0.92} roughness={0.18} emissive="#0d4a3c" emissiveIntensity={0.65} envMapIntensity={1.3} />
        </mesh>
        <mesh position={[0, 0, 0.18]}>
          <planeGeometry args={[2.3, 0.045]} />
          <meshBasicMaterial color="#2FE1C0" toneMapped={false} />
        </mesh>
        <mesh position={[0, 1.55, 0.18]}>
          <planeGeometry args={[2.3, 0.045]} />
          <meshBasicMaterial color="#2FE1C0" toneMapped={false} transparent opacity={0.6} />
        </mesh>
        <mesh position={[0, -1.55, 0.18]}>
          <planeGeometry args={[2.3, 0.045]} />
          <meshBasicMaterial color="#2FE1C0" toneMapped={false} transparent opacity={0.6} />
        </mesh>
        <Glow scale={[8, 9]} color="#2FE1C0" opacity={0.35} />
        <mesh position={[0, -2.6, 0]} rotation={[-0.25, 0, 0]}>
          <cylinderGeometry args={[1.5, 2.0, 0.5, 6]} />
          <meshStandardMaterial color="#0c1420" metalness={0.9} roughness={0.3} />
        </mesh>
      </group>

      {/* VOXALARM slab */}
      <group
        ref={(el) => {
          monoliths.current[1] = el;
        }}
        position={[7.8, 5.2, 4.8]}
      >
        <mesh>
          <boxGeometry args={[1.85, 3.6, 0.3]} />
          <meshStandardMaterial color="#120b26" metalness={0.92} roughness={0.18} emissive="#3b1d7a" emissiveIntensity={0.65} envMapIntensity={1.3} />
        </mesh>
        {[0.9, 0.45, 0, -0.45, -0.9].map((y, i) => (
          <mesh key={i} position={[0, y, 0.16]}>
            <planeGeometry args={[i === 0 ? 0.7 : 1.35, 0.1]} />
            <meshBasicMaterial color={i === 0 ? '#f0c58a' : '#9f7bff'} toneMapped={false} transparent opacity={0.85} />
          </mesh>
        ))}
        <Glow scale={[7, 8]} color="#8555FF" opacity={0.4} />
      </group>

      {/* archive pedestals */}
      {[
        { pos: [-8.2, 3.2, 0.5] as [number, number, number], color: '#397BFF', seed: 2 },
        { pos: [1.6, 2.8, 6.5] as [number, number, number], color: '#F0C58A', seed: 3 },
      ].map((a, i) => (
        <group
          key={i}
          ref={(el) => {
            monoliths.current[2 + i] = el;
          }}
          position={a.pos}
        >
          <mesh>
            <octahedronGeometry args={[1.0, 0]} />
            <meshStandardMaterial color="#10182c" metalness={0.95} roughness={0.2} emissive={a.color} emissiveIntensity={0.45} envMapIntensity={1.3} />
          </mesh>
          <lineSegments>
            <edgesGeometry args={[new THREE.OctahedronGeometry(1.02, 0)]} />
            <lineBasicMaterial color={a.color} toneMapped={false} transparent opacity={0.85} />
          </lineSegments>
          <Glow scale={[4.4, 4.4]} color={a.color} opacity={0.45} />
        </group>
      ))}

      <Glow position={[2.4, -6, -4]} scale={[90, 24]} color="#7a4a26" opacity={0.35} />

      <DustField
        count={Math.round(620 * cfg.density)}
        spread={[36, 22, 34]}
        shape="box"
        color="#ffb36b"
        colorB="#8fe9ff"
        size={5}
        opacity={0.6}
        speed={0.6}
        seed={107}
      />
    </>
  );
}
