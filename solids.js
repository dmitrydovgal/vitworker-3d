// Solid parts for the four drawings of services.js: a pen that puts parts down anew each frame,
// the shapes it knows, a walking worker and the renderer that turns one drawing into the next.
import * as THREE from 'three';
import { Body, PARTS as WORKER, partShape, boltShape } from './figures.js?v=59';

export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a, b, k) => a + (b - a) * k;
export const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mod = (a, n) => ((a % n) + n) % n;
export const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], NONE = [0, 0, 0, 1];

// quaternions as plain arrays
export const spin = (axis, a) => { const s = Math.sin(a / 2); return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(a / 2)]; };
export const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qrot = (q, v) => { const t = cross(q, v).map((n) => n * 2); return add(add(v, t, q[3]), cross(q, t)); };
function qbasis(x, y, z) {
  const t = x[0] + y[1] + z[2];
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; }
  if (x[0] > y[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; }
  if (y[1] > z[2]) { const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; }
  const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
}
// x along d, y as close to `up` as it gets
export function along(d, up = Y) {
  const x = norm(d); if (Math.abs(dot(x, up)) > 0.98) up = Math.abs(x[0]) > 0.9 ? Z : X;
  const z = norm(cross(x, up)); return qbasis(x, cross(z, x), z);
}
// y along d, z as close to `front` as it gets
function bone(d, front = Z) {
  const y = norm(d); if (Math.abs(dot(y, front)) > 0.98) front = Math.abs(y[1]) > 0.9 ? X : Y;
  const x = norm(cross(y, front)); return qbasis(x, y, cross(x, y));
}

/* colours as they look on the screen */
export const STEEL = [0.60, 0.66, 0.73], PALE = [0.80, 0.85, 0.90], PLATE = [0.38, 0.45, 0.54], BOLT = [0.88, 0.91, 0.95], BLUE = [0.16, 0.40, 0.76], DEEP = [0.10, 0.26, 0.52], INK = [0.13, 0.16, 0.21], STONE = [0.25, 0.28, 0.32], WOOD = [0.50, 0.42, 0.33], GLASS = [0.30, 0.46, 0.62], COPPER = [0.80, 0.56, 0.40];

/* ---------- pen ---------- */
const SIZE = 15;                                               // place 3, turn 4, size 3, colour 3, light, heat
export class Pen {
  constructor() { this.sets = {}; this.labels = []; this.sparks = []; this.puffs = []; this.glows = []; this.stack = []; this.start(); }
  start() { for (const k in this.sets) this.sets[k].n = 0; this.labels.length = this.sparks.length = this.puffs.length = this.glows.length = this.stack.length = 0; this.f = { p: [0, 0, 0], q: NONE, s: 1, light: 1 }; this.arc = 0; }
  // what is put down inside is moved, turned, scaled and dimmed together
  group(p, q, s, light, make) {
    if (this.f.light * light < 0.004) return;
    const f = this.f; this.stack.push(f);
    this.f = { p: add(f.p, qrot(f.q, p), f.s), q: qmul(f.q, q), s: f.s * s, light: f.light * light };
    make(); this.f = this.stack.pop();
  }
  put(kind, p, q, s, c, light = 1, heat = 0) {
    const f = this.f, l = light * f.light; if (l < 0.004) return;
    const set = (this.sets[kind] ||= { n: 0, a: new Float32Array(64 * SIZE) });
    if ((set.n + 1) * SIZE > set.a.length) { const a = new Float32Array(set.a.length * 2); a.set(set.a); set.a = a; }
    const a = set.a, i = set.n++ * SIZE; p = add(f.p, qrot(f.q, p), f.s); q = f.q === NONE ? q : qmul(f.q, q);
    a[i] = p[0]; a[i + 1] = p[1]; a[i + 2] = p[2]; a[i + 3] = q[0]; a[i + 4] = q[1]; a[i + 5] = q[2]; a[i + 6] = q[3];
    a[i + 7] = s[0] * f.s; a[i + 8] = s[1] * f.s; a[i + 9] = s[2] * f.s; a[i + 10] = c[0]; a[i + 11] = c[1]; a[i + 12] = c[2]; a[i + 13] = l; a[i + 14] = heat;
  }
  world(p) { return add(this.f.p, qrot(this.f.q, p), this.f.s); }
  box(c, s, col, light, q = NONE, heat) { this.put('box', c, q, s, col, light, heat); }
  // square bar from a to b, h along `up`, w across
  bar(a, b, h, w, col, light, up = Y, kind = 'box') { const d = sub(b, a); this.put(kind, mix3(a, b, 0.5), along(d, up), [len(d), h, w], col, light); }
  tube(a, b, d, col, light, heat, kind = 'tube') { const v = sub(b, a); this.put(kind, mix3(a, b, 0.5), along(v), [len(v), d, d], col, light, heat); }
  // round bar through many points, smooth at the bends
  hose(pts, d, col, light) { for (let i = 1; i < pts.length; i++) { this.tube(pts[i - 1], pts[i], d, col, light, 0, 'pipe'); if (i > 1) this.put('ball', pts[i - 1], NONE, [d, d, d], col, light); } }
  // I-beam: web and two flanges that touch
  beam(a, b, h, w, col, light, up = Y) {
    const d = sub(b, a), q = along(d, up), y = qrot(q, Y), m = mix3(a, b, 0.5), l = len(d), f = h * 0.095;
    this.put('box', m, q, [l, h - 2 * f, w * 0.11], col, light);
    for (const k of [-1, 1]) this.put('box', add(m, y, k * (h - f) / 2), q, [l, f, w], col, light);
  }
  // k from 0 to 1 screws the bolt in
  bolt(p, way, d, k = 1, light = 1) { if (k > 0.01) this.put('bolt', add(p, way, (1 - k) * d * 5), qmul(bone(way), spin(Y, (1 - k) * -14)), [d, d * 0.85, d], BOLT, smooth(0, 0.3, k) * light); }
  label(p, text, light = 1, tone = 'white') { light *= this.f.light; if (light > 0.02) this.labels.push({ p: this.world(p), text, light, tone }); }
}

/* ---------- shapes ---------- */
const tones = (g, of) => { const n = g.attributes.position.count, a = new Float32Array(n * 4), part = g.attributes.part; for (let i = 0; i < n; i++) { const c = of?.(part ? part.getX(i) : 0); if (c) a.set([...c, 1], i * 4); } g.setAttribute('tone', new THREE.Float32BufferAttribute(a, 4)); return g; };
const PARTS = { 1: null, 2: null, 4: [0.07, 0.09, 0.12], 5: [0.86, 0.91, 0.96] };
const shapes = {};
export const addShape = (kind, g, lined) => { g.userData.lined = lined; shapes[kind] = lined ? g : tones(g, (p) => PARTS[p]); };
// boxes whose corners are moved: [corners in the xy plane A0 B0 B1 A1, z from, z to]
function blocks(list) {
  const at = [], uv = [], idx = [];
  for (const [[A0, B0, B1, A1], z0, z1] of list) {
    const g = new THREE.BoxGeometry(1, 1, 1), p = g.attributes.position, n = at.length / 3;
    for (let i = 0; i < p.count; i++) { const e = p.getX(i) > 0, t = p.getY(i) > 0, c = e ? (t ? B1 : B0) : t ? A1 : A0; at.push(c[0], c[1], p.getZ(i) > 0 ? z1 : z0); uv.push(g.attributes.uv.getX(i), g.attributes.uv.getY(i)); }
    idx.push(...[...g.index.array].map((i) => i + n));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// I-section between two cut ends; the flanges run along A0-B0 and A1-B1, seen from the side, w across
export function cutBeam(A0, B0, B1, A1, f, w) {
  const at = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)], ha = f / Math.hypot(A1[0] - A0[0], A1[1] - A0[1]), hb = f / Math.hypot(B1[0] - B0[0], B1[1] - B0[1]);
  const a = at(A0, A1, ha), b = at(B0, B1, hb), c = at(B1, B0, hb), d = at(A1, A0, ha);
  return blocks([[[A0, B0, b, a], -w / 2, w / 2], [[a, b, c, d], -w * 0.055, w * 0.055], [[d, c, B1, A1], -w / 2, w / 2]]);
}
// flat plate with three or four straight sides, corners counter-clockwise
export const flat = (pts, t) => blocks([[pts.length === 4 ? pts : [pts[0], pts[1], pts[2], pts[2]], -t / 2, t / 2]]);
// profiled sheet, 1 long along x, 1 wide along z, ribs 0.035 high
function profiled(ribs = 6) {
  const at = [], uv = [], idx = [], pts = [];
  for (let i = 0; i < ribs; i++) for (const [u, y] of [[0, 0], [0.45, 0], [0.55, 0.035], [0.9, 0.035]]) pts.push([(i + u) / ribs - 0.5, y]);
  pts.push([0.5, 0]);
  for (let i = 1; i < pts.length; i++) { const n = at.length / 3, [a, y] = pts[i - 1], [b, v] = pts[i]; at.push(-0.5, y, a, 0.5, y, a, 0.5, v, b, -0.5, v, b); uv.push(0, 0, 1, 0, 1, 1, 0, 1); idx.push(n, n + 2, n + 1, n, n + 3, n + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const cyl = (r, seg = 28) => new THREE.CylinderGeometry(0.5 * r, 0.5, 1, seg, 1).rotateZ(-Math.PI / 2);
addShape('box', new THREE.BoxGeometry(1, 1, 1), true);
addShape('sheet', profiled(), true);
addShape('tube', cyl(1)); addShape('cone', cyl(0.68)); addShape('pipe', new THREE.CylinderGeometry(0.5, 0.5, 1, 16, 1, true).rotateZ(-Math.PI / 2));
addShape('ball', new THREE.SphereGeometry(0.5, 20, 14)); addShape('bolt', boltShape());
{ // hook of a crane, hangs from 0
  const b = new Body(), pts = [[0, 0.06, 0, 0.035], [0, -0.04, 0, 0.035]];
  for (let k = 0; k <= 14; k++) { const a = Math.PI / 2 - k / 14 * Math.PI * 1.45; pts.push([Math.cos(a) * 0.1 * (k ? 1 : 0.2), -0.17 + Math.sin(a) * 0.11, 0, 0.034 - k * 0.0012]); }
  b.tube(pts, 0, false, 12); addShape('hook', b.build());
}
{ // wheel: radius 1, width 1, axle along z; tyre dark, rim and nuts pale
  const b = new Body(), out = (rs, part, seg = 30) => b.tube(rs.map(([z, r]) => [0, 0, z, r]), part, false, seg);
  out([[-0.5, 0.62], [-0.49, 0.9], [-0.36, 1], [0.36, 1], [0.49, 0.9], [0.5, 0.62]], 4);
  for (const m of [-1, 1]) {
    const flip = (rs) => (m > 0 ? rs : [...rs].reverse());
    out(flip([[m * 0.3, 0.6], [m * 0.51, 0.62], [m * 0.52, 0.54]]), 0); out(flip([[m * 0.4, 0.3], [m * 0.6, 0.27], [m * 0.61, 0.12]]), 5, 16);
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; b.tube(flip([[Math.cos(a) * 0.42, Math.sin(a) * 0.42, m * 0.45, 0.045], [Math.cos(a) * 0.42, Math.sin(a) * 0.42, m * 0.6, 0.045]]), 4, false, 6); }
  }
  addShape('wheel', b.build());
}

/* ---------- worker, made of parts that bend; looks along +z, feet at 0, 1.8 tall with the helmet ---------- */
for (const name of WORKER) addShape(name, partShape(name));
export function knee(a, b, l1, l2, bend) {                       // two bones between two points
  const d = sub(b, a), dist = Math.min(len(d), l1 + l2 - 1e-3), u = norm(d);
  const x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const n = norm(sub(bend, u.map((v) => v * dot(u, bend))));
  return [add(add(a, u, x), n, y), add(a, u, dist)];
}
const SKIN = [[0.86, 0.68, 0.56], [0.80, 0.60, 0.46], [0.70, 0.50, 0.37], [0.90, 0.73, 0.62], [0.58, 0.40, 0.29], [0.84, 0.66, 0.52]];
// phase: number = walks, null = stands. hands: where the wrists are, [right, left], in the frame of the worker
export function person(pen, { p, yaw = 0, s = 1, light = 1, phase = null, ready = 1, jacket = BLUE, legs = INK, hat = PALE, skin = 0, hands, hold, look = 0, grip = 1 }) {
  pen.group(p, spin(Y, yaw), s, light, () => {
    const c = SKIN[skin % SKIN.length], walks = phase !== null, bob = walks ? Math.cos(phase * 2 * TAU) * 0.018 : 0, hip = 0.9 + bob, swing = walks ? Math.sin(phase * TAU) : 0, sway = walks ? Math.sin(phase * TAU) * 0.07 : 0;
    for (const [i, m] of [[0, -1], [1, 1]]) {
      // a foot stands for the first half of its cycle and swings forward for the second
      const f = walks ? mod(phase + (m > 0 ? 0.5 : 0), 1) : 0, down = f < 0.5, u = (f - 0.5) * 2;
      const fz = !walks ? (m > 0 ? 0.07 : -0.03) : down ? mix(0.36, -0.36, f * 2) : mix(-0.36, 0.36, smooth(0, 1, u)), lift = !walks || down ? 0 : Math.sin(u * Math.PI);
      const tip = !walks ? 0 : down ? smooth(0.36, 0.5, f) * 0.5 - (1 - smooth(0, 0.08, f)) * 0.25 : mix(0.5, -0.25, u);         // the heel leaves last, lands first
      const ankle = [m * (walks ? 0.085 : 0.11), 0.095 + lift * 0.12 + Math.max(0, tip) * 0.13, fz], h = [m * 0.085, hip, 0], [k, a] = knee(h, ankle, 0.43, 0.43, Z);
      pen.put('thigh', h, bone(sub(k, h)), [1, 1, 1], legs); pen.put('shin', k, bone(sub(a, k)), [1, 1, 1], legs); pen.put('boot', a, spin(X, tip), [1, 1, 1], legs);
    }
    pen.group([0, bob, 0], spin(Y, sway), 1, 1, () => {
      pen.put('hips', [0, 0, 0], NONE, [1, 1, 1], legs); pen.put('torso', [0, 0, 0], NONE, [1, 1, 1], jacket); pen.group([0, 0, 0], spin(Y, look - sway), 1, 1, () => {
        pen.put('head', [0, 0, 0], NONE, [1, 1, 1], c);
        pen.put('hat', [0, 1.692 + (1 - ready) * 0.5, 0], NONE, [1.02, 1.02, 1.02], hat, ready);
      });
      for (const [i, m] of [[0, -1], [1, 1]]) {
        const go = swing * m * 0.26, sh = [m * 0.176, 1.372, -0.004], goal = hands?.[i] || [m * 0.262, 0.9 + Math.abs(go) * 0.25, 0.05 + go], out = hands?.[i] ? [m * 0.8, -0.5, -0.35] : [m * 0.35, 0, -1];
        const [e, w] = knee(sh, goal, 0.3, 0.27, out), d = norm(sub(w, e));
        pen.put('upper', sh, bone(sub(e, sh)), [1, 1, 1], jacket); pen.put('elbow', e, NONE, [1, 1, 1], jacket); pen.put('fore', e, bone(d), [1, 1, 1], jacket); pen.put((hold?.[i] && grip > 0.5 ? 'grip' : 'hand') + (m < 0 ? 'L' : 'R'), w, bone(d, [-m, 0, 0.2]), [1, 1, 1], c);
        hold?.[i]?.(add(add(w, d, 0.072), [-m, 0, 0.2], 0.026), d);   // inside the closed fingers
      }
    });
  });
}

/* ---------- renderer ---------- */
const VERT = `
attribute vec3 paint; attribute vec2 lit; varying vec3 vN, vE, vAt, vC; varying vec2 vLit, vUv; varying vec4 vTone; varying float vDepth;
#ifndef LINED
attribute vec4 tone;
#endif
void main() {
  vec3 a = instanceMatrix[0].xyz, b = instanceMatrix[1].xyz, c = instanceMatrix[2].xyz;
  vN = a / dot(a, a) * normal.x + b / dot(b, b) * normal.y + c / dot(c, c) * normal.z;
  vec4 w = instanceMatrix * vec4(position, 1.0); vAt = w.xyz; vE = cameraPosition - w.xyz; vC = paint; vLit = lit; vUv = uv;
#ifdef LINED
  vTone = vec4(0.0);
#else
  vTone = tone;
#endif
  vec4 v = viewMatrix * w; vDepth = -v.z; gl_Position = projectionMatrix * v;
}`;
const FRAG = `
uniform float uDist; uniform vec4 uArc; uniform vec3 uEnds;
varying vec3 vN, vE, vAt, vC; varying vec2 vLit, vUv; varying vec4 vTone; varying float vDepth;
void main() {
  float alpha = vLit.x * (1.0 - smoothstep(uEnds.y, uEnds.z, abs(vAt.x - uEnds.x))); if (alpha < 0.01) discard;
  vec3 E = normalize(vE), N = normalize(vN); if (dot(N, E) < 0.0 && !gl_FrontFacing) N = -N;
  vec3 base = mix(vC, vTone.rgb, vTone.a), R = reflect(-E, N);
  float key = max(dot(N, normalize(vec3(-0.45, 0.8, 0.55))), 0.0), back = max(dot(N, normalize(vec3(0.7, 0.25, -0.75))), 0.0), sky = N.y * 0.5 + 0.5, face = clamp(dot(N, E), 0.0, 1.0);
  vec3 c = base * (0.13 + 0.62 * key + 0.17 * sky + 0.12 * face) + vec3(0.24, 0.32, 0.42) * back * 0.35;
  c += (smoothstep(0.25, 0.45, R.y) * (1.0 - smoothstep(0.6, 0.8, R.y)) * 0.10 + pow(max(dot(R, normalize(vec3(-0.45, 0.8, 0.55))), 0.0), 26.0) * 0.28) * mix(vec3(1.0), base, 0.4);
  vec3 toArc = uArc.xyz - vAt; float near2 = dot(toArc, toArc);
  c += (base + 0.12) * vec3(1.0, 0.74, 0.52) * uArc.w * 0.42 * (0.25 + 0.75 * max(dot(N, normalize(toArc)), 0.0)) / (0.35 + near2 * 2.6);
#ifdef LINED
  vec2 px = max(fwidth(vUv), vec2(1e-5)), side = min(vUv, 1.0 - vUv) / px; float room = clamp((min(1.0 / px.x, 1.0 / px.y) - 2.5) / 8.0, 0.0, 1.0);
  float line = (1.0 - smoothstep(0.6, 1.6, min(side.x, side.y))) * room;
#else
  float line = smoothstep(0.72, 0.98, 1.0 - face) * 0.55;
#endif
  c = mix(c, vec3(0.88, 0.93, 0.98), line * 0.62);
  c *= clamp(1.2 - (vDepth - uDist + 2.0) * 0.075, 0.2, 1.0);
  c = mix(c, mix(vec3(1.0, 0.42, 0.16), vec3(1.0, 0.93, 0.82), vLit.y), smoothstep(0.0, 0.7, vLit.y));
  gl_FragColor = vec4(c, alpha);
}`;
const PAIR = { box: 1, tube: 1 };                              // these fly into one another, the rest goes and comes
export class Solids {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: false });
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(30, 1, 0.3, 80); this.mesh = {};
    this.uniforms = { uDist: { value: 10 }, uArc: { value: new THREE.Vector4() }, uEnds: { value: new THREE.Vector3(0, 90, 99) } };
    const make = (defines) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.uniforms, defines, transparent: true, side: THREE.DoubleSide });
    this.lined = make({ LINED: 1 }); this.plain = make({});
  }
  size(W, H, ratio) { this.W = W; this.H = H; this.renderer.setPixelRatio(ratio); this.renderer.setSize(W, H, false); }
  // a mesh with space for n parts; those that come and go have one of their own, drawn over the solid ones
  room(kind, n, fades) {
    const key = fades ? kind + '~' : kind; let m = this.mesh[key]; if (m && m.instanceMatrix.count >= n) return m;
    const cap = Math.max(16, Math.ceil(n * 1.4)), src = shapes[kind], g = src.clone(); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (m) { this.scene.remove(m); m.geometry.dispose(); m.dispose(); }
    for (const [k, w] of [['paint', 3], ['lit', 2]]) { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * w), w); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
    m = this.mesh[key] = new THREE.InstancedMesh(g, src.userData.lined ? this.lined : this.plain, cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; m.frustumCulled = false; m.renderOrder = fades ? 1 : 0; this.scene.add(m); return m;
  }
  // m from 0 to 1 turns what pen A drew into what pen B drew
  draw(A, B, m, eye, arc, ends) {
    for (const k in this.mesh) this.mesh[k].count = 0;
    for (const kind of new Set([...Object.keys(A.sets), ...Object.keys(B.sets)])) {
      const a = m < 0.999 ? A.sets[kind] : null, b = m > 0.001 ? B.sets[kind] : null, na = a?.n || 0, nb = b?.n || 0, pair = PAIR[kind], total = pair ? Math.max(na, nb) : na + nb; if (!total) continue;
      const full = this.room(kind, total), thin = this.room(kind, total, true);
      for (let i = 0; i < total; i++) {
        let p = null, q = null; if (pair) { if (i < na) p = i * SIZE; if (i < nb) q = i * SIZE; } else if (i < na) p = i * SIZE; else q = (i - na) * SIZE;
        const h = hash(i * 0.731), late = 0.42 * (0.6 * i / total + 0.4 * h), z = pair ? smooth(late, late + 0.58, m) : m; if (m <= 0.001) q = null; if (m >= 0.999) p = null;
        const out = p !== null && q === null, one = p === null || q === null, f = p === null ? b.a : a.a, g = q === null ? a.a : b.a, j = p === null ? q : p, k = q === null ? p : q;
        const grow = !one || m <= 0.001 || m >= 0.999 ? 1 : pair ? (out ? 1 - z : z) : 1, seen = pair || !one || m <= 0.001 || m >= 0.999 ? 1 : out ? 1 - smooth(0, 0.3, m) : smooth(0.68, 1, m), arch = pair && m > 0.001 && m < 0.999 ? Math.sin(z * Math.PI) : 0, w = one ? 0 : z;
        let qx = g[k + 3], qy = g[k + 4], qz = g[k + 5], qw = g[k + 6]; const sg = f[j + 3] * qx + f[j + 4] * qy + f[j + 5] * qz + f[j + 6] * qw < 0 ? -1 : 1;
        qx = mix(f[j + 3], qx * sg, w); qy = mix(f[j + 4], qy * sg, w); qz = mix(f[j + 5], qz * sg, w); qw = mix(f[j + 6], qw * sg, w); const l = 1 / (Math.hypot(qx, qy, qz, qw) || 1); qx *= l; qy *= l; qz *= l; qw *= l;
        const sx = mix(f[j + 7], g[k + 7], w) * grow * (1 - arch * 0.35), sy = mix(f[j + 8], g[k + 8], w) * grow, sz = mix(f[j + 9], g[k + 9], w) * grow, light = mix(f[j + 13], g[k + 13], w) * Math.min(1, grow * 1.6) * seen, mesh = light < 0.995 ? thin : full, M = mesh.instanceMatrix.array, P = mesh.geometry.attributes.paint.array, L = mesh.geometry.attributes.lit.array, n = mesh.count++, o = n * 16, x2 = qx + qx, y2 = qy + qy, z2 = qz + qz, xx = qx * x2, xy = qx * y2, xz = qx * z2, yy = qy * y2, yz = qy * z2, zz = qz * z2, wx = qw * x2, wy = qw * y2, wz = qw * z2;
        M[o] = (1 - yy - zz) * sx; M[o + 1] = (xy + wz) * sx; M[o + 2] = (xz - wy) * sx; M[o + 3] = 0; M[o + 4] = (xy - wz) * sy; M[o + 5] = (1 - xx - zz) * sy; M[o + 6] = (yz + wx) * sy; M[o + 7] = 0; M[o + 8] = (xz + wy) * sz; M[o + 9] = (yz - wx) * sz; M[o + 10] = (1 - xx - yy) * sz; M[o + 11] = 0; M[o + 15] = 1;
        for (let c = 0; c < 3; c++) { M[o + 12 + c] = mix(f[j + c], g[k + c], w) + (hash(i * 1.3 + c * 17) - 0.5) * arch * 1.5; P[n * 3 + c] = mix(f[j + 10 + c], g[k + 10 + c], w); }
        L[n * 2] = light; L[n * 2 + 1] = mix(f[j + 14], g[k + 14], w);
      }
      for (const mesh of [full, thin]) if (mesh.count) for (const at of [mesh.instanceMatrix, mesh.geometry.attributes.paint, mesh.geometry.attributes.lit]) { at.clearUpdateRanges(); at.addUpdateRange(0, mesh.count * at.itemSize); at.needsUpdate = true; }
    }
    const { W, H, camera: c } = this, cp = Math.cos(eye.pitch), t = eye.mid;
    c.fov = 2 * Math.atan(H / 2 / eye.zoom) * 180 / Math.PI; c.aspect = W / H; c.near = 0.3; c.far = eye.dist + 40; c.setViewOffset(W, H, W / 2 - eye.ox, H / 2 - eye.oy, W, H);
    c.position.set(t[0] + Math.sin(eye.yaw) * cp * eye.dist, t[1] + Math.sin(eye.pitch) * eye.dist, t[2] + Math.cos(eye.yaw) * cp * eye.dist); c.lookAt(t[0], t[1], t[2]);
    this.uniforms.uDist.value = eye.dist; this.uniforms.uArc.value.set(...arc); this.uniforms.uEnds.value.set(...ends);
    this.renderer.render(this.scene, c);
  }
}
