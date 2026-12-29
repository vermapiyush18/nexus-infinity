'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGlb, tintGlbMaterials } from '@/lib/assets';
import { DOMAIN_BY_ID } from '@/data/domains';
import { DOMAIN_WORLDS } from '@/world/layout';
import type { DomainId } from '@/types';
import { PLASMA_FRAGMENT, PLASMA_VERTEX } from '@/lib/three/worldShaders';
import { createGearGeometry } from '@/lib/three/gear';
import { DustField } from '../shared/DustField';
import { EnergyRing, Glow, TickRing, VolumetricBeam } from '../shared/Primitives';
import { PulseLight, ShardSwarm, StationDais } from './shared';

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

function WorldGate({
  position,
  scale,
  primary,
  secondary,
}: {
  position: [number, number, number];
  scale: number;
  primary: string;
  secondary: string;
}) {
  const { scene } = useGlb('domainGate', true);
  useEffect(() => {
    if (!scene) return;
    tintGlbMaterials(scene, { glowColor: primary, glowIntensity: 2.6, trimColor: secondary });
  }, [scene, primary, secondary]);
  return (
    <group position={position} scale={scale}>
      {scene ? <primitive object={scene} /> : null}
    </group>
  );
}

/** Translucent additive worldlet aura so each domain changes the air around it. */
function WorldAura({ color, colorB }: { color: string; colorB: string }) {
  return (
    <>
      <Glow position={[0, 4, -12]} scale={[34, 34]} color={color} opacity={0.18} />
      <Glow position={[4, 2, -8]} scale={[20, 20]} color={colorB} opacity={0.12} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 01 — Intelligence Realm: lattice of thought                         */
/* ------------------------------------------------------------------ */

function IntelligenceWorldlet() {
  const domain = DOMAIN_BY_ID.intelligence.palette;
  const lattice = useRef<THREE.Mesh>(null);
  const core = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 1 },
      uColorA: { value: new THREE.Color(domain.primary) },
      uColorB: { value: new THREE.Color('#56E8FF') },
      uColorHot: { value: new THREE.Color('#F2F4F8') },
    }),
    [domain.primary],
  );
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;
    uniforms.uPower.value = 0.95 + Math.sin(t * 0.8) * 0.15;
    if (lattice.current) {
      lattice.current.rotation.y += Math.min(delta, 0.05) * 0.16;
      lattice.current.rotation.x = Math.sin(t * 0.2) * 0.16;
    }
    if (core.current) core.current.scale.setScalar(1 + Math.sin(t * 1.1) * 0.05);
  });
  return (
    <group>
      <WorldAura color="#397BFF" colorB="#56E8FF" />
      <StationDais radius={8.6} color={domain.primary} y={-4.4} ticks={56} />
      <group position={[0, 2.6, 0]}>
        <mesh ref={lattice}>
          <icosahedronGeometry args={[5.6, 3]} />
          <meshBasicMaterial color="#56E8FF" wireframe transparent opacity={0.22} toneMapped={false} />
        </mesh>
        <mesh ref={core}>
          <sphereGeometry args={[1.8, 48, 48]} />
          <shaderMaterial vertexShader={PLASMA_VERTEX} fragmentShader={PLASMA_FRAGMENT} uniforms={uniforms} toneMapped={false} />
        </mesh>
        <Glow scale={[15, 15]} color="#56E8FF" opacity={0.3} />
        <EnergyRing inner={3.5} outer={3.8} color="#56E8FF" colorB="#F2F4F8" opacity={0.62} speed={0.1} arcs={4} base={0.12} segments={128} />
        <EnergyRing rotation={[1.1, 0.3, 0.2]} inner={6.6} outer={6.86} color="#397BFF" colorB="#56E8FF" opacity={0.5} speed={-0.06} arcs={3} base={0.1} segments={128} />
        <WorldGate position={[0, 0, -7]} scale={1.05} primary={domain.primary} secondary={domain.secondary} />
      </group>
      <DustField count={560} spread={[16, 12, 14]} shape="sphere" color="#56E8FF" colorB="#397BFF" size={4.2} opacity={0.52} speed={0.5} seed={101} twinkle={0.9} />
      <PulseLight position={[0, 3, 5]} color="#56E8FF" intensity={42} distance={36} speed={0.7} />
      <pointLight position={[-8, 4, -2]} color="#397BFF" intensity={26} distance={30} decay={2} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 02 — Data Ocean: currents resolving into structure                  */
/* ------------------------------------------------------------------ */

function DataWorldlet() {
  const domain = DOMAIN_BY_ID.data.palette;
  const bars = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const items = useMemo(() => {
    const list: Array<{ x: number; z: number; h: number; phase: number }> = [];
    for (let ring = 0; ring < 4; ring++) {
      const r = 3.2 + ring * 2.5;
      const n = 12 + ring * 6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + ring * 0.3;
        list.push({
          x: Math.cos(a) * r,
          z: Math.sin(a) * r,
          h: 0.5 + ((i * 7 + ring * 3) % 9) * 0.38,
          phase: a * 2 + ring,
        });
      }
    }
    return list;
  }, []);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!bars.current) return;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const h = it.h * (0.55 + 0.45 * Math.sin(t * 0.9 + it.phase));
      dummy.position.set(it.x, h / 2 - 3.2, it.z);
      dummy.scale.set(0.2, Math.max(0.12, h), 0.2);
      dummy.rotation.set(0, -it.phase * 0.4 + t * 0.08, 0);
      dummy.updateMatrix();
      bars.current.setMatrixAt(i, dummy.matrix);
    }
    bars.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <WorldAura color="#397BFF" colorB="#56E8FF" />
      <group position={[0, 2.4, 0]}>
        <instancedMesh ref={bars} args={[undefined, undefined, items.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color="#101B31"
            emissive="#397BFF"
            emissiveIntensity={1.2}
            metalness={0.7}
            roughness={0.25}
            toneMapped={false}
          />
        </instancedMesh>
        {/* ocean surface */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.15, 0]}>
          <ringGeometry args={[1, 16, 72, 8]} />
          <meshStandardMaterial color="#061222" metalness={0.92} roughness={0.18} emissive="#0a2e57" emissiveIntensity={0.35} />
        </mesh>
        <EnergyRing position={[0, -3.05, 0]} rotation={[-Math.PI / 2, 0, 0]} inner={5.2} outer={5.7} color="#56E8FF" colorB="#F2F4F8" opacity={0.62} speed={0.08} arcs={3} base={0.1} segments={160} />
        <EnergyRing position={[0, -3.02, 0]} rotation={[-Math.PI / 2, 0, 0]} inner={9.8} outer={10.4} color="#397BFF" colorB="#56E8FF" opacity={0.48} speed={-0.05} arcs={4} base={0.08} segments={160} />
        <TickRing radius={13.8} count={80} length={0.5} width={0.05} color="#D5B27A" opacity={0.3} rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.0, 0]} longEvery={8} />
        <WorldGate position={[0, 1.2, -9.5]} scale={1.0} primary={domain.primary} secondary={domain.secondary} />
      </group>
      <DustField count={460} spread={[18, 4, 16]} shape="box" color="#397BFF" colorB="#56E8FF" size={4} opacity={0.44} speed={0.55} seed={103} twinkle={0.8} />
      <PulseLight position={[0, 3, 5]} color="#397BFF" intensity={38} distance={36} speed={0.5} />
      <pointLight position={[8, 2, -4]} color="#56E8FF" intensity={24} distance={30} decay={2} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 03 — Machine Kingdom: orrery of gears                              */
/* ------------------------------------------------------------------ */

function MachineWorldlet() {
  const domain = DOMAIN_BY_ID.machine.palette;
  const gearA = useRef<THREE.Mesh>(null);
  const gearB = useRef<THREE.Mesh>(null);
  const gearC = useRef<THREE.Mesh>(null);
  const geo = useMemo(
    () => ({
      large: createGearGeometry(22, 3.5, 4.3, 0.75, 1.2, 5),
      medium: createGearGeometry(16, 2.3, 2.9, 0.65, 0.85, 4),
      small: createGearGeometry(12, 1.35, 1.75, 0.55, 0.5, 3),
    }),
    [],
  );
  useEffect(() => {
    return () => {
      geo.large.dispose();
      geo.medium.dispose();
      geo.small.dispose();
    };
  }, [geo]);
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (gearA.current) gearA.current.rotation.z += dt * 0.26;
    if (gearB.current) gearB.current.rotation.z -= dt * 0.4;
    if (gearC.current) gearC.current.rotation.z += dt * 0.55;
  });
  return (
    <group>
      <WorldAura color="#D5B27A" colorB="#A96C4C" />
      <group position={[0, 2.6, 1]}>
        <mesh ref={gearA} geometry={geo.large}>
          <meshStandardMaterial color="#D5B27A" metalness={0.97} roughness={0.22} emissive="#3b2408" emissiveIntensity={0.4} />
        </mesh>
        <mesh ref={gearB} geometry={geo.medium} position={[5.3, 2.9, 0.4]}>
          <meshStandardMaterial color="#A96C4C" metalness={0.95} roughness={0.28} emissive="#2a0d03" emissiveIntensity={0.45} />
        </mesh>
        <mesh ref={gearC} geometry={geo.small} position={[-3.9, 3.4, 0.8]}>
          <meshStandardMaterial color="#56E8FF" metalness={0.6} roughness={0.24} emissive="#397BFF" emissiveIntensity={1.4} />
        </mesh>
        <EnergyRing inner={5.6} outer={5.88} color="#D5B27A" colorB="#56E8FF" opacity={0.56} speed={0.07} arcs={3} base={0.12} segments={128} />
        <EnergyRing rotation={[0.7, 0.2, 0.1]} inner={7.4} outer={7.58} color="#A96C4C" colorB="#D5B27A" opacity={0.4} speed={-0.04} arcs={4} base={0.08} segments={128} />
        <WorldGate position={[0, -0.4, -9]} scale={1.08} primary={domain.primary} secondary={domain.secondary} />
      </group>
      <StationDais radius={9.4} color="#D5B27A" y={-4.3} ticks={64} />
      <DustField count={380} spread={[18, 10, 14]} shape="box" color="#D5B27A" colorB="#A96C4C" size={3.4} opacity={0.42} speed={0.35} seed={107} twinkle={0.7} />
      <PulseLight position={[0, 3, 5]} color="#D5B27A" intensity={42} distance={36} speed={0.45} />
      <pointLight position={[7, 4, -2]} color="#56E8FF" intensity={26} distance={28} decay={2} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 04 — Cosmic Frontier: ringed giant + moons                          */
/* ------------------------------------------------------------------ */

function CosmicWorldlet() {
  const domain = DOMAIN_BY_ID.cosmic.palette;
  const planet = useRef<THREE.Group>(null);
  const moonA = useRef<THREE.Mesh>(null);
  const moonB = useRef<THREE.Mesh>(null);
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    if (planet.current) {
      planet.current.rotation.y += dt * 0.06;
      planet.current.position.y = 2.8 + Math.sin(t * 0.2) * 0.18;
    }
    if (moonA.current) moonA.current.position.set(Math.cos(t * 0.35) * 9.4, 2.2 + Math.sin(t * 0.5) * 0.6, Math.sin(t * 0.35) * 9.4);
    if (moonB.current) moonB.current.position.set(Math.cos(-t * 0.24 + 1.5) * 12.4, 4.4 + Math.cos(t * 0.4) * 0.8, Math.sin(-t * 0.24 + 1.5) * 12.4);
  });
  return (
    <group>
      <WorldAura color="#7655D9" colorB="#397BFF" />
      <group ref={planet} position={[0, 2.8, 0]}>
        <mesh>
          <sphereGeometry args={[4.4, 64, 64]} />
          <meshStandardMaterial color="#101B31" metalness={0.25} roughness={0.55} emissive="#7655D9" emissiveIntensity={0.32} />
        </mesh>
        <mesh rotation={[1.28, 0.22, 0.3]}>
          <ringGeometry args={[6.0, 9.4, 96, 6]} />
          <meshStandardMaterial
            color="#D5B27A"
            emissive="#D5B27A"
            emissiveIntensity={0.55}
            metalness={0.6}
            roughness={0.35}
            side={THREE.DoubleSide}
            transparent
            opacity={0.82}
          />
        </mesh>
        <mesh rotation={[1.34, 0.22, 0.3]}>
          <ringGeometry args={[9.9, 10.2, 96]} />
          <meshBasicMaterial color="#56E8FF" side={THREE.DoubleSide} transparent opacity={0.5} toneMapped={false} />
        </mesh>
        <mesh rotation={[1.22, 0.22, 0.3]}>
          <ringGeometry args={[5.2, 5.5, 96]} />
          <meshBasicMaterial color="#D5B27A" side={THREE.DoubleSide} transparent opacity={0.36} toneMapped={false} />
        </mesh>
        <Glow scale={[17, 17]} color="#7655D9" opacity={0.28} />
      </group>
      <mesh ref={moonA}>
        <sphereGeometry args={[0.75, 24, 24]} />
        <meshStandardMaterial color="#A5AFBF" metalness={0.4} roughness={0.6} emissive="#397BFF" emissiveIntensity={0.3} />
      </mesh>
      <mesh ref={moonB}>
        <sphereGeometry args={[0.5, 20, 20]} />
        <meshStandardMaterial color="#D5B27A" metalness={0.45} roughness={0.55} emissive="#A96C4C" emissiveIntensity={0.35} />
      </mesh>
      <EnergyRing rotation={[1.24, 0.24, 0.28]} position={[0, 2.8, 0]} inner={1.2} outer={1.6} color="#56E8FF" colorB="#F2F4F8" opacity={0.08} speed={0.04} arcs={2} base={0.04} segments={96} />
      <group position={[0, 0, -12]}>
        <WorldGate position={[0, 4.4, 0]} scale={0.8} primary={domain.primary} secondary={domain.secondary} />
      </group>
      <DustField count={700} spread={[24, 16, 22]} shape="sphere" color="#D5B27A" colorB="#7655D9" size={3.6} opacity={0.5} speed={0.3} seed={109} twinkle={0.9} />
      <PulseLight position={[-8, 6, 6]} color="#D5B27A" intensity={46} distance={44} speed={0.4} />
      <pointLight position={[8, 3, -5]} color="#7655D9" intensity={32} distance={36} decay={2} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 05 — Digital Frontier: mirror city                                  */
/* ------------------------------------------------------------------ */

function DigitalWorldlet() {
  const domain = DOMAIN_BY_ID.digital.palette;
  const city = useRef<THREE.Group>(null);
  const towers = useMemo(() => {
    const list: Array<{ x: number; z: number; h: number; w: number; d: number }> = [];
    let s = 1337;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < 72; i++) {
      const ring = Math.floor(rand() * 4);
      const r = 3 + ring * 2.6 + rand() * 1.5;
      const a = rand() * Math.PI * 2;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (Math.abs(x) < 1.6 && Math.abs(z) < 1.6) continue;
      list.push({ x, z, h: 1.2 + rand() * (7.8 - ring * 1.1), w: 0.55 + rand() * 0.7, d: 0.55 + rand() * 0.7 });
    }
    return list;
  }, []);
  useFrame((state, delta) => {
    if (city.current) city.current.rotation.y += Math.min(delta, 0.05) * 0.035;
    void state;
  });
  return (
    <group>
      <WorldAura color="#397BFF" colorB="#56E8FF" />
      <group position={[0, -3.6, 0]}>
        {/* mirror floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[17, 72]} />
          <meshStandardMaterial color="#050A14" metalness={0.98} roughness={0.12} envMapIntensity={1.4} />
        </mesh>
        <gridHelper args={[30, 30, '#397BFF', '#101B31']} position={[0, 0.02, 0]} />
        <group ref={city} position={[0, 0.02, -2]}>
          {towers.map((tower, i) => (
            <mesh key={i} position={[tower.x, tower.h / 2, tower.z]}>
              <boxGeometry args={[tower.w, tower.h, tower.d]} />
              <meshStandardMaterial
                color="#101B31"
                metalness={0.9}
                roughness={0.16}
                emissive={i % 3 === 0 ? '#D5B27A' : i % 3 === 1 ? '#56E8FF' : '#397BFF'}
                emissiveIntensity={i % 4 === 0 ? 0.75 : 0.24}
              />
            </mesh>
          ))}
        </group>
        <WorldGate position={[0, 6.2, -8.5]} scale={1.12} primary={domain.primary} secondary={domain.secondary} />
        <EnergyRing position={[0, 0.14, -2]} rotation={[-Math.PI / 2, 0, 0]} inner={11.5} outer={12.0} color="#56E8FF" colorB="#F2F4F8" opacity={0.55} speed={0.07} arcs={4} base={0.1} segments={160} />
        <TickRing radius={13.4} count={96} length={0.46} width={0.05} color="#D5B27A" opacity={0.32} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, -2]} longEvery={8} />
      </group>
      <DustField count={420} spread={[18, 9, 16]} shape="box" color="#56E8FF" colorB="#7655D9" size={3.6} opacity={0.44} speed={0.42} seed={113} twinkle={0.9} />
      <PulseLight position={[0, 4, 5]} color="#397BFF" intensity={44} distance={38} speed={0.55} />
      <pointLight position={[8, 5, -4]} color="#56E8FF" intensity={28} distance={32} decay={2} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 06 — Quantum Frontier: interference cloud                           */
/* ------------------------------------------------------------------ */

function QuantumWorldlet() {
  const domain = DOMAIN_BY_ID.quantum.palette;
  const cloud = useRef<THREE.Group>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 1 },
      uColorA: { value: new THREE.Color('#7655D9') },
      uColorB: { value: new THREE.Color('#56E8FF') },
      uColorHot: { value: new THREE.Color('#F2F4F8') },
    }),
    [],
  );
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;
    uniforms.uPower.value = 1 + Math.sin(t * 1.4) * 0.2;
    if (cloud.current) {
      cloud.current.rotation.y += Math.min(delta, 0.05) * 0.1;
      cloud.current.rotation.z = Math.sin(t * 0.22) * 0.2;
    }
  });
  return (
    <group>
      <WorldAura color="#7655D9" colorB="#56E8FF" />
      <group ref={cloud} position={[0, 2.8, 0]}>
        <mesh>
          <sphereGeometry args={[1.9, 48, 48]} />
          <shaderMaterial vertexShader={PLASMA_VERTEX} fragmentShader={PLASMA_FRAGMENT} uniforms={uniforms} toneMapped={false} />
        </mesh>
        <Glow scale={[16, 16]} color="#7655D9" opacity={0.32} />
        <EnergyRing rotation={[1.2, 0.3, 0.2]} inner={4.4} outer={4.62} color="#7655D9" colorB="#56E8FF" opacity={0.62} speed={0.11} arcs={3} base={0.12} segments={128} />
        <EnergyRing rotation={[0.5, 1.1, 0.4]} inner={5.8} outer={5.96} color="#56E8FF" colorB="#F2F4F8" opacity={0.5} speed={-0.08} arcs={4} base={0.1} segments={128} />
        <EnergyRing rotation={[0.9, 0.2, 1.2]} inner={7.2} outer={7.34} color="#D5B27A" colorB="#397BFF" opacity={0.42} speed={0.06} arcs={5} base={0.08} segments={128} />
        <mesh rotation={[1.3, 0.2, 0.4]}>
          <torusGeometry args={[8.4, 0.04, 6, 160]} />
          <meshBasicMaterial color="#56E8FF" transparent opacity={0.35} toneMapped={false} />
        </mesh>
      </group>
      <group position={[0, 0, -10]}>
        <WorldGate position={[0, 5, 0]} scale={0.95} primary={domain.primary} secondary={domain.secondary} />
      </group>
      <DustField count={900} spread={[14, 12, 14]} shape="sphere" color="#7655D9" colorB="#56E8FF" size={3.8} opacity={0.55} speed={0.65} seed={127} twinkle={1} />
      <DustField count={300} spread={[9, 8, 9]} shape="sphere" color="#F2F4F8" colorB="#D5B27A" size={2.4} opacity={0.5} speed={0.9} seed={131} twinkle={1} />
      <PulseLight position={[0, 3, 5]} color="#7655D9" intensity={48} distance={38} speed={0.9} />
      <pointLight position={[-7, 5, -2]} color="#56E8FF" intensity={30} distance={32} decay={2} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 07 — Creation: the foundry worldlet                                 */
/* ------------------------------------------------------------------ */

function CreationWorldlet() {
  const domain = DOMAIN_BY_ID.creation.palette;
  const { scene } = useGlb('forgeDais');
  const dais = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (dais.current) dais.current.rotation.y = state.clock.elapsedTime * 0.04;
  });
  return (
    <group>
      <WorldAura color="#A96C4C" colorB="#D5B27A" />
      <group position={[0, -3.4, 0]}>
        <group ref={dais}>
          <group scale={1.18}>{scene ? <primitive object={scene} /> : null}</group>
        </group>
        <VolumetricBeam position={[0, 6.5, 0]} args={[0.22, 1.6, 13]} color="#D5B27A" opacity={0.16} mode={1} />
        <EnergyRing position={[0, 1.6, 0]} rotation={[-Math.PI / 2, 0, 0]} inner={6.2} outer={6.6} color="#D5B27A" colorB="#A96C4C" opacity={0.55} speed={0.08} arcs={4} base={0.1} segments={128} />
        <WorldGate position={[0, 4.6, -9.5]} scale={1.05} primary={domain.primary} secondary={domain.secondary} />
      </group>
      <group position={[0, 1.8, 0]}>
        <ShardSwarm count={26} spread={[10, 6, 8]} color="#D5B27A" seed={19} size={0.52} opacity={0.8} center={[0, 0, 0]} />
      </group>
      <DustField count={420} spread={[14, 10, 12]} shape="box" color="#D5B27A" colorB="#A96C4C" size={4.2} opacity={0.52} speed={0.6} seed={137} twinkle={0.85} />
      <PulseLight position={[0, 3, 5]} color="#A96C4C" intensity={46} distance={38} speed={0.65} />
      <pointLight position={[5, 3.5, -3]} color="#D5B27A" intensity={28} distance={30} decay={2} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Switcher                                                            */
/* ------------------------------------------------------------------ */

const WORLDLETS: Record<DomainId, () => React.JSX.Element> = {
  intelligence: IntelligenceWorldlet,
  data: DataWorldlet,
  machine: MachineWorldlet,
  cosmic: CosmicWorldlet,
  digital: DigitalWorldlet,
  quantum: QuantumWorldlet,
  creation: CreationWorldlet,
};

/**
 * Only the active domain's worldlet is mounted — the camera flies from the
 * Hall of Seven Gates to its dedicated coordinates while the dossier opens.
 */
export function DomainWorldlets({ active }: { active: DomainId | null }) {
  if (!active) return null;
  const Worldlet = WORLDLETS[active];
  const spec = DOMAIN_WORLDS[active];
  return (
    <group key={active} position={spec.center}>
      <Worldlet />
    </group>
  );
}
