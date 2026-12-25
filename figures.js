// Solid parts for the drawings of facts.js: workers in four poses, bolts and plates that join the beams.
import * as THREE from 'three';

/* ---------- a body made of soft tubes ---------- */
// which colour a part takes: the jacket, skin, helmet and trousers differ from worker to worker
const JACKET = 0, SKIN = 1, HAT = 2, LEGS = 3, DARK = 4, PALE = 5;
export class Body {
  constructor() { this.at = []; this.faces = []; this.part = []; }
  // rings: [x, y, z, half width, half depth]; flat = rings lie level, otherwise they stand across the way
  tube(rings, part, flat = false, seg = 9) {
    if (flat && rings[0][1] > rings[rings.length - 1][1]) rings = [...rings].reverse();
    const first = this.at.length / 3, n = rings.length, P = rings.map((r) => new THREE.Vector3(r[0], r[1], r[2]));
    for (let k = 0; k < n; k++) {
      const way = flat ? new THREE.Vector3(0, 1, 0) : P[Math.min(n - 1, k + 1)].clone().sub(P[Math.max(0, k - 1)]).normalize();
      const u = Math.abs(way.x) > 0.8 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
      u.addScaledVector(way, -u.dot(way)).normalize();
      const v = way.clone().cross(u).negate();
      for (let s = 0; s < seg; s++) {
        const a = s / seg * Math.PI * 2, p = P[k].clone().addScaledVector(u, Math.cos(a) * rings[k][3]).addScaledVector(v, Math.sin(a) * (rings[k][4] ?? rings[k][3]));
        this.at.push(p.x, p.y, p.z); this.part.push(part);
      }
    }
    for (let k = 0; k < n - 1; k++) for (let s = 0; s < seg; s++) {
      const a = first + k * seg + s, b = first + k * seg + (s + 1) % seg;
      this.faces.push(a, a + seg, b, b, a + seg, b + seg);
    }
    for (const [k, turn] of [[0, 0], [n - 1, 1]]) {
      const c = this.at.length / 3, f = first + k * seg;
      this.at.push(P[k].x, P[k].y, P[k].z); this.part.push(part);
      for (let s = 0; s < seg; s++) turn ? this.faces.push(c, f + (s + 1) % seg, f + s) : this.faces.push(c, f + s, f + (s + 1) % seg);
    }
  }
  ball(x, y, z, a, b, c, part, from = -1, seg = 10) {          // from -1 the whole ball, from 0 the upper half
    const rings = [], N = from < 0 ? 7 : 4;
    for (let k = 0; k <= N; k++) { const t = from < 0 ? -Math.PI / 2 + Math.PI * k / N : Math.PI / 2 * k / N, r = Math.max(0.03, Math.cos(t)); rings.push([x, y + Math.sin(t) * b, z, a * r, c * r]); }
    this.tube(rings, part, true, seg);
  }
  slab(x, y, z, w, h, d, part, tilt = 0) {
    const g = new THREE.BoxGeometry(w, h, d).rotateX(tilt).translate(x, y, z), first = this.at.length / 3;
    this.at.push(...g.attributes.position.array); for (let k = 0; k < g.attributes.position.count; k++) this.part.push(part);
    this.faces.push(...[...g.index.array].map((k) => k + first));
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.at, 3));
    g.setAttribute('part', new THREE.Float32BufferAttribute(this.part, 1));
    g.setIndex(this.faces); g.computeVertexNormals();
    return g;
  }
}

/* ---------- a worker made of parts; looks along +z, feet at 0, 1.8 m with the helmet ---------- */
// a body with rounder tubes: more sides, and more rings laid on a smooth curve that never swells past the given ones;
// `plain` keeps it light, for a crowd; a number is how many rings are laid between two given ones
class Smooth extends Body {
  constructor(plain = false) { super(); this.plain = plain; }
  tube(rings, part, flat = false, seg = 9) {
    const R = rings.map((r) => [r[0], r[1], r[2], r[3], r[4] ?? r[3]]), n = R.length, out = [], steps = n < 3 || this.plain === true ? 1 : this.plain || 4, sides = Math.max(16, seg < 12 ? seg * 2 : 32);
    const h = R.slice(1).map((r, i) => Math.max(1e-6, Math.hypot(...r.map((v, c) => v - R[i][c])))), d = h.map((l, i) => R[i].map((v, c) => (R[i + 1][c] - v) / l));
    const m = R.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i].map((v, c) => { const u = d[i - 1][c]; return u * v <= 0 ? 0 : 2 * u * v / (u + v); })));
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < steps; k++) { const t = k / steps, a = t * t, b = a * t; out.push(R[i].map((v, c) => (2 * b - 3 * a + 1) * v + (b - 2 * a + t) * h[i] * m[i][c] + (3 * a - 2 * b) * R[i + 1][c] + (b - a) * h[i] * m[i + 1][c])); }
    out.push(R[n - 1]); super.tube(out, part, flat, this.plain === true ? (sides > 24 ? 12 : sides > 16 ? 8 : 5) : sides);
  }
  // another body set down at p, turned by q; its part 0 becomes `own`
  join(o, own = 0, p = [0, 0, 0], q = null, s = 1) {
    const first = this.at.length / 3, v = new THREE.Vector3();
    for (let i = 0; i < o.at.length; i += 3) { v.set(o.at[i], o.at[i + 1], o.at[i + 2]).multiplyScalar(s); if (q) v.applyQuaternion(q); this.at.push(v.x + p[0], v.y + p[1], v.z + p[2]); }
    for (const k of o.part) this.part.push(k || own);
    for (const k of o.faces) this.faces.push(k + first);
  }
}
// part 0 is the colour the piece is given: jacket, trousers or skin
const hand = (m, bend) => (b) => {                               // fingers bend to +z, the thumb is on the side m
  b.tube([[0, -0.015, 0, 0.026, 0.022], [0, 0.01, 0, 0.032, 0.022], [0, 0.045, 0.001, 0.041, 0.02], [0, 0.075, 0.003, 0.042, 0.018], [0, 0.088, 0.005, 0.036, 0.013]], 0, true, 24);
    for (let i = 0; i < 4; i++) {
      const x = m * (0.031 - i * 0.0205), L = [0.026, 0.029, 0.027, 0.021][i], r = 0.0105 - (i === 3 ? 0.0015 : 0), pts = [[x * 0.95, 0.066, 0.003, r]]; let y = 0.08, z = 0.004, a = bend * 0.7;
      pts.push([x, y, z, r * 1.04]); for (let k = 0; k < 3; k++) { a += bend * (1 + k * 0.25); y += Math.cos(a) * L * (1 - k * 0.16); z += Math.sin(a) * L * (1 - k * 0.16); pts.push([x, y, z, r * (1 - k * 0.09)]); } pts.push([x, y + Math.cos(a) * 0.005, z + Math.sin(a) * 0.005, r * 0.35]); b.tube(pts, 0, false, 8);
    }
    b.tube([[m * 0.02, 0.008, 0.004, 0.013], [m * 0.041, 0.03, 0.012, 0.0145], [m * 0.052, 0.052, 0.02 + bend * 0.012, 0.0125], [m * (0.054 - bend * 0.02), 0.074, 0.026 + bend * 0.028, 0.011], [m * (0.053 - bend * 0.026), 0.083, 0.028 + bend * 0.034, 0.004]], 0, false, 8);
};
const DRAW = {
  torso(t) {                                                     // jacket with bright bands and braces, belt, zip, pockets, collar
  t.tube([[0.884, 0.168, 0.123], [0.9, 0.176, 0.13], [0.96, 0.168, 0.125], [1.04, 0.157, 0.116], [1.16, 0.166, 0.12], [1.28, 0.185, 0.127], [1.35, 0.194, 0.123], [1.4, 0.19, 0.112], [1.435, 0.166, 0.1], [1.465, 0.122, 0.086], [1.5, 0.072, 0.07]].map(([y, w, d]) => [0, y, 0, w, d]), 0, true, 32);
  for (const [y, w, d] of [[1.0, 0.166, 0.124], [1.2, 0.176, 0.126]]) t.tube([[0, y - 0.024, 0, w - 0.004, d - 0.004], [0, y - 0.02, 0, w, d], [0, y + 0.02, 0, w + 0.001, d + 0.001], [0, y + 0.024, 0, w - 0.004, d - 0.004]], 5, true, 32);
  t.tube([[0, 0.878, 0, 0.176, 0.13], [0, 0.882, 0, 0.183, 0.137], [0, 0.914, 0, 0.18, 0.134], [0, 0.918, 0, 0.172, 0.127]], 4, true, 32); t.slab(0, 0.898, 0.137, 0.05, 0.036, 0.012, 5);
  for (const m of [-1, 1]) {
    t.tube([[m * 0.1, 1.215, 0.112, 0.021, 0.007], [m * 0.1, 1.3, 0.114, 0.021, 0.007], [m * 0.1, 1.36, 0.108, 0.021, 0.007], [m * 0.096, 1.41, 0.088, 0.021, 0.007], [m * 0.09, 1.437, 0.055, 0.021, 0.007]], 5, false, 8);
    t.tube([[m * 0.1, 1.215, -0.112, 0.021, 0.007], [m * 0.1, 1.3, -0.114, 0.021, 0.007], [m * 0.1, 1.36, -0.108, 0.021, 0.007], [m * 0.096, 1.41, -0.088, 0.021, 0.007], [m * 0.09, 1.437, -0.055, 0.021, 0.007]], 5, false, 8);
    t.tube([[m * 0.085, 1.06, 0.098, 0.03, 0.008], [m * 0.085, 1.075, 0.102, 0.036, 0.011], [m * 0.086, 1.13, 0.105, 0.036, 0.011], [m * 0.086, 1.145, 0.104, 0.03, 0.008]], 0, false, 12);
  }
  t.tube([[0, 0.9, 0.131, 0.005, 0.005], [0, 0.96, 0.126, 0.005, 0.005], [0, 1.04, 0.118, 0.005, 0.004], [0, 1.16, 0.122, 0.005, 0.004], [0, 1.28, 0.129, 0.005, 0.004], [0, 1.36, 0.123, 0.005, 0.004], [0, 1.43, 0.103, 0.005, 0.004]], 4, false, 6);
  t.tube([[0, 1.462, -0.004, 0.088, 0.083], [0, 1.49, -0.006, 0.076, 0.076], [0, 1.53, -0.008, 0.068, 0.07], [0, 1.54, -0.008, 0.063, 0.065], [0, 1.53, -0.008, 0.058, 0.06]], 0, false, 24);
  },
  hips(hips) { hips.tube([[0, 0.755, 0, 0.05, 0.06], [0, 0.77, 0, 0.115, 0.095], [0, 0.82, 0, 0.162, 0.12], [0, 0.86, 0, 0.17, 0.126], [0, 0.9, 0, 0.17, 0.124]], 0, true, 32); },
  head(h) {                                                      // neck and a plain head without a face, hair
  h.tube([[0, 1.45, -0.006, 0.058, 0.058], [0, 1.52, -0.004, 0.049, 0.052], [0, 1.6, 0.002, 0.047, 0.053]], 0, true, 24);
  h.tube([[1.54, 0.036, 0.008, 0.01], [1.545, 0.034, 0.026, 0.03], [1.558, 0.028, 0.043, 0.052], [1.58, 0.018, 0.059, 0.072], [1.61, 0.011, 0.07, 0.086], [1.65, 0.005, 0.076, 0.094], [1.7, 0.001, 0.078, 0.097], [1.745, -0.003, 0.069, 0.087], [1.775, -0.006, 0.045, 0.058], [1.788, -0.007, 0.012, 0.016]].map(([y, z, w, d]) => [0, y, z, w, d]), 0, true, 32);
  h.tube([[0, 1.585, -0.05, 0.03, 0.03], [0, 1.6, -0.036, 0.06, 0.058], [0, 1.645, -0.026, 0.079, 0.079], [0, 1.7, -0.013, 0.083, 0.092], [0, 1.75, -0.009, 0.076, 0.089], [0, 1.785, -0.009, 0.05, 0.062], [0, 1.8, -0.01, 0.012, 0.014]], 4, true, 32);
  },
  thigh(thigh) { thigh.tube([[0, -0.05, 0, 0.05, 0.06], [0, 0, 0, 0.082, 0.092], [0, 0.1, 0, 0.086, 0.094], [0, 0.24, 0, 0.074, 0.08], [0, 0.36, 0, 0.063, 0.069], [0, 0.43, 0, 0.061, 0.065], [0, 0.475, 0, 0.034, 0.038]], 0, true, 32); },
  shin(shin) { shin.tube([[0, -0.05, 0, 0.03, 0.034], [0, 0, 0, 0.061, 0.066], [0, 0.05, 0, 0.061, 0.067], [0, 0.14, 0, 0.063, 0.071], [0, 0.28, 0, 0.059, 0.064], [0, 0.35, 0, 0.063, 0.068], [0, 0.375, 0, 0.066, 0.072], [0, 0.4, 0, 0.06, 0.066]], 0, true, 32); },
  boot(boot) {                                                   // the ankle at 0, sole at -0.09
  boot.tube([[0, -0.08, 0.004, 0.054, 0.076], [0, -0.05, 0.004, 0.057, 0.078], [0, 0, 0.0, 0.055, 0.068], [0, 0.05, -0.002, 0.055, 0.062], [0, 0.062, -0.002, 0.048, 0.054]], 4, true, 32);
  boot.tube([[0, -0.05, -0.082, 0.02, 0.016], [0, -0.046, -0.07, 0.042, 0.034], [0, -0.042, -0.03, 0.053, 0.045], [0, -0.042, 0.05, 0.054, 0.046], [0, -0.048, 0.11, 0.055, 0.04], [0, -0.054, 0.155, 0.048, 0.034], [0, -0.06, 0.182, 0.03, 0.024], [0, -0.064, 0.192, 0.01, 0.01]], 4, false, 24);
  boot.tube([[0, -0.0905, 0.05, 0.05, 0.125], [0, -0.088, 0.05, 0.054, 0.133], [0, -0.076, 0.05, 0.054, 0.133], [0, -0.073, 0.05, 0.05, 0.127]], 4, true, 32);
  },
  upper(b) { const a = ARM[0]; b.tube([[0, -0.07, 0, 0.03], [0, -0.045, 0, 0.058], [0, 0.02, 0, 0.07], [0, a * 0.5, 0, 0.057], [0, a, 0, 0.051], [0, a + 0.035, 0, 0.036], [0, a + 0.05, 0, 0.012]], 0); },
  fore(b) { const l = ARM[1]; b.tube([[0, -0.045, 0, 0.012], [0, -0.03, 0, 0.036], [0, 0, 0, 0.051], [0, l * 0.5, 0, 0.047], [0, l * 0.86, 0, 0.04]], 0); b.tube([[0, l * 0.8, 0, 0.047], [0, l * 0.88, 0, 0.049], [0, l, 0, 0.038]], DARK); },   // with the cuff of the glove
  elbow(b) { b.ball(0, 0, 0, 0.0525, 0.0525, 0.0525, 0, 0, 24); },
  handR: hand(1, 0.2), handL: hand(-1, 0.2), gripR: hand(1, 0.62), gripL: hand(-1, 0.62),   // at rest, and closed around a thing
  hat(b) {                                                       // the rim at 0
    b.ball(0, 0.008, -0.004, 0.1, 0.108, 0.122, HAT, 0, 14); b.tube([[0, 0, 0.012, 0.106, 0.142], [0, 0.012, 0.008, 0.108, 0.138]], HAT, true, 14);
    b.tube([[0, 0.043, 0.108, 0.012, 0.008], [0, 0.103, 0.06, 0.014, 0.01], [0, 0.124, -0.004, 0.014, 0.01], [0, 0.103, -0.066, 0.014, 0.01], [0, 0.043, -0.114, 0.012, 0.008]], HAT, false, 6);
  },
};
export const PARTS = Object.keys(DRAW), ARM = [0.3, 0.27];       // shoulder to elbow, elbow to wrist
const piece = (name, plain) => { const b = new Smooth(plain); DRAW[name](b); return b; };
export const partShape = (name) => piece(name).build();

const vec = (a) => new THREE.Vector3(...a);
// y along d, z as close to `front` as it gets
export function boneTurn(d, front) {
  const y = d.clone().normalize(), x = y.clone().cross(front); if (x.lengthSq() < 1e-4) x.copy(y).cross(new THREE.Vector3(0.3, 0.2, 1)); x.normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)));
}
function limb(b, plain, a, goal, l1, l2, bend, names, own) {     // two bones from a to the goal; returns where they end
  const A = vec(a), way = vec(goal).sub(A), dist = Math.min(way.length(), l1 + l2 - 1e-3); way.normalize();
  const x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), up = vec(bend); up.addScaledVector(way, -up.dot(way)).normalize();
  const mid = A.clone().addScaledVector(way, x).addScaledVector(up, Math.sqrt(Math.max(0, l1 * l1 - x * x))), end = A.clone().addScaledVector(way, dist), Z = new THREE.Vector3(0, 0, 1);
  b.join(piece(names[0], plain), own, a, boneTurn(mid.clone().sub(A), Z)); b.join(piece(names[1], plain), own, mid.toArray(), boneTurn(end.clone().sub(mid), Z));
  return { mid, end, d: end.clone().sub(mid).normalize() };
}
function upright(b, pose, bare, plain) {                         // everything but the arms; the weight rests on one leg or the other
  for (const m of [-1, 1]) { const free = pose === 0 || pose === 2 ? m > 0 : m < 0, { end } = limb(b, plain, [m * 0.085, 0.9, 0], [m * (free ? 0.12 : 0.1), 0.0905, free ? 0.07 : -0.03], 0.43, 0.43, [m * 0.12, 0, 1], ['thigh', 'shin'], LEGS); b.join(piece('boot', plain), 0, end.toArray(), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), m * 0.12)); }
  b.join(piece('hips', plain), LEGS); b.join(piece('torso', plain), JACKET); b.join(piece('head', plain), SKIN);
  if (!bare) b.join(piece('hat', plain), HAT, [0, 1.692, 0], null, 1.02);
}
function worker(pose) {
  const b = new Smooth(true); upright(b, pose, false, true);
  // wrist, where the elbow points, where the hand points and where its palm looks
  const arm = (m, wrist, out, d, palm, shape = 'hand') => { const e = limb(b, true, [m * 0.176, 1.372, -0.004], wrist, ...ARM, out, ['upper', 'fore'], JACKET); b.join(piece('elbow', true), JACKET, e.mid.toArray()); b.join(piece(shape + (m < 0 ? 'R' : 'L'), true), SKIN, e.end.toArray(), boneTurn(d ? vec(d) : e.d, vec(palm))); };
  if (pose === 0) for (const m of [-1, 1]) arm(m, [m * 0.262, 0.9, 0.05], [m * 0.35, 0, -1], null, [-m, 0, 0.2]);
  if (pose === 1) { arm(-1, [0.0, 1.2, 0.2], [-1, -0.6, -0.2], [0.97, 0.15, -0.25], [0, 0, -1]); arm(1, [0.0, 1.13, 0.215], [1, -0.6, -0.2], [-0.97, 0.15, -0.25], [0, 0, -1]); }
  if (pose === 2) { for (const m of [-1, 1]) arm(m, [m * 0.15, 1.07, 0.21], [m * 0.6, -1, -0.3], [-m * 0.3, 0.25, 0.9], [-m, 0.4, 0], 'grip'); b.slab(0.0, 1.14, 0.3, 0.23, 0.014, 0.28, DARK, 0.5); b.slab(0.0, 1.149, 0.296, 0.2, 0.006, 0.25, PALE, 0.5); }
  if (pose === 3) {                                              // one hand on the hip, a tool case in the other
    arm(-1, [-0.225, 0.985, 0.045], [-1, 0.1, -0.5], [0.45, -0.45, 0.75], [0.8, 0, -0.5]); arm(1, [0.3, 0.87, 0.02], [0.35, 0, -1], [0, -1, 0], [-1, 0, 0.1], 'grip');
    b.slab(0.274, 0.62, 0.02, 0.13, 0.21, 0.36, HAT); b.slab(0.274, 0.66, 0.02, 0.138, 0.014, 0.368, DARK);
    b.tube([[0.274, 0.72, -0.07, 0.01], [0.274, 0.785, -0.06, 0.01], [0.274, 0.798, 0.02, 0.012], [0.274, 0.785, 0.1, 0.01], [0.274, 0.72, 0.11, 0.01]], DARK, false, 6);
  }
  return b.build();
}

export function makeWorkers(count) {
  const material = new THREE.MeshLambertMaterial();
  material.onBeforeCompile = (s) => {                            // colours by part and a drawn contour, as on the boxes
    s.vertexShader = 'attribute float part;\nattribute vec3 skin, hat, legs;\nvarying vec3 vPaint;\nvarying float vOwn;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vOwn = part < 0.5 ? 0.0 : 1.0;
      vPaint = part < 1.5 ? skin : part < 2.5 ? hat : part < 3.5 ? legs : part < 4.5 ? vec3(0.012, 0.022, 0.04) : vec3(0.86, 0.92, 0.97);`);
    s.fragmentShader = 'varying vec3 vPaint;\nvarying float vOwn;\n' + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vPaint, step(0.5, vOwn));')
      .replace('#include <opaque_fragment>', `float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition)));
        outgoingLight = mix(outgoingLight, vec3(0.005, 0.023, 0.058), smoothstep(0.72, 0.98, rim) * 0.6);
        #include <opaque_fragment>`);
  };
  const h = (n) => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); };
  const pick = (list, k) => new THREE.Color(list[Math.floor(k * list.length)]);
  return [0, 1, 2, 3].map((pose) => {
    const g = worker(pose), n = Math.ceil((count - pose) / 4), mesh = new THREE.InstancedMesh(g, material, n);
    for (const [name, list, salt] of [['skin', ['#e8bd9c', '#dba982', '#c68c62', '#f0cbb0', '#9a6846', '#e3b592'], 1], ['hat', ['#f7fafd', '#f7fafd', '#f7fafd', '#1f6fd1', '#8fbcf0'], 2], ['legs', ['#1b3550', '#1b3550', '#24405e', '#152a42', '#44607c'], 3]]) {
      const a = new Float32Array(n * 3);
      for (let k = 0; k < n; k++) pick(list, h(k * 7 + pose * 131 + salt * 17)).toArray(a, k * 3);
      g.setAttribute(name, new THREE.InstancedBufferAttribute(a, 3));
    }
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.visible = false;
    return mesh;
  });
}

// the same worker without arms, for scenes where the hands hold things; arms are bent there to reach a point
export function bodyShape(pose, bare) { const b = new Smooth(2); upright(b, pose, bare, 2); return b.build(); }
export function armShape(kind) {                                 // both bones run along +y from their joint; the elbow goes with the upper one
  const b = new Smooth(2); b.join(piece(kind, 2), /^(hand|grip)/.test(kind) ? SKIN : JACKET); if (kind === 'upper') b.join(piece('elbow', 2), JACKET, [0, ARM[0], 0]); return b.build();
}
export function hatShape() { const g = partShape('hat'); g.deleteAttribute('part'); return g; }   // a helmet on its own, the rim at 0
export function maskShape() {                                    // welding helmet with its dark window, worn in front of the face
  const b = new Body(), rings = [[1.47, 0.045, 0.06], [1.5, 0.082, 0.1], [1.56, 0.106, 0.128], [1.65, 0.116, 0.137], [1.7, 0.114, 0.132], [1.722, 0.1, 0.108]];
  b.tube(rings.map(([y, w, d]) => [0, y, 0.045, w, d]), DARK, true, 14);
  b.slab(0, 1.642, 0.183, 0.15, 0.09, 0.014, PALE); b.slab(0, 1.642, 0.187, 0.124, 0.064, 0.014, SKIN);
  for (const m of [-1, 1]) b.tube([[m * 0.108, 1.7, 0.02, 0.022, 0.022], [m * 0.13, 1.7, 0.02, 0.022, 0.022]], PALE, false, 8);
  return b.build();
}

// a welding mask as big as a house: smooth shell open at the back, a frame with bolts, the glass
export function giantMask() {
  const b = new Body(), rows = 26, seg = 44, open = 1.95, k = (y) => { const u = (y + 1.7) / 3.4; return [0.5 + 0.92 * Math.pow(Math.sin(Math.min(1, u * 1.12 + 0.16) * Math.PI * 0.5), 1.3), 1]; };
  const ring = (i) => { const u = i / rows, y = -1.75 + u * 3.5, top = Math.max(0, (u - 0.74) / 0.26), low = Math.max(0, (0.3 - u) / 0.3), r = Math.sqrt(1 - top * top * 0.86), w = 1.42 * r * (1 - low * low * 0.45), d = 1.55 * r * (1 - low * low * 0.36); return [y - (top > 0 ? top * top * 0.1 : 0), w, d]; };
  for (let i = 0; i <= rows; i++) { const [y, w, d] = ring(i); for (let j = 0; j <= seg; j++) { const a = (j / seg * 2 - 1) * open, x = Math.sin(a), z = Math.cos(a), n = Math.pow(Math.abs(x) ** 2.7 + Math.abs(z) ** 2.7, -1 / 2.7); b.at.push(x * n * w, y, z * n * d); b.part.push(JACKET); } }
  for (let i = 0; i < rows; i++) for (let j = 0; j < seg; j++) { const p = i * (seg + 1) + j, q = p + seg + 1; b.faces.push(p, p + 1, q, q, p + 1, q + 1); }
  for (const i of [0, rows]) { const c = b.at.length / 3, f = i * (seg + 1), y = b.at[f * 3 + 1]; b.at.push(0, y, 0); b.part.push(JACKET); for (let j = 0; j < seg; j++) i ? b.faces.push(c, f + j, f + j + 1) : b.faces.push(c, f + j + 1, f + j); }
  { const c = b.at.length / 3; for (let i = 0; i <= rows; i++) for (const j of [0, seg]) { const p = (i * (seg + 1) + j) * 3; b.at.push(b.at[p] * 0.995, b.at[p + 1], b.at[p + 2]); b.part.push(DARK); } for (let i = 0; i < rows; i++) { const p = c + i * 2; b.faces.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); } }
  return b.build();
}
/* ---------- hardware ---------- */
// flat plate with straight sides from its outline in the xy plane, t thick along z
export function sheet(points, t) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), { depth: t, bevelEnabled: false });
  return g.translate(0, 0, -t / 2);
}
// bolt along +y: washer, six-sided head and the end of the thread; 1 across, 1 high
export function boltShape() {
  const parts = [new THREE.CylinderGeometry(0.62, 0.62, 0.18, 12).translate(0, 0.09, 0), new THREE.CylinderGeometry(0.46, 0.5, 0.52, 6).translate(0, 0.44, 0), new THREE.CylinderGeometry(0.24, 0.24, 0.3, 8).translate(0, 0.85, 0)];
  const at = [], normal = [], index = [];
  for (const g of parts) { const first = at.length / 3; at.push(...g.attributes.position.array); normal.push(...g.attributes.normal.array); index.push(...[...g.index.array].map((k) => k + first)); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3)); g.setIndex(index);
  return g;
}
