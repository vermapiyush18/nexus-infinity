'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DOMAINS } from '@/data/domains';
import { useGlb, tintGlbMaterials } from '@/lib/assets';
import { useExperience } from '@/lib/store';
import type { DomainId } from '@/types';
import { APERTURE_FRAGMENT, APERTURE_VERTEX } from '@/lib/three/worldShaders';
import { DustField } from '../shared/DustField';
import { EnergyRing, Glow, TickRing } from '../shared/Primitives';
import { PulseLight, StationDais } from './shared';

const RING_RADIUS = 11.4;
const RING_CENTER_Y = 5.0;

function gatePosition(i: number): [number, number, number] {
  const a = (i / DOMAINS.length) * Math.PI * 2 - Math.PI / 2;
  return [Math.cos(a) * RING_RADIUS, RING_CENTER_Y + Math.sin(a) * RING_RADIUS, 0];
}

function GateInstance({
  index,
  domainId,
  primary,
  secondary,
  onEnter,
}: {
  index: number;
  domainId: DomainId;
  primary: string;
  secondary: string;
  onEnter: (id: DomainId) => void;
}) {
  const { scene } = useGlb('domainGate', true);
  const [hovered, setHovered] = useState(false);
  const holder = useRef<THREE.Group>(null);

  useEffect(() => {
    if (!scene) return;
    tintGlbMaterials(scene, {
      glowColor: primary,
      glowIntensity: 2.6,
      trimColor: secondary,
    });
  }, [scene, primary, secondary]);

  useEffect(() => {
    if (!hovered) return;
    const prev = document.body.style.cursor;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = prev;
    };
  }, [hovered]);

  useFrame((state, delta) => {
    if (!holder.current) return;
    const target = hovered ? 1.1 : 1;
    const k = Math.min(1, delta * 6);
    holder.current.scale.x += (target - holder.current.scale.x) * k;
    holder.current.scale.y += (target - holder.current.scale.y) * k;
    holder.current.scale.z += (target - holder.current.scale.z) * k;
    holder.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.45 + index) * 0.06;
  });

  const pos = gatePosition(index);
  const baseRotation = Math.atan2(pos[0], pos[1] - RING_CENTER_Y) * 0.18;

  return (
    <group position={pos} rotation={[0, baseRotation, 0]}>
      <group ref={holder}>
        {/* pedestal glow under each gate */}
        <pointLight position={[0, -4.2, 2.5]} color={primary} intensity={9} distance={11} decay={2} />
        <mesh position={[0, -4.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.6, 2.72, 48]} />
          <meshBasicMaterial color={primary} transparent opacity={0.6} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        <group
          position={[0, -0.2, 0]}
          scale={0.76}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHovered(false);
          }}
          onClick={(e) => {
            e.stopPropagation();
            onEnter(domainId);
          }}
        >
          {scene ? <primitive object={scene} /> : null}
        </group>
      </group>
    </group>
  );
}

/**
 * Chapter 05 — Hall of Seven Gates. Seven authored gate monoliths
 * (`domain-gate.glb`) tinted with each domain's palette orbit a living
 * aperture. Clicking a gate — or a DOM card — flies the camera to that
 * domain's worldlet.
 */
export function StationDomains() {
  const wheel = useRef<THREE.Group>(null);
  const [hoverAny, setHoverAny] = useState(false);
  const enterDomain = useExperience((s) => s.enterDomain);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 1 },
      uColorA: { value: new THREE.Color('#43D9FF') },
      uColorB: { value: new THREE.Color('#A6E8FF') },
      uDeep: { value: new THREE.Color('#030711') },
    }),
    [],
  );

  useFrame((state, delta) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uPower.value = 0.86 + Math.sin(state.clock.elapsedTime * 0.6) * 0.12 + (hoverAny ? 0.2 : 0);
    if (wheel.current) {
      wheel.current.rotation.z += Math.min(delta, 0.05) * 0.012;
      wheel.current.position.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.12;
    }
  });

  return (
    <group>
      <Glow position={[0, 5, -12]} scale={[44, 44]} color="#A6E8FF" opacity={0.15} />
      <Glow position={[0, 5, -9]} scale={[24, 24]} color="#43D9FF" opacity={0.12} />

      <StationDais radius={8.4} color="#A6E8FF" y={-1.4} ticks={64} />
      <TickRing radius={11.8} count={96} length={0.42} width={0.05} color="#43D9FF" opacity={0.22} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.3, 0]} longEvery={8} />
      <EnergyRing position={[0, -1.25, 0]} rotation={[-Math.PI / 2, 0, 0]} inner={9.2} outer={9.5} color="#A6E8FF" colorB="#43D9FF" opacity={0.5} speed={0.04} arcs={4} base={0.1} segments={160} />

      {/* outer calibration ring framing the seven gates */}
      <TickRing radius={16.4} count={112} length={0.5} width={0.045} color="#D9B77A" opacity={0.22} position={[0, RING_CENTER_Y, -1.2]} longEvery={7} />
      <mesh position={[0, RING_CENTER_Y, -1.4]}>
        <torusGeometry args={[16.4, 0.035, 6, 160]} />
        <meshBasicMaterial color="#D9B77A" transparent opacity={0.24} toneMapped={false} />
      </mesh>
      <mesh position={[0, RING_CENTER_Y, -1.5]}>
        <torusGeometry args={[6.2, 0.03, 6, 120]} />
        <meshBasicMaterial color="#43D9FF" transparent opacity={0.22} toneMapped={false} />
      </mesh>

      <group
        ref={wheel}
        position={[0, 0, 0]}
        onPointerOver={() => setHoverAny(true)}
        onPointerOut={() => setHoverAny(false)}
      >
        {DOMAINS.map((domain, i) => (
          <GateInstance
            key={domain.id}
            index={i}
            domainId={domain.id}
            primary={domain.palette.primary}
            secondary={domain.palette.secondary}
            onEnter={enterDomain}
          />
        ))}
      </group>

      {/* central hub aperture */}
      <group position={[0, RING_CENTER_Y, -0.6]}>
        <mesh>
          <circleGeometry args={[2.55, 64]} />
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
        <EnergyRing inner={2.62} outer={2.82} color="#D9B77A" colorB="#F4F8FF" opacity={0.76} speed={0.09} arcs={2} base={0.14} segments={96} />
        <EnergyRing rotation={[0.5, 0.3, 0.2]} inner={3.3} outer={3.42} color="#43D9FF" colorB="#A6E8FF" opacity={0.5} speed={-0.06} arcs={3} base={0.1} segments={96} />
        <Glow scale={[7.5, 7.5]} color="#43D9FF" opacity={0.22} />
      </group>

      <DustField count={520} spread={[24, 15, 16]} shape="box" color="#A6E8FF" colorB="#43D9FF" size={4.2} opacity={0.42} speed={0.32} seed={71} twinkle={0.8} />
      <DustField count={260} spread={[16, 12, 12]} shape="sphere" color="#D9B77A" colorB="#F4F8FF" size={2.6} opacity={0.34} speed={0.45} seed={73} />

      <PulseLight position={[0, RING_CENTER_Y, 4]} color="#A6E8FF" intensity={46} distance={42} speed={0.5} />
      <PulseLight position={[9, 4, 3]} color="#43D9FF" intensity={26} distance={30} speed={0.4} min={0.4} />
      <pointLight position={[-9, 8, 2]} color="#D9B77A" intensity={22} distance={30} decay={2} />
    </group>
  );
}
