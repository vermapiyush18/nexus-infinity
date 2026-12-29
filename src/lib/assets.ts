'use client';

import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';

/**
 * Original GLB manifest + shared cache. The loader warms every model while the
 * loading theatre is on screen; stations then receive cached clones, sharing
 * geometry and materials for a low GPU memory footprint.
 */
export const ASSET_URLS = {
  voidEngine: '/models/void-engine.glb',
  intelligenceCore: '/models/intelligence-core.glb',
  domainGate: '/models/domain-gate.glb',
  vaultTablet: '/models/vault-tablet.glb',
  forgeDais: '/models/forge-dais.glb',
  relicVeyra: '/models/relic-veyra.glb',
  relicVoxAlarm: '/models/relic-voxalarm.glb',
  relicArchive: '/models/relic-archive.glb',
  signalGate: '/models/signal-gate.glb',
  originInsignia: '/models/origin-insignia.glb',
  listenerProbe: '/models/listener-probe.glb',
  futureHorizon: '/models/future-horizon.glb',
} as const;

export type AssetKey = keyof typeof ASSET_URLS;
export const ASSET_KEYS = Object.keys(ASSET_URLS) as AssetKey[];

const loader = new GLTFLoader();
const gltfCache = new Map<AssetKey, Promise<GLTF>>();

export function loadModel(key: AssetKey): Promise<GLTF> {
  const cached = gltfCache.get(key);
  if (cached) return cached;
  const promise = loader
    .loadAsync(ASSET_URLS[key])
    .then((gltf) => {
      // Shadows are lit primarily by emissives and point rigs; disable raycast
      // cost on static decorative meshes later per station if needed.
      gltf.scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = false;
          mesh.receiveShadow = false;
        }
      });
      return gltf;
    })
    .catch((err) => {
      gltfCache.delete(key);
      throw err;
    });
  gltfCache.set(key, promise);
  return promise;
}

export function preloadAllModels(): Promise<void> {
  return Promise.all(ASSET_KEYS.map((key) => loadModel(key).then(() => undefined))).then(() => undefined);
}

export function isModelCached(key: AssetKey): boolean {
  return gltfCache.has(key);
}

/** Clone a loaded GLB scene; geometry and materials are shared. */
export function cloneGlbScene(gltf: GLTF): THREE.Group {
  return gltf.scene.clone(true) as THREE.Group;
}

/** Create an independent copy of the scene with per-clone materials. */
export function cloneGlbIndependent(gltf: GLTF): THREE.Group {
  const copy = gltf.scene.clone(true) as THREE.Group;
  copy.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) {
      const cloneOne = (m: THREE.Material) => {
        const c = m.clone();
        c.userData.__nxTinted = true;
        return c;
      };
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(cloneOne) : cloneOne(mesh.material as THREE.Material);
    }
  });
  return copy;
}

/** Find named groups/meshes for per-frame animation. */
export function findPart<T extends THREE.Object3D = THREE.Object3D>(root: THREE.Object3D, name: string): T | null {
  let found: T | null = null;
  root.traverse((o) => {
    if (!found && o.name === name) found = o as T;
  });
  return found;
}

export interface MaterialTintOptions {
  /** Material name (GLTF material.name) -> colour + emissive intensity. */
  glowColor?: string;
  glowIntensity?: number;
  trimColor?: string;
  metalColor?: string;
  metalRoughness?: number;
}

/**
 * Clone and tint selected materials on one instance (used for the seven gates
 * and archive relics). Non-matching materials are left untouched/shared.
 */
export function tintGlbMaterials(root: THREE.Object3D, opts: MaterialTintOptions): void {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const next = materials.map((m) => {
      const std = m as THREE.MeshStandardMaterial;
      const name = std.name || '';
      if (/Glow/i.test(name) && (opts.glowColor || opts.glowIntensity !== undefined)) {
        const c = std.clone();
        c.userData.__nxTinted = true;
        if (opts.glowColor) {
          c.color.set(opts.glowColor);
          c.emissive.set(opts.glowColor);
        }
        if (opts.glowIntensity !== undefined) c.emissiveIntensity = opts.glowIntensity;
        return c;
      }
      if (/Gold|Brass|Trim/i.test(name) && opts.trimColor) {
        const c = std.clone();
        c.userData.__nxTinted = true;
        c.color.set(opts.trimColor);
        if (c.emissive) c.emissive.set(opts.trimColor).multiplyScalar(0.25);
        return c;
      }
      if (/Obsidian|Glass|Stone|Basalt/i.test(name) && opts.metalColor) {
        const c = std.clone();
        c.userData.__nxTinted = true;
        c.color.set(opts.metalColor);
        if (opts.metalRoughness !== undefined) c.roughness = opts.metalRoughness;
        return c;
      }
      return m;
    });
    mesh.material = Array.isArray(mesh.material) ? next : next[0];
  });
}

/* ------------------------------------------------------------------ */
/* Server-generated original surface maps                              */
/* ------------------------------------------------------------------ */

const textureLoader = new THREE.TextureLoader();
let hullMapsPromise: Promise<{ normal: THREE.Texture; rough: THREE.Texture }> | null = null;

export function loadHullMaps(): Promise<{ normal: THREE.Texture; rough: THREE.Texture }> {
  if (hullMapsPromise) return hullMapsPromise;
  hullMapsPromise = Promise.all([
    textureLoader.loadAsync('/textures/hull-normal.png'),
    textureLoader.loadAsync('/textures/hull-roughness.png'),
  ])
    .then(([normal, rough]) => {
      for (const tex of [normal, rough]) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2.2, 2.2);
        tex.anisotropy = 4;
        tex.colorSpace = THREE.NoColorSpace;
        tex.needsUpdate = true;
      }
      return { normal, rough };
    })
    .catch(() => {
      hullMapsPromise = null;
      throw new Error('Surface maps unavailable');
    });
  return hullMapsPromise;
}

/** Apply generated panel normal/roughness detail to loaded PBR materials. */
export function applySurfaceDetail(root: THREE.Object3D, maps: { normal: THREE.Texture; rough: THREE.Texture }): void {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) {
      const std = material as THREE.MeshStandardMaterial;
      if (!std.isMeshStandardMaterial) continue;
      const name = std.name || '';
      if (std.normalMap) continue;
      if (/Obsidian|Alloy|Titanium|Stone|Basalt|Gold|Steel|Gate|Vault|Forge|Relic|Engine/i.test(name)) {
        std.normalMap = maps.normal;
        std.roughnessMap = maps.rough;
        std.normalScale = new THREE.Vector2(0.45, 0.45);
        std.needsUpdate = true;
      }
    }
  });
}

/* ------------------------------------------------------------------ */
/* React hook                                                          */
/* ------------------------------------------------------------------ */

export interface UseGlbResult {
  scene: THREE.Group | null;
  loading: boolean;
  error: Error | null;
}

/**
 * Load an authored GLB and return a fresh clone. Clones share geometry/materials,
 * so mounting several gates is cheap. `tinted: true` gives this instance its own
 * material copies for colour variants.
 */
export function useGlb(key: AssetKey, tinted = false): UseGlbResult {
  const [result, setResult] = useState<UseGlbResult>({ scene: null, loading: true, error: null });

  useEffect(() => {
    let cancelled = false;
    let created: THREE.Group | null = null;
    setResult({ scene: null, loading: true, error: null });

    Promise.all([loadModel(key), loadHullMaps().catch(() => null)])
      .then(([gltf, maps]) => {
        if (cancelled) return;
        created = tinted ? cloneGlbIndependent(gltf) : cloneGlbScene(gltf);
        if (maps) applySurfaceDetail(created, maps);
        setResult({ scene: created, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setResult({ scene: null, loading: false, error: error instanceof Error ? error : new Error('Model load failed') });
      });

    return () => {
      cancelled = true;
      // Scene is detached on unmount by R3F; dispose only per-instance materials.
      if (created && tinted) {
        created.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (mesh.isMesh) {
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            // Only dispose materials that were cloned; shared geometry stays cached.
            mats.forEach((m) => {
              if (m.userData.__nxTinted || m.userData.__nxClone) m.dispose();
            });
          }
        });
      }
    };
  }, [key, tinted]);

  return result;
}
