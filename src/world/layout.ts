import { CHAPTERS } from '@/data/story';
import type { DomainId } from '@/types';

/**
 * THE INFINITE ODYSSEY — shared world coordinates.
 *
 * Eleven stations (PROLOGUE + Chapters 01–10) sit 48 world units apart along
 * one continuous corridor. The camera follows a single centripetal
 * Catmull-Rom spline through 34 pose knots (a shared threshold pose + two
 * interior poses per chapter + a final exit), so chapter boundaries are
 * ordinary points on one flight path — never cuts, never remounts.
 */
export const STATION_GAP = 48;
export const FIRST_STATION_Z = -8;

export function stationZ(chapterIndex: number): number {
  return FIRST_STATION_Z - chapterIndex * STATION_GAP;
}

export const STATION_Z: Record<string, number> = Object.fromEntries(
  CHAPTERS.map((c, i) => [c.id, stationZ(i)]),
);

export type Vec3 = [number, number, number];

/* ------------------------------------------------------------------ */
/* Camera path: 3 segments per chapter, boundaries shared              */
/* ------------------------------------------------------------------ */

/**
 * Threshold pose at the start of chapter i: positioned 20 units before the
 * station, looking down the Meridian at the monument. The alternation of
 * side mirrors the lateral fly-by in each chapter.
 */
function boundaryPose(i: number): { pos: Vec3; look: Vec3 } {
  const z = stationZ(i);
  const x = i % 2 === 0 ? -3.4 : 3.4;
  const y = 2.7 + (i % 3) * 0.3;
  return {
    pos: [x, y, z + 20],
    look: [-0.9, 1.6 + (i % 2) * 0.4, z - 1],
  };
}

/** Two interior poses per chapter: lateral orbit + pass with safe clearance. */
function interiorPoses(i: number): { pos: Vec3; look: Vec3 }[] {
  const z = stationZ(i);
  const side = i % 2 === 0 ? 1 : -1;

  switch (CHAPTERS[i]?.id) {
    case 'prologue':
    case 'first-contact':
      return [
        { pos: [side * 8.8, 3.1, z + 6.2], look: [-0.8, 1.0, z] },
        { pos: [side * 9.6, 2.2, z - 5.4], look: [-0.6, 0.9, z + 0.5] },
      ];
    case 'birth':
      return [
        { pos: [side * 12.5, 4.2, z + 6.8], look: [-1.2, 1.6, z] },
        { pos: [side * 12.8, 2.4, z - 6.0], look: [-0.8, 1.4, z + 1] },
      ];
    case 'void':
      return [
        { pos: [side * 15.5, 5.2, z + 5.4], look: [-1.0, 1.6, z] },
        { pos: [side * 13.8, 2.4, z - 7.2], look: [-0.8, 1.6, z + 0.5] },
      ];
    case 'intelligence':
      return [
        { pos: [side * 10.2, 3.4, z + 6.0], look: [-0.8, 1.4, z] },
        { pos: [side * 9.8, 2.0, z - 6.6], look: [-0.6, 1.3, z + 0.5] },
      ];
    case 'domains':
      return [
        { pos: [side * 13.2, 4.4, z + 6.4], look: [-1.0, 2.0, z - 3.5] },
        { pos: [side * 12.0, 2.8, z - 8.2], look: [-1.0, 1.9, z - 4.5] },
      ];
    case 'vault':
      return [
        { pos: [side * 10.0, 3.2, z + 6.2], look: [-0.8, 1.8, z] },
        { pos: [side * 9.0, 2.2, z - 6.2], look: [-0.6, 1.6, z + 0.5] },
      ];
    case 'forge':
      return [
        { pos: [side * 10.4, 3.6, z + 6.0], look: [-0.8, 1.5, z] },
        { pos: [side * 9.6, 2.4, z - 6.8], look: [-0.6, 1.4, z + 0.5] },
      ];
    case 'future':
      // Stay near the axis so the six locked portals read as receding gates
      // rather than edge-on rings when the camera passes the station.
      return [
        { pos: [-5.4, 3.8, z + 8.5], look: [-0.6, 3.9, z - 8] },
        { pos: [-4.2, 2.8, z - 4.5], look: [-0.2, 3.7, z - 14] },
      ];
    case 'truth':
      // Slow, reverent push toward the converging lens above the light corridor.
      return [
        { pos: [side * 5.2, 3.9, z + 12.4], look: [-0.2, 3.6, z - 2.0] },
        { pos: [side * 1.4, 3.3, z + 6.2], look: [-0.1, 3.7, z - 7.0] },
      ];
    case 'reveal':
      // Approach reverently, then settle on the aperture & archival plate.
      return [
        { pos: [side * 9.0, 4.2, z + 13.2], look: [-0.4, 3.3, z] },
        { pos: [side * 1.4, 3.2, z + 10.4], look: [0.0, 3.5, z] },
      ];
    default:
      // Connection: calm wide pass over the relay gate.
      return [
        { pos: [side * 11.0, 3.4, z + 6.6], look: [-0.8, 1.6, z] },
        { pos: [side * 10.2, 2.6, z - 7.6], look: [-0.8, 1.4, z + 0.5] },
      ];
  }
}

function finalBoundaryPose(): { pos: Vec3; look: Vec3 } {
  const z = stationZ(CHAPTERS.length - 1);
  return {
    pos: [3.2, 3.2, z - 27],
    look: [-0.4, 1.8, z - 46],
  };
}

export const CAMERA_KNOTS: Vec3[] = [];
export const LOOK_KNOTS: Vec3[] = [];

for (let i = 0; i < CHAPTERS.length; i++) {
  const b = boundaryPose(i);
  const [p1, p2] = interiorPoses(i);
  CAMERA_KNOTS.push(b.pos, p1.pos, p2.pos);
  LOOK_KNOTS.push(b.look, p1.look, p2.look);
}
const finalBoundary = finalBoundaryPose();
CAMERA_KNOTS.push(finalBoundary.pos);
LOOK_KNOTS.push(finalBoundary.look);

/** FOV keyframes per section: [entrance, mid, departure] — 11 entries. */
export const CHAPTER_FOVS: [number, number, number][] = [
  [46, 39, 48], // PROLOGUE — The Signal
  [47, 40, 52], // 01 — Birth of the Universe
  [48, 38, 46], // 02 — Void Engine
  [46, 40, 47], // 03 — Intelligence Awakening
  [47, 44, 46], // 04 — Seven Domains
  [46, 42, 46], // 05 — Memory Vault
  [46, 41, 46], // 06 — Creator's Forge
  [48, 43, 49], // 07 — Unwritten Future
  [48, 40, 45], // 08 — The Truth
  [45, 40, 47], // 09 — Creator Reveal
  [46, 42, 46], // 10 — Next Connection
];

/**
 * Domain worldlets sit away from the Meridian corridor. Only the active
 * worldlet is mounted; the camera flies there continuously from the hub.
 */
export interface DomainWorldSpec {
  center: Vec3;
  camera: Vec3;
  look: Vec3;
}

const hubZ = stationZ(4);

export const DOMAIN_WORLDS: Record<DomainId, DomainWorldSpec> = {
  intelligence: { center: [-64, 2, hubZ - 6], camera: [16, 4.5, 18], look: [-1, 1.0, 0] },
  data: { center: [-48, -2, hubZ - 34], camera: [15, 6.0, 17], look: [-1, 0.0, 0] },
  machine: { center: [64, 2, hubZ - 6], camera: [16, 4.2, 18], look: [-1, 1.4, 0] },
  cosmic: { center: [50, 0, hubZ - 36], camera: [17, 6.0, 18], look: [-1, 1.2, 0] },
  digital: { center: [-68, 0, hubZ + 20], camera: [15, 4.2, 18], look: [-1, 1.2, 0] },
  quantum: { center: [68, 2, hubZ + 20], camera: [15, 4.6, 18], look: [-1, 1.2, 0] },
  creation: { center: [-78, 0, hubZ - 20], camera: [17, 5.2, 19], look: [-1, 1.4, 0] },
};

/** Maps (chapter index, local progress) onto the 34-knot spline. */
export function cameraKnotAt(chapterIndex: number, progress: number): number {
  const i = Math.min(Math.max(chapterIndex, 0), CHAPTERS.length - 1);
  const p = Math.min(Math.max(progress, 0), 1);
  return i * 3 + p * 3;
}

export function fovAt(chapterIndex: number, progress: number): number {
  const f = CHAPTER_FOVS[Math.min(Math.max(chapterIndex, 0), CHAPTER_FOVS.length - 1)];
  const p = Math.min(Math.max(progress, 0), 1);
  return p < 0.5 ? f[0] + (f[1] - f[0]) * (p / 0.5) : f[1] + (f[2] - f[1]) * ((p - 0.5) / 0.5);
}

/** World-fixed scene / HUD accents per chapter scene key. */
export const STATION_TINTS: Record<string, string> = {
  'first-contact': '#43D9FF',
  signal: '#43D9FF',
  birth: '#A6E8FF',
  void: '#D9B77A',
  intelligence: '#43D9FF',
  domains: '#A6E8FF',
  vault: '#D9B77A',
  forge: '#D9B77A',
  future: '#A6E8FF',
  truth: '#D9B77A',
  revelation: '#D9B77A',
  connection: '#43D9FF',
};
