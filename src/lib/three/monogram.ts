import * as THREE from 'three';

/**
 * Extruded 3D geometry for the PV monogram, derived from the same vector
 * construction as `components/identity/Mark.tsx` (viewBox 0 0 128 128).
 * SVG y-down is flipped to Three's y-up and scaled so the mark spans ~11 units.
 */
const S = 0.1;

function toVectors(points: Array<[number, number]>): THREE.Vector2[] {
  return points.map(([x, y]) => new THREE.Vector2((x - 64) * S, (64 - y) * S));
}

function makeP(): THREE.Shape {
  const shape = new THREE.Shape(toVectors([[32, 22], [58, 22], [78, 39], [78, 53], [58, 70], [32, 70]]));
  const hole = new THREE.Path(toVectors([[38, 32], [38, 60], [55, 60], [71, 48], [71, 44], [55, 32]]));
  shape.holes.push(hole);
  return shape;
}

function makeV(): THREE.Shape {
  return new THREE.Shape(toVectors([[54, 62], [64, 62], [86, 99], [108, 62], [118, 62], [86, 114]]));
}

export interface MonogramGeometrySet {
  p: THREE.ExtrudeGeometry;
  v: THREE.ExtrudeGeometry;
}

export function createMonogramGeometries(depth = 0.36, bevel = 0.055): MonogramGeometrySet {
  const settings: THREE.ExtrudeGeometryOptions = {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.9,
    bevelSegments: 4,
    curveSegments: 2,
    steps: 1,
  };
  return {
    p: new THREE.ExtrudeGeometry(makeP(), settings),
    v: new THREE.ExtrudeGeometry(makeV(), settings),
  };
}

/** Small extruded diamond node used as an accent in the reveal. */
export function createDiamondGeometry(radius = 0.5, depth = 0.16): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape([
    new THREE.Vector2(0, radius),
    new THREE.Vector2(radius, 0),
    new THREE.Vector2(0, -radius),
    new THREE.Vector2(-radius, 0),
  ]);
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 1,
  });
}
