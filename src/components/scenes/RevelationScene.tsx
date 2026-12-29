'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DustField } from './shared/DustField';
import { Glow, TickRing } from './shared/Primitives';
import { useCinematicCamera } from '@/lib/three/useCinematicCamera';
import { scrollState, smoothstep, clamp01 } from '@/lib/scroll';
import { createMonogramGeometries } from '@/lib/three/monogram';
import { makeGradientEnv, getGlowTexture as getGlow } from '@/lib/three/textures';
import { useQualityConfig } from '@/hooks/useQuality';
import { DOMAINS } from '@/data/domains';
import { REVELATION } from '@/data/story';

const B = REVELATION.beats;

function easeOutCubic(x: number): number {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
}

function easeInCubic(x: number): number {
  const c = clamp01(x);
  return c * c * c;
}

/** Bell curve: 0 before a, ramps to 1 at b, holds to c, falls to 0 at d. */
function bell(p: number, a: number, b: number, c: number, d: number): number {
  return smoothstep(a, b, p) * (1 - smoothstep(c, d, p));
}

const cubeFragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uPower;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float fres = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0), 2.4);
    float pulse = 0.7 + 0.3 * sin(uTime * 5.0 + vNormal.y * 6.0);
    vec3 col = mix(uColorA, uColorB, fres) * (0.5 + fres * 2.2) * pulse * uPower;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const cubeVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/* ------------------------------------------------------------------ */
/* Orbit seeds for the seven domain energies                           */
/* ------------------------------------------------------------------ */

const ORBIT_SEEDS = DOMAINS.map((d, i) => {
  const a = (i / DOMAINS.length) * Math.PI * 2 + 0.35;
  const r = 15.5 + (i % 3) * 2.2;
  return {
    id: d.id,
    color: d.palette.primary,
    colorB: d.palette.secondary,
    start: new THREE.Vector3(Math.cos(a) * r, 5.4 + Math.sin(a) * r * 0.62, -3 + Math.sin(a * 2) * 4),
    delay: (i % 4) * 0.025,
  };
});

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

export function RevelationScene() {
  const cfg = useQualityConfig();
  const envTex = useMemo(() => makeGradientEnv('#ffd9a6', '#5677b4', '#1a2540'), []);

  // ---- geometries / materials ---------------------------------------
  const geos = useMemo(() => createMonogramGeometries(0.38, 0.055), []);
  const mats = useMemo(() => {
    // centre the extruded depth around z = 0
    for (const g of [geos.p, geos.v]) g.translate(0, 0, -0.19);
    return {
      p: new THREE.MeshStandardMaterial({
        color: '#f8cb92',
        metalness: 0.5,
        roughness: 0.26,
        emissive: new THREE.Color('#b96f24'),
        emissiveIntensity: 0.42,
        envMapIntensity: 1.15,
        transparent: true,
        opacity: 0,
      }),
      v: new THREE.MeshStandardMaterial({
        color: '#d2f2ff',
        metalness: 0.42,
        roughness: 0.2,
        emissive: new THREE.Color('#2b8be0'),
        emissiveIntensity: 0.36,
        envMapIntensity: 1.15,
        transparent: true,
        opacity: 0,
      }),
    };
  }, [geos]);

  // ---- refs ----------------------------------------------------------
  const coreGroup = useRef<THREE.Group>(null);
  const coreMat = useRef<THREE.ShaderMaterial>(null);
  const orbRefs = useRef<Array<THREE.Group | null>>([]);
  const coreRings = useRef<THREE.Group>(null);
  const monoGroup = useRef<THREE.Group>(null);
  const pGroup = useRef<THREE.Group>(null);
  const vGroup = useRef<THREE.Group>(null);
  const pMesh = useRef<THREE.Mesh>(null);
  const vMesh = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Sprite>(null);
  const haloMat = useRef<THREE.SpriteMaterial>(null);
  const flash = useRef<THREE.Sprite>(null);
  const flashMat = useRef<THREE.SpriteMaterial>(null);
  const waveRefs = useRef<Array<THREE.Mesh | null>>([]);
  const coreLight = useRef<THREE.PointLight>(null);
  const rimLight = useRef<THREE.DirectionalLight>(null);
  const keyLight = useRef<THREE.DirectionalLight>(null);
  const lockRing = useRef<THREE.Group>(null);
  const sparkRefs = useRef<Array<THREE.Sprite | null>>([]);

  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 1 },
      uColorA: { value: new THREE.Color('#1c4dff') },
      uColorB: { value: new THREE.Color('#dff8ff') },
    }),
    [],
  );

  // ---- per-frame choreography ---------------------------------------
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = clamp01(scrollState.truth);
    const dt = Math.min(delta, 0.05);

    // Phase weights derived from the beat map
    const unstable = smoothstep(0.0, B.converge, p); // 0 → .30
    const converge = clamp01((p - 0.015) / (B.converge - 0.015));
    const collapse = smoothstep(B.converge, B.silence, p); // .30 → .36
    const flashK = bell(p, B.converge - 0.01, B.silence - 0.015, B.silence, B.silhouette); // implosion flash
    const appear = smoothstep(B.silhouette, B.monogramLock, p); // .40 → .54
    const appearEase = easeOutCubic(appear);
    const wave = bell(p, B.wave - 0.01, B.cameraPass - 0.01, B.cameraPass + 0.045, 0.77);
    // The crest lands just before the name mounts at 0.68 so the monogram is
    // already floating clear above the letters while they lock in.
    const crest = smoothstep(0.61, 0.7, p);
    const crestEase = crest * crest * (3 - 2 * crest);
    const settled = smoothstep(B.settle, B.settle + 0.06, p);

    // ===== destabilising core =====
    const coreVisible = p < B.silence + 0.02;
    if (coreGroup.current) {
      const g = coreGroup.current;
      g.visible = coreVisible;
      const shake = unstable * 0.22;
      g.position.x = Math.sin(t * 37.0) * shake + Math.sin(t * 11.0) * shake * 0.5;
      g.position.y = 5.4 + Math.cos(t * 41.0) * shake + Math.sin(t * 9.0) * shake * 0.5;
      g.scale.setScalar((0.85 + unstable * 0.3) * (1 - collapse * 0.85));
      const stretch = 1 + unstable * 0.35;
      g.scale.x *= stretch + Math.sin(t * 23.0) * unstable * 0.12;
      g.scale.y *= stretch - Math.sin(t * 19.0) * unstable * 0.1;
      g.scale.z *= stretch;
      g.rotation.z = t * 0.2 + unstable * Math.sin(t * 2.0) * 0.4;
    }
    if (coreMat.current) {
      coreMat.current.uniforms.uTime.value = t;
      coreMat.current.uniforms.uPower.value = 0.7 + unstable * 1.4 - collapse * 0.7;
    }
    if (coreRings.current) {
      coreRings.current.children.forEach((child, i) => {
        const dir = i % 2 === 0 ? 1 : -1;
        child.rotation.z = t * dir * (0.16 + unstable * 0.7) + i;
        child.rotation.x = 0.6 + i * 0.5 + Math.sin(t * (1.3 + i * 0.5)) * (0.12 + unstable * 0.6);
        child.rotation.y = t * 0.11 * dir + i * 0.8;
        const wobble = 1 + Math.sin(t * (3.0 + i) + i * 1.7) * unstable * 0.12;
        child.scale.set(wobble, 1 / wobble, 1);
      });
    }
    if (coreLight.current) {
      coreLight.current.intensity = (160 + unstable * 520) * (1 - collapse) * (coreVisible ? 1 : 0);
    }

    // ===== converging domain energies =====
    ORBIT_SEEDS.forEach((seed, i) => {
      const g = orbRefs.current[i];
      if (!g) return;
      const local = clamp01((converge - seed.delay) / (1 - seed.delay + 0.0001));
      const k = easeInCubic(local) * 0.6 + local * 0.4;
      const swirl = local * Math.PI * 2.2 * (i % 2 === 0 ? 1 : -1);
      const sx = seed.start.x * Math.cos(swirl) - seed.start.y * Math.sin(swirl) * 0.25;
      const sy = seed.start.y + Math.sin(swirl) * 2.4;
      const x = THREE.MathUtils.lerp(sx, 0, k);
      const y = THREE.MathUtils.lerp(sy, 5.4, k);
      const z = THREE.MathUtils.lerp(seed.start.z, 0, k) + Math.sin(swirl * 0.5) * 2.2 * (1 - local);
      g.position.set(x, y, z);
      const reach = k > 0.86 ? 1 - (k - 0.86) / 0.14 : 1;
      const s = (0.62 + 0.16 * Math.sin(t * 3 + i)) * Math.max(0.001, reach) * (1 - smoothstep(0.3, 0.345, p));
      g.scale.setScalar(s);
      g.visible = p < B.silence && s > 0.01;
      g.rotation.z = t * 0.5 + i;
    });

    // ===== implosion flash =====
    if (flash.current && flashMat.current) {
      const fs = 2 + flashK * 26;
      flash.current.scale.set(fs, fs, 1);
      flashMat.current.opacity = Math.min(0.85, flashK * 0.95);
    }

    // ===== monogram =====
    const monoVisible = p >= B.silhouette - 0.01;
    if (monoGroup.current) {
      const g = monoGroup.current;
      g.visible = monoVisible;
      const bob = Math.sin(t * 0.7) * 0.08 * appearEase;
      g.position.set(0, THREE.MathUtils.lerp(5.25, 11.15, crestEase) + bob, THREE.MathUtils.lerp(0, -6.6, crestEase));
      const sIn = 0.72 + appearEase * 0.36 + wave * 0.05 + Math.sin(t * 2.2) * 0.012 * appearEase;
      const sCrest = 0.36 + settled * 0.014;
      g.scale.setScalar(THREE.MathUtils.lerp(sIn, sCrest, crestEase));
      g.rotation.y = (1 - appearEase) * 0.85 + Math.sin(t * 0.42) * (0.13 - crestEase * 0.06) * appearEase;
      g.rotation.x = Math.sin(t * 0.33) * 0.055 * appearEase - (1 - appearEase) * 0.18;
      g.rotation.z = Math.sin(t * 0.27) * 0.02 * appearEase;
    }
    if (pGroup.current) {
      const pe = appearEase;
      pGroup.current.position.set(THREE.MathUtils.lerp(-8.5, 0, pe), THREE.MathUtils.lerp(0.4, 0, pe), THREE.MathUtils.lerp(-2.5, 0, pe));
      pGroup.current.rotation.y = THREE.MathUtils.lerp(-2.0, 0, pe);
      pGroup.current.rotation.z = THREE.MathUtils.lerp(0.55, 0, pe);
    }
    if (vGroup.current) {
      const ve = easeOutCubic(clamp01((appear - 0.12) / 0.88));
      vGroup.current.position.set(THREE.MathUtils.lerp(0.6, 0, ve), THREE.MathUtils.lerp(-9.5, 0, ve), THREE.MathUtils.lerp(-1.5, 0, ve));
      vGroup.current.rotation.x = THREE.MathUtils.lerp(1.7, 0, ve);
      vGroup.current.rotation.z = THREE.MathUtils.lerp(-0.5, 0, ve);
    }
    const silhouette = smoothstep(B.silhouette, B.silhouette + 0.025, p);
    mats.p.opacity = MonoOpacity(p, appearEase);
    mats.v.opacity = MonoOpacity(clamp01((p - 0.008) / 0.992), easeOutCubic(clamp01((appear - 0.12) / 0.88)));
    void silhouette;
    mats.p.emissiveIntensity = 0.42 + wave * 0.5 + settled * 0.16 + Math.sin(t * 2.0) * 0.05 * appearEase;
    mats.v.emissiveIntensity = 0.36 + appearEase * 0.14 + wave * 0.6 + Math.sin(t * 2.4 + 1.0) * 0.06 * appearEase;
    mats.p.roughness = 0.2 + wave * 0.12;
    mats.v.roughness = 0.14 + wave * 0.1;

    // halo behind monogram — deliberately compact so it frames the mark
    // instead of flooding the frame (bloom amplifies any additive fill).
    if (halo.current && haloMat.current) {
      const hs = THREE.MathUtils.lerp(6.4, 11.2, appearEase) + wave * 2.8 - crestEase * 3.4;
      halo.current.scale.set(hs, hs, 1);
      haloMat.current.opacity = 0.1 + appearEase * 0.13 + wave * 0.12 + settled * 0.03;
      haloMat.current.color.setRGB(1, 0.78 + wave * 0.1, 0.58 + wave * 0.16);
    }

    // lock ring flashes around the monogram at lock + wave
    if (lockRing.current) {
      const lockK = bell(p, B.monogramLock - 0.02, B.monogramLock + 0.01, B.monogramLock + 0.03, B.wave + 0.06);
      lockRing.current.visible = lockK > 0.01;
      lockRing.current.scale.setScalar(0.6 + lockK * 1.2 + wave * 0.9);
      lockRing.current.rotation.z = t * 0.5;
      lockRing.current.position.set(0, THREE.MathUtils.lerp(5.25, 11.15, crestEase), THREE.MathUtils.lerp(-0.5, -6.6, crestEase));
      lockRing.current.children.forEach((c) => {
        const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial;
        m.opacity = lockK * 0.55;
      });
    }

    // ===== energy wave rings =====
    const waveT = clamp01((p - B.wave) / 0.165);
    waveRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const local = clamp01(waveT * 1.5 - i * 0.22);
      const active = p >= B.wave && local > 0 && local < 1;
      mesh.visible = active;
      if (!active) return;
      const sc = 0.7 + Math.pow(local, 1.6) * 27;
      mesh.scale.set(sc, sc, 1);
      const m = mesh.material as THREE.MeshBasicMaterial;
      m.opacity = Math.pow(1 - local, 1.8) * 0.85;
    });

    // sparks at the lock
    const sparkK = bell(p, B.monogramLock - 0.025, B.monogramLock, B.monogramLock + 0.035, B.wave + 0.09);
    sparkRefs.current.forEach((sp, i) => {
      if (!sp) return;
      const a = (i / 8) * Math.PI * 2 + t * 0.25;
      const r = 1.6 + (1 - sparkK) * 3.4 + i * 0.15;
      sp.position.set(Math.cos(a) * r, 5.25 + Math.sin(a) * r * 0.75, 0.8);
      const m = sp.material as THREE.SpriteMaterial;
      m.opacity = sparkK * 0.85;
      const sc = 0.7 + sparkK * 1.1;
      sp.scale.set(sc, sc, 1);
    });

    // dynamic lights
    if (keyLight.current) keyLight.current.intensity = 1.7 + appearEase * 1.3 + wave * 0.7 - crestEase * 0.35;
    if (rimLight.current) rimLight.current.intensity = 0.7 + appearEase * 1.2 + wave * 1.1;
    void dt;
  });

  // ---- camera --------------------------------------------------------
  useCinematicCamera(
    () => scrollState.truth,
    (p, t) => {
      const pass = bell(p, 0.555, 0.615, 0.64, 0.71);
      const pull = bell(p, 0.0, 0.12, 0.26, 0.36);
      const settle = smoothstep(0.72, 0.9, p);
      const dist = 22.4 - pull * 1.4 - pass * 6.2 + settle * 0.7;
      return {
        pos: [Math.sin(t * 0.17) * (0.35 + pass * 0.8), 5.35 + Math.sin(t * 0.21) * 0.12 + pass * 0.35, dist],
        look: [0, 5.25, 0],
        fov: 42 + pull * 3 + pass * 9 - settle * 2,
        roll: pass * Math.sin(t * 1.4) * 0.035 + Math.sin(t * 0.11) * 0.006,
      };
    },
    { lambda: 2.6, parallax: 0.5, lookParallax: 0.3, portraitPullback: false },
  );

  return (
    <>
      <color attach="background" args={['#020308']} />
      <primitive object={envTex} attach="environment" />
      <ambientLight intensity={0.5} color="#6d6486" />
      <directionalLight ref={keyLight} position={[2, 9, 20]} intensity={2.2} color="#fff1dd" />
      <directionalLight ref={rimLight} position={[9, 6, -8]} intensity={1.0} color="#6fd6ff" />
      <pointLight ref={coreLight} position={[0, 5.4, 4]} distance={40} decay={2} color="#7fd9ff" />
      {/* studio-style fill lights so the PBR monogram reads as polished gold + ice */}
      <pointLight position={[-7, 2, 11]} intensity={260} distance={34} decay={2} color="#ffd4a0" />
      <pointLight position={[8, 8, 10]} intensity={180} distance={32} decay={2} color="#9fe6ff" />
      <pointLight position={[0, -2, 9]} intensity={90} distance={24} decay={2} color="#ffe8cc" />

      {/* ambient backdrop glows */}
      <group position={[0, 5.4, -14]}>
        <Glow scale={[46, 46]} color="#1b2c6e" opacity={0.34} />
        <Glow scale={[24, 24]} color="#3c2a6a" opacity={0.24} />
      </group>

      {/* ============ DESTABILISING CORE ============ */}
      <group ref={coreGroup} position={[0, 5.4, 0]}>
        <mesh>
          <icosahedronGeometry args={[1.55, 5]} />
          <shaderMaterial ref={coreMat} vertexShader={cubeVertex} fragmentShader={cubeFragment} uniforms={coreUniforms} toneMapped={false} />
        </mesh>
        <group ref={coreRings}>
          {[2.4, 3.0, 3.6].map((r, i) => (
            <mesh key={i}>
              <torusGeometry args={[r, 0.085 - i * 0.012, 10, 96]} />
              <meshStandardMaterial
                color={i === 1 ? '#a96c4c' : '#1d2c4d'}
                metalness={0.96}
                roughness={0.24}
                emissive={i === 1 ? '#6a3b1d' : '#1c4f8f'}
                emissiveIntensity={0.8}
                envMapIntensity={1.2}
              />
            </mesh>
          ))}
        </group>
        <TickRing radius={4.4} count={56} length={0.26} width={0.035} color="#8fc8ff" opacity={0.5} longEvery={4} longFactor={2} />
        <Glow scale={[15, 15]} color="#2f6fff" opacity={0.6} />
        <Glow scale={[6, 6]} color="#bff3ff" opacity={0.85} />
      </group>

      {/* ============ CONVERGING DOMAIN ENERGIES ============ */}
      {ORBIT_SEEDS.map((seed, i) => (
        <group
          key={seed.id}
          ref={(el) => {
            orbRefs.current[i] = el;
          }}
        >
          <mesh>
            <sphereGeometry args={[0.42, 20, 20]} />
            <meshBasicMaterial color={seed.color} toneMapped={false} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.85, 0.035, 6, 40]} />
            <meshBasicMaterial color={seed.colorB} toneMapped={false} transparent opacity={0.75} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
          <Glow scale={[4.4, 4.4]} color={seed.color} opacity={0.7} />
        </group>
      ))}

      {/* implosion flash */}
      <sprite ref={flash} position={[0, 5.4, 0]}>
        <spriteMaterial ref={flashMat} map={getGlow()} color="#fff4e2" transparent opacity={0} depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>

      {/* ============ PV MONOGRAM ============ */}
      <group ref={monoGroup} visible={false} position={[0, 5.25, 0]}>
        <sprite ref={halo} position={[0, 0, -1.6]}>
          <spriteMaterial
            ref={haloMat}
            map={getGlow()}
            color="#ffc98f"
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </sprite>
        <group ref={pGroup}>
          <mesh ref={pMesh} geometry={geos.p} material={mats.p} />
        </group>
        <group ref={vGroup}>
          <mesh ref={vMesh} geometry={geos.v} material={mats.v} />
        </group>
      </group>

      {/* lock ring */}
      <group ref={lockRing} visible={false}>
        {[0, 1].map((i) => (
          <mesh key={i} rotation={[0, 0, i * 0.6]}>
            <ringGeometry args={[i === 0 ? 5.2 : 6.2, i === 0 ? 5.32 : 6.3, 96]} />
            <meshBasicMaterial color={i === 0 ? '#ffe2b8' : '#f2f4f8'} transparent opacity={0} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* energy wave rings */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            waveRefs.current[i] = el;
          }}
          position={[0, 5.25, 1]}
          visible={false}
          renderOrder={5}
        >
          <ringGeometry args={[0.93, 1, 128]} />
          <meshBasicMaterial color={i === 0 ? '#fff0d8' : i === 1 ? '#ffcf9a' : '#8fe9ff'} transparent opacity={0} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}

      {/* lock sparks */}
      {Array.from({ length: 8 }).map((_, i) => (
        <sprite
          key={i}
          ref={(el) => {
            sparkRefs.current[i] = el;
          }}
        >
          <spriteMaterial map={getGlow()} color={i % 2 === 0 ? '#ffe2b8' : '#f2f4f8'} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
      ))}

      {/* ambient motes */}
      <DustField
        count={Math.round(680 * cfg.density)}
        spread={[46, 30, 40]}
        shape="box"
        color="#c9975f"
        colorB="#8fe0ff"
        size={4.6}
        opacity={0.5}
        speed={0.35}
        seed={171}
      />
    </>
  );
}

function MonoOpacity(p: number, pe: number): number {
  const silhouette = smoothstep(B.silhouette, B.silhouette + 0.03, p);
  return clamp01(silhouette * 0.55 + pe * 0.45);
}

