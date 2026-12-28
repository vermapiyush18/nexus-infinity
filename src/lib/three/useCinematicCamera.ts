'use client';

import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollState } from '@/lib/scroll';

export interface CameraPose {
  pos: [number, number, number];
  look: [number, number, number];
  fov?: number;
  roll?: number;
}

interface CameraOptions {
  /** Damping rate (higher = snappier). */
  lambda?: number;
  /** World-unit parallax offset from pointer movement. */
  parallax?: number;
  /** How much the look-at target follows the pointer. */
  lookParallax?: number;
  /** Pull camera back on narrow (portrait) viewports. */
  portraitPullback?: boolean;
}

/**
 * Per-frame cinematic camera. Each scene supplies a pure pose function of
 * chapter progress (and time); the rig damps towards it, adds a restrained
 * pointer parallax and adapts framing for portrait screens. Snaps on mount so
 * the warp veil hides scene cuts.
 */
export function useCinematicCamera(
  getProgress: () => number,
  getPose: (p: number, t: number) => CameraPose,
  options: CameraOptions = {},
): void {
  const { lambda = 3.2, parallax = 0.55, lookParallax = 0.35, portraitPullback = true } = options;
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const aspectRef = useRef(size.width / Math.max(size.height, 1));
  aspectRef.current = size.width / Math.max(size.height, 1);

  const state = useRef({
    pos: new THREE.Vector3(),
    look: new THREE.Vector3(),
    fov: 46,
    roll: 0,
    init: false,
    px: 0,
    py: 0,
    frame: 0,
  });

  const tmp = useRef({
    targetPos: new THREE.Vector3(),
    targetLook: new THREE.Vector3(),
    right: new THREE.Vector3(),
    up: new THREE.Vector3(),
    fwd: new THREE.Vector3(),
    parallaxOffset: new THREE.Vector3(),
  }).current;

  useFrame((_, delta) => {
    const s = state.current;
    const dt = Math.min(delta, 0.05);
    const p = getProgress();
    const pose = getPose(p, performance.now() / 1000);

    tmp.targetPos.set(pose.pos[0], pose.pos[1], pose.pos[2]);
    tmp.targetLook.set(pose.look[0], pose.look[1], pose.look[2]);
    const targetFov = pose.fov ?? 46;
    const targetRoll = pose.roll ?? 0;

    if (!s.init) {
      s.pos.copy(tmp.targetPos);
      s.look.copy(tmp.targetLook);
      s.fov = targetFov;
      s.roll = targetRoll;
      s.px = scrollState.pointerX;
      s.py = scrollState.pointerY;
      s.init = true;
    } else {
      const a = 1 - Math.exp(-lambda * dt);
      s.pos.lerp(tmp.targetPos, a);
      s.look.lerp(tmp.targetLook, a);
      s.fov += (targetFov - s.fov) * a;
      s.roll += (targetRoll - s.roll) * a;
      const pa = 1 - Math.exp(-2.6 * dt);
      s.px += (scrollState.pointerX - s.px) * pa;
      s.py += (scrollState.pointerY - s.py) * pa;
    }

    // Direction basis
    tmp.fwd.copy(s.look).sub(s.pos).normalize();
    tmp.right.crossVectors(tmp.fwd, THREE.Object3D.DEFAULT_UP).normalize();
    tmp.up.crossVectors(tmp.right, tmp.fwd).normalize();

    // Portrait framing: gently pull back so horizontal composition survives.
    if (portraitPullback && aspectRef.current < 1) {
      const pull = 1 + (1 - aspectRef.current) * 0.52;
      tmp.targetPos.copy(s.look).addScaledVector(tmp.fwd, -s.pos.distanceTo(s.look) * pull);
    } else {
      tmp.targetPos.copy(s.pos);
    }
    tmp.parallaxOffset
      .copy(tmp.right)
      .multiplyScalar(s.px * parallax)
      .addScaledVector(tmp.up, s.py * parallax * 0.55);
    camera.position.copy(tmp.targetPos).add(tmp.parallaxOffset);
    tmp.targetLook
      .copy(s.look)
      .addScaledVector(tmp.right, s.px * lookParallax)
      .addScaledVector(tmp.up, s.py * lookParallax * 0.5);
    camera.lookAt(tmp.targetLook);

    if (Math.abs(camera.fov - s.fov) > 0.01) {
      camera.fov = s.fov;
      camera.updateProjectionMatrix();
    }
    camera.rotation.z += s.roll;
  });
}
