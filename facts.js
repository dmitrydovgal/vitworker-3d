// Four facts told with the same 200 pieces: 200 people, 200 parts of small and large structures,
// 200 floor tiles of 14 m2 in two halls, 200 one-ton beams. In the end they close into a blue wall.
// Every piece is three boxes, so a person (legs, body, head) can turn into an I-beam (flange, web, flange).
// Once a piece has landed its fine parts appear: a worker in place of the three boxes, plates and bolts on the beams.
import * as THREE from 'three';
import { makeWorkers, sheet, boltShape } from './figures.js?v=59';

const COUNT = 200, PARTS = 3, TOTAL = COUNT * PARTS, FOV = 26;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a + (b - a) * k;
const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const UP = V(0, 1, 0);
const INK = new THREE.Color('#1b3550'), BLUE = new THREE.Color('#1f6fd1'), DEEP = new THREE.Color('#1a5fb8'), SKY = new THREE.Color('#8fbcf0'), PALE = new THREE.Color('#dbe7f4'), STEEL = new THREE.Color('#b9c8d7'), WHITE = new THREE.Color('#f7fafd'), NIGHT = new THREE.Color('#030404'), BOLT = new THREE.Color('#e9eff5'), PLATE = new THREE.Color('#17559f');

/* ---------- a picture: place, turn, size and colour of all 600 boxes ---------- */
class Picture {
  constructor(view) {
    Object.assign(this, view);
    this.pos = Array.from({ length: TOTAL }, () => V(0, 0, 0));
    this.quat = Array.from({ length: TOTAL }, () => new THREE.Quaternion());
    this.size = Array.from({ length: TOTAL }, () => V(0.001, 0.001, 0.001));
    this.color = Array.from({ length: TOTAL }, () => WHITE.clone());
    this.late = new Float32Array(COUNT);                         // 0..1, who moves first when the picture is built
    this.n = 0;
    this.fine = [];                                              // plates and bolts: { kind, i, pos, quat, size, color, turn }
    this.shapes = {}; this.sets = [];
  }
  // a plate or another small part that belongs to piece i (the last one by default)
  part(pos, size, color, quat, i = this.n - 1, kind = 'box') { if (i < COUNT) this.fine.push({ kind, i, pos: pos.clone(), size: size.clone(), color, quat: quat ? quat.clone() : new THREE.Quaternion() }); }
  shape(name, points, t) { this.shapes[name] ??= sheet(points, t); }
  bolt(pos, way, d = 0.085, i = this.n - 1) { if (i < COUNT) this.fine.push({ kind: 'bolt', i, pos: pos.clone(), way: way.clone(), size: V(d, d * 0.85, d), color: BOLT, quat: new THREE.Quaternion().setFromUnitVectors(UP, way), turn: true }); }
  box(k, pos, size, color, quat) {
    this.pos[k].copy(pos); this.size[k].copy(size); this.color[k].copy(color);
    if (quat) this.quat[k].copy(quat);
  }
  // I-beam from a to b
  beam(a, b, h, w, color, up = UP) {
    const i = this.n++;
    if (i >= COUNT) return;
    const x = b.clone().sub(a), l = x.length(), mid = a.clone().lerp(b, 0.5);
    x.normalize();
    const z = x.clone().cross(up).normalize(), y = z.clone().cross(x), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    const f = h * 0.14;
    this.box(i * 3, mid.clone().addScaledVector(y, f / 2 - h / 2), V(l, f, w), color, q);
    this.box(i * 3 + 1, mid, V(l, h - f * 2, w * 0.16), color, q);
    this.box(i * 3 + 2, mid.clone().addScaledVector(y, h / 2 - f / 2), V(l, f, w), color, q);
    return i;
  }
  // flat piece made of three strips lying side by side along z
  plate(mid, x, y, z, color, quat = new THREE.Quaternion()) {
    const i = this.n++;
    if (i >= COUNT) return;
    for (let j = 0; j < 3; j++) this.box(i * 3 + j, V(0, 0, (j - 1) * z / 3).applyQuaternion(quat).add(mid), V(x, y, z / 3), color, quat);
    return i;
  }
}

function seed() {                                                // everything in one dark speck, where the dark window went
  const p = new Picture({ yaw: 0.2, pitch: 0.3, mid: V(0, 1.4, 0), radius: 9 });
  for (let k = 0; k < TOTAL; k++) p.box(k, V((hash(k) - 0.5) * 0.3, 1.4 + (hash(k + 5) - 0.5) * 0.3, (hash(k + 9) - 0.5) * 0.3), V(0.02, 0.02, 0.02), NIGHT);
  return p;
}

function people() {
  const p = new Picture({ yaw: 0.55, pitch: 0.5, mid: V(0, 0.4, 0), radius: 8.6 });
  const where = [];
  for (let i = 0; i < COUNT; i++) {
    const r = 0.6 * Math.sqrt(i + 0.5), a = i * 2.39996, tall = 0.92 + hash(i) * 0.2, x = Math.cos(a) * r, z = Math.sin(a) * r;
    const q = new THREE.Quaternion().setFromAxisAngle(UP, 0.55 + (hash(i + 31) - 0.5) * 1.5), tone = hash(i + 77);
    p.box(i * 3, V(x, 0.42 * tall, z), V(0.32, 0.84 * tall, 0.22), INK, q);
    p.box(i * 3 + 1, V(x, 1.17 * tall, z), V(0.5, 0.66 * tall, 0.27), tone < 0.62 ? BLUE : tone < 0.85 ? SKY : DEEP, q);
    p.box(i * 3 + 2, V(x, 1.68 * tall, z), V(0.27, 0.3, 0.27), WHITE, q);
    p.late[i] = r / 8.6;
    where.push(r);
  }
  p.workers = Array.from({ length: COUNT }, (_, i) => ({ pos: V(p.pos[i * 3].x, 0, p.pos[i * 3].z), quat: p.quat[i * 3], tall: 0.92 + hash(i) * 0.16, color: hash(i + 77) < 0.62 ? BLUE : hash(i + 77) < 0.85 ? SKY : DEEP }));
  // a wave of small jumps runs from the middle of the crowd outwards
  p.live = (i, j, t, pos, quat) => {
    const w = ((t * 3.4 - where[i]) % 17 + 17) % 17;
    if (w < 1.6) pos.y += Math.sin(w / 1.6 * Math.PI) * 0.16;
    if (j === 3) quat.multiply(turn.setFromAxisAngle(UP, Math.sin(t * 0.5 + i * 1.7) * 0.12));   // the whole worker
    if (j === 2) quat.multiply(turn.setFromAxisAngle(UP, Math.sin(t * 0.7 + i * 1.7) * 0.45));
  };
  return p;
}
const turn = new THREE.Quaternion();

function structures() {
  const p = new Picture({ yaw: 0.62, pitch: 0.3, mid: V(0, 1.9, -0.6), radius: 7.6 });
  const half = 4, eave = 3.5, ridge = 4.9, bay = 2.5, z0 = -6.6, FRAMES = 5;
  const D = 0.34, F = 0.26, R = 0.32, slope = Math.atan2(ridge - eave, half), run = (x) => mix(ridge, eave, x / half);   // column depth, flange width, rafter depth; height of the rafter line
  const side = (m) => new THREE.Quaternion().setFromAxisAngle(UP, m > 0 ? 0 : Math.PI), tilt = (m) => new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -m * slope);
  const inner = half - D / 2, low = run(inner) - R / 2 / Math.cos(slope);
  // stiffened corner under the rafter: a web plate with a flange along its lower edge
  p.shape('haunch', [[inner - 0.05, low - 0.42], [inner - 0.05, low + 0.02], [inner - 1.0, low + 0.02 + 0.95 * Math.tan(slope)], [inner - 1.0, low - 0.03 + 0.95 * Math.tan(slope)]], 0.05);
  const hl = Math.hypot(0.95, 0.39 + 0.95 * Math.tan(slope)), ha = Math.atan2(0.39 + 0.95 * Math.tan(slope), 0.95);
  for (let f = 0; f < FRAMES; f++) {
    const z = z0 + f * bay;
    for (const m of [-1, 1]) {
      const X = V(1, 0, 0), top = run(inner) + R / 2 / Math.cos(slope) + 0.03;
      p.beam(V(m * half, 0.05, z), V(m * half, top, z), D, F, BLUE, X);
      p.part(V(m * half, 0.025, z), V(0.62, 0.05, 0.5), PLATE);                                  // base plate, four anchors
      for (const a of [-1, 1]) for (const c of [-1, 1]) p.bolt(V(m * half + a * 0.24, 0.05, z + c * 0.18), UP, 0.1);
      p.part(V(m * half, top + 0.018, z), V(D + 0.06, 0.036, F + 0.04), PLATE);                   // cap
      for (const y of [low - 0.4, top - 0.2]) for (const c of [-1, 1]) p.part(V(m * half, y, z + c * 0.075), V(D - 0.09, 0.03, 0.11), BLUE);   // stiffeners
      p.beam(V(m * (inner - 0.02), run(inner - 0.02), z), V(0, ridge, z), R, 0.24, BLUE);
      const ph = top - low + 0.4, py = (top + low - 0.44) / 2;
      p.part(V(m * (inner - 0.03), py, z), V(0.06, ph, 0.32), PLATE);                             // end plate on the column
      for (const y of [low - 0.33, low - 0.12, low + 0.12, low + 0.26]) for (const c of [-1, 1]) p.bolt(V(m * (inner - 0.06), y, z + c * 0.085), V(-m, 0, 0), 0.075);
      p.part(V(0, 0, z), V(1, 1, 1), BLUE, side(m), undefined, 'haunch');
      p.part(V(m * (inner - 0.05 - 0.475), low - 0.42 + (0.39 + 0.95 * Math.tan(slope)) / 2, z), V(hl, 0.035, 0.2), BLUE, new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -m * ha));
      p.part(V(m * 0.035, ridge - 0.05, z), V(0.05, 0.56, 0.3), PLATE);                           // ridge plates, bolted face to face
      for (const y of [-0.25, -0.1, 0.07]) for (const c of [-1, 1]) p.bolt(V(m * 0.06, ridge + y, z + c * 0.08), V(m, 0, 0), 0.075);
    }
  }
  for (let f = 0; f < FRAMES - 1; f++) {
    const z = z0 + f * bay;
    for (const m of [-1, 1]) {
      const n = V(m * Math.sin(slope), Math.cos(slope), 0), on = (u, h) => V(m * mix(half, 0, u), mix(eave, ridge, u), 0).addScaledVector(n, h);
      for (let k = 0; k < 4; k++) {                               // purlins lie on the rafters, joined over them
        const u = (k + 0.35) / 4, a = on(u, R / 2 + 0.075), q = tilt(m);
        p.beam(a.clone().setZ(z + 0.012), a.clone().setZ(z + bay - 0.012), 0.15, 0.1, STEEL, n);
        const cleat = on(u, R / 2 + 0.065).add(V(m * 0.035, 0, 0).applyQuaternion(q));
        for (const e of f === FRAMES - 2 ? [z, z + bay] : [z]) {
          p.part(cleat.clone().setZ(e), V(0.02, 0.13, 0.34), PLATE, q);
          for (const c of [-1, 1]) p.bolt(cleat.clone().setZ(e + c * 0.11).add(V(m * 0.01, 0, 0).applyQuaternion(q)), V(m, 0, 0).applyQuaternion(q), 0.055);
        }
      }
      for (const y of [1.1, 2.3]) {                               // rails run along the outer flanges on angle cleats
        const x = m * (half + D / 2 + 0.05);
        p.beam(V(x, y, z + 0.012), V(x, y, z + bay - 0.012), 0.14, 0.1, STEEL);
        for (const e of f === FRAMES - 2 ? [z, z + bay] : [z]) {
          p.part(V(x + m * 0.055, y, e), V(0.016, 0.13, 0.36), PLATE);
          for (const c of [-1, 1]) p.bolt(V(x + m * 0.063, y, e + c * 0.12), V(m, 0, 0), 0.06);
          p.part(V(x, y - 0.085, e), V(0.12, 0.03, 0.22), PLATE);
        }
      }
      if (f % 3 === 0) {                                          // bracing between gusset plates, crossing side by side
        const A = V(m * half, 0.32, z + 0.17), B = V(m * half, 3.12, z + bay - 0.17), d = V(0, B.y - A.y, B.z - A.z).normalize();
        for (const c of [-1, 1]) {
          const flip = (v) => c > 0 ? v : V(v.x, v.y, 2 * z + bay - v.z), way = c > 0 ? d : V(0, d.y, -d.z), off = V(c * 0.045, 0, 0);
          p.beam(flip(A).add(off).addScaledVector(way, 0.14), flip(B).add(off).addScaledVector(way, -0.14), 0.09, 0.07, SKY, V(1, 0, 0));
          for (const [e, sgn] of [[A, 1], [B, -1]]) {
            const g = flip(e);
            p.part(g.clone().add(V(0, 0, c * sgn * 0.02)), V(0.03, 0.42, 0.34), PLATE);
            for (const k of [0.12, 0.22]) p.bolt(g.clone().add(off).addScaledVector(way, sgn * k).add(V(m * 0.045, 0, 0)), V(m, 0, 0), 0.06);
          }
        }
        const mid = V(m * half, (A.y + B.y) / 2, z + bay / 2);
        p.part(mid, V(0.2, 0.17, 0.17), PLATE, new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 4)); p.bolt(mid.clone().add(V(m * 0.1, 0, 0)), V(m, 0, 0), 0.08);
      }
      if (f < 3) for (let k = 0; k < 4; k++) {                    // roof sheets on three bays, the last one stays open
        const len = Math.hypot(half, ridge - eave) / 4, a = on((k + 0.5) / 4, R / 2 + 0.15 + 0.025).setZ(z + bay / 2), q = tilt(m);
        p.plate(a, len * 0.985, 0.05, bay * 0.985, PALE, q);
        for (let c = 0; c < 6; c++) p.part(V((c - 2.5) * len / 6, 0.04, 0).applyQuaternion(q).add(a), V(0.05, 0.035, bay * 0.985), PALE, q);
      }
    }
  }
  // small things in front of the hall: a ladder hooked on the first rafter, shelves, railing
  const front = z0 + (FRAMES - 1) * bay, L = -3.2, zf = 5.2, foot = front + 1.15, head = run(3.2) + 0.3, near = front + 0.17;
  const rung = (u) => V(L, head * u, mix(foot, near, u));
  for (const m of [-1, 1]) {
    const e = V(m * 0.34, 0, 0);
    p.beam(rung(0.01).add(e), rung(1).add(e), 0.11, 0.07, BLUE, V(0, 0, 1));
    p.part(rung(0).add(e).setY(0.03), V(0.16, 0.06, 0.22), INK);
    p.part(rung(1).add(e).add(V(0, 0.0, -0.14)), V(0.05, 0.05, 0.36), PLATE); p.part(rung(1).add(e).add(V(0, -0.09, -0.3)), V(0.05, 0.2, 0.05), PLATE);
  }
  for (let k = 0; k < 11; k++) {
    const a = rung((k + 0.8) / 11.4);
    p.beam(a.clone().add(V(-0.32, 0, 0)), a.clone().add(V(0.32, 0, 0)), 0.06, 0.06, INK);
    for (const m of [-1, 1]) p.bolt(a.clone().add(V(m * 0.375, 0, 0)), V(m, 0, 0), 0.05);
  }
  for (const x of [-0.95, 0.75]) for (const z of [zf - 0.75, zf]) {
    p.beam(V(x, 0.03, z), V(x, 2.15, z), 0.09, 0.09, BLUE, V(1, 0, 0));
    p.part(V(x, 0.015, z), V(0.2, 0.03, 0.2), PLATE);
    for (let k = 0; k < 4; k++) p.bolt(V(x, 0.17 + k * 0.6, z + (z === zf ? 0.075 : -0.075)), V(0, 0, z === zf ? 1 : -1), 0.055);
  }
  for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) {
    p.plate(V(-0.1, 0.2 + r * 0.6, zf - 0.625 + k * 0.25), 1.6, 0.04, 0.245, STEEL);
    if (k !== 1) p.part(V(-0.1, 0.17 + r * 0.6, zf - (k ? -0.03 : 0.78)), V(1.88, 0.13, 0.03), BLUE);                        // edge beam from post to post
  }
  for (let k = 0; k < 4; k++) {
    const x = 1.9 + k * 0.85;
    p.beam(V(x, 0.03, zf), V(x, 1.15, zf), 0.09, 0.09, BLUE, V(1, 0, 0));
    p.part(V(x, 0.015, zf), V(0.26, 0.03, 0.22), PLATE);
    for (const a of [-1, 1]) for (const c of [-1, 1]) p.bolt(V(x + a * 0.095, 0.03, zf + c * 0.075), UP, 0.05);
  }
  p.beam(V(1.82, 1.19, zf), V(4.53, 1.19, zf), 0.08, 0.1, INK);
  for (let k = 0; k < 3; k++) p.beam(V(1.945 + k * 0.85, 0.2, zf), V(2.705 + k * 0.85, 0.2, zf), 0.06, 0.07, INK);
  for (let k = 0; k < 15; k++) if (k % 5 !== 4) p.beam(V(1.9 + (k + 1) * 0.17, 0.23, zf), V(1.9 + (k + 1) * 0.17, 1.15, zf), 0.035, 0.035, STEEL, V(1, 0, 0));
  while (p.n < COUNT) {                                          // the rest is a slab under the open bay
    const k = p.n, m = p.first ??= k, c = (k - m) % 8, r = Math.floor((k - m) / 8);
    p.plate(V(-3.5 + c, -0.02, 2.9 - r * 0.62), 0.97, 0.05, 0.6, PALE);
  }
  for (let i = 0; i < COUNT; i++) p.late[i] = clamp(p.pos[i * 3 + 1].y / 5.2) * 0.75 + hash(i) * 0.25;
  return p;
}

function halls() {
  const p = new Picture({ yaw: 0.78, pitch: 0.52, mid: V(0, 0.4, 0), radius: 11.6 });
  const TILE = 0.92, half = TILE * 2.5, long = TILE * 20, eave = 1.5, ridge = 2.15, spare = [];
  for (const m of [-1, 1]) {
    const cx = m * (half + 0.75), free = [];
    const small = [];                                            // plates and bolts of this hall
    const bar = (a, b, w, color) => { const x = b.clone().sub(a), l = x.length(); free.push([a.clone().lerp(b, 0.5), V(l, w, w), color, new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), x.normalize())]); };
    const back = -1;                                             // both halls are open towards the viewer
    for (let f = 0; f <= 10; f++) {
      const z = -long / 2 + f * long / 10;
      for (const s of [-1, 1]) {
        const x = cx + s * half, inner = half - 0.065, tilt = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -s * Math.atan2(ridge - eave, half));
        bar(V(x, 0.05, z), V(x, eave + 0.09, z), 0.13, BLUE); bar(V(cx + s * inner, mix(ridge, eave, inner / half), z), V(cx, ridge, z), 0.12, BLUE);
        small.push([V(x - s * 0.045, 0.05, z), V(0.23, 0.035, 0.23), PLATE], [V(x, eave + 0.1, z), V(0.17, 0.025, 0.17), PLATE]);
        small.push([V(cx + s * (inner - 0.015), eave - 0.06, z), V(0.035, 0.34, 0.16), PLATE], [V(cx + s * 0.02, ridge - 0.03, z), V(0.03, 0.24, 0.17), PLATE]);
        small.push([V(cx + s * (inner - 0.2), eave - 0.08, z), V(0.42, 0.05, 0.09), BLUE, new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -s * 0.72)]);   // knee
        for (const c of [-1, 1]) {
          small.push([V(x - s * 0.1, 0.068, z + c * 0.085), UP], [V(cx + s * (inner - 0.033), eave - 0.18, z + c * 0.05), V(-s, 0, 0)], [V(cx + s * 0.036, ridge - 0.12, z + c * 0.055), V(s, 0, 0)]);
        }
        small.push([V(cx + s * half / 2, (eave + ridge) / 2 + 0.075, z).add(V(s * 0.04, 0, 0)), V(0.02, 0.07, 0.16), PLATE, tilt]);                          // purlin cleat
      }
    }
    for (let k = 0; k < 20; k++) {
      const z = -long / 2 + (k + 0.5) * TILE;
      free.push([V(cx + back * (half + 0.1), 0.37, z), V(0.06, 0.73, TILE * 0.996), PALE]);
      free.push([V(cx + back * (half + 0.1), 1.1, z), V(0.06, 0.722, TILE * 0.996), k % 2 ? SKY : WHITE]);
      free.push([V(cx - back * (half + 0.1), 0.1, z), V(0.06, 0.2, TILE * 0.996), PALE]);
    }
    for (let k = 0; k < 5; k++) for (const y of [0.37, 1.1]) free.push([V(cx + (k - 2) * TILE, y, -long / 2 - 0.1), V(TILE * 0.996, 0.728, 0.06), PALE]);
    for (let f = 0; f < 10; f++) for (const u of [0.02, 0.5]) for (const s of [-1, 1]) { const z = -long / 2 + f * long / 10, x = cx + s * mix(half, 0, u), y = mix(eave, ridge, u) + 0.09; bar(V(x, y, z), V(x, y, z + long / 10), 0.05, STEEL); }
    for (let k = 0; free.length < 200; k++) {                    // machines in two rows
      const r = k % 2 ? 1 : -1, h = 0.25 + hash(k + m * 9) * 0.45;
      const at = V(cx + r * 1.25, h / 2 + 0.05, -long / 2 + 0.9 + (k >> 1) * (long - 1.8) / 22), w = 0.6 + hash(k + 60) * 0.35, d = 0.36 + hash(k + 90) * 0.2, dark = hash(k + 3 * m) > 0.6;
      free.push([at, V(w, h, d), dark ? INK : STEEL]);
      small.push([V(at.x, 0.065, at.z), V(w + 0.09, 0.06, d + 0.08), INK], [V(at.x - r * w * 0.18, h + 0.09, at.z), V(w * 0.5, 0.1, d * 0.72), dark ? BLUE : INK]);   // bed and head of the machine
      small.push([V(at.x - r * (w / 2 + 0.1), 0.24, at.z + d * 0.3), V(0.035, 0.36, 0.035), INK], [V(at.x - r * (w / 2 + 0.1), 0.45, at.z + d * 0.3), V(0.05, 0.13, 0.17), SKY]);  // its desk
    }
    spare.push(...free);
    for (const [pos, size, color, quat] of small) {               // each part appears with the floor row it stands on
      const row = clamp(Math.floor((pos.z + long / 2) / TILE), 0, 19), i = (m < 0 ? 0 : 100) + Math.round(row) * 5;
      if (color) p.part(pos, size, color, quat, i); else p.bolt(pos, size, 0.05, i);
    }
  }
  for (let i = 0; i < COUNT; i++) {
    const m = i < 100 ? -1 : 1, c = i % 5, r = Math.floor((i % 100) / 5);
    p.box(i * 3, V(m * (half + 0.75) + (c - 2) * TILE, 0, -long / 2 + (r + 0.5) * TILE), V(TILE * 0.95, 0.07, TILE * 0.95), (c + r) % 2 ? BLUE : DEEP);
    for (let j = 0; j < 2; j++) p.box(i * 3 + 1 + j, ...spare[i * 2 + j]);
    p.late[i] = r / 19;
  }
  // a measuring wave rolls along the floor
  p.live = (i, j, t, pos) => { if (!j) { const r = Math.floor((i % 100) / 5), w = ((t * 7 - r) % 34 + 34) % 34; if (w < 4) pos.y += Math.sin(w / 4 * Math.PI) * 0.22; } };
  return p;
}

function steel() {
  const p = new Picture({ yaw: 0.6, pitch: 0.32, mid: V(0, 3.7, 0), radius: 5.6 });
  const h = 0.36, pitch = 0.52, length = 5.4;
  for (let i = 0; i < COUNT; i++) {
    const row = Math.floor(i / 10), x = (i % 10 - 4.5) * pitch, y = 0.2 + row * (h + 0.012), color = row % 4 === 3 ? BLUE : row % 4 === 1 ? SKY : STEEL;
    if (row % 2) p.beam(V(x, y, -length / 2), V(x, y, length / 2), h, 0.4, color); else p.beam(V(-length / 2, y, x), V(length / 2, y, x), h, 0.4, color);
    p.late[i] = (row + (i % 10) / 10) / 20;
    for (const e of [-1, 1]) {                                    // bolted end plate on both ends of every beam
      const to = (o, y2, c) => row % 2 ? V(x + c, y + y2, e * o) : V(e * o, y + y2, x + c), way = row % 2 ? V(0, 0, e) : V(e, 0, 0);
      p.part(to(length / 2 + 0.02, 0, 0), row % 2 ? V(0.46, h, 0.04) : V(0.04, h, 0.46), color === BLUE ? PLATE : color);
      for (const a of [-1, 1]) for (const c of [-1, 1]) p.part(to(length / 2 + 0.02, a * 0.085, c * 0.13), V(0.062, 0.05, 0.062), INK, new THREE.Quaternion().setFromUnitVectors(UP, way), i, 'hole');   // empty holes: a beam in a stack is not bolted to anything
    }
  }
  // the stack twists and straightens, layer after layer
  p.live = (i, j, t, pos, quat) => {
    const row = Math.floor(i / 10);
    turn.setFromAxisAngle(UP, Math.sin(t * 0.55) * 0.55 * smooth(0, 1, row / 19));
    pos.applyQuaternion(turn); quat.premultiply(turn);
  };
  p.drop = 5;                                                    // beams come down from above
  return p;
}

const WALL = 20;                                                 // distance from the camera to the wall
function wall(aspect) {
  const p = new Picture({ yaw: 0, pitch: 0, mid: V(0, 3, 0), dist: WALL });
  const cols = aspect > 1 ? 20 : 10, rows = COUNT / cols, H = 2 * WALL * Math.tan(FOV / 2 * Math.PI / 180) * 1.12, W = H * aspect, w = W / cols, h = H / rows;
  for (let i = 0; i < COUNT; i++) {
    const c = i % cols, r = Math.floor(i / cols), x = (c + 0.5) * w - W / 2, y = 3 + (r + 0.5) * h - H / 2;
    for (let j = 0; j < 3; j++) p.box(i * 3 + j, V(x, y + (j - 1) * h / 3, 0), V(w, h / 3, 0.3), DEEP);
    p.late[i] = Math.hypot(x / W, (y - 3) / H) * 1.4;
  }
  p.live = (i, j, t, pos) => {                                   // tiles rise under the pointer and in slow swells
    const d = Math.hypot(pos.x - hand.x, pos.y - hand.y);
    pos.z += Math.exp(-d * d * 0.25) * 0.7 * hand.on + Math.sin(pos.x * 0.45 + t * 0.7) * Math.sin(pos.y * 0.6 - t * 0.5) * 0.16;
  };
  return p;
}
const hand = { x: 0, y: 0, on: 0 };

/* ---------- pinned screen ---------- */
function startFacts() {
  const root = document.getElementById('facts'), canvas = root.querySelector('canvas');
  const items = [...root.querySelectorAll('article')], final = items.pop(), marks = items.map((el) => el.querySelector('h2'));
  const pictures = [seed(), people(), structures(), halls(), steel(), wall(1.5)];
  const LAST = pictures.length - 1;
  let renderer, scene, camera, mesh, sun, floor, shared, crowd;
  const out = new Float32Array(COUNT), here = new Float32Array(COUNT);   // how far the fine parts of the two pictures are shown
  let W = 1, H = 1, narrow = false, place = null, speed = 0, last = 0, seen = false, loop = 0, blue = false;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

  function build() {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(FOV, 1, 1, 200);
    shared = { uFlat: { value: 0 }, uLine: { value: new THREE.Color('#0f2a44') }, uLineK: { value: 0.5 } };
    const material = new THREE.MeshLambertMaterial();
    material.defines = { USE_UV: '' };
    material.onBeforeCompile = (s) => {                          // thin drawn edges on every box
      Object.assign(s.uniforms, shared);
      s.fragmentShader = 'uniform float uFlat, uLineK;\nuniform vec3 uLine;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
        vec2 px = max(fwidth(vUv), vec2(1e-5)), side = min(vUv, 1.0 - vUv) / px;
        float room = clamp((min(1.0 / px.x, 1.0 / px.y) - 3.0) / 9.0, 0.0, 1.0);
        float drawn = (1.0 - smoothstep(0.5, 1.5, min(side.x, side.y))) * room * uLineK;
        outgoingLight = mix(mix(outgoingLight, diffuseColor.rgb, uFlat), uLine, drawn);
        #include <opaque_fragment>`);
    };
    mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, TOTAL);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.setColorAt(0, WHITE);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    sun = new THREE.DirectionalLight('#ffffff', 2.1);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0004; sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 70 });
    sun.position.set(-9, 24, 13);
    floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#17324f', opacity: 0.2 }));
    floor.position.y = -0.05;
    floor.receiveShadow = true;
    crowd = makeWorkers(COUNT);
    crowd.forEach((c, n) => { for (let k = 0; k * 4 + n < COUNT; k++) c.setColorAt(k, pictures[1].workers[k * 4 + n].color); scene.add(c); });
    const plain = new THREE.MeshLambertMaterial(), shapes = { box: mesh.geometry, bolt: boltShape(), hole: new THREE.CylinderGeometry(0.5, 0.5, 1, 14) };
    for (const p of pictures) {
      const kinds = {};
      for (const d of p.fine) (kinds[d.kind] ??= []).push(d);
      p.sets = Object.entries(kinds).map(([kind, list]) => {
        const set = new THREE.InstancedMesh(shapes[kind] || p.shapes[kind], kind === 'box' ? material : plain, list.length);
        list.forEach((d, k) => set.setColorAt(k, d.color));
        set.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        set.castShadow = kind !== 'bolt' && kind !== 'hole'; set.receiveShadow = true; set.frustumCulled = false; set.visible = false;
        scene.add(set);
        return { set, list, was: -1 };
      });
    }
    scene.add(mesh, floor, sun, sun.target, new THREE.HemisphereLight('#ffffff', '#dbe6f2', 2.0));
    resize();
  }

  function resize() {
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; narrow = W <= 820;
    pictures[LAST] = wall(W / H);
    if (!renderer) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, narrow ? 2 : 1.75));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
  }

  const tan = Math.tan(FOV / 2 * Math.PI / 180);
  const reach = (p) => p.dist || p.radius * H / 2 / ((narrow ? Math.min(W * 0.47, H * 0.23) : Math.min(H * 0.43, W * 0.27)) * tan);
  const pa = V(0, 0, 0), pb = V(0, 0, 0), sz = V(0, 0, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), mat = new THREE.Matrix4(), tint = new THREE.Color(), look = V(0, 0, 0);

  function finish(p, shown, t) {                                 // workers, plates and bolts of one picture
    let sum = 0;
    for (let i = 0; i < COUNT; i++) sum += shown[i];
    if (p.workers) crowd.forEach((c, n) => {
      c.visible = sum > 0;
      if (!sum) return;
      for (let k = 0; k * 4 + n < COUNT; k++) {
        const i = k * 4 + n, w = p.workers[i], s = Math.max(shown[i], 0.0001);
        pa.copy(w.pos); qa.copy(w.quat); p.live(i, 3, t, pa, qa);
        c.setMatrixAt(k, mat.compose(pa, qa, sz.set(s, s * w.tall / 0.98, s)));
      }
      c.instanceMatrix.needsUpdate = true;
    });
    for (const s of p.sets) {
      s.set.visible = sum > 0;
      if (!sum || (sum === s.was && !p.live)) continue;           // nothing has moved since the last time
      s.was = sum;
      s.list.forEach((d, k) => {
        const v = Math.max(shown[d.i], 0.0001);
        pa.copy(d.pos); qa.copy(d.quat);
        if (d.turn && v < 1) { pa.addScaledVector(d.way, (1 - v) * 0.35); qa.multiply(turn.setFromAxisAngle(UP, (1 - v) * -9)); }   // bolts are screwed in
        if (p.live) p.live(d.i, 1, t, pa, qa);
        s.set.setMatrixAt(k, mat.compose(pa, qa, sz.copy(d.size).multiplyScalar(v)));
      });
      s.set.instanceMatrix.needsUpdate = true;
    }
  }

  function paint(t) {
    const at = clamp(place + 1, 0, LAST), i0 = Math.min(LAST - 1, Math.floor(at)), m = at - i0, A = pictures[i0], B = pictures[i0 + 1];
    for (const p of pictures) if (p !== A && p !== B && p.sets) for (const s of p.sets) s.set.visible = false;
    for (let i = 0; i < COUNT; i++) {
      const late = 0.5 * (0.8 * B.late[i] + 0.2 * hash(i + 300)), z = smooth(late, late + 0.5, m), arch = Math.sin(z * Math.PI);
      out[i] = 1 - smooth(0, 0.12, z); here[i] = smooth(0.93, 1, z);
      const body = A.workers ? 1 - out[i] : B.workers ? 1 - here[i] : 1;   // the boxes make way for the worker
      for (let j = 0; j < PARTS; j++) {
        const k = i * PARTS + j;
        pa.copy(A.pos[k]); qa.copy(A.quat[k]); pb.copy(B.pos[k]); qb.copy(B.quat[k]);
        if (z < 1 && A.live) A.live(i, j, t, pa, qa);
        if (z > 0 && B.live) B.live(i, j, t, pb, qb);
        if (B.drop) pb.y += B.drop * (1 - z) * (1 - z);
        pa.lerp(pb, z); qa.slerp(qb, z);
        // on the way the three boxes of a piece part a little and swing out
        pa.y += arch * (0.7 + hash(i + 50) * 1.6);
        pa.x += arch * (hash(k + 70) - 0.5) * 1.6; pa.z += arch * (hash(k + 90) - 0.5) * 1.6;
        sz.lerpVectors(A.size[k], B.size[k], z).multiplyScalar(Math.max(body, 0.0001));
        mesh.setMatrixAt(k, mat.compose(pa, qa, sz));
        mesh.setColorAt(k, tint.lerpColors(A.color[k], B.color[k], z));
      }
    }
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    finish(A, out, t); if (B !== A) finish(B, here, t);
    if (!A.workers && !B.workers) for (const c of crowd) c.visible = false;

    const e = smooth(0, 1, m), end = i0 === LAST - 1 ? e : 0, free = 1 - end;
    const yaw = mix(A.yaw, B.yaw, e) + (Math.sin(e * Math.PI) * 0.35 + (calm ? 0 : Math.sin(t * 0.21) * 0.22) + pointer.sx * 0.35) * free;
    const pitch = mix(A.pitch, B.pitch, e) + pointer.sy * 0.14 * free, dist = mix(reach(A), reach(B), e);
    look.lerpVectors(A.mid, B.mid, e);
    camera.position.set(look.x + Math.sin(yaw) * Math.cos(pitch) * dist, look.y + Math.sin(pitch) * dist, look.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(look);
    camera.setViewOffset(W, H, narrow ? 0 : W * 0.21 * free, narrow ? H * 0.21 * free : 0, W, H);
    shared.uFlat.value = end * 0.6;
    shared.uLineK.value = mix(0.5, 0.055, end);
    shared.uLine.value.set('#0f2a44').lerp(WHITE, end);
    floor.material.opacity = 0.2 * free * smooth(0, 0.8, at);
    floor.visible = floor.material.opacity > 0.004;
    renderer.render(scene, camera);
  }

  function tick(ms) {
    loop = seen ? requestAnimationFrame(tick) : 0;
    const dt = Math.min(0.1, (ms - last) / 1000), vh = innerHeight;
    last = ms;
    let goal = root.getBoundingClientRect().top < -0.24 * vh ? 0 : -1;
    marks.forEach((el, i) => { if (i && el.getBoundingClientRect().top < vh * (narrow ? 0.95 : 0.82)) goal = i; });
    if (final.getBoundingClientRect().top < vh * 1.05) goal = LAST - 1;
    if (place === null) place = goal;
    const w = calm ? 14 : 3.6, x = place - goal, e = Math.exp(-w * dt), k = (speed + w * x) * dt;
    place = goal + (x + k) * e;
    speed = (speed - w * k) * e;
    if (Math.abs(place - goal) < 0.0008 && Math.abs(speed) < 0.002) { place = goal; speed = 0; }
    const soft = 1 - Math.exp(-4 * dt);
    pointer.sx += (pointer.x - pointer.sx) * soft; pointer.sy += (pointer.y - pointer.sy) * soft;
    const half = WALL * tan;
    hand.x += (pointer.x * 2 * half * W / H - hand.x) * soft * 1.6; hand.y += (3 - pointer.y * 2 * half - hand.y) * soft * 1.6;

    const last3 = LAST - 2;                                      // number of the fourth fact
    root.style.setProperty('--facts', 1 - smooth(last3 + 0.12, last3 + 0.5, place));
    root.style.setProperty('--final', smooth(last3 + 0.72, last3 + 0.96, place));
    if (narrow) for (const el of items) el.style.setProperty('--cut', `${(vh * 0.49 - el.getBoundingClientRect().top).toFixed(0)}px`);
    const now = place > last3 + 0.6;
    if (now !== blue) { blue = now; root.classList.toggle('blue', now); dispatchEvent(new Event('tone')); }

    canvas.style.visibility = place > -0.995 ? 'visible' : 'hidden';
    const began = performance.now();
    if (place > -0.995) paint(calm ? 0 : ms / 1000);
    window.__facts = { place, goal, paintMs: performance.now() - began };
  }

  if (!calm && matchMedia('(pointer: fine)').matches) addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; hand.on = 1; });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (!seen) return;
    if (!renderer) build();
    if (!loop) { last = performance.now(); loop = requestAnimationFrame(tick); }
  }, { rootMargin: '60% 0px' }).observe(root);
}

startFacts();
