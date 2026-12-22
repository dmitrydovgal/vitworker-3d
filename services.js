// Four services in one pinned screen: text on the left, a white line drawing on the right.
// Every drawing is a list of line segments made anew each frame. Between two services
// segment number i of one drawing travels to segment number i of the next one.
// Units are close to metres, y is up, each drawing sits around the origin.

const N = 2300;                                                // most segments one drawing may use
const STRIDE = 8;                                              // x y z  x y z  brightness  heat
const TAU = Math.PI * 2;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a + (b - a) * k;
const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mod = (a, n) => ((a % n) + n) % n;
const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- pen ---------- */
class Pen {
  constructor() { this.data = new Float32Array(N * STRIDE); this.n = 0; this.labels = []; }
  start() { this.n = 0; this.labels.length = 0; }
  line(a, b, light = 1, heat = 0) {
    if (this.n >= N) return;
    this.data.set([a[0], a[1], a[2], b[0], b[1], b[2], light, heat], this.n++ * STRIDE);
  }
  loop(pts, light, heat) { for (let i = 0; i < pts.length; i++) this.line(pts[i], pts[(i + 1) % pts.length], light, heat); }
  path(pts, light, heat) { for (let i = 1; i < pts.length; i++) this.line(pts[i - 1], pts[i], light, heat); }
  ring(c, u, v, ru, rv, n, light) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; p.push(add(add(c, u, Math.cos(a) * ru), v, Math.sin(a) * rv)); }
    this.loop(p, light);
    return p;
  }
  tube(a, b, ra, rb, n, light) {
    const [u, v] = basis(sub(b, a));
    const p = this.ring(a, u, v, ra, ra, n, light), q = this.ring(b, u, v, rb, rb, n, light);
    for (let i = 0; i < n; i++) this.line(p[i], q[i], light);
  }
  box(c, sx, sy, sz, light) {
    const p = (y) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [c[0] + x * sx / 2, c[1] + y * sy / 2, c[2] + z * sz / 2]);
    const a = p(-1), b = p(1);
    this.loop(a, light); this.loop(b, light);
    for (let i = 0; i < 4; i++) this.line(a[i], b[i], light);
  }
  // I section from a to b; "up" points across the flanges
  beam(a, b, up, h, w, light) {
    const d = norm(sub(b, a)), side = norm(cross(d, up)), y = cross(side, d);
    const f = h * 0.1, t = w * 0.05, H = h / 2, W = w / 2;
    const s = [[-W, H], [W, H], [W, H - f], [t, H - f], [t, f - H], [W, f - H], [W, -H], [-W, -H], [-W, f - H], [-t, f - H], [-t, H - f], [-W, H - f]];
    const at = (o) => s.map(([x, v]) => add(add(o, side, x), y, v));
    const p = at(a), q = at(b);
    this.loop(p, light); this.loop(q, light);
    for (const i of [0, 1, 3, 4, 6, 7, 9, 10]) this.line(p[i], q[i], light * (i === 3 || i === 4 || i > 8 ? 0.55 : 1));
  }
  label(p, text, light = 1, tone = 'white') { if (light > 0.02) this.labels.push({ p, text, light, tone }); }
}
function basis(d) {
  d = norm(d);
  const u = norm(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
  return [u, cross(d, u)];
}

/* ---------- 01 a hall that keeps growing: members fly in, lock, and travel away ---------- */
function structures(pen, t) {
  const COUNT = 7, STEP = 1.75, SPEED = 0.28, half = 2.6, eave = 0.75, ridge = 1.75, base = -1.7;
  const run = t * SPEED;
  for (let k = 0; k < COUNT; k++) {
    const s = mod(k + run, COUNT);                             // age of the frame, in bays
    const z = 4.6 - s * STEP, out = 1 - smooth(COUNT - 1.4, COUNT - 0.1, s);
    const no = Math.floor((k + run) / COUNT) * COUNT + COUNT - k;
    for (const m of [-1, 1]) {
      const c = 1 - smooth(m < 0 ? 0 : 0.18, m < 0 ? 0.95 : 1.13, s), r = 1 - smooth(m < 0 ? 0.75 : 0.95, m < 0 ? 1.7 : 1.9, s);
      const o = [m * c * 2.2, -c * 0.3, c * 1.6], lc = (1 - c) * out;
      pen.beam(add([m * half, base, z], o), add([m * half, eave, z], o), [1, 0, 0], 0.3, 0.26, lc);
      pen.box(add([m * half, base - 0.03, z], o), 0.5, 0.05, 0.42, lc * 0.7);
      const q = [m * r * 0.5, r * 2.2, r * 0.7], lr = (1 - r) * out;
      pen.beam(add([m * (half - 0.1), eave - 0.02, z], q), add([m * 0.02, ridge, z], q), [0, 1, 0], 0.28, 0.24, lr);
    }
    // purlins, wall rails and bracing run back to the younger frame
    const young = s - 1;
    for (let i = 0; i < 8; i++) {
      const g = smooth(1.55 + i * 0.07, 2.15 + i * 0.07, s), m = i % 2 ? 1 : -1, j = i >> 1;
      const u = j / 2.6, x = j < 3 ? m * mix(half, 0.12, u) : m * (half + 0.17), y = j < 3 ? mix(eave, ridge, u) + 0.18 : -0.45;
      const e = z + STEP * g;
      pen.line([x, y, z], [x, y, e], g * out * 0.8);
      pen.line([x, y + 0.11, z], [x, y + 0.11, e], g * out * 0.5);
    }
    const g = smooth(2.1, 2.9, s) * out;
    for (const m of [-1, 1]) {
      const x = m * (half + 0.02), a = [x, base + 0.1, z], b = [x, eave - 0.1, z + STEP], c = [x, eave - 0.1, z], d = [x, base + 0.1, z + STEP];
      const on = k % 3 === 1 ? 0.75 : 0;
      pen.line(a, mix3(a, b, g), g * on); pen.line(c, mix3(c, d, g), g * on);
    }
    pen.label([half + 0.25, eave + 0.25, z], `Frame ${String(mod(no, 1000)).padStart(3, '0')}`, smooth(1.7, 2.1, s) * (1 - smooth(3.0, 3.5, s)), 'warm');
    pen.label([-half, base - 0.25, z], 'Base plate', smooth(0.8, 1.1, young + 1) * (1 - smooth(1.8, 2.2, s)));
  }
  for (const m of [-1, 1]) pen.line([m * half, base - 0.06, 5.6], [m * half, base - 0.06, -7.5], 0.22);
}

/* ---------- 02 a beam slides under the torch, the seam grows behind it ---------- */
function welding(pen, t) {
  const SPEED = 0.42, X = 0.7, H = 0.95, W = 0.85, F = 0.12, T = 0.05, PARTS = 8, L = 4.6;
  const run = t * SPEED, joint = [X, -H + F, T];
  const edge = (x) => smooth(L, L - 1.6, Math.abs(x));
  const prof = [[H, W], [H, -W], [H - F, W], [H - F, -W], [H - F, T], [H - F, -T], [-H, W], [-H, -W], [-H + F, W], [-H + F, -W], [-H + F, -T]];
  prof.forEach(([y, z], j) => {
    for (let i = 0; i < PARTS; i++) {
      const a = mix(-L, L, i / PARTS), b = mix(-L, L, (i + 1) / PARTS);
      pen.line([a, y, z], [b, y, z], edge((a + b) / 2) * (j === 4 || j === 5 || j === 10 ? 0.45 : 0.9));
    }
  });
  // stiffeners behind the web and bolt holes in the flange show the travel
  for (let k = 0; k < 6; k++) {
    const x = L - mod(k * 1.533 + run, 9.2), e = edge(x) * 0.6, y = H - F, c = 0.16;
    for (const d of [-0.04, 0.04]) pen.loop([[x + d, y, -T - c], [x + d, y, -W + 0.06], [x + d, -y, -W + 0.06], [x + d, -y, -T - c], [x + d, -y + c, -T], [x + d, y - c, -T]], e);
    for (const z of [0.55, -0.55]) pen.ring([x + 0.76, H, z], [1, 0, 0], [0, 0, 1], 0.09, 0.09, 10, edge(x + 0.76) * 0.7);
  }
  // seam: scales behind the arc, a bare joint line in front of it
  const GAP = 0.062, SCALES = 80, shift = mod(run, GAP);
  for (let k = 0; k < SCALES; k++) {
    const x = X - shift - k * GAP, e = edge(x) * mix(1, 0.75, k / SCALES), r = 0.15, hot = 1 - clamp((X - x) / 1.1);
    const arc = [];
    for (let i = 0; i <= 3; i++) { const a = i / 3; arc.push([x + Math.sin(a * Math.PI) * -0.05, -H + F + r * (1 - a), T + r * a]); }
    pen.path(arc, e, hot);
  }
  pen.line([X, -H + F, T], [L, -H + F, T], 0.5);
  // torch
  const weave = Math.sin(t * 7) * 0.025, dir = norm([0.72, 0.85, 0.5]), tip = add(add(joint, dir, 0.2), [0, weave, -weave]);
  const at = (d) => add(tip, dir, d);
  pen.line(joint, at(0.06), 1, 0.6);
  pen.tube(at(0.05), at(0.42), 0.075, 0.11, 10, 1);
  pen.tube(at(0.42), at(0.5), 0.13, 0.13, 10, 0.8);
  const neck = [at(0.5), at(0.78), add(at(0.95), [0.1, -0.02, 0.04]), add(at(1.05), [0.32, -0.02, 0.1])];
  for (let i = 0; i < 3; i++) pen.tube(neck[i], neck[i + 1], 0.06, 0.06, 6, 0.8);
  const grip = add(neck[3], [0.75, 0.12, 0.22]);
  pen.tube(neck[3], grip, 0.11, 0.09, 8, 1);
  for (const s of [-1, 1]) {
    const hose = [];
    for (let i = 0; i <= 14; i++) { const u = i / 14; hose.push(add(grip, [u * 2.4, u * u * 2.6 + Math.sin(u * 5 + t * 0.8) * 0.06, 0.4 * u + s * 0.05])); }
    pen.path(hose, 0.7);
  }
  // arc light
  const flick = 0.65 + 0.35 * hash(Math.floor(t * 24));
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * TAU + Math.floor(t * 12) * 0.7, r = (0.16 + 0.34 * hash(i + Math.floor(t * 20) * 3)) * flick;
    const d = [Math.cos(a), Math.sin(a) * 0.72, Math.sin(a) * 0.4];
    pen.line(add(joint, d, 0.07), add(joint, d, 0.07 + r), 0.9 * flick, 1);
  }
  // sparks: short pieces of ballistic arcs
  for (let i = 0; i < 90; i++) {
    const life = 0.55 + hash(i) * 0.6, turn = t / life + hash(i + 50), age = (turn % 1) * life, id = i + Math.floor(turn) * 97;
    const a = hash(id) * TAU, v = 0.7 + hash(id + 1) * 1.9;
    const pos = (q) => [joint[0] + Math.cos(a) * v * q, Math.max(-H + F, joint[1] + (0.8 + hash(id + 2) * 2.1) * q - 3.2 * q * q), joint[2] + (0.25 + Math.abs(Math.sin(a))) * v * q];
    pen.line(pos(age), pos(Math.max(0, age - 0.045)), 1 - age / life, 1);
  }
  // smoke
  for (let j = 0; j < 4; j++) {
    const p = [];
    for (let i = 0; i <= 14; i++) { const u = i / 14; p.push([joint[0] - u * 0.5 + Math.sin(u * 7 - t * 1.6 + j * 1.7) * 0.2 * u, joint[1] + 0.3 + u * 2.6, joint[2] + 0.1 + Math.cos(u * 5 - t * 1.2 + j * 2.1) * 0.22 * u]); }
    for (let i = 1; i < p.length; i++) pen.line(p[i - 1], p[i], 0.3 * Math.sin(i / 15 * Math.PI));
  }
  pen.label(add(grip, [0.1, 0.28, 0]), 'MAG 135', 1, 'warm');
  pen.label([-0.75, -H - 0.3, W], 'Weld seam', 1);
}

/* ---------- 03 people walk through the gate and come out as a crew ---------- */
function knee(a, b, l1, l2, bend) {                            // two bones between two points
  const d = sub(b, a), dist = Math.min(len(d), l1 + l2 - 1e-3), u = norm(d);
  const x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const n = norm(sub(bend, u.map((v) => v * (u[0] * bend[0] + u[1] * bend[1] + u[2] * bend[2]))));
  return [add(add(a, u, x), n, y), add(a, u, dist)];
}
function person(pen, x, phase, light, ready) {                 // walks towards +x, feet at y = 0, 1.75 tall
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  const bob = Math.cos(phase * 2 * TAU) * 0.018, hip = 0.9 + bob;
  const swing = Math.sin(phase * TAU);
  for (const m of [-1, 1]) {
    const f = mod(phase + (m > 0 ? 0.5 : 0), 1);
    // a foot stands for the first half of its cycle and swings forward for the second
    const fx = f < 0.5 ? mix(0.36, -0.36, f * 2) : mix(-0.36, 0.36, smooth(0.5, 1, f)), fy = 0.09 + (f < 0.5 ? 0 : Math.sin((f - 0.5) * TAU) * 0.13);
    const h = [x, hip, m * 0.1], [k, a] = knee(h, [x + fx, fy, m * 0.1], 0.43, 0.43, X);
    pen.tube(h, k, 0.095, 0.065, 6, light);
    pen.tube(k, a, 0.062, 0.045, 6, light);
    const toe = f < 0.5 ? 0 : -Math.sin((f - 0.5) * TAU) * 0.05;
    pen.loop([add(a, [-0.07, -0.07, 0]), add(a, [0.2, -0.07 + toe, 0]), add(a, [0.19, -0.02 + toe, 0]), add(a, [0.04, 0.05, 0])], light);
    const sh = [x + 0.01, 1.42 + bob, m * 0.21], arm = swing * m * 0.24;
    const [e, w] = knee(sh, [x + 0.06 + arm, 0.95 + bob + Math.abs(arm) * 0.25, m * 0.25], 0.28, 0.26, [-1, -0.2, 0]);
    pen.tube(sh, e, 0.055, 0.045, 6, light);
    pen.tube(e, w, 0.043, 0.034, 6, light);
  }
  const body = [[0.9, 0.1, 0.16], [1.1, 0.1, 0.15], [1.32, 0.13, 0.19], [1.47, 0.08, 0.17], [1.52, 0.05, 0.06]];
  let prev = null;
  for (const [y, rx, rz] of body) {
    const p = pen.ring([x, y + bob, 0], X, Z, rx, rz, 10, light);
    if (prev) for (let i = 0; i < 10; i += 2) pen.line(prev[i], p[i], light * 0.8);
    prev = p;
  }
  const head = [x + 0.03, 1.65 + bob, 0];
  pen.ring(head, X, Y, 0.1, 0.125, 12, light); pen.ring(head, Z, Y, 0.082, 0.125, 12, light); pen.ring(head, X, Z, 0.1, 0.082, 12, light);
  // hard hat drops on
  const top = add(head, [0, 0.03 + (1 - ready) * 0.5, 0]), hat = light * ready;
  pen.ring(add(top, [0.02, 0, 0]), X, Z, 0.155, 0.12, 14, hat);
  for (const v of [X, Z]) {
    const p = [];
    for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; p.push(add(add(top, v, Math.cos(a) * 0.115), Y, Math.sin(a) * 0.125)); }
    pen.path(p, hat);
  }
}
const TRADES = ['Welder', 'Fitter', 'Locksmith', 'Painter', 'CNC operator'];
function outsourcing(pen, t) {
  const COUNT = 5, GAP = 1.55, SPAN = COUNT * GAP, STRIDE_LEN = 1.44, SPEED = 0.62, floor = -0.95, gate = -0.35;
  const from = pen.n;
  for (let k = 0; k < COUNT; k++) {
    const way = k * GAP + t * SPEED, x = mod(way, SPAN) - SPAN / 2;
    const light = smooth(-SPAN / 2, -SPAN / 2 + 0.9, x) * (1 - smooth(SPAN / 2 - 0.9, SPAN / 2, x));
    const ready = smooth(gate - 0.1, gate + 0.55, x);
    person(pen, x, way / STRIDE_LEN + k * 0.37, light * mix(0.62, 1, ready), ready);
    // corner marks close around a person who has passed the gate
    const o = 1 + (1 - ready) * 0.5, w = 0.42 * o, y0 = 0.95 - 1.02 * o, y1 = 0.95 + 1.02 * o, c = 0.13, on = light * ready;
    for (const [sx, y, sy] of [[-1, y0, 1], [1, y0, 1], [-1, y1, -1], [1, y1, -1]]) {
      const p = [x + sx * w, y, 0.3];
      pen.line(p, add(p, [-sx * c, 0, 0]), on); pen.line(p, add(p, [0, sy * c, 0]), on);
    }
    pen.label([x - w, floor + y1 + 0.13, 0.3], TRADES[k], on, 'warm');
  }
  for (let i = from; i < pen.n; i++) { pen.data[i * STRIDE + 1] += floor; pen.data[i * STRIDE + 4] += floor; }
  // the gate and the light curtain in it
  for (const d of [-0.12, 0.12]) for (const s of [0, 0.1]) {
    const x = gate + d, z = 0.75 + s, y = floor + 2.3 + s;
    pen.path([[x, floor, z], [x, y, z], [x, y, -z], [x, floor, -z]], 0.95);
  }
  for (const [y, z] of [[0, 0.85], [2.4, 0.85], [2.4, -0.85], [0, -0.85]]) pen.line([gate - 0.12, floor + y, z], [gate + 0.12, floor + y, z], 0.9);
  for (let i = 0; i < 9; i++) {
    const y = floor + 0.12 + mod(i * 0.24 + t * 0.35, 2.16);
    pen.line([gate, y, 0.75], [gate, y, -0.75], 0.32);
  }
  // the path under their feet runs with them
  for (const z of [-0.75, 0.75]) pen.line([-4.4, floor, z], [4.4, floor, z], 0.3);
  for (let i = 0; i < 16; i++) {
    const x = i * 0.55 - 4.1;
    pen.line([x, floor, 0.75], [x, floor, 0.88], 0.4);
  }
}

/* ---------- 04 a crane sets two beams, then takes them off again ---------- */
const TOP = 1.05, SLING = 0.62, GROUND = -1.75;
const LIFT = [                                                 // hook position over the working cycle
  [0.00, [0.3, 0.6, 2.7]], [0.06, [0.3, GROUND + 0.25 + SLING, 2.7]], [0.17, [0.3, 1.95 + SLING, 2.3]], [0.30, [0, 1.95 + SLING, -1.1]],
  [0.38, [0, TOP + SLING, -1.1]], [0.45, [0, TOP + SLING, -1.1]], [0.50, [0, 2.4, -0.6]], [0.58, [0.3, 0.6, 3.3]],
  [0.62, [0.3, GROUND + 0.25 + SLING, 3.3]], [0.73, [0.3, 1.95 + SLING, 2.8]], [0.82, [0, 1.95 + SLING, 1.1]], [0.89, [0, TOP + SLING, 1.1]],
  [0.95, [0, TOP + SLING, 1.1]], [1.00, [0.1, 2.5, 1.5]],
];
function hookAt(w) {
  let i = 0;
  while (i < LIFT.length - 2 && w > LIFT[i + 1][0]) i++;
  return mix3(LIFT[i][1], LIFT[i + 1][1], smooth(LIFT[i][0], LIFT[i + 1][0], w));
}
function assembly(pen, t) {
  const CYCLE = 30, c = mod(t / CYCLE + 0.04, 1), up = c < 0.5, w = clamp((up ? c * 2 : 2 - c * 2) * 1.08 - 0.04);
  const half = 1.75, deep = 1.1, hook = hookAt(w);
  for (const x of [-half, half]) for (const z of [-deep, deep]) {
    pen.beam([x, GROUND, z], [x, TOP - 0.14, z], [1, 0, 0], 0.28, 0.26, 1);
    pen.box([x, GROUND - 0.03, z], 0.5, 0.06, 0.46, 0.7);
    pen.box([x, TOP - 0.15, z], 0.36, 0.04, 0.32, 0.8);
  }
  for (const z of [-deep, deep]) pen.beam([-half + 0.15, -0.35, z], [half - 0.15, -0.35, z], [0, 1, 0], 0.24, 0.2, 0.85);
  for (const x of [-half, half]) pen.beam([x, -0.35, -deep + 0.15], [x, -0.35, deep - 0.15], [0, 1, 0], 0.24, 0.2, 0.85);
  // the two travelling beams: on the ground, on the hook, in place
  const beams = [[0.06, 0.45, -deep, 2.7], [0.62, 0.95, deep, 3.3]];
  let carry = 0;
  beams.forEach(([a, b, z, gz], i) => {
    const p = w < a ? [0.3, GROUND + 0.25, gz] : w > b ? [0, TOP, z] : add(hook, [0, -SLING, 0]);
    const on = w >= a - 0.012 && w <= b + 0.004 ? 1 : 0;
    const swing = on * Math.sin(t * 1.1) * 0.05 * smooth(a, a + 0.1, w) * (1 - smooth(b - 0.15, b - 0.08, w));
    const e = [half + 0.2, 0, swing * 3];
    pen.beam(add(p, e, -1), add(p, e), [0, 1, 0], 0.28, 0.24, 1);
    carry = Math.max(carry, on);
    const tight = smooth(b - 0.07, b - 0.005, w);              // bolts turn in from below the seat
    for (const s of [-1, 1]) for (const d of [-0.09, 0.09]) for (const q of [-0.08, 0.08]) {
      const o = [s * half + d, TOP - 0.2 - (1 - tight) * 0.55, z + q], turn = tight * 9, r = 0.042;
      const u = [Math.cos(turn), 0, Math.sin(turn)], v = [-u[2], 0, u[0]];
      pen.ring(o, u, v, r, r, 6, tight); pen.ring(add(o, [0, -0.045, 0]), u, v, r, r, 6, tight);
      pen.line(o, add(o, [0, 0.17, 0]), tight);
    }
    pen.label([half + 0.35, TOP + 0.1, z], 'Bolted', smooth(b - 0.02, b, w) * (1 - smooth(b + 0.06, b + 0.1, w)), 'warm');
  });
  // sling, hook, rope
  for (const x of [-0.95, 0.95]) for (const z of [-0.05, 0.05]) pen.line(add(hook, [0, 0, z]), add(hook, [x, 0.14 - SLING, z]), carry);
  pen.box(add(hook, [0, 0.17, 0]), 0.16, 0.2, 0.1, 1);
  const bend = [];
  for (let i = 0; i <= 8; i++) { const a = 1.9 - i / 8 * 4.6; bend.push(add(hook, [Math.cos(a) * 0.06, Math.sin(a) * 0.06, 0])); }
  pen.path(bend, 1);
  const tip = [hook[0], 3.15, hook[2]];
  for (const z of [-0.03, 0.03]) pen.line(add(hook, [0, 0.27, z]), add(tip, [0, 0, z]), 0.85);
  // mobile crane: telescopic boom follows the load
  const foot = [4.1, GROUND + 0.75, 1.1], at = (u) => mix3(foot, tip, u);
  const flat = norm([tip[0] - foot[0], 0, tip[2] - foot[2]]), side = [-flat[2], 0, flat[0]], lift = cross(side, norm(sub(tip, foot)));
  const cut = (o, r) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => add(add(o, side, a * r), lift, b * r * 1.25));
  for (const [a, b, r] of [[0, 0.46, 0.17], [0.38, 0.74, 0.13], [0.68, 1, 0.09]]) {
    const p = cut(at(a), r), q = cut(at(b), r);
    pen.loop(p, 0.9); pen.loop(q, 0.9);
    for (let i = 0; i < 4; i++) pen.line(p[i], q[i], 0.9);
  }
  for (const s of [-0.05, 0.05]) pen.line(add(foot, [flat[0] * 0.55, -0.25, flat[2] * 0.55]), add(at(0.3), side, s), 0.8);
  pen.box([4.4, GROUND + 0.42, 1.1], 2.3, 0.26, 0.8, 0.9);
  pen.box([5.1, GROUND + 0.86, 1.32], 0.62, 0.6, 0.36, 0.9);
  for (const x of [3.65, 4.4, 5.15]) for (const z of [0.68, 1.52]) pen.ring([x, GROUND + 0.22, z], [1, 0, 0], [0, 1, 0], 0.22, 0.22, 14, 0.9);
  // site grid and beam supports
  for (let i = 0; i < 7; i++) pen.line([-3.2 + i, GROUND - 0.06, -1.8], [-3.2 + i, GROUND - 0.06, 3.9], 0.15);
  for (const x of [-0.8, 1.4]) pen.box([x, GROUND + 0.03, 3], 0.14, 0.12, 1.1, 0.5);
  pen.label(add(hook, [0.2, 0.3, 0]), up ? 'Assembly' : 'Disassembly', smooth(0, 0.03, Math.min(c, Math.abs(c - 0.5), 1 - c)), 'warm');
}

/* yaw, pitch, distance, middle of the picture, how much of the panel the drawing may fill */
const SCENES = [
  { draw: structures, yaw: 0.62, pitch: 0.30, dist: 15, mid: [0, -0.1, 0.2], size: 2.35 },
  { draw: welding, yaw: 0.34, pitch: 0.42, dist: 9, mid: [0.55, -0.2, 0], size: 1.42 },
  { draw: outsourcing, yaw: 0.5, pitch: 0.16, dist: 9, mid: [0.1, 0.2, 0], size: 2.0 },
  { draw: assembly, yaw: 0.5, pitch: 0.34, dist: 13, mid: [1.25, 0.3, 0.8], size: 2.4 },
];

/* ---------- pinned section ---------- */
function startServices() {
  const root = document.getElementById('services');
  const panel = root.querySelector('.panel'), canvas = panel.querySelector('canvas'), ctx = canvas.getContext('2d');
  const items = [...root.querySelectorAll('.service')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pens = [new Pen(), new Pen()];
  const count = root.querySelector('.count');
  // letters light up as the text climbs the screen; readers get the plain sentence
  const letters = items.map((el) => {
    for (const t of el.querySelectorAll('h2,p')) {
      const plain = t.textContent;
      t.innerHTML = `<span class="sr">${plain}</span><span aria-hidden="true">${plain.split(' ').map((w) => `<b>${[...w].map((c) => `<i>${c}</i>`).join('')}</b>`).join(' ')}</span>`;
    }
    return { all: [...el.querySelectorAll('b i')], lit: 0 };
  });
  let W = 1, H = 1, ratio = 1, shown = -1, place = 0, speed = 0, last = 0, seen = false, loop = 0;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

  function shape() {                                           // rounded panel with a notch on the text side
    W = panel.clientWidth; H = panel.clientHeight;
    ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
    const wide = W > 520, n = wide ? 30 : 0, a = H * 0.09, b = H * 0.62, s = 46, r = 14, k = 9;
    panel.style.clipPath = wide
      ? `path("M${r} 0H${W - r}Q${W} 0 ${W} ${r}V${H - r}Q${W} ${H} ${W - r} ${H}H${r}Q0 ${H} 0 ${H - r}V${b + s + k}Q0 ${b + s} ${k * 0.55} ${b + s - k * 0.84}L${n - k * 0.55} ${b + k * 0.84}Q${n} ${b} ${n} ${b - k}V${a + s + k}Q${n} ${a + s} ${n - k * 0.55} ${a + s - k * 0.84}L${k * 0.55} ${a + k * 0.84}Q0 ${a} 0 ${a - k}V${r}Q0 0 ${r} 0Z")`
      : `inset(0 round ${r}px)`;
  }

  const LEVELS = 10, buckets = Array.from({ length: LEVELS * 2 }, () => []);
  const eye = { yaw: 0, pitch: 0, dist: 0, size: 0, mid: [0, 0, 0] };
  const out = new Float64Array(3);
  let cy, sy, cp, sp, zoom, ox, oy;
  function aim() {
    cy = Math.cos(eye.yaw); sy = Math.sin(eye.yaw); cp = Math.cos(eye.pitch); sp = Math.sin(eye.pitch);
    zoom = Math.min(W, H * 1.15) / 2 / eye.size * 0.62 * eye.dist; ox = W * 0.52; oy = H * 0.5;
  }
  function project(x, y, z) {
    x -= eye.mid[0]; y -= eye.mid[1]; z -= eye.mid[2];
    const u = x * cy - z * sy, q = x * sy + z * cy, d = eye.dist - (q * cp + y * sp), v = y * cp - q * sp;
    out[0] = ox + u / d * zoom; out[1] = oy - v / d * zoom; out[2] = d;
    return d > 0.4;
  }

  function dots() {                                            // sparse points of a square lattice
    const cell = 24, drift = -place * cell * 3;
    ctx.fillStyle = 'rgba(255,255,255,.72)';
    const top = Math.floor(-drift / cell);
    for (let j = top; j <= top + H / cell + 1; j++) for (let i = 0; i < W / cell; i++) {
      const h = hash(i * 13.7 + j * 71.3);
      if (h > 0.915) { const s = h > 0.97 ? 1.7 : 1.1; ctx.fillRect(i * cell + 12, j * cell + drift, s, s); }
    }
  }

  function text(list, k) {
    if (k <= 0.01) return;
    for (const l of list) {
      if (!project(...l.p)) continue;
      const room = W - 14 - out[0] - 10 - ctx.measureText(l.text.toUpperCase()).width;   // fade before the panel edge
      if (room <= 0) continue;
      ctx.globalAlpha = l.light * k * clamp(room / 30);
      ctx.fillStyle = l.tone === 'warm' ? '#ff9a62' : '#cfd9e2';
      ctx.fillRect(out[0], out[1] - 5, 3, 3);
      ctx.fillText(l.text.toUpperCase(), out[0] + 10, out[1]);
    }
    ctx.globalAlpha = 1;
  }

  function paint(t) {
    const i = Math.min(SCENES.length - 2, Math.floor(clamp(place, 0, SCENES.length - 1))), m = clamp(place - i);
    const [A, B] = pens, a = SCENES[i], b = SCENES[i + 1];
    A.start(); B.start();
    if (m < 0.999) a.draw(A, t);
    if (m > 0.001) b.draw(B, t);
    const e = smooth(0, 1, m);
    eye.yaw = mix(a.yaw, b.yaw, e) + Math.sin(e * Math.PI) * 0.5 + (calm ? 0 : Math.sin(t * 0.17) * 0.09) + pointer.sx * 0.22;
    eye.pitch = mix(a.pitch, b.pitch, e) + (calm ? 0 : Math.sin(t * 0.13 + 1) * 0.03) + pointer.sy * 0.12;
    eye.dist = mix(a.dist, b.dist, e); eye.size = mix(a.size, b.size, e); eye.mid = mix3(a.mid, b.mid, e);
    aim();

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, W, H);
    dots();
    for (const q of buckets) q.length = 0;
    const count = Math.max(A.n, B.n), p = A.data, q = B.data, v = new Float64Array(8);
    for (let k = 0; k < count; k++) {
      // a drawing with fewer lines lends its lines more than once, the copies are unlit
      const f = (A.n ? k % A.n : 0) * STRIDE, g = (B.n ? k % B.n : 0) * STRIDE;
      if (!B.n || m <= 0.001) for (let c = 0; c < 8; c++) v[c] = p[f + c];
      else if (!A.n) for (let c = 0; c < 8; c++) v[c] = q[g + c];
      else {
        const h = hash(k * 0.731), late = 0.42 * (0.65 * k / count + 0.35 * h), z = smooth(late, late + 0.58, m), arch = Math.sin(z * Math.PI);
        for (let c = 0; c < 6; c++) v[c] = mix(p[f + c], q[g + c], z);
        v[6] = mix(k < A.n ? p[f + 6] : 0, k < B.n ? q[g + 6] : 0, z) + arch * 0.12;
        v[7] = mix(p[f + 7], q[g + 7], z);
        // on the way a line shortens to a speck and swings around the middle
        const s = arch * 0.42;
        for (let c = 0; c < 3; c++) { const x = v[c], y = v[c + 3], o = (hash(k * 1.3 + c * 17) - 0.5) * arch * 1.5; v[c] = mix(x, y, s) + o; v[c + 3] = mix(y, x, s) + o; }
      }
      if (v[6] < 0.03 || !project(v[0], v[1], v[2])) continue;
      const x = out[0], y = out[1], d = out[2];
      if (!project(v[3], v[4], v[5])) continue;
      const depth = clamp(1.25 - ((d + out[2]) / 2 - eye.dist + 3) * 0.085, 0.25, 1);
      const level = Math.min(LEVELS - 1, Math.floor(clamp(v[6] * depth) * LEVELS));
      buckets[level + (v[7] > 0.35 ? LEVELS : 0)].push(x, y, out[0], out[1]);
    }
    ctx.lineWidth = W > 520 ? 1.15 : 0.9;
    ctx.lineCap = 'round';
    buckets.forEach((list, k) => {
      if (!list.length) return;
      ctx.strokeStyle = `rgba(${k >= LEVELS ? '255,196,150' : '232,240,248'},${((k % LEVELS) + 0.7) / LEVELS})`;
      ctx.beginPath();
      for (let c = 0; c < list.length; c += 4) { ctx.moveTo(list[c], list[c + 1]); ctx.lineTo(list[c + 2], list[c + 3]); }
      ctx.stroke();
    });
    ctx.font = `500 ${W > 520 ? 12 : 10}px "Geist Mono", monospace`;
    ctx.letterSpacing = '1.4px';
    text(A.labels, m > 0.001 ? 1 - m * 5 : 1);
    text(B.labels, m * 5 - 4);
  }

  function tick(ms) {
    loop = seen ? requestAnimationFrame(tick) : 0;
    const dt = Math.min(0.1, (ms - last) / 1000);
    last = ms;
    // the part of the screen where the text is read: all of it, or what is left under the drawing
    const from = matchMedia('(max-width: 820px)').matches ? panel.getBoundingClientRect().bottom : 0, line = from + (innerHeight - from) * 0.8;
    let goal = 0;
    items.forEach((el, i) => {
      const top = el.querySelector('h2').getBoundingClientRect().top, end = el.querySelector('p').getBoundingClientRect().bottom;
      const { all } = letters[i], lit = calm ? all.length : Math.round(clamp((line - top) / (end - top)) * all.length);
      if (top < line - (innerHeight - from) * 0.12) goal = i;
      for (let k = Math.min(lit, letters[i].lit); k < Math.max(lit, letters[i].lit); k++) all[k].classList.toggle('on', k < lit);
      letters[i].lit = lit;
    });
    if (goal !== shown) { shown = goal; count.style.setProperty('--n', goal); }
    // the drawing always finishes the change, however far the page was scrolled
    const w = calm ? 12 : 3.4, x = place - goal, e = Math.exp(-w * dt), k = (speed + w * x) * dt;
    place = goal + (x + k) * e;
    speed = (speed - w * k) * e;
    if (Math.abs(place - goal) < 0.0008 && Math.abs(speed) < 0.002) { place = goal; speed = 0; }
    pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-4 * dt));
    pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-4 * dt));
    const began = performance.now();
    paint(calm ? 8.5 : ms / 1000);
    window.__services = { place, goal, lines: Math.max(pens[0].n, pens[1].n), paintMs: performance.now() - began };
  }

  if (!calm && matchMedia('(pointer: fine)').matches) addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; });
  new ResizeObserver(shape).observe(panel);
  shape();
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && !loop) { last = performance.now(); loop = requestAnimationFrame(tick); }
  }, { rootMargin: '15%' }).observe(root);
}

startServices();
