/**
 * NEXUS INFINITY 3.0 — THE INFINITE ODYSSEY — original asset pipeline.
 *
 * Blender is not installed in this environment, so the original 3D assets are
 * authored procedurally with Three.js geometry + Extrude/Tube builders and
 * exported to binary glTF (GLB). Textures are generated from maths into PNG.
 * Everything produced here is original to this repository; no third-party
 * models, HDRIs, textures or audio samples are used.
 *
 * Run: node scripts/build-assets.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import sharp from 'sharp';

const ROOT = process.cwd();
const MODELS_DIR = path.join(ROOT, 'public/models');
const TEXTURES_DIR = path.join(ROOT, 'public/textures');
const docsDir = path.join(ROOT, 'docs');
await fs.mkdir(MODELS_DIR, { recursive: true });
await fs.mkdir(TEXTURES_DIR, { recursive: true });
await fs.mkdir(docsDir, { recursive: true });

/* GLTFExporter expects a FileReader in Node. Minimal polyfill for Blob -> ArrayBuffer. */
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer;
      this.onloadend?.();
    });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = `data:application/octet-stream;base64,${Buffer.from(buffer).toString('base64')}`;
      this.onloadend?.();
    });
  }
};

const exporter = new GLTFExporter();

/* ------------------------------------------------------------------ */
/* Palette-faithful PBR materials                                      */
/* ------------------------------------------------------------------ */

const mat = (name, color, metalness, roughness, emissive = 0x000000, emissiveIntensity = 0) =>
  new THREE.MeshStandardMaterial({ name, color, metalness, roughness, emissive, emissiveIntensity });

/* 3.0 palette: #030711 #071426 #0B1E38 #43D9FF #A6E8FF #B8C7D8 #F4F8FF #D9B77A */
const M = {
  obsidian: mat('EngineObsidian', 0x071426, 0.94, 0.32),
  abyss: mat('EngineAbyss', 0x030711, 0.86, 0.48),
  alloy: mat('EngineAlloy', 0x5f7b9c, 0.96, 0.24),
  titanium: mat('EngineTitanium', 0x24405e, 0.9, 0.35),
  gold: mat('EngineGold', 0xd9b77a, 0.97, 0.22, 0x2a1f0d, 0.25),
  copper: mat('EngineCopper', 0x8a6a3f, 0.95, 0.3, 0x2a1a0a, 0.2),
  glowCyan: mat('EngineGlow', 0x43d9ff, 0.2, 0.25, 0x43d9ff, 2.4),
  glowBlue: mat('EngineGlowBlue', 0xa6e8ff, 0.2, 0.28, 0xa6e8ff, 2.2),
  gateObsidian: mat('GateObsidian', 0x081a30, 0.92, 0.34),
  gateAlloy: mat('GateAlloy', 0x6f839b, 0.95, 0.26),
  gateGold: mat('GateGold', 0xd9b77a, 0.96, 0.24, 0x1a1408, 0.18),
  gateGlow: mat('GateGlow', 0x43d9ff, 0.2, 0.3, 0x43d9ff, 2.3),
  vaultStone: mat('VaultStone', 0x0b1e38, 0.72, 0.42),
  vaultGlass: mat('VaultGlass', 0x071426, 0.62, 0.12, 0x0d2e5a, 0.5),
  vaultGold: mat('VaultGold', 0xd9b77a, 0.95, 0.25, 0x22190a, 0.22),
  vaultGlow: mat('VaultGlow', 0x43d9ff, 0.2, 0.3, 0x43d9ff, 2.1),
  forgeBasalt: mat('ForgeBasalt', 0x07101e, 0.6, 0.52),
  forgeSteel: mat('ForgeSteel', 0x3a5470, 0.94, 0.3),
  forgeBrass: mat('ForgeBrass', 0x8a6a3f, 0.96, 0.26, 0x2a1a0a, 0.3),
  forgeGold: mat('ForgeGold', 0xd9b77a, 0.98, 0.2, 0x2a1f0d, 0.3),
  forgeGlow: mat('ForgeGlow', 0xf4e4c4, 0.2, 0.3, 0xd9b77a, 2.0),
  relicGlass: mat('RelicGlass', 0x0b1e38, 0.5, 0.1, 0x1d5b7c, 0.5),
  relicGlow: mat('RelicGlow', 0x43d9ff, 0.2, 0.3, 0x43d9ff, 2.2),
  relicGold: mat('RelicGold', 0xd9b77a, 0.97, 0.22, 0x291f0e, 0.25),
  insigniaAlloy: mat('InsigniaAlloy', 0xbfe9ff, 0.82, 0.22, 0x1f7fa3, 0.55),
  insigniaSteel: mat('InsigniaSteel', 0x8ea6bf, 0.9, 0.28),
  whiteGlow: mat('InsigniaWhite', 0xf4f8ff, 0.1, 0.2, 0xf4f8ff, 3.0),
};

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */

const matrices = new WeakMap();
function placed(geo, { position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1] } = {}) {
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(...position),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
    new THREE.Vector3(...scale),
  );
  const g = geo.clone();
  g.applyMatrix4(m);
  matrices.set(g, m);
  return g;
}

function safeMerge(geos) {
  const indexed = geos.filter((g) => g.index).length;
  let list = geos;
  if (indexed > 0 && indexed < geos.length) list = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  const merged = mergeGeometries(list, false);
  if (!merged) throw new Error('Geometry merge failed: incompatible attributes');
  return merged;
}

function mesh(name, geometry, material, placement) {
  const geos = Array.isArray(geometry) ? geometry : [geometry];
  const merged = safeMerge(geos);
  const m = new THREE.Mesh(merged, material);
  m.name = name;
  return m;
}

function group(name, children = []) {
  const g = new THREE.Group();
  g.name = name;
  for (const c of children) g.add(c);
  return g;
}

function fuse(geos) {
  return safeMerge(geos);
}

function tubeAlong(points, radius, radial = 8, tubular = 40, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed, 'centripetal');
  return new THREE.TubeGeometry(curve, tubular, radius, radial, closed);
}

function ringSectorGeometry(inner, outer, start, end, depth, bevel = 0.03) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outer, start, end, false);
  shape.absarc(0, 0, inner, end, start, true);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 1,
    curveSegments: 5,
    steps: 1,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/* ------------------------------------------------------------------ */
/* 1 — VOID ENGINE                                                     */
/* ------------------------------------------------------------------ */

function buildVoidEngine() {
  const scene = new THREE.Scene();
  scene.name = 'VoidEngine';

  /* --- fixed frame --- */
  const spokes = [];
  const loadRings = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const inner = [Math.cos(a) * 4.2, Math.sin(a) * 4.2, 0];
    const outer = [Math.cos(a) * 12.0, Math.sin(a) * 12.0, 0];
    const midA = a + 0.55;
    const mid = [Math.cos(midA) * 8.4, Math.sin(midA) * 8.4, i % 2 ? 1.6 : -1.6];
    spokes.push(tubeAlong([inner, mid, outer], 0.1, 6, 18));
    // twin secondary truss
    const mid2 = [Math.cos(a - 0.18) * 8.2, Math.sin(a - 0.18) * 8.2, i % 2 ? -0.7 : 0.7];
    spokes.push(tubeAlong([inner, mid2, outer], 0.055, 5, 14));
  }
  loadRings.push(placed(new THREE.TorusGeometry(4.25, 0.26, 10, 80), { position: [0, 0, 0] }));
  loadRings.push(placed(new THREE.TorusGeometry(4.75, 0.08, 6, 80), { position: [0, 0, 0.35] }));
  loadRings.push(placed(new THREE.TorusGeometry(12.0, 0.2, 8, 112), { position: [0, 0, 0] }));
  loadRings.push(placed(new THREE.TorusGeometry(13.15, 0.06, 6, 112), { position: [0, 0, 0.35] }));
  // radial engine pylons
  const buttresses = [];
  const clamps = [];
  const studs = [];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const r = 13.8;
    const p = [Math.cos(a) * r, Math.sin(a) * r, 0];
    buttresses.push(
      placed(new THREE.BoxGeometry(0.55, 0.22, 1.5), { position: p, rotation: [0, 0, a + Math.PI / 2] }),
    );
    clamps.push(
      placed(new THREE.BoxGeometry(0.28, 0.55, 0.9), {
        position: [Math.cos(a) * 11.2, Math.sin(a) * 11.2, 0],
        rotation: [0, 0, a + Math.PI / 2],
      }),
    );
    studs.push(
      placed(new THREE.CylinderGeometry(0.1, 0.1, 0.36, 10), {
        position: [Math.cos(a) * 13.4, Math.sin(a) * 13.4, 0.55],
        rotation: [Math.PI / 2, 0, a],
      }),
    );
  }
  // 8 curved docking claws reaching into the dark
  const claws = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const pts = [
      [Math.cos(a) * 12.2, Math.sin(a) * 12.2, 0],
      [Math.cos(a + 0.1) * 15.2, Math.sin(a + 0.1) * 15.2, 0.9],
      [Math.cos(a + 0.24) * 17.2, Math.sin(a + 0.24) * 17.2, 2.6],
      [Math.cos(a + 0.2) * 17.8, Math.sin(a + 0.2) * 17.8, 4.1],
    ];
    claws.push(tubeAlong(pts, 0.14, 6, 22));
    claws.push(
      placed(new THREE.OctahedronGeometry(0.35, 0), {
        position: pts[3],
        rotation: [0.4, 0.4, 0],
      }),
    );
  }
  // long antenna arc
  const antennaArcs = [
    placed(new THREE.TorusGeometry(18.5, 0.06, 6, 70, 1.15), { rotation: [0.2, 0, 0.4] }),
    placed(new THREE.TorusGeometry(18.9, 0.035, 6, 60, 0.85), { rotation: [-0.25, 0, 2.2] }),
  ];

  const frame = group('Frame', [
    mesh('Spokes', fuse(spokes), M.titanium),
    mesh('LoadRings', fuse(loadRings), M.obsidian),
    mesh('Pylons', fuse(buttresses), M.abyss),
    mesh('Clamps', fuse(clamps), M.alloy),
    mesh('Studs', fuse(studs), M.gold),
    mesh('Claws', fuse(claws), M.obsidian),
    mesh('AntennaArcs', fuse(antennaArcs), M.gold),
  ]);

  /* --- Rotor A: outer armoured ring --- */
  const armorPlates = [];
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    armorPlates.push(
      placed(ringSectorGeometry(9.35, 10.95, a + 0.018, a + 0.145, 0.24, 0.035), {
        position: [0, 0, i % 2 ? 0.24 : -0.24],
      }),
    );
  }
  const rotorAGold = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.08;
    rotorAGold.push(
      placed(ringSectorGeometry(11.15, 11.75, a, a + 0.2, 0.12, 0.025), {
        position: [0, 0, 0.08],
      }),
    );
  }
  const rotorAGlow = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + 0.07;
    rotorAGlow.push(
      placed(new THREE.BoxGeometry(0.055, 0.32, 0.06), {
        position: [Math.cos(a) * 9.95, Math.sin(a) * 9.95, 0.56],
        rotation: [0, 0, a + Math.PI / 2],
      }),
    );
  }
  const rotorA = group('RotorA', [
    mesh('RotorA_Ring', new THREE.TorusGeometry(10.2, 0.32, 10, 120), M.obsidian),
    mesh('RotorA_Armor', fuse(armorPlates), M.titanium),
    mesh('RotorA_Gold', fuse(rotorAGold), M.gold),
    mesh('RotorA_Glow', fuse(rotorAGlow), M.glowCyan),
    mesh(
      'RotorA_InnerBand',
      new THREE.TorusGeometry(8.75, 0.07, 6, 112),
      M.gold,
    ),
  ]);

  /* --- Rotor B: inner gyroscope --- */
  const rotorBPlates = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    rotorBPlates.push(
      placed(ringSectorGeometry(5.65, 7.45, a + 0.03, a + 0.25, 0.32, 0.05), {
        position: [0, 0, i % 3 === 0 ? 0.35 : -0.25],
      }),
    );
  }
  const rotorBStuds = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.3;
    rotorBStuds.push(
      placed(new THREE.CylinderGeometry(0.15, 0.15, 0.6, 6), {
        position: [Math.cos(a) * 6.55, Math.sin(a) * 6.55, 0.45],
        rotation: [Math.PI / 2, 0, 0],
      }),
    );
  }
  const rotorB = group('RotorB', [
    mesh('RotorB_Ring', new THREE.TorusGeometry(6.55, 0.38, 10, 96), M.alloy),
    mesh('RotorB_Plates', fuse(rotorBPlates), M.obsidian),
    mesh('RotorB_Studs', fuse(rotorBStuds), M.gold),
    mesh('RotorB_GoldBand', new THREE.TorusGeometry(5.25, 0.1, 6, 88), M.gold),
    mesh(
      'RotorB_GlowArc1',
      placed(new THREE.TorusGeometry(7.85, 0.045, 6, 64, 1.4), { rotation: [0, 0, 0.4] }),
      M.glowCyan,
    ),
    mesh(
      'RotorB_GlowArc2',
      placed(new THREE.TorusGeometry(7.85, 0.045, 6, 64, 1.4), { rotation: [0, 0, 2.5] }),
      M.glowBlue,
    ),
  ]);

  /* --- Rotor C: gold inner meridian ring --- */
  const rotorC = group('RotorC', [
    mesh('RotorC_Ring', new THREE.TorusGeometry(4.95, 0.16, 8, 80), M.gold),
    mesh('RotorC_Inner', new THREE.TorusGeometry(4.6, 0.06, 8, 100), M.copper),
    mesh(
      'RotorC_Lock1',
      placed(new THREE.BoxGeometry(0.65, 0.3, 0.5), { position: [4.95, 0, 0] }),
      M.titanium,
    ),
    mesh(
      'RotorC_Lock2',
      placed(new THREE.BoxGeometry(0.65, 0.3, 0.5), { position: [-4.95, 0, 0] }),
      M.titanium,
    ),
    mesh(
      'RotorC_Lock3',
      placed(new THREE.BoxGeometry(0.3, 0.65, 0.5), { position: [0, 4.95, 0] }),
      M.titanium,
    ),
    mesh(
      'RotorC_Lock4',
      placed(new THREE.BoxGeometry(0.3, 0.65, 0.5), { position: [0, -4.95, 0] }),
      M.titanium,
    ),
  ]);

  scene.add(frame, rotorA, rotorB, rotorC);
  return scene;
}

/* ------------------------------------------------------------------ */
/* 2 — INTELLIGENCE CORE                                               */
/* ------------------------------------------------------------------ */

function fibonacciSphere(n, radius) {
  const pts = [];
  const phi = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = phi * i;
    pts.push(new THREE.Vector3(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius));
  }
  return pts;
}

function buildIntelligenceCore() {
  const scene = new THREE.Scene();
  scene.name = 'IntelligenceCore';
  const R = 3.6;
  const nodes = fibonacciSphere(68, R);

  // Edge network: link each node to nearby neighbours only.
  const edgeGeos = [];
  const edges = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const d = nodes[i].distanceTo(nodes[j]);
      if (d < R * 0.58) edges.push([i, j, d]);
    }
  }
  // cap for clean geometry
  edges.sort((a, b) => a[2] - b[2]);
  for (const [i, j] of edges.slice(0, 150)) {
    const a = nodes[i];
    const b = nodes[j];
    const dir = b.clone().sub(a);
    const len = dir.length();
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const m = new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, 1, 1));
    const cyl = new THREE.CylinderGeometry(0.025, 0.025, len, 5, 1);
    cyl.applyMatrix4(m);
    edgeGeos.push(cyl);
  }

  // Rib arcs around the sphere — vertical meridians and latitude bands.
  const ribGeos = [];
  for (let m = 0; m < 7; m++) {
    const angle = (m / 7) * Math.PI;
    const pts = [];
    for (let k = 0; k <= 24; k++) {
      const t = -Math.PI / 2 + (k / 24) * Math.PI;
      const r = R * 1.04;
      const x = Math.cos(t) * Math.cos(angle) * r;
      const y = Math.sin(t) * r;
      const z = Math.cos(t) * Math.sin(angle) * r;
      pts.push([x, y, z]);
    }
    ribGeos.push(tubeAlong(pts, 0.035, 6, 48));
  }
  for (let lat = -2; lat <= 2; lat++) {
    const y = (lat / 2.8) * R * 0.82;
    const rr = Math.sqrt(Math.max(0.1, R * R - y * y)) * 1.04;
    ribGeos.push(placed(new THREE.TorusGeometry(rr, 0.03, 6, 72), { position: [0, y, 0], rotation: [Math.PI / 2, 0, 0] }));
  }

  const nodeGeos = [];
  const goldNodeGeos = [];
  nodes.forEach((p, i) => {
    const r = i % 6 === 0 ? 0.17 : 0.09;
    const g = new THREE.OctahedronGeometry(r, 0);
    g.applyMatrix4(new THREE.Matrix4().makeTranslation(p.x, p.y, p.z));
    (i % 6 === 0 ? goldNodeGeos : nodeGeos).push(g);
  });

  // Instrument halo
  const tickGeos = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const long = i % 6 === 0;
    const b = new THREE.BoxGeometry(long ? 0.1 : 0.04, long ? 0.46 : 0.22, 0.07);
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(Math.cos(a) * 5.25, Math.sin(a) * 5.25, 0),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, a + Math.PI / 2)),
      new THREE.Vector3(1, 1, 1),
    );
    b.applyMatrix4(m);
    tickGeos.push(b);
  }

  const cage = group('Cage', [
    mesh('NeuralEdges', fuse(edgeGeos), M.alloy),
    mesh('NeuralRibs', fuse(ribGeos), M.titanium),
    mesh('NeuralNodes', fuse(nodeGeos), M.gold),
    mesh('NeuralGoldNodes', fuse(goldNodeGeos), M.glowCyan),
    mesh('HaloRing', new THREE.TorusGeometry(5.6, 0.045, 8, 120), M.gold),
    mesh('HaloTicks', fuse(tickGeos), M.alloy),
  ]);

  const crownA = group('CrownA', [
    mesh('CrownA_ArcA', placed(new THREE.TorusGeometry(4.55, 0.085, 8, 80, 1.7), { rotation: [0.2, 0.6, 0.4] }), M.gold),
    mesh('CrownA_ArcB', placed(new THREE.TorusGeometry(4.7, 0.055, 8, 80, 1.4), { rotation: [-0.4, 0.2, 2.5] }), M.glowCyan),
    mesh(
      'CrownA_Beacon',
      placed(new THREE.OctahedronGeometry(0.2, 0), { position: [3.25, 3.25, 0] }),
      M.glowCyan,
    ),
    mesh(
      'CrownA_Beacon2',
      placed(new THREE.OctahedronGeometry(0.14, 0), { position: [-3.2, -3.3, 0.2] }),
      M.gold,
    ),
  ]);
  const crownB = group('CrownB', [
    mesh('CrownB_Ring', placed(new THREE.TorusGeometry(4.9, 0.075, 8, 96), { rotation: [1.2, 0.3, 0] }), M.titanium),
    mesh('CrownB_Gold', placed(new THREE.TorusGeometry(4.68, 0.035, 6, 96), { rotation: [0.3, 1.3, 0] }), M.gold),
  ]);

  scene.add(cage, crownA, crownB);
  return scene;
}

/* ------------------------------------------------------------------ */
/* 3 — DOMAIN GATE                                                     */
/* ------------------------------------------------------------------ */

function archPoints(w, h, shoulderY, topY, z = 0) {
  // Outline sampled as a closed shape in XY, returned as Vec3 for tubes.
  return [
    [-w, z, 0],
    [-w, z, shoulderY],
    [-w * 0.92, z, shoulderY + (topY - shoulderY) * 0.42],
    [-w * 0.5, z, topY * 0.88],
    [0, z, topY],
    [w * 0.5, z, topY * 0.88],
    [w * 0.92, z, shoulderY + (topY - shoulderY) * 0.42],
    [w, z, shoulderY],
    [w, z, 0],
  ].map(([x, zz, y]) => [x, y, zz]);
}

function buildDomainGate() {
  const scene = new THREE.Scene();
  scene.name = 'DomainGate';

  const outer = new THREE.Shape();
  outer.moveTo(-2.55, 0);
  outer.lineTo(-2.55, 4.55);
  outer.quadraticCurveTo(-2.55, 5.9, -1.6, 6.85);
  outer.quadraticCurveTo(-0.75, 7.65, 0, 8.2);
  outer.quadraticCurveTo(0.75, 7.65, 1.6, 6.85);
  outer.quadraticCurveTo(2.55, 5.9, 2.55, 4.55);
  outer.lineTo(2.55, 0);
  outer.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-1.25, 0.45);
  hole.lineTo(-1.25, 4.35);
  hole.quadraticCurveTo(-1.25, 5.45, -0.7, 6.05);
  hole.quadraticCurveTo(-0.3, 6.5, 0, 6.78);
  hole.quadraticCurveTo(0.3, 6.5, 0.7, 6.05);
  hole.quadraticCurveTo(1.25, 5.45, 1.25, 4.35);
  hole.lineTo(1.25, 0.45);
  hole.closePath();
  outer.holes.push(hole);

  const extrudeOpts = { depth: 0.82, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 3, curveSegments: 22, steps: 1 };
  const bodyGeo = new THREE.ExtrudeGeometry(outer, extrudeOpts);
  bodyGeo.translate(0, 0, -0.41);

  const outerTrim = [];
  const innerTrim = [];
  const outer3 = archPoints(2.62, 0, 4.58, 8.26, 0.46);
  outerTrim.push(tubeAlong(outer3, 0.075, 8, 70));
  outerTrim.push(tubeAlong(archPoints(2.62, 0, 4.58, 8.26, -0.46), 0.075, 8, 70));
  const inner3 = archPoints(1.22, 0.5, 4.38, 6.74, 0.46);
  innerTrim.push(tubeAlong(inner3, 0.055, 8, 64));
  innerTrim.push(tubeAlong(archPoints(1.22, 0.5, 4.38, 6.74, -0.46), 0.055, 8, 64));
  // pillar fluting
  for (const side of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      outerTrim.push(
        placed(new THREE.CylinderGeometry(0.055, 0.055, 4.1, 8), {
          position: [side * (1.55 + k * 0.24), 2.25, 0.52],
        }),
      );
      outerTrim.push(
        placed(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 10), {
          position: [side * (1.55 + k * 0.24), 3.05, 0.56],
          rotation: [Math.PI / 2, 0, 0],
        }),
      );
    }
  }
  // crown crest
  const crest = [
    placed(new THREE.OctahedronGeometry(0.42, 0), { position: [0, 8.62, 0], scale: [0.7, 1.45, 0.7] }),
    placed(new THREE.TorusGeometry(0.55, 0.045, 6, 32), { position: [0, 8.45, 0] }),
    placed(new THREE.BoxGeometry(0.1, 1.1, 0.16), { position: [-0.72, 7.95, 0], rotation: [0, 0, 0.5] }),
    placed(new THREE.BoxGeometry(0.1, 1.1, 0.16), { position: [0.72, 7.95, 0], rotation: [0, 0, -0.5] }),
  ];

  // base dais
  const baseStack = [
    placed(new THREE.CylinderGeometry(3.7, 3.95, 0.24, 8), { position: [0, 0.12, 0.2] }),
    placed(new THREE.CylinderGeometry(3.15, 3.35, 0.22, 8), { position: [0, 0.35, 0.2] }),
    placed(new THREE.CylinderGeometry(2.65, 2.85, 0.2, 8), { position: [0, 0.56, 0.2] }),
  ];
  const baseGold = [
    placed(new THREE.TorusGeometry(3.42, 0.045, 8, 8), { position: [0, 0.47, 0.2], rotation: [Math.PI / 2, Math.PI / 8, 0] }),
    placed(new THREE.BoxGeometry(1.9, 0.12, 0.18), { position: [0, 0.68, 2.82] }),
  ];

  // glow inlays
  const glow = [
    placed(new THREE.BoxGeometry(0.065, 3.2, 0.07), { position: [-1.9, 2.3, 0.56] }),
    placed(new THREE.BoxGeometry(0.065, 3.2, 0.07), { position: [1.9, 2.3, 0.56] }),
    placed(new THREE.TorusGeometry(1.46, 0.035, 6, 44, Math.PI), { position: [0, 4.15, 0.58] }),
    placed(new THREE.OctahedronGeometry(0.16, 0), { position: [0, 7.35, 0.58] }),
    placed(new THREE.OctahedronGeometry(0.11, 0), { position: [-2.05, 5.15, 0.58] }),
    placed(new THREE.OctahedronGeometry(0.11, 0), { position: [2.05, 5.15, 0.58] }),
  ];

  scene.add(
    group('GateFrame', [
      mesh('GateBody', bodyGeo, M.gateObsidian),
      mesh('GateTrim', fuse(outerTrim), M.gateGold),
      mesh('GateInnerRim', fuse(innerTrim), M.gateGold),
      mesh('GateCrest', fuse(crest), M.gateGold),
      mesh('GateBase', fuse(baseStack), M.gateObsidian),
      mesh('GateBaseGold', fuse(baseGold), M.gateGold),
      mesh('GateGlow', fuse(glow), M.gateGlow),
    ]),
  );
  return scene;
}

/* ------------------------------------------------------------------ */
/* 4 — MEMORY VAULT TABLET                                             */
/* ------------------------------------------------------------------ */

function buildVaultTablet() {
  const scene = new THREE.Scene();
  scene.name = 'VaultTablet';

  const shape = new THREE.Shape();
  shape.moveTo(-0.82, 0);
  shape.lineTo(-0.82, 4.5);
  shape.lineTo(-0.45, 4.95);
  shape.lineTo(0, 5.65);
  shape.lineTo(0.45, 4.95);
  shape.lineTo(0.82, 4.5);
  shape.lineTo(0.82, 0);
  shape.closePath();

  const slab = new THREE.ExtrudeGeometry(shape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 2,
    steps: 1,
  });
  slab.translate(0, 0.7, -0.17);

  const outline = [
    [-0.86, 0.72, 0.24],
    [-0.86, 5.2, 0.24],
    [-0.48, 5.68, 0.24],
    [0, 6.4, 0.24],
    [0.48, 5.68, 0.24],
    [0.86, 5.2, 0.24],
    [0.86, 0.72, 0.24],
  ];
  const trim = [
    tubeAlong(outline, 0.045, 6, 40),
    placed(new THREE.BoxGeometry(1.95, 0.16, 0.95), { position: [0, 0.1, 0] }),
    placed(new THREE.BoxGeometry(1.62, 0.18, 0.8), { position: [0, 0.26, 0] }),
    placed(new THREE.BoxGeometry(2.05, 0.045, 0.16), { position: [0, 0.7, 0.25] }),
    placed(new THREE.BoxGeometry(0.12, 0.55, 0.1), { position: [0, 6.36, 0.24] }),
    placed(new THREE.OctahedronGeometry(0.17, 0), { position: [0, 5.78, 0.31] }),
  ];
  // inlay bars
  const inlays = [];
  for (let i = 0; i < 5; i++) {
    const y = 2.25 + i * 0.48;
    inlays.push(
      placed(new THREE.BoxGeometry(i === 2 ? 0.7 : 0.95, 0.035, 0.035), {
        position: [i === 2 ? -0.1 : 0, y, 0.24],
      }),
    );
  }
  const glyphGlow = [
    placed(new THREE.BoxGeometry(0.1, 0.32, 0.035), { position: [0.52, 1.65, 0.24] }),
    placed(new THREE.BoxGeometry(0.32, 0.05, 0.035), { position: [0.36, 1.65, 0.24] }),
    placed(new THREE.BoxGeometry(0.08, 0.08, 0.06), { position: [-0.48, 5.22, 0.27] }),
    placed(new THREE.OctahedronGeometry(0.14, 0), { position: [0, 5.78, 0.45] }),
  ];

  scene.add(
    mesh('TabletBody', slab, M.vaultStone),
    mesh('TabletGlass', placed(new THREE.BoxGeometry(1.18, 3.55, 0.04), { position: [0, 3.45, 0.2] }), M.vaultGlass),
    mesh('TabletTrim', fuse(trim), M.vaultGold),
    mesh('TabletInlays', fuse(inlays), M.vaultGold),
    mesh('TabletGlow', fuse(glyphGlow), M.vaultGlow),
  );
  return scene;
}

/* ------------------------------------------------------------------ */
/* 5 — FORGE DAIS + PROJECT RELICS                                     */
/* ------------------------------------------------------------------ */

function buildForgeDais() {
  const scene = new THREE.Scene();
  scene.name = 'ForgeDais';

  const base = [
    placed(new THREE.CylinderGeometry(4.9, 5.25, 0.34, 8), { position: [0, 0.17, 0], rotation: [0, Math.PI / 8, 0] }),
    placed(new THREE.CylinderGeometry(4.25, 4.5, 0.26, 8), { position: [0, 0.47, 0], rotation: [0, Math.PI / 8, 0] }),
    placed(new THREE.CylinderGeometry(3.6, 3.8, 0.24, 8), { position: [0, 0.72, 0], rotation: [0, Math.PI / 8, 0] }),
    placed(new THREE.CylinderGeometry(2.4, 2.5, 0.24, 24), { position: [0, 0.96, 0] }),
    placed(new THREE.CylinderGeometry(1.25, 1.4, 0.26, 20), { position: [0, 1.2, 0] }),
  ];
  const brass = [
    placed(new THREE.TorusGeometry(4.55, 0.06, 8, 8), { position: [0, 0.46, 0], rotation: [Math.PI / 2, Math.PI / 8, 0] }),
    placed(new THREE.TorusGeometry(3.82, 0.055, 8, 8), { position: [0, 0.72, 0], rotation: [Math.PI / 2, Math.PI / 8, 0] }),
    placed(new THREE.TorusGeometry(2.52, 0.05, 8, 40), { position: [0, 1.06, 0], rotation: [Math.PI / 2, 0, 0] }),
    placed(new THREE.TorusGeometry(1.42, 0.035, 6, 32), { position: [0, 1.34, 0], rotation: [Math.PI / 2, 0, 0] }),
  ];
  const channels = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    channels.push(
      placed(new THREE.BoxGeometry(2.5, 0.045, 0.13), {
        position: [Math.cos(a) * 2.95, 0.855, Math.sin(a) * 2.95],
        rotation: [0, -a, 0],
      }),
    );
  }
  const glow = [
    placed(new THREE.TorusGeometry(2.02, 0.035, 6, 40), { position: [0, 1.1, 0], rotation: [Math.PI / 2, 0, 0] }),
    placed(new THREE.TorusGeometry(0.86, 0.045, 6, 28), { position: [0, 1.35, 0], rotation: [Math.PI / 2, 0, 0] }),
  ];
  const emitters = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const x = Math.cos(a) * 4.1;
    const z = Math.sin(a) * 4.1;
    emitters.push(
      placed(new THREE.CylinderGeometry(0.15, 0.24, 1.05, 6), { position: [x, 1.1, z] }),
      placed(new THREE.ConeGeometry(0.17, 0.32, 6), { position: [x, 1.75, z] }),
    );
    glow.push(placed(new THREE.OctahedronGeometry(0.1, 0), { position: [x, 1.98, z] }));
  }

  scene.add(
    mesh('DaisBase', fuse(base), M.forgeBasalt),
    mesh('DaisBrass', fuse(brass), M.forgeBrass),
    mesh('DaisChannels', fuse(channels), M.forgeSteel),
    mesh('DaisEmitters', fuse(emitters), M.forgeSteel),
    mesh('DaisGlow', fuse(glow), M.forgeGlow),
  );
  return scene;
}

function buildRelicVeyra() {
  const scene = new THREE.Scene();
  scene.name = 'RelicVeyra';
  const prism = new THREE.OctahedronGeometry(0.72, 0);
  prism.scale(0.78, 2.0, 0.78);
  prism.translate(0, 2.85, 0);
  const rings = [
    placed(new THREE.TorusGeometry(1.65, 0.055, 8, 72), { position: [0, 2.85, 0], rotation: [1.15, 0.2, 0] }),
    placed(new THREE.TorusGeometry(1.95, 0.035, 8, 72), { position: [0, 2.85, 0], rotation: [0.45, 1.2, 0.3] }),
    placed(new THREE.TorusGeometry(2.2, 0.028, 6, 72), { position: [0, 2.85, 0], rotation: [2.0, 0.4, 1.0] }),
  ];
  const cradle = [
    placed(new THREE.CylinderGeometry(1.25, 1.55, 0.22, 6), { position: [0, 0.11, 0] }),
    placed(new THREE.CylinderGeometry(0.86, 1.08, 0.24, 6), { position: [0, 0.33, 0] }),
    placed(new THREE.TorusGeometry(1.02, 0.05, 6, 6), { position: [0, 0.46, 0], rotation: [Math.PI / 2, Math.PI / 6, 0] }),
  ];
  const glow = [
    placed(new THREE.OctahedronGeometry(0.2, 0), { position: [0, 4.78, 0] }),
    placed(new THREE.BoxGeometry(0.08, 1.3, 0.08), { position: [0.95, 0.98, 0] }),
    placed(new THREE.BoxGeometry(0.08, 1.3, 0.08), { position: [-0.95, 0.98, 0] }),
  ];
  scene.add(group('RelicVeyra', [
    mesh('VeyraPrism', prism, M.relicGlass),
    mesh('VeyraRings', fuse(rings), M.relicGold),
    mesh('VeyraCradle', fuse(cradle), M.gateObsidian),
    mesh('VeyraGlow', fuse(glow), M.relicGlow),
  ]));
  return scene;
}

function buildRelicVoxAlarm() {
  const scene = new THREE.Scene();
  scene.name = 'RelicVoxAlarm';

  const rounded = (w, h, r) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    return s;
  };
  const body = new THREE.ExtrudeGeometry(rounded(1.7, 3.35, 0.32), {
    depth: 0.3,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 3,
    curveSegments: 14,
  });
  body.translate(0, 2.22, -0.15);
  const screen = new THREE.ExtrudeGeometry(rounded(1.2, 1.35, 0.12), { depth: 0.04, bevelEnabled: false, curveSegments: 12 });
  screen.translate(0, 2.95, 0.22);
  const trim = [
    placed(new THREE.TorusGeometry(0.24, 0.05, 8, 24), { position: [0, 1.32, 0.24] }),
    placed(new THREE.BoxGeometry(0.7, 0.06, 0.06), { position: [0, 1.9, 0.26] }),
    placed(new THREE.CylinderGeometry(1.1, 1.35, 0.2, 8), { position: [0, 0.1, 0] }),
    placed(new THREE.CylinderGeometry(0.78, 0.95, 0.22, 8), { position: [0, 0.32, 0] }),
  ];
  // three broadcast arcs
  const waves = [];
  for (let i = 0; i < 3; i++) {
    const r = 1.25 + i * 0.42;
    waves.push(
      placed(new THREE.TorusGeometry(r, 0.045, 8, 46, Math.PI * 0.62), {
        position: [0.9, 2.85, 0],
        rotation: [0, 0, -Math.PI * 0.31],
      }),
    );
  }
  const glow = [
    placed(new THREE.BoxGeometry(0.78, 0.05, 0.04), { position: [0, 2.92, 0.28] }),
    placed(new THREE.BoxGeometry(0.5, 0.05, 0.04), { position: [0, 2.72, 0.28] }),
    placed(new THREE.OctahedronGeometry(0.12, 0), { position: [0, 3.45, 0.28] }),
  ];
  scene.add(group('RelicVoxAlarm', [
    mesh('VoxBody', body, M.obsidian),
    mesh('VoxScreen', screen, M.relicGlass),
    mesh('VoxTrim', fuse(trim), M.gateGold),
    mesh('VoxWaves', fuse(waves), M.glowBlue),
    mesh('VoxGlow', fuse(glow), M.relicGlow),
  ]));
  return scene;
}

function buildRelicArchive() {
  const scene = new THREE.Scene();
  scene.name = 'RelicArchive';
  const slabs = [];
  for (let i = 0; i < 5; i++) {
    const w = 2.3 - i * 0.25;
    const geo = new THREE.BoxGeometry(w, 0.26, 1.15 - i * 0.08);
    slabs.push(
      placed(geo, {
        position: [0, 0.75 + i * 0.57, 0],
        rotation: [0, i % 2 ? 0.34 : -0.24, 0],
      }),
    );
  }
  const frames = [
    placed(new THREE.BoxGeometry(0.075, 3.1, 0.075), { position: [1.05, 2.15, 0] }),
    placed(new THREE.BoxGeometry(0.075, 3.1, 0.075), { position: [-1.05, 2.15, 0] }),
    placed(new THREE.TorusGeometry(1.35, 0.04, 8, 56), { position: [0, 2.2, 0], rotation: [1.25, 0.2, 0] }),
    placed(new THREE.TorusGeometry(1.55, 0.03, 8, 56), { position: [0, 2.2, 0], rotation: [0.4, 1.15, 0.5] }),
    placed(new THREE.CylinderGeometry(1.1, 1.35, 0.2, 8), { position: [0, 0.1, 0] }),
  ];
  const glow = [
    placed(new THREE.CylinderGeometry(0.06, 0.06, 3.0, 8), { position: [0, 2.1, 0] }),
    placed(new THREE.OctahedronGeometry(0.18, 0), { position: [0, 3.8, 0] }),
  ];
  scene.add(group('RelicArchive', [
    mesh('ArchiveSlabs', fuse(slabs), M.obsidian),
    mesh('ArchiveFrames', fuse(frames), M.gold),
    mesh('ArchiveGlow', fuse(glow), M.glowCyan),
  ]));
  return scene;
}

/* ------------------------------------------------------------------ */
/* 6 — SIGNAL GATE (Chapter 10)                                        */
/* ------------------------------------------------------------------ */

function buildSignalGate() {
  const scene = new THREE.Scene();
  scene.name = 'SignalGate';

  const ring = group('GateRing', [
    mesh('GateRingMain', new THREE.TorusGeometry(5.3, 0.46, 20, 160), M.obsidian),
    mesh('GateRingGold', new THREE.TorusGeometry(5.46, 0.085, 10, 160), M.gold),
    mesh('GateRingInner', new THREE.TorusGeometry(4.76, 0.11, 12, 140), M.alloy),
    mesh('GateRingGlow', new THREE.TorusGeometry(4.58, 0.045, 8, 140), M.glowCyan),
  ]);

  // 24 rim blocks + 12 gold inlay keys
  const rimBlocks = [];
  const rimKeys = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const g = new THREE.BoxGeometry(0.36, 0.86, 1.05);
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(Math.cos(a) * 5.62, Math.sin(a) * 5.62, 0),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, a + Math.PI / 2)),
      new THREE.Vector3(1, 1, 1),
    );
    g.applyMatrix4(m);
    (i % 2 === 0 ? rimBlocks : rimKeys).push(g);
  }
  ring.add(mesh('GateRimBlocks', fuse(rimBlocks), M.titanium));
  ring.add(mesh('GateRimKeys', fuse(rimKeys), M.gold));

  // inner teeth pointing at aperture
  const teeth = [];
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const long = i % 3 === 0;
    const g = new THREE.BoxGeometry(long ? 0.52 : 0.24, 0.07, 0.25);
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(Math.cos(a) * (4.38 - (long ? 0.1 : 0)), Math.sin(a) * (4.38 - (long ? 0.1 : 0)), 0.24),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, a + Math.PI / 2)),
      new THREE.Vector3(1, 1, 1),
    );
    g.applyMatrix4(m);
    teeth.push(g);
  }
  ring.add(mesh('GateTeeth', fuse(teeth), M.alloy));

  // support struts behind
  const struts = [];
  for (const side of [-1, 1]) {
    struts.push(
      tubeAlong(
        [
          [side * 4.3, 3.1, -0.4],
          [side * 5.8, 2.7, -1.8],
          [side * 5.2, 0.2, -3.6],
        ],
        0.17,
        10,
        28,
      ),
      tubeAlong(
        [
          [side * 4.3, -3.1, -0.4],
          [side * 5.8, -2.7, -1.8],
          [side * 5.2, -0.4, -3.6],
        ],
        0.14,
        10,
        28,
      ),
    );
  }
  const fixed = group('GateFixed', [
    mesh('GateStruts', fuse(struts), M.titanium),
    mesh('GateFoot', placed(new THREE.CylinderGeometry(4.9, 5.4, 0.28, 8), { position: [0, -5.9, -1.2] }), M.abyss),
    mesh('GateFootGlow', placed(new THREE.TorusGeometry(4.4, 0.05, 8, 80), { position: [0, -5.72, -1.2], rotation: [Math.PI / 2, 0, 0] }), M.glowCyan),
  ]);

  const orbit = group('GateOrbit', [
    mesh('GateOrbitA', placed(new THREE.TorusGeometry(6.35, 0.035, 8, 96, 1.7), { rotation: [0.3, 0.5, 0.2] }), M.gold),
    mesh('GateOrbitB', placed(new THREE.TorusGeometry(6.85, 0.024, 8, 96, 1.3), { rotation: [-0.2, 0.8, 2.5] }), M.glowCyan),
    mesh(
      'GateOrbitNode',
      placed(new THREE.OctahedronGeometry(0.18, 0), { position: [4.5, 4.5, 0] }),
      M.glowCyan,
    ),
  ]);

  scene.add(fixed, ring, orbit);
  return scene;
}

/* ------------------------------------------------------------------ */
/* 7 — LISTENER PROBE (Chapter 01)                                     */
/* ------------------------------------------------------------------ */

function buildListenerProbe() {
  const scene = new THREE.Scene();
  scene.name = 'ListenerProbe';

  // Needle hull along the X axis, built from a lathe profile.
  const profile = [
    new THREE.Vector2(0.0, -4.8),
    new THREE.Vector2(0.34, -3.9),
    new THREE.Vector2(0.78, -2.2),
    new THREE.Vector2(0.94, -0.4),
    new THREE.Vector2(0.82, 1.2),
    new THREE.Vector2(0.5, 2.7),
    new THREE.Vector2(0.18, 3.8),
    new THREE.Vector2(0.04, 4.7),
    new THREE.Vector2(0.0, 5.0),
  ];
  const hull = new THREE.LatheGeometry(profile, 28);
  hull.rotateZ(-Math.PI / 2);

  const hullBands = [];
  for (const x of [-2.7, -1.1, 0.7, 2.2]) {
    hullBands.push(placed(new THREE.TorusGeometry(0.94 - Math.abs(x) * 0.09, 0.055, 8, 32), {
      position: [x, 0, 0],
      rotation: [0, Math.PI / 2, 0],
    }));
  }
  // dorsal spine + radiator fins
  const spine = [
    placed(new THREE.BoxGeometry(4.6, 0.18, 0.22), { position: [0.3, 0.9, 0] }),
    placed(new THREE.BoxGeometry(2.6, 0.1, 0.14), { position: [-0.8, 1.08, 0] }),
  ];
  const fins = [];
  for (const side of [-1, 1]) {
    fins.push(placed(new THREE.BoxGeometry(3.0, 0.08, 2.1), {
      position: [-0.9, -0.15, side * 1.9],
      rotation: [side * -0.28, 0, 0],
    }));
    fins.push(placed(new THREE.BoxGeometry(0.1, 0.35, 2.2), {
      position: [-0.9, -0.15, side * 1.9],
      rotation: [side * -0.28, 0, 0],
    }));
  }

  const dishGroup = group('ProbeDish', []);
  const dishProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.42, 0.08),
    new THREE.Vector2(0.95, 0.42),
    new THREE.Vector2(1.5, 1.0),
    new THREE.Vector2(1.78, 1.5),
  ];
  const dish = new THREE.LatheGeometry(dishProfile, 32);
  dish.rotateX(Math.PI / 2); // bowl opens toward +z
  dishGroup.add(mesh('DishSurface', dish, M.alloy));
  const dishRim = [];
  dishRim.push(placed(new THREE.TorusGeometry(1.78, 0.07, 8, 48), { position: [0, 0, 1.5] }));
  dishRim.push(placed(new THREE.TorusGeometry(1.12, 0.035, 6, 40), { position: [0, 0, 0.72] }));
  const feed = [
    placed(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 6), { position: [0, 0, 1.55], rotation: [Math.PI / 2, 0, 0] }),
    placed(new THREE.OctahedronGeometry(0.2, 0), { position: [0, 0, 2.45] }),
  ];
  dishGroup.add(mesh('DishRim', fuse(dishRim), M.gold));
  dishGroup.add(mesh('DishFeed', fuse(feed), M.titanium));
  dishGroup.add(mesh('DishBeacon', placed(new THREE.OctahedronGeometry(0.11, 0), { position: [0, 0, 2.62] }), M.glowCyan));
  dishGroup.position.set(-1.2, 1.0, 0.4);
  dishGroup.rotation.set(-0.42, 0.18, 0.08);

  // antennae & probes
  const needles = [
    tubeAlong([[2.6, 0.4, 0], [4.4, 1.7, 0.2], [5.4, 2.6, 0.3]], 0.035, 5, 18),
    tubeAlong([[2.2, -0.4, 0], [3.6, -1.8, -0.2], [4.4, -2.7, -0.4]], 0.03, 5, 18),
    placed(new THREE.CylinderGeometry(0.035, 0.035, 1.6, 5), { position: [-1.0, -1.25, 0.5], rotation: [0, 0, 0.35] }),
  ];
  const needleTips = [
    placed(new THREE.OctahedronGeometry(0.09, 0), { position: [5.45, 2.65, 0.3] }),
    placed(new THREE.OctahedronGeometry(0.07, 0), { position: [4.42, -2.74, -0.4] }),
  ];

  // aft engine ring and core
  const engine = [
    placed(new THREE.TorusGeometry(0.9, 0.14, 8, 36), { position: [-4.2, 0, 0], rotation: [0, Math.PI / 2, 0] }),
    placed(new THREE.CylinderGeometry(0.62, 0.82, 0.7, 18), { position: [-3.65, 0, 0], rotation: [0, 0, Math.PI / 2] }),
    placed(new THREE.ConeGeometry(0.62, 1.4, 18), { position: [-4.75, 0, 0], rotation: [0, 0, Math.PI / 2] }),
  ];
  const engineGlow = [
    placed(new THREE.TorusGeometry(0.66, 0.055, 6, 32), { position: [-4.98, 0, 0], rotation: [0, Math.PI / 2, 0] }),
    placed(new THREE.OctahedronGeometry(0.13, 0), { position: [-5.55, 0, 0] }),
  ];

  scene.add(
    group('ProbeHull', [
      mesh('ProbeHullSkin', hull, M.obsidian),
      mesh('ProbeHullBands', fuse(hullBands), M.gold),
      mesh('ProbeSpine', fuse(spine), M.titanium),
      mesh('ProbeFins', fuse(fins), M.abyss),
    ]),
    dishGroup,
    group('ProbeArray', [
      mesh('ProbeNeedles', fuse(needles), M.titanium),
      mesh('ProbeNeedleTips', fuse(needleTips), M.glowCyan),
    ]),
    group('ProbeEngine', [
      mesh('ProbeEngineBody', fuse(engine), M.titanium),
      mesh('ProbeEngineGlow', fuse(engineGlow), M.glowCyan),
    ]),
  );
  return scene;
}

/* ------------------------------------------------------------------ */
/* 8 — UNWRITTEN HORIZON (Chapter 08)                                  */
/* ------------------------------------------------------------------ */

function buildFutureHorizon() {
  const scene = new THREE.Scene();
  scene.name = 'FutureHorizon';

  // A monumental unfinished orbital arc rising from the horizon plane.
  const rings = [
    placed(new THREE.TorusGeometry(17.5, 0.42, 12, 120, Math.PI * 1.18), {
      position: [0, -2.2, 0],
      rotation: [0, 0, Math.PI * 0.1],
    }),
    placed(new THREE.TorusGeometry(18.5, 0.12, 8, 120, Math.PI * 1.05), {
      position: [0, -2.2, 0.5],
      rotation: [0, 0, Math.PI * 0.16],
    }),
    placed(new THREE.TorusGeometry(16.4, 0.18, 8, 100, Math.PI * 0.46), {
      position: [0, -2.2, -0.4],
      rotation: [0, 0, Math.PI * 0.45],
    }),
  ];
  // Arc ribs along the main ring
  const ribs = [];
  for (let i = 0; i < 16; i++) {
    const a = Math.PI * 0.1 + (i / 15) * Math.PI * 1.18;
    const r = 17.5;
    ribs.push(
      placed(new THREE.BoxGeometry(0.32, 1.5, 1.1), {
        position: [Math.cos(a) * r, -2.2 + Math.sin(a) * r, 0],
        rotation: [0, 0, a + Math.PI / 2],
      }),
    );
  }
  // Skeletal spires rising from the horizon
  const spires = [];
  for (const [x, h, z] of [
    [-21, 7.5, -3],
    [21, 9.0, -4],
    [-12, 4.2, -6],
    [13, 5.2, -7],
  ]) {
    spires.push(
      placed(new THREE.ConeGeometry(0.55, h, 6), { position: [x, h / 2 - 4.7, z] }),
      placed(new THREE.CylinderGeometry(0.16, 0.16, h, 6), { position: [x, h / 2 - 4.7, z] }),
    );
  }

  // Hanging monolith keystones (locked portals dock here at runtime)
  const keystones = [];
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 5.4;
    const y = 2.4 - Math.abs(i - 2.5) * 0.42;
    const z = -4 - Math.abs(i - 2.5) * 1.2;
    keystones.push(
      placed(new THREE.BoxGeometry(3.4, 0.2, 1.1), { position: [x, y - 3.9, z] }),
    );
  }

  scene.add(
    group('HorizonArc', [
      mesh('HorizonArcMain', fuse(rings), M.obsidian),
      mesh('HorizonArcRibs', fuse(ribs), M.gold),
    ]),
    group('HorizonSpires', [
      mesh('HorizonSpiresBody', fuse(spires), M.titanium),
    ]),
    group('HorizonDocks', [
      mesh('HorizonDocksBody', fuse(keystones), M.gateGold),
    ]),
  );
  return scene;
}

/* ------------------------------------------------------------------ */
/* 7 — ORIGIN INSIGNIA 3D RELIEF (Creator Reveal centrepiece)          */
/* ------------------------------------------------------------------ */

function cylBetween(a, b, radius, radial = 8) {
  const start = new THREE.Vector3(...a);
  const end = new THREE.Vector3(...b);
  const dir = end.clone().sub(start);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radius, radius, len, radial, 1, false);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const m = new THREE.Matrix4().compose(
    start.clone().add(end).multiplyScalar(0.5),
    q,
    new THREE.Vector3(1, 1, 1),
  );
  geo.applyMatrix4(m);
  return geo;
}

function polylineTubes(points, radius, closed = true, z = 0) {
  const pts = points.map(([x, y]) => [x, y, z]);
  const geos = [];
  const n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    geos.push(cylBetween(pts[i], pts[(i + 1) % n], radius, 10));
  }
  for (const p of pts) {
    const g = new THREE.SphereGeometry(radius, 8, 6);
    g.translate(p[0], p[1], p[2]);
    geos.push(g);
  }
  return geos;
}

/* ------------------------------------------------------------------ */
/* 7 — THE NEXUS HELM 3D RELIEF (Loader assembly + Creator Reveal)     */
/* ------------------------------------------------------------------ */

function buildInsigniaRelief() {
  const scene = new THREE.Scene();
  scene.name = 'OriginInsignia';

  // Matches the 3.0 2D insignia (128 design space -> 64 world units).
  const c = (x, y, z = 0) => [(x - 64) * 0.5, (64 - y) * 0.5, z];

  // --- twin angular gateways: one angular infinity through the nexus ---
  const leftLoop = polylineTubes(
    [
      [64, 64], [48, 30], [20, 24], [7, 64], [20, 104], [48, 98],
    ].map(([x, y]) => c(x, y)),
    1.55,
    true,
    0,
  );
  const rightLoop = polylineTubes(
    [
      [64, 64], [80, 30], [108, 24], [121, 64], [108, 104], [80, 98],
    ].map(([x, y]) => c(x, y)),
    1.55,
    true,
    0,
  );

  // --- inner echo gates ---
  const echoL = polylineTubes(
    [
      [43, 45], [54, 51], [54, 77], [43, 83], [32, 77], [32, 51],
    ].map(([x, y]) => c(x, y)),
    0.42,
    true,
    -0.15,
  );
  const echoR = polylineTubes(
    [
      [85, 45], [96, 51], [96, 77], [85, 83], [74, 77], [74, 51],
    ].map(([x, y]) => c(x, y)),
    0.42,
    true,
    -0.15,
  );

  // --- portal slits ---
  const slits = [
    cylBetween(c(43, 55, 0.2), c(43, 73, 0.2), 0.58, 10),
    cylBetween(c(85, 55, 0.2), c(85, 73, 0.2), 0.58, 10),
  ];

  // --- core: axis, diamond aperture, singularity ---
  const axis = [
    cylBetween([0, 11, 0.1], [0, 25, 0.1], 0.55, 10),
    cylBetween([0, -11, 0.1], [0, -25, 0.1], 0.55, 10),
    placed(new THREE.OctahedronGeometry(1.5, 0), { position: [0, 27.5, 0.1], scale: [0.75, 1.15, 0.75] }),
    placed(new THREE.OctahedronGeometry(1.5, 0), { position: [0, -27.5, 0.1], scale: [0.75, 1.15, 0.75] }),
  ];

  const diamondShape = new THREE.Shape();
  [[0, 10], [7, 0], [0, -10], [-7, 0]].forEach(([x, y], i) => (i === 0 ? diamondShape.moveTo(x, y) : diamondShape.lineTo(x, y)));
  diamondShape.closePath();
  const hole = new THREE.Path();
  [[0, 6.2], [4.3, 0], [0, -6.2], [-4.3, 0]].forEach(([x, y], i) => (i === 0 ? hole.moveTo(x, y) : hole.lineTo(x, y)));
  hole.closePath();
  diamondShape.holes.push(hole);
  const diamondGeo = new THREE.ExtrudeGeometry(diamondShape, {
    depth: 0.9,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.16,
    bevelSegments: 2,
  });
  diamondGeo.translate(0, 0, -0.45);

  const innerShape = new THREE.Shape();
  [[0, 6.2], [4.3, 0], [0, -6.2], [-4.3, 0]].forEach(([x, y], i) => (i === 0 ? innerShape.moveTo(x, y) : innerShape.lineTo(x, y)));
  innerShape.closePath();
  const innerGeo = new THREE.ExtrudeGeometry(innerShape, {
    depth: 1.15,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.14,
    bevelSegments: 2,
  });
  innerGeo.translate(0, 0, -0.58);

  const singularity = placed(new THREE.SphereGeometry(1.25, 18, 14), { position: [0, 0, 0.85] });

  // --- orbital frame (HaloA / HaloB animate independently in the reveal) ---
  const haloArcs = [];
  for (let k = 0; k < 4; k++) {
    haloArcs.push(
      placed(new THREE.TorusGeometry(29.5, 0.14, 6, 56, Math.PI * 0.4), {
        position: [0, 0, -0.45],
        rotation: [0, 0, k * (Math.PI / 2) + Math.PI * 0.08],
      }),
    );
  }
  haloArcs.push(placed(new THREE.TorusGeometry(28.5, 0.1, 6, 120), { position: [0, 0, -0.45] }));

  const haloB = [
    mesh(
      'HaloArc',
      fuse([
        placed(new THREE.TorusGeometry(30.75, 0.16, 6, 96, Math.PI * 1.08), { rotation: [0, 0, 0.34], position: [0, 0, -0.3] }),
        placed(new THREE.TorusGeometry(30.75, 0.1, 6, 60, Math.PI * 0.42), { rotation: [0, 0, Math.PI * 1.18], position: [0, 0, -0.3] }),
      ]),
      M.gold,
    ),
    mesh('HaloDotA', placed(new THREE.OctahedronGeometry(1.3, 0), { position: [-22.6, 20.6, 0.1] }), M.glowCyan),
    mesh('HaloDotB', placed(new THREE.OctahedronGeometry(1.05, 0), { position: [22.6, -20.6, 0.1] }), M.gold),
  ];

  // --- witness nodes ---
  const witnessCyan = [
    placed(new THREE.OctahedronGeometry(1.05, 0), { position: [-22, 17, 0.35] }),
    placed(new THREE.OctahedronGeometry(1.05, 0), { position: [22, 17, 0.35] }),
  ];
  const witnessGold = [
    placed(new THREE.OctahedronGeometry(0.8, 0), { position: [-22, -17, 0.35] }),
    placed(new THREE.OctahedronGeometry(0.8, 0), { position: [22, -17, 0.35] }),
  ];

  scene.add(
    group('HaloA', [mesh('HaloBase', fuse(haloArcs), M.insigniaSteel)]),
    group('HaloB', haloB),
    group('InsigniaEcho', [
      mesh('EchoGates', fuse([...echoL, ...echoR]), M.insigniaSteel),
      mesh('PortalSlits', fuse(slits), M.glowCyan),
    ]),
    group('InsigniaGateL', [mesh('GateL', fuse(leftLoop), M.insigniaAlloy)]),
    group('InsigniaGateR', [mesh('GateR', fuse(rightLoop), M.insigniaAlloy)]),
    group('InsigniaCore', [
      mesh('CoreAxis', fuse(axis), M.gold),
      mesh('CoreDiamond', diamondGeo, M.gold),
      mesh('CoreInner', innerGeo, M.gold),
      mesh('CoreNode', singularity, M.whiteGlow),
    ]),
    group('WitnessNodes', [
      mesh('WitnessCyan', fuse(witnessCyan), M.glowCyan),
      mesh('WitnessGold', fuse(witnessGold), M.gold),
    ]),
  );
  return scene;
}

/* ------------------------------------------------------------------ */
/* Export                                                              */
/* ------------------------------------------------------------------ */

async function exportScene(name, file) {
  const scene = name();
  const buffer = await exporter.parseAsync(scene, { binary: true, onlyVisible: true });
  const out = path.join(MODELS_DIR, file);
  await fs.writeFile(out, Buffer.from(buffer));
  return { file, bytes: buffer.byteLength };
}

const results = [];
results.push(await exportScene(buildVoidEngine, 'void-engine.glb'));
results.push(await exportScene(buildIntelligenceCore, 'intelligence-core.glb'));
results.push(await exportScene(buildDomainGate, 'domain-gate.glb'));
results.push(await exportScene(buildVaultTablet, 'vault-tablet.glb'));
results.push(await exportScene(buildForgeDais, 'forge-dais.glb'));
results.push(await exportScene(buildRelicVeyra, 'relic-veyra.glb'));
results.push(await exportScene(buildRelicVoxAlarm, 'relic-voxalarm.glb'));
results.push(await exportScene(buildRelicArchive, 'relic-archive.glb'));
results.push(await exportScene(buildSignalGate, 'signal-gate.glb'));
results.push(await exportScene(buildInsigniaRelief, 'origin-insignia.glb'));
results.push(await exportScene(buildListenerProbe, 'listener-probe.glb'));
results.push(await exportScene(buildFutureHorizon, 'future-horizon.glb'));

/* ------------------------------------------------------------------ */
/* Original procedural texture maps                                    */
/* ------------------------------------------------------------------ */

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
function smoothNoise(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm2(x, y) {
  let sum = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * smoothNoise(x * f, y * f);
    f *= 2.07;
    amp *= 0.5;
  }
  return sum;
}

async function generateTextures() {
  const SIZE = 512;
  const normal = Buffer.alloc(SIZE * SIZE * 3);
  const rough = Buffer.alloc(SIZE * SIZE * 3);
  const height = new Float32Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const u = x / SIZE;
      const v = y / SIZE;
      const gx = Math.floor(u * 4);
      const gy = Math.floor(v * 4);
      // brushed streaking along x + micro grain + tile panels
      const brushed = fbm2(u * 5 + gy * 13.1, v * 48 + gx * 3.7);
      const grain = smoothNoise(u * 140, v * 140);
      const seamU = Math.min(u * 4 - gx, 1 - (u * 4 - gx));
      const seamV = Math.min(v * 4 - gy, 1 - (v * 4 - gy));
      const seam = Math.min(seamU, seamV) < 0.012 ? 1 : 0;
      const plateOffset = hash2(gx * 3.3, gy * 5.7) * 0.18;
      height[y * SIZE + x] = brushed * 0.55 + grain * 0.12 + plateOffset - seam * 0.55;
    }
  }
  const heightAt = (x, y) => {
    const xx = (x + SIZE) % SIZE;
    const yy = (y + SIZE) % SIZE;
    return height[yy * SIZE + xx];
  };
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const dx = (heightAt(x + 1, y) - heightAt(x - 1, y)) * 2.4;
      const dy = (heightAt(x, y + 1) - heightAt(x, y - 1)) * 2.4;
      const n = new THREE.Vector3(-dx, -dy, 1).normalize();
      const i = (y * SIZE + x) * 3;
      normal[i] = Math.round((n.x * 0.5 + 0.5) * 255);
      normal[i + 1] = Math.round((n.y * 0.5 + 0.5) * 255);
      normal[i + 2] = Math.round((n.z * 0.5 + 0.5) * 255);
      const r = Math.max(0.12, Math.min(0.92, 0.44 + (height[y * SIZE + x] - 0.35) * 0.5 + (smoothNoise(x * 0.17, y * 0.17) - 0.5) * 0.1));
      rough[i] = rough[i + 1] = rough[i + 2] = Math.round(r * 255);
    }
  }
  await sharp(normal, { raw: { width: SIZE, height: SIZE, channels: 3 } }).png().toFile(path.join(TEXTURES_DIR, 'hull-normal.png'));
  await sharp(rough, { raw: { width: SIZE, height: SIZE, channels: 3 } }).png().toFile(path.join(TEXTURES_DIR, 'hull-roughness.png'));
  return ['hull-normal.png', 'hull-roughness.png'];
}
const textures = await generateTextures();

/* ------------------------------------------------------------------ */
/* Inventory                                                           */
/* ------------------------------------------------------------------ */

const inventory = {
  generatedAt: new Date().toISOString(),
  generator: 'scripts/build-assets.mjs',
  blender: 'NOT AVAILABLE in build environment — procedural Three.js + GLTFExporter pipeline used instead',
  licence: 'Original work authored for NEXUS INFINITY 3.0 — The Infinite Odyssey (no third-party models/textures)',
  palette: ['#030711', '#071426', '#0B1E38', '#43D9FF', '#A6E8FF', '#B8C7D8', '#F4F8FF', '#D9B77A'],
  models: results.map((r) => ({
    file: `public/models/${r.file}`,
    bytes: r.bytes,
    usedIn: {
      'void-engine.glb': 'Chapter 02 — Void Engine megastructure (also converges in Chapter 08 Truth)',
      'intelligence-core.glb': 'Chapter 03 — Intelligence Awakening neural cage (also converges in Chapter 08 Truth)',
      'domain-gate.glb': 'Chapter 04 — Seven Domains hall (7 tinted instances)',
      'vault-tablet.glb': 'Chapter 05 — Memory Vault archive canyon (also converges in Chapter 08 Truth)',
      'forge-dais.glb': "Chapter 06 — Creator's Forge platform (also converges in Chapter 08 Truth)",
      'relic-veyra.glb': "Chapter 06 — Creator's Forge VEYRA STUDIO installation",
      'relic-voxalarm.glb': "Chapter 06 — Creator's Forge VoxAlarm installation",
      'relic-archive.glb': "Chapter 06 — Creator's Forge Skillora / QERIS archive installations",
      'signal-gate.glb': 'Chapter 10 — Next Connection relay gate',
      'origin-insignia.glb': 'Loader 3D boot assembly + Chapter 09 — Creator Reveal Nexus Helm relief',
      'listener-probe.glb': 'PROLOGUE — The Signal listening probe',
      'future-horizon.glb': 'Chapter 07 — Unwritten Future orbital horizon arc',
    }[r.file],
    parts: 'named groups/meshes preserved for runtime animation; PBR materials named Engine*/Gate*/Vault*/Forge*/Relic*/Probe*/Horizon*/Insignia*',
  })),
  textures: textures.map((file) => ({ file: `public/textures/${file}`, bytes: 0 })),
};
for (const t of inventory.textures) {
  const st = await fs.stat(path.join(ROOT, t.file));
  t.bytes = st.size;
}
const manifest = {
  version: 3,
  generator: 'scripts/build-assets.mjs',
  models: results.map((r) => ({ key: r.file.replace(/\.glb$/, ''), url: `/models/${r.file}`, bytes: r.bytes })),
  textures: inventory.textures.map((t) => ({ url: `/${t.file}`, bytes: t.bytes })),
};
await fs.writeFile(path.join(MODELS_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2));
await fs.writeFile(path.join(docsDir, 'asset-inventory.json'), JSON.stringify(inventory, null, 2));

const lines = [
  '# NEXUS INFINITY 3.0 — Original Asset Inventory',
  '',
  'Generated by `scripts/build-assets.mjs`. Every model and texture below is original work authored for this repository.',
  '',
  '**Tooling limitation:** Blender is not installed in the build environment. The pipeline uses hand-authored Three.js geometry (lathe, extrude, tube, polyline segments, torus and boolean-style compositions), merged and exported as binary glTF via `GLTFExporter`, with PNG maps written by `sharp`. No third-party meshes, HDRIs, textures or audio samples are used.',
  '',
  '## Models',
  '',
  '| File | Size | Used in | Named parts |',
  '| --- | ---: | --- | --- |',
  ...inventory.models.map((m) => `| \`${m.file}\` | ${(m.bytes / 1024).toFixed(1)} KB | ${m.usedIn} | \`${m.parts}\` |`),
  '',
  '## Runtime-generated original textures',
  '',
  ...inventory.textures.map((t) => `- \`${t.file}\` — ${(t.bytes / 1024).toFixed(1)} KB`),
  '',
  '## Identity assets — The Nexus Helm (3.0)',
  '',
  '- `public/brand/insignia-primary.svg` — full-colour Nexus Helm insignia',
  '- `public/brand/insignia-minimal.svg` — minimal transparent nav version',
  '- `public/brand/insignia-mono.svg` — `currentColor` monochrome version',
  '- `public/brand/insignia-animated.svg` — five-stage animated mark (line → connect → core → define → sweep; no rotation; reduced-motion fallback)',
  '- `public/brand/insignia-final.svg` — Creator Reveal ceremonial edition',
  '- `public/brand/insignia-hires-2048.png`, `public/brand/insignia-primary-1024.png` — high-resolution exports',
  '- `public/brand/favicon.svg`, `favicon-64.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `src/app/icon.svg`',
  '- `public/models/origin-insignia.glb` — procedural 3D Nexus Helm relief (HaloA, HaloB, InsigniaEcho, InsigniaGateL, InsigniaGateR, InsigniaCore, WitnessNodes)',
  '- `public/og.jpg` — 1200×630 social card rebuilt in 3.0 identity',
  '- React implementation: `src/components/identity/Insignia.tsx`',
  '- Retired 2.0 files (`pv-monogram.svg`, `origin-sigil.svg`) remain on disk untouched for provenance and are no longer referenced.',
  '',
  '## Photograph',
  '',
  '- Selected (3.0): `public/images/piyush/piyush-verma.webp` (1086×1448), converted from the supplied root poster `Piyush Verma.png` without altering the face or composition. The original PNG remains untouched at the repository root. This is the only portrait referenced by the 3.0 loader validation, reveal and editorial edition.',
  '- Archive originals under `public/images/piyush/` (`avatar-square.webp`, `portrait-primary.webp`, `portrait-full.webp`, `portrait-alt.webp`) remain untouched and unreferenced.',
  '',
  '## Regenerate',
  '',
  '```bash',
  'node scripts/build-assets.mjs',
  '```',
];
await fs.writeFile(path.join(docsDir, 'ASSET-INVENTORY.md'), lines.join('\n') + '\n');

console.log('NEXUS 3.0 original assets built:');
for (const r of results) console.log(`  models/${r.file.padEnd(26)} ${(r.bytes / 1024).toFixed(1)} KB`);
for (const t of inventory.textures) console.log(`  ${t.file.padEnd(38)} ${(t.bytes / 1024).toFixed(1)} KB`);
