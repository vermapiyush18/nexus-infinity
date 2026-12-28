import * as THREE from 'three';

/**
 * Procedural gear (toothed ring) extruded along Z with a central bore and
 * optional lightening holes. Origin is at the gear's centre.
 */
export function createGearGeometry(
  teeth: number,
  rootRadius: number,
  outerRadius: number,
  thickness: number,
  boreRadius: number,
  spokes = 4,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  const fractions = [0, 0.14, 0.36, 0.5];
  const radii = [rootRadius, outerRadius, outerRadius, rootRadius];
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    for (let k = 0; k < fractions.length; k++) {
      const a = a0 + fractions[k] * step;
      const r = radii[k];
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0 && k === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    // valley between teeth
    const aEnd = a0 + step;
    const rv = rootRadius * 0.985;
    shape.lineTo(Math.cos(a0 + step * 0.72) * rv, Math.sin(a0 + step * 0.72) * rv);
    void aEnd;
  }
  shape.closePath();

  // central bore
  const bore = new THREE.Path();
  bore.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  // lightening holes
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2 + 0.4;
    const r = (rootRadius + boreRadius) * 0.5;
    const holeR = Math.min((rootRadius - boreRadius) * 0.24, 0.55);
    if (holeR > 0.12) {
      const hole = new THREE.Path();
      hole.absarc(Math.cos(a) * r, Math.sin(a) * r, holeR, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
    curveSegments: 12,
    steps: 1,
  });
  geo.translate(0, 0, -thickness / 2);
  return geo;
}
