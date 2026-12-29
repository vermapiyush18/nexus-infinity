'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMERA_KNOTS } from '@/world/layout';
import { useQualityConfig } from '@/hooks/useQuality';
import { DustField } from '../shared/DustField';
import {
  BACKDROP_FRAGMENT,
  BACKDROP_VERTEX,
  STAR_FRAGMENT,
  STAR_VERTEX,
} from '@/lib/three/worldShaders';

/* ------------------------------------------------------------------ */
/* Procedural IBL environment (zero external HDRI)                     */
/* ------------------------------------------------------------------ */

function WorldEnvironment() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#030711');

    const disposables: Array<{ dispose: () => void }> = [];
    const panel = (
      hex: string,
      intensity: number,
      w: number,
      h: number,
      pos: [number, number, number],
      rot: [number, number, number],
    ) => {
      const geo = new THREE.PlaneGeometry(w, h);
      const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
      mat.color.set(hex).multiplyScalar(intensity);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...pos);
      mesh.rotation.set(...rot);
      envScene.add(mesh);
      disposables.push(geo, mat);
    };

    // Cool overhead key, warm furnace rim, cyan engine strip, violet horizon.
    panel('#F4F8FF', 5.2, 16, 6, [0, 11, -2], [Math.PI / 2, 0, 0]);
    panel('#D9B77A', 7.5, 7, 10, [10, 2, -4], [0, -Math.PI / 2, 0]);
    panel('#43D9FF', 3.6, 4, 11, [-11, 1, 1], [0, Math.PI / 2, 0]);
    panel('#A6E8FF', 3.2, 14, 4, [0, -2, -12], [0, 0, 0]);
    panel('#A6E8FF', 2.2, 18, 3, [0, -5, 8], [0, Math.PI, 0]);
    panel('#F4F8FF', 4.0, 2.5, 2.5, [4, 8, 6], [Math.PI / 3, 0, 0]);

    const envRT = pmrem.fromScene(envScene, 0.035, 0.1, 100);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.95;

    return () => {
      if (scene.environment === envRT.texture) scene.environment = null;
      envRT.dispose();
      pmrem.dispose();
      disposables.forEach((d) => d.dispose());
    };
  }, [gl, scene]);

  return (
    <>
      <hemisphereLight args={['#A6E8FF', '#030711', 0.38]} />
      <ambientLight intensity={0.16} color="#A6E8FF" />
      <directionalLight position={[14, 20, 26]} intensity={2.1} color="#F4F8FF" />
      <directionalLight position={[-16, -6, -18]} intensity={1.35} color="#D9B77A" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Infinite procedural nebula backdrop                                 */
/* ------------------------------------------------------------------ */

function NebulaBackdrop() {
  const mesh = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color('#030711') },
      uNavy: { value: new THREE.Color('#071426') },
      uBlue: { value: new THREE.Color('#A6E8FF') },
      uViolet: { value: new THREE.Color('#A6E8FF') },
      uGold: { value: new THREE.Color('#D9B77A') },
      uCyan: { value: new THREE.Color('#43D9FF') },
    }),
    [],
  );

  useFrame(({ camera }, delta) => {
    uniforms.uTime.value += Math.min(delta, 0.05);
    if (mesh.current) mesh.current.position.copy(camera.position);
  });

  return (
    <mesh ref={mesh} renderOrder={-100} frustumCulled={false}>
      <sphereGeometry args={[380, 48, 32]} />
      <shaderMaterial
        vertexShader={BACKDROP_VERTEX}
        fragmentShader={BACKDROP_FRAGMENT}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
        fog={false}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Foreground parallax stars                                           */
/* ------------------------------------------------------------------ */

function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function StarField() {
  const cfg = useQualityConfig();
  const material = useRef<THREE.ShaderMaterial>(null);
  const count = Math.floor(2300 * cfg.density);

  const geometry = useMemo(() => {
    const rand = seededRandom(9001);
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const mixes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() * 2 - 1) * 150;
      positions[i * 3 + 1] = (rand() * 2 - 1) * 75 + 8;
      positions[i * 3 + 2] = 30 - rand() * 540;
      sizes[i] = 2.4 + Math.pow(rand(), 2.4) * 10.5;
      phases[i] = rand();
      mixes[i] = rand();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aMix', new THREE.BufferAttribute(mixes, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -240), 500);
    return geo;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uOpacity: { value: 0.9 },
      uColorA: { value: new THREE.Color('#F4F8FF') },
      uColorB: { value: new THREE.Color('#43D9FF') },
      uColorC: { value: new THREE.Color('#D9B77A') },
    }),
    [],
  );

  useFrame((state) => {
    if (!material.current) return;
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uPixelRatio.value = state.gl.getPixelRatio();
  });

  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={-20}>
      <shaderMaterial
        ref={material}
        vertexShader={STAR_VERTEX}
        fragmentShader={STAR_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
        fog={false}
      />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/* The signal filament — continuous light rails through the Meridian   */
/* ------------------------------------------------------------------ */

function SignalRails() {
  const cfg = useQualityConfig();
  const rails = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      CAMERA_KNOTS.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      false,
      'centripetal',
    );
    const offsets: Array<[number, number, number, string, number]> = [
      [5.2, 2.1, 0, '#43D9FF', 0.18],
      [-5.6, -2.0, 0, '#A6E8FF', 0.14],
      [0.2, 3.6, 0, '#D9B77A', 0.1],
    ];
    const samples = cfg.postprocessing ? 460 : 260;
    return offsets.map(([ox, oy, oz, color, opacity]) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= samples; i++) {
        const t = i / samples;
        const p = curve.getPoint(t, new THREE.Vector3());
        // Gentle helical breathing so the filament is alive, not a ruler line.
        const wave = Math.sin(t * Math.PI * 18) * 0.45;
        pts.push(new THREE.Vector3(p.x + ox + wave, p.y + oy + Math.cos(t * Math.PI * 14) * 0.3, p.z + oz));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      return new THREE.Line(geo, mat);
    });
  }, [cfg.postprocessing]);

  useEffect(() => {
    return () => {
      rails.forEach((line) => {
        line.geometry.dispose();
        (line.material as THREE.Material).dispose();
      });
    };
  }, [rails]);

  return (
    <group>
      {rails.map((line, i) => (
        <primitive key={i} object={line} />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Persistent cosmos                                                   */
/* ------------------------------------------------------------------ */

export function PersistentCosmos() {
  const cfg = useQualityConfig();
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    const previous = scene.fog;
    scene.fog = new THREE.FogExp2('#030711', 0.0082);
    return () => {
      scene.fog = previous;
    };
  }, [scene]);

  return (
    <>
      <WorldEnvironment />
      <NebulaBackdrop />
      <StarField />
      <group position={[0, 0, -225]}>
        <DustField
          count={Math.floor(820 * cfg.density)}
          shape="box"
          spread={[30, 18, 240]}
          color="#43D9FF"
          colorB="#D9B77A"
          size={4.6}
          opacity={0.5}
          speed={0.32}
          seed={77}
          twinkle={0.7}
        />
      </group>
      <group position={[0, 0, -225]}>
        <DustField
          count={Math.floor(380 * cfg.density)}
          shape="box"
          spread={[14, 10, 236]}
          color="#F4F8FF"
          colorB="#A6E8FF"
          size={2.3}
          opacity={0.42}
          speed={0.5}
          seed={13}
          twinkle={0.9}
        />
      </group>
      <SignalRails />
    </>
  );
}
