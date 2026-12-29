'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { findPart, useGlb } from '@/lib/assets';
import { PROFILE } from '@/data/profile';
import { REVELATION } from '@/data/story';
import { scrollState, clamp01, smoothstep } from '@/lib/scroll';
import { useExperience } from '@/lib/store';
import { APERTURE_FRAGMENT, APERTURE_VERTEX } from '@/lib/three/worldShaders';
import { DustField } from '../shared/DustField';
import { EnergyRing, Glow, TickRing, VolumetricBeam } from '../shared/Primitives';
import { PulseLight, ShardSwarm } from './shared';

const B = REVELATION.beats;

const BEAM_COLORS = ['#43D9FF', '#A6E8FF', '#A6E8FF', '#D9B77A', '#D9B77A', '#F4F8FF', '#43D9FF'];

function easeOutCubic(x: number): number {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
}

/** Seven domain beams converge on the aperture as the reveal approaches. */
function ConvergingBeams() {
  const group = useRef<THREE.Group>(null);
  const beams = useMemo(() => {
    const list: Array<{ mid: [number, number, number]; quat: [number, number, number, number]; len: number; color: string }> = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.3;
      const start = new THREE.Vector3(Math.cos(a) * 10.5, 3.6 + Math.sin(a) * 10.5, -1.2);
      const end = new THREE.Vector3(Math.cos(a) * 2.2, 3.6 + Math.sin(a) * 2.2, 0.1);
      const dir = end.clone().sub(start);
      const len = dir.length();
      const mid = start.clone().add(end).multiplyScalar(0.5);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      list.push({ mid: [mid.x, mid.y, mid.z], quat: [q.x, q.y, q.z, q.w], len, color: BEAM_COLORS[i] });
    }
    return list;
  }, []);

  useFrame(() => {
    if (!group.current) return;
    const p = clamp01(scrollState.byId.reveal ?? 0);
    const k = smoothstep(0.02, 0.27, p) * (1 - smoothstep(0.62, 0.82, p));
    group.current.visible = k > 0.01;
    group.current.scale.setScalar(0.72 + k * 0.28);
    group.current.children.forEach((child, i) => {
      const mesh = child as THREE.Mesh;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.36 * k * (0.8 + 0.2 * Math.sin(i + p * 12));
    });
  });

  return (
    <group ref={group}>
      {beams.map((b, i) => (
        <mesh key={i} position={b.mid} quaternion={b.quat} scale={[1, b.len, 1]}>
          <cylinderGeometry args={[0.018, 0.055, 1, 6]} />
          <meshBasicMaterial color={b.color} transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * The chosen archival portrait plate (3:4 cinematic poster) — only mounted
 * when Chapter 09 is active, and only visible after the silhouette beat. The
 * source file is untouched.
 */
function PortraitPlate() {
  const group = useRef<THREE.Group>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const plateMat = useRef<THREE.MeshBasicMaterial>(null);
  const frameMats = useRef<THREE.MeshStandardMaterial[]>([]);
  const photo = PROFILE.photos.selected;

  useEffect(() => {
    let alive = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      photo.src,
      (tex) => {
        if (!alive) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.needsUpdate = true;
        setTexture(tex);
      },
      undefined,
      () => {
        /* portrait stays unrevealed if the asset cannot be decoded */
      },
    );
    return () => {
      alive = false;
    };
  }, [photo.src]);

  useEffect(() => {
    const mats = frameMats.current;
    return () => {
      mats.forEach((m) => m.dispose());
      texture?.dispose();
    };
  }, [texture]);

  useFrame((state) => {
    if (!group.current) return;
    const p = clamp01(scrollState.byId.reveal ?? 0);
    const appear = smoothstep(B.silhouette, B.monogramLock, p);
    // dim the plate once the name choreography begins so the DOM text leads
    const dim = 1 - smoothstep(B.nameStart - 0.06, B.nameStart + 0.04, p) * 0.72;
    group.current.visible = appear > 0.01;
    if (!group.current.visible) return;
    const t = state.clock.elapsedTime;
    group.current.position.y = 1.72 + (1 - easeOutCubic(appear)) * -0.5 + Math.sin(t * 0.5) * 0.03;
    group.current.rotation.y = Math.sin(t * 0.25) * 0.03;
    if (plateMat.current) plateMat.current.opacity = appear * dim;
    for (const m of frameMats.current) {
      m.opacity = appear * Math.min(1, dim + 0.25);
      m.emissiveIntensity = 0.5 + appear * 0.9;
    }
  });

  const frameMat = (key: string) => (
    <meshStandardMaterial
      key={key}
      ref={(m) => {
        if (m) frameMats.current.push(m);
      }}
      color="#D9B77A"
      metalness={0.96}
      roughness={0.24}
      emissive="#D9B77A"
      emissiveIntensity={0.6}
      transparent
      opacity={0}
      toneMapped={false}
    />
  );

  // 3:4 poster orientation from the supplied portrait's real dimensions.
  const height = 2.55;
  const width = height * (photo.width / photo.height);
  return (
    <group ref={group} position={[0, 1.72, 1.35]}>
      {/* portrait plane — remounts the material when the texture arrives so the
          map is compiled into the shader (a plain prop change would stay white) */}
      <mesh position={[0, 0, 0.04]}>
        <planeGeometry args={[width, height]} />
        {texture ? (
          <meshBasicMaterial key="mapped" ref={plateMat} map={texture} color="#F4F8FF" transparent opacity={0} toneMapped={false} />
        ) : (
          <meshBasicMaterial key="blank" ref={plateMat} color="#071426" transparent opacity={0} toneMapped={false} />
        )}
      </mesh>
      {/* dark glass behind */}
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[width + 0.2, height + 0.2]} />
        <meshBasicMaterial color="#030711" transparent opacity={0.9} toneMapped={false} />
      </mesh>
      {/* archival gold frame */}
      <mesh position={[0, height / 2 + 0.08, 0.06]}>
        <boxGeometry args={[width + 0.34, 0.12, 0.12]} />
        {frameMat('t')}
      </mesh>
      <mesh position={[0, -height / 2 - 0.08, 0.06]}>
        <boxGeometry args={[width + 0.34, 0.12, 0.12]} />
        {frameMat('b')}
      </mesh>
      <mesh position={[width / 2 + 0.08, 0, 0.06]}>
        <boxGeometry args={[0.12, height + 0.28, 0.12]} />
        {frameMat('r')}
      </mesh>
      <mesh position={[-width / 2 - 0.08, 0, 0.06]}>
        <boxGeometry args={[0.12, height + 0.28, 0.12]} />
        {frameMat('l')}
      </mesh>
      {/* corner witness studs */}
      {[
        [-width / 2 - 0.08, height / 2 + 0.08],
        [width / 2 + 0.08, height / 2 + 0.08],
        [-width / 2 - 0.08, -height / 2 - 0.08],
        [width / 2 + 0.08, -height / 2 - 0.08],
      ].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.12]}>
          <octahedronGeometry args={[0.11, 0]} />
          <meshBasicMaterial color="#43D9FF" toneMapped={false} />
        </mesh>
      ))}
      <Glow position={[0, 0, -0.4]} scale={[5.4, 5.4]} color="#D9B77A" opacity={0.22} />
    </group>
  );
}

/**
 * Chapter 09 — Creator Reveal (The Aperture). The authored 3D Nexus Helm
 * (`origin-insignia.glb`) hangs in a ringed aperture, seven domain beams
 * converge and the selected 3:4 portrait resolves on an archival plate. The
 * DOM name choreography locks PIYUSH VERMA last, driven by the shared beat map.
 */
export function StationReveal() {
  const { scene } = useGlb('originInsignia', true);
  const chapterIndex = useExperience((s) => s.chapterIndex);
  const root = useRef<THREE.Group>(null);
  const haloA = useRef<THREE.Object3D | null>(null);
  const haloB = useRef<THREE.Object3D | null>(null);
  const ringOuter = useRef<THREE.Group>(null);
  const ringMid = useRef<THREE.Group>(null);
  const mats = useRef<THREE.MeshStandardMaterial[]>([]);

  useEffect(() => {
    if (!scene) return;
    mats.current = [];
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const list = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of list) {
        const std = mat as THREE.MeshStandardMaterial;
        if (!std.isMeshStandardMaterial) continue;
        if (!mats.current.includes(std)) mats.current.push(std);
        if (/Gold/i.test(std.name)) {
          std.emissive = new THREE.Color('#D9B77A');
          std.emissiveIntensity = 0.35;
        } else if (/Glow/i.test(std.name)) {
          std.emissiveIntensity = 2.6;
        }
      }
    });
    return () => {
      mats.current = [];
    };
  }, [scene]);

  useEffect(() => {
    if (!root.current || !scene) return;
    haloA.current = findPart(root.current, 'HaloA');
    haloB.current = findPart(root.current, 'HaloB');
  }, [scene]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 0.8 },
      uColorA: { value: new THREE.Color('#43D9FF') },
      uColorB: { value: new THREE.Color('#A6E8FF') },
      uDeep: { value: new THREE.Color('#030711') },
    }),
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const p = clamp01(scrollState.byId.reveal ?? 0);

    uniforms.uTime.value = t;
    const aperturePower = 0.45 + smoothstep(0.0, 0.3, p) * 0.5 + Math.sin(t * 0.6) * 0.06;
    uniforms.uPower.value = aperturePower;
    const lift = smoothstep(B.nameStart - 0.02, B.nameStart + 0.06, p);

    // ---- insignia appears at silhouette, brightens & locks at monogram ----
    if (root.current) {
      const appear = smoothstep(B.silhouette - 0.02, B.monogramStart + 0.02, p);
      const lock = smoothstep(B.monogramStart, B.monogramLock, p);
      root.current.visible = appear > 0.01;
      const ease = easeOutCubic(appear);
      const scale = 0.024 + ease * 0.002 + lock * 0.002;
      root.current.scale.setScalar(scale);
      root.current.position.set(0, 5.85 + lift * 0.2 + Math.sin(t * 0.35) * 0.03, 1.0 + lock * 0.25);
      root.current.rotation.y = Math.sin(t * 0.22) * 0.1 * (1 - lock * 0.6);
      root.current.rotation.z = Math.sin(t * 0.3) * 0.015;
      if (haloA.current) haloA.current.rotation.z = t * 0.08;
      if (haloB.current) haloB.current.rotation.z = -t * 0.12;
    }
    for (const m of mats.current) {
      if (/Gold/i.test(m.name)) {
        const glow = smoothstep(B.monogramStart - 0.02, B.monogramLock, p);
        m.emissiveIntensity = 0.16 + glow * (1.25 + Math.sin(t * 1.6) * 0.18) + lift * 0.35;
      }
    }

    if (ringOuter.current) {
      ringOuter.current.rotation.z += dt * 0.025;
      ringOuter.current.scale.setScalar(1 + smoothstep(0.0, 0.28, p) * 0.07 + smoothstep(B.monogramStart, B.monogramLock, p) * 0.08);
    }
    if (ringMid.current) ringMid.current.rotation.z -= dt * 0.045;
  });

  return (
    <group>
      <Glow position={[-6, 5, -10]} scale={[36, 36]} color="#D9B77A" opacity={0.09} />
      <Glow position={[7, 3, -12]} scale={[32, 32]} color="#A6E8FF" opacity={0.09} />
      <Glow position={[0, 4, -14]} scale={[26, 26]} color="#43D9FF" opacity={0.05} />

      {/* ringed aperture */}
      <group position={[0, 3.55, -1.6]}>
        <mesh>
          <circleGeometry args={[6.9, 72]} />
          <shaderMaterial
            vertexShader={APERTURE_VERTEX}
            fragmentShader={APERTURE_FRAGMENT}
            uniforms={uniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
        <Glow scale={[19, 19]} color="#A6E8FF" opacity={0.14} />
      </group>

      <group ref={ringOuter} position={[0, 3.55, -1.1]}>
        <mesh>
          <torusGeometry args={[7.4, 0.05, 8, 160]} />
          <meshStandardMaterial color="#D9B77A" metalness={0.96} roughness={0.24} emissive="#D9B77A" emissiveIntensity={0.5} />
        </mesh>
        {[0, 1, 2, 3].map((k) => {
          const a = (k / 4) * Math.PI * 2;
          return (
            <mesh key={k} position={[Math.cos(a) * 7.4, Math.sin(a) * 7.4, 0]}>
              <octahedronGeometry args={[0.2, 0]} />
              <meshBasicMaterial color="#43D9FF" toneMapped={false} />
            </mesh>
          );
        })}
        <EnergyRing inner={7.68} outer={7.92} color="#D9B77A" colorB="#F4F8FF" opacity={0.62} speed={0.05} arcs={3} base={0.12} segments={160} />
      </group>

      <group ref={ringMid} position={[0, 3.55, -1.3]}>
        <mesh>
          <torusGeometry args={[8.55, 0.035, 6, 160, Math.PI * 1.45]} />
          <meshStandardMaterial color="#43D9FF" emissive="#43D9FF" emissiveIntensity={1.6} metalness={0.5} roughness={0.3} toneMapped={false} />
        </mesh>
        <TickRing radius={9.4} count={96} length={0.46} width={0.05} color="#D9B77A" opacity={0.36} longEvery={8} />
      </group>

      <ConvergingBeams />

      {/* authored insignia relief — sits high in the aperture */}
      <group ref={root} position={[0, 5.85, 1.0]} scale={0.0001}>
        {scene ? <primitive object={scene} /> : null}
        <Glow position={[0, 0, -3]} scale={[16, 16]} color="#D9B77A" opacity={0.12} />
      </group>

      {/* portrait plate — mounted only while Chapter 09 is the active chapter */}
      {chapterIndex === 9 ? <PortraitPlate /> : null}

      {/* dais & floor calibration */}
      <group position={[0, 0.1, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]}>
          <ringGeometry args={[5.4, 7.6, 96]} />
          <meshStandardMaterial color="#071426" metalness={0.85} roughness={0.3} transparent opacity={0.85} />
        </mesh>
        <TickRing radius={8.2} count={88} length={0.42} width={0.05} color="#D9B77A" opacity={0.3} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.58, 0]} longEvery={8} />
        <EnergyRing position={[0, -0.54, 0]} rotation={[-Math.PI / 2, 0, 0]} inner={7.0} outer={7.3} color="#D9B77A" colorB="#43D9FF" opacity={0.44} speed={0.035} arcs={4} base={0.1} segments={160} />
      </group>

      <VolumetricBeam position={[0, 10.5, -1]} args={[0.18, 0.9, 14]} color="#D9B77A" opacity={0.14} mode={1} />
      <group position={[0, 3.6, 0]}>
        <ShardSwarm count={22} spread={[9, 6, 6]} color="#D9B77A" seed={57} size={0.3} opacity={0.6} center={[0, 0, 0]} />
      </group>

      <DustField count={600} spread={[20, 13, 18]} shape="box" color="#D9B77A" colorB="#43D9FF" size={3.6} opacity={0.44} speed={0.28} seed={107} twinkle={0.9} />
      <DustField count={240} spread={[10, 8, 10]} shape="sphere" color="#F4F8FF" colorB="#A6E8FF" size={2.4} opacity={0.34} speed={0.4} seed={109} />

      <PulseLight position={[0, 5.2, 6]} color="#D9B77A" intensity={42} distance={40} speed={0.4} />
      <PulseLight position={[-7, 4, 2]} color="#43D9FF" intensity={24} distance={30} speed={0.35} min={0.45} />
      <PulseLight position={[7, 4, 0]} color="#A6E8FF" intensity={24} distance={30} speed={0.35} min={0.45} />
    </group>
  );
}
