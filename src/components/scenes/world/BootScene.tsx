'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { findPart, useGlb } from '@/lib/assets';
import { useExperience } from '@/lib/store';
import { DustField } from '../shared/DustField';
import { Glow, SignalWaves } from '../shared/Primitives';

const BOOT_POS: [number, number, number] = [-2.0, 2.4, 2.0];
const BOOT_SCALE = 0.1;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / Math.max(edge1 - edge0, 0.0001)));
  return t * t * (3 - 2 * t);
}

/**
 * 3D boot sequence rendered inside the one persistent WebGL canvas while the
 * 3.0 loading HUD is on screen. It is driven by real loader readiness pushed
 * into the shared store (`bootStage`, `bootProgress`, `bootReady`):
 *
 *   1 UNKNOWN  — a single distant point in the dark
 *   2 SIGNAL   — signal rings radiate outward; dust gathers
 *   3 CORE     — the gold diamond core ignites
 *   4 ASSEMBLY — gateway loops, echo gates, halo and witness nodes assemble
 *   5 ARRIVAL  — the full Nexus Helm with a linear light sweep
 *
 * The camera settles exactly onto the Prologue's spline start pose, so when
 * the loader dissolves the visitor is already inside the universe — no cut.
 */
export function BootScene() {
  const bootActive = useExperience((s) => s.bootActive);
  const { scene } = useGlb('originInsignia', true);

  const emblem = useRef<THREE.Group>(null);
  const parts = useRef<Record<string, THREE.Object3D | null>>({});
  const mats = useRef<THREE.MeshStandardMaterial[]>([]);
  const pointLight = useRef<THREE.PointLight>(null);
  const cyanLight = useRef<THREE.PointLight>(null);
  const sweep = useRef<THREE.Mesh>(null);
  const coreGlow = useRef<THREE.Group>(null);
  const haloGlow = useRef<THREE.Group>(null);
  const stageFloat = useRef(0);
  const appearRef = useRef(0);
  const signalRef = useRef(0);

  useEffect(() => {
    if (!scene) return;
    const names = ['InsigniaCore', 'InsigniaEcho', 'InsigniaGateL', 'InsigniaGateR', 'HaloA', 'HaloB', 'WitnessNodes'];
    const map: Record<string, THREE.Object3D | null> = {};
    for (const name of names) map[name] = findPart(scene, name);
    parts.current = map;

    const collected: THREE.MeshStandardMaterial[] = [];
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of list) {
        const std = m as THREE.MeshStandardMaterial;
        if (std.isMeshStandardMaterial && !collected.includes(std)) collected.push(std);
      }
    });
    mats.current = collected;
    return () => {
      parts.current = {};
      mats.current = [];
    };
  }, [scene]);

  const dust = useMemo(
    () => (
      <group position={[BOOT_POS[0], BOOT_POS[1], BOOT_POS[2] - 2]}>
        <DustField count={360} spread={[18, 12, 12]} shape="box" color="#43D9FF" colorB="#D9B77A" size={2.3} opacity={0.38} speed={0.28} seed={301} twinkle={0.85} />
        <DustField count={160} spread={[7, 5, 6]} shape="sphere" color="#F4F8FF" colorB="#A6E8FF" size={1.8} opacity={0.3} speed={0.36} seed={307} />
      </group>
    ),
    [],
  );

  useFrame((state, delta) => {
    if (!bootActive) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const st = useExperience.getState();

    // Smooth stage + progress chase (real readiness is the only driver).
    const targetStage = Math.min(4, Math.max(0, st.bootStage));
    stageFloat.current += (targetStage - stageFloat.current) * (1 - Math.exp(-2.4 * dt));
    const s = stageFloat.current;
    const p = Math.min(1, Math.max(0, st.bootProgress));
    const arriving = st.bootReady || p >= 0.999;
    const leave = st.bootLeaving ? 1 : 0;
    appearRef.current += (leave - appearRef.current) * (1 - Math.exp(-5 * dt));

    const point = smoothstep(-0.2, 0.7, s); // UNKNOWN point
    const signal = smoothstep(0.65, 1.5, s); // SIGNAL rings
    const core = smoothstep(1.65, 2.45, s); // CORE ignition
    const gates = smoothstep(2.45, 3.45, s); // ASSEMBLY
    const echo = smoothstep(2.8, 3.6, s);
    const halo = smoothstep(2.3, 3.5, s);
    const witness = smoothstep(3.1, 3.9, s);
    const finish = smoothstep(3.45, 4.0, s) * (arriving ? 1 : 0.4);

    // Signal rings belong to stage 2 onward; at UNKNOWN only a lone point exists.
    signalRef.current = signal * (1 - smoothstep(2.6, 3.8, s) * 0.55) * (1 - appearRef.current * 0.65);

    // ---- part-by-part construction ----
    const P = parts.current;
    const setPart = (part: THREE.Object3D | null | undefined, amount: number, grow = 1) => {
      if (!part) return;
      part.visible = amount > 0.008;
      const e = 1 - Math.pow(1 - Math.min(1, Math.max(0, amount)), 3);
      part.scale.setScalar(0.35 + e * 0.65 * grow);
    };

    setPart(P.InsigniaCore, core);
    setPart(P.InsigniaGateL, gates);
    setPart(P.InsigniaGateR, gates);
    setPart(P.InsigniaEcho, echo);
    setPart(P.HaloA, halo);
    setPart(P.HaloB, halo);
    setPart(P.WitnessNodes, witness);

    if (P.HaloA) P.HaloA.rotation.z = t * 0.07 * halo;
    if (P.HaloB) P.HaloB.rotation.z = -t * 0.1 * halo;
    if (P.InsigniaEcho) P.InsigniaEcho.rotation.y = Math.sin(t * 0.3) * 0.06;

    if (emblem.current) {
      // Gentle breathing scale; slight push during exit dissolve.
      const breath = 1 + Math.sin(t * 0.55) * 0.012;
      emblem.current.scale.setScalar(BOOT_SCALE * (0.9 + finish * 0.1) * breath * (1 + appearRef.current * 0.03));
      emblem.current.rotation.y = Math.sin(t * 0.22) * 0.09 * (1 - finish * 0.7);
      emblem.current.rotation.x = Math.sin(t * 0.18) * 0.035 * (1 - finish * 0.7);
      emblem.current.position.set(BOOT_POS[0], BOOT_POS[1] + Math.sin(t * 0.45) * 0.06, BOOT_POS[2]);
      emblem.current.visible = scene !== null;
    }

    // ---- material energy ----
    for (const m of mats.current) {
      const name = m.name || '';
      if (/Gold/i.test(name)) {
        m.emissiveIntensity = 0.18 + core * (0.9 + Math.sin(t * 1.5) * 0.16) + finish * 0.35;
      } else if (/Glow|White/i.test(name)) {
        m.emissiveIntensity = 1.4 + core * 1.4 + finish * 0.6;
      } else if (/Insignia/i.test(name)) {
        m.emissiveIntensity = 0.05 + gates * 0.22 + finish * 0.12;
      }
    }

    // ---- lights & glows ----
    if (pointLight.current) {
      pointLight.current.intensity = 6 * point + 26 * core + 26 * finish;
      pointLight.current.color.set(core > 0.5 ? '#D9B77A' : '#A6E8FF');
    }
    if (cyanLight.current) cyanLight.current.intensity = 4 * signal + 16 * gates + 12 * finish;
    if (coreGlow.current) {
      const amt = point * 0.24 + core * 0.5 * (0.85 + 0.15 * Math.sin(t * 1.2)) + finish * 0.22;
      const mat = (coreGlow.current.children[0] as THREE.Sprite | undefined)?.material as THREE.SpriteMaterial | undefined;
      if (mat) mat.opacity = Math.min(1, amt);
      coreGlow.current.scale.setScalar(0.42 + point * 0.45 + core * 1.1 + finish * 0.4);
      coreGlow.current.visible = amt > 0.008;
    }
    if (haloGlow.current) {
      const amt = signal * 0.3 + halo * 0.34 + finish * 0.18;
      const mat = (haloGlow.current.children[0] as THREE.Sprite | undefined)?.material as THREE.SpriteMaterial | undefined;
      if (mat) mat.opacity = Math.min(1, amt);
      haloGlow.current.scale.setScalar(0.8 + signal * 0.4 + halo * 1.5 + finish * 0.5);
      haloGlow.current.visible = amt > 0.008;
    }

    // ---- light sweep (stage 5, linear diagonal pass — never spins) ----
    if (sweep.current) {
      const sweepMat = sweep.current.material as THREE.MeshBasicMaterial;
      const active = finish > 0.02 && !st.bootLeaving;
      const cycle = (t * 0.34) % 1;
      const x = -7.5 + cycle * 15;
      sweep.current.position.x = x;
      sweep.current.rotation.z = -0.36;
      const edgeFade = Math.sin(cycle * Math.PI);
      sweepMat.opacity = active ? finish * edgeFade * 0.55 : 0;
      // during leaving, let the whole emblem bloom slightly before dissolve
      if (st.bootLeaving) sweepMat.opacity = Math.max(sweepMat.opacity, appearRef.current * 0.35);
    }

    void dt;
  });

  if (!bootActive) return null;

  return (
    <group>
      {/* central emblem */}
      <group ref={emblem} position={BOOT_POS} scale={BOOT_SCALE}>
        {scene ? <primitive object={scene} /> : null}
      </group>

      {/* soft glows in world space around the emblem */}
      <Glow
        position={[BOOT_POS[0], BOOT_POS[1], BOOT_POS[2] - 0.6]}
        scale={[14, 14]}
        color="#A6E8FF"
        opacity={0.1}
      />
      <group ref={coreGlow} position={[BOOT_POS[0], BOOT_POS[1], BOOT_POS[2] + 0.2]}>
        <Glow scale={[2, 2]} color="#F4E4C4" opacity={0.7} />
      </group>
      <group ref={haloGlow} position={[BOOT_POS[0], BOOT_POS[1], BOOT_POS[2] - 0.8]}>
        <Glow scale={[2, 2]} color="#43D9FF" opacity={0.5} />
      </group>

      {/* signal rings (stage 2) */}
      <SignalWaves position={[BOOT_POS[0], BOOT_POS[1], BOOT_POS[2] - 0.4]} size={7.2} color="#43D9FF" rings={2.6} speed={0.2} opacity={0.42} thickness={0.035} intensity={signalRef} />
      <SignalWaves position={[BOOT_POS[0], BOOT_POS[1], BOOT_POS[2] - 1.2]} size={10.5} color="#A6E8FF" rings={1.8} speed={0.12} opacity={0.22} thickness={0.028} intensity={signalRef} />

      {/* linear light sweep band */}
      <mesh ref={sweep} position={[BOOT_POS[0], BOOT_POS[1], BOOT_POS[2] + 3.2]}>
        <planeGeometry args={[0.55, 9.5]} />
        <meshBasicMaterial
          color="#F4F8FF"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {dust}

      <pointLight ref={pointLight} position={[BOOT_POS[0], BOOT_POS[1], BOOT_POS[2] + 2]} color="#A6E8FF" intensity={0} distance={60} decay={2} />
      <pointLight ref={cyanLight} position={[BOOT_POS[0] - 5, BOOT_POS[1] + 2, BOOT_POS[2] + 3]} color="#43D9FF" intensity={0} distance={50} decay={2} />
    </group>
  );
}
