import { NOISE_GLSL } from './glsl';

/** Full-screen interior direction nebula + stars, used by the infinite backdrop sphere. */
export const BACKDROP_VERTEX = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const BACKDROP_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uNavy;
  uniform vec3 uBlue;
  uniform vec3 uViolet;
  uniform vec3 uGold;
  uniform vec3 uCyan;
  varying vec3 vDir;
  ${NOISE_GLSL}

  float starLayer(vec2 sph, float freq, float threshold, float speed, float seed) {
    vec2 p = sph * freq + seed;
    vec2 cell = floor(p);
    vec2 f = fract(p) - 0.5;
    float rnd = hash21(cell + seed);
    if (rnd < threshold) return 0.0;
    vec2 jitter = vec2(hash21(cell + 1.7), hash21(cell + 8.3)) - 0.5;
    float d = length(f - jitter * 0.65);
    float tw = 0.65 + 0.35 * sin(uTime * speed * (0.4 + rnd) + rnd * 40.0);
    return smoothstep(0.085, 0.0, d) * tw * (0.5 + rnd);
  }

  void main() {
    vec3 d = normalize(vDir);
    float t = uTime * 0.006;
    float n1 = fbm(d * 2.15 + vec3(t, 0.0, -t * 0.6));
    float n2 = fbm(d * 4.7 + vec3(2.3, -t * 1.4, 1.1));
    float n3 = fbm(d * 9.5 + vec3(-1.2, 0.7, t * 2.0));

    // deep space base with a subtle galactic band
    float band = exp(-abs(d.y * 1.25 + d.x * 0.18 - 0.08) * 2.2);
    vec3 col = mix(uDeep, uNavy, 0.35 + 0.35 * band);
    vec3 cloudA = mix(uBlue, uViolet, smoothstep(0.15, 0.85, n2));
    float cloudMask = smoothstep(0.02, 0.62, n1 + band * 0.35) * (0.35 + 0.65 * band);
    col += cloudA * cloudMask * (0.075 + 0.15 * n3);
    col += uViolet * smoothstep(0.35, 0.95, n2 * n1 * 2.4) * 0.2;
    col += uGold * pow(max(n1 * n3 * 2.1, 0.0), 3.0) * 0.16;
    col += uCyan * pow(max(n2 - 0.2, 0.0), 3.0) * 0.06;

    vec2 sph = vec2(atan(d.z, d.x) / 6.2831853, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265);
    float stars = 0.0;
    stars += starLayer(sph, 165.0, 0.9935, 1.1, 2.0);
    stars += starLayer(sph, 260.0, 0.9958, 1.7, 7.0) * 0.65;
    vec3 starCol = mix(vec3(0.85, 0.91, 1.0), uGold, smoothstep(0.4, 0.9, hash21(floor(sph * 165.0))));
    starCol = mix(starCol, uCyan, smoothstep(0.55, 0.95, hash21(floor(sph * 260.0) + 4.0)) * 0.6);
    col += starCol * stars * 2.2;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const STAR_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aMix;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;
  varying float vMix;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.72 + 0.28 * sin(uTime * (0.55 + aPhase * 1.7) + aPhase * 37.0);
    float dist = -mv.z;
    // Near stars fade out and are size-clamped so none can blow up into a
    // frame-filling additive blob when the camera passes through the field.
    vAlpha = tw * smoothstep(8.0, 26.0, dist) * smoothstep(460.0, 120.0, dist);
    vMix = aMix;
    gl_PointSize = clamp(aSize * uPixelRatio * (46.0 / max(dist, 2.0)), 1.0, 26.0 * uPixelRatio);
  }
`;

export const STAR_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vMix;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float core = pow(smoothstep(0.5, 0.02, d), 2.8);
    float halo = smoothstep(0.5, 0.08, d) * 0.22;
    vec3 col = mix(uColorA, uColorB, smoothstep(0.0, 0.55, vMix));
    col = mix(col, uColorC, smoothstep(0.55, 1.0, vMix));
    gl_FragColor = vec4(col, (core + halo) * vAlpha * uOpacity);
    if (gl_FragColor.a < 0.004) discard;
  }
`;

/** Protostar core plasma shader. */
export const PLASMA_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPos = position;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const PLASMA_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uPower;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorHot;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  ${NOISE_GLSL}
  void main() {
    float fres = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0), 2.0);
    float n = fbm(vPos * 1.8 + vec3(0.0, uTime * 0.35, uTime * 0.2));
    float veins = smoothstep(0.05, 0.75, n);
    vec3 col = mix(uColorA, uColorB, veins);
    col = mix(col, uColorHot, pow(fres, 1.6) * 1.2 + smoothstep(0.5, 0.85, n) * 0.55);
    col *= 0.7 + uPower * 0.7;
    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Accretion / singularity event horizon shader. */
export const SINGULARITY_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPos = position;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const SINGULARITY_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uPower;
  uniform vec3 uDeep;
  uniform vec3 uAccent;
  uniform vec3 uHot;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  ${NOISE_GLSL}
  void main() {
    float facing = clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0);
    float rim = pow(1.0 - facing, 3.2);
    float swirl = fbm(vPos * 2.1 + vec3(uTime * 0.14, -uTime * 0.09, uTime * 0.05));
    float filament = smoothstep(0.12, 0.7, swirl);
    vec3 dark = uDeep * (0.35 + 0.3 * filament);
    vec3 ring = mix(uAccent, uHot, pow(rim, 1.4));
    vec3 col = dark + ring * rim * (1.35 + 1.5 * filament) * uPower;
    col += uHot * pow(swirl, 4.0) * 0.35 * uPower;
    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Domain worldlet portal/aperture looking-glass shader. */
export const APERTURE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const APERTURE_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uPower;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uDeep;
  varying vec2 vUv;
  ${NOISE_GLSL}
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;
    float a = atan(p.y, p.x);
    float swirl = fbm(vec3(cos(a + r * 2.6 - uTime * 0.22), sin(a + r * 2.6 - uTime * 0.22), r * 2.2 + uTime * 0.08) * 1.7);
    float core = smoothstep(1.0, 0.0, r);
    float rim = smoothstep(0.66, 0.96, r) * (1.0 - smoothstep(0.96, 1.0, r));
    vec3 col = mix(uDeep, uColorB, smoothstep(0.2, 0.9, swirl + core * 0.55));
    col = mix(col, uColorA, pow(core, 3.2) * 0.9);
    col += uColorA * rim * (1.1 + 0.5 * sin(a * 7.0 + uTime * 1.1));
    col *= 0.55 + uPower * 0.7;
    float alpha = smoothstep(1.0, 0.82, r) * (0.35 + core * 0.85);
    gl_FragColor = vec4(col, alpha);
  }
`;

/** Gas / nebula volumetric shell with noisy additive glow. */
export const GAS_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPos = position;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const GAS_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  ${NOISE_GLSL}
  void main() {
    float facing = clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0);
    float soft = pow(facing, 2.2);
    float n = fbm(vPos * 0.55 + vec3(0.0, uTime * 0.035, uTime * 0.05));
    float wisps = smoothstep(0.05, 0.6, n + soft * 0.35);
    vec3 col = mix(uColorA, uColorB, smoothstep(0.2, 0.85, n));
    gl_FragColor = vec4(col, soft * wisps * uOpacity);
    if (gl_FragColor.a < 0.004) discard;
  }
`;
