// About us: the name welded out of beams, the history of the halls to scale, the two halls with their cranes.
import { Picture, Stage, loop, story, picker, V, X, Y, Z, hash, turn, calm, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=43';

/* ---------- the name ---------- */
// strokes of every letter in a frame three units high
const FONT = {
  V: [1.7, [0, 3, 0.85, 0], [1.7, 3, 0.85, 0]], I: [0.3, [0.15, 0, 0.15, 3]], T: [1.6, [0, 2.8, 1.6, 2.8], [0.8, 0, 0.8, 2.6]],
  W: [2.5, [0, 3, 0.62, 0], [0.62, 0, 1.25, 2.3], [1.25, 2.3, 1.88, 0], [1.88, 0, 2.5, 3]], O: [1.6, [0.2, 0, 0.2, 3], [1.4, 0, 1.4, 3], [0.4, 2.8, 1.2, 2.8], [0.4, 0.2, 1.2, 0.2]],
  R: [1.55, [0.2, 0, 0.2, 3], [0.4, 2.8, 1.4, 2.8], [1.35, 2.6, 1.35, 1.6], [0.4, 1.4, 1.4, 1.4], [0.75, 1.2, 1.4, 0]], K: [1.6, [0.2, 0, 0.2, 3], [0.4, 1.35, 1.5, 3], [0.75, 1.75, 1.55, 0]],
  E: [1.4, [0.2, 0, 0.2, 3], [0.4, 2.8, 1.4, 2.8], [0.4, 1.5, 1.25, 1.5], [0.4, 0.2, 1.4, 0.2]],
};
const wide = (word) => [...word].reduce((s, c) => s + FONT[c][0] + 0.5, -0.5);
function write(p, word, y, z = 0) {
  let x = -wide(word) / 2; const ends = [];
  [...word].forEach((c, i) => {
    const [w, ...strokes] = FONT[c];
    strokes.forEach(([a, b, d, e], k) => { const o = z + (k % 2) * 0.012; p.beam(V(x + a, y + b, o), V(x + d, y + e, o), 0.62, 0.4, i % 3 === 1 ? SKY : i % 3 ? DEEP : BLUE, { late: i / word.length * 0.8 + k * 0.04 }, Z); });
    ends.push(x + w / 2); x += w + 0.5;
  });
  return ends;
}
function name(narrow) {
  const rows = narrow ? [['VIT', 3.85], ['WORKER', 0.12]] : [['VITWORKER', 0.12]], long = wide(narrow ? 'WORKER' : 'VITWORKER');
  const p = new Picture({ yaw: narrow ? -0.3 : -0.26, pitch: 0.13, mid: V(0, narrow ? 3 : 1.5, 0), radius: long / 2 + 0.4, push: 0.7 });
  for (const [word, y] of rows) { const l = wide(word) + (y > 1 ? 3 : 1.2); p.beam(V(-l / 2, y - 0.14, 0), V(l / 2, y - 0.14, 0), 0.26, 0.9, INK, { late: 0.05 }); if (y > 1) for (const m of [-1, 1]) p.beam(V(m * (l / 2 - 0.2), 0, 0), V(m * (l / 2 - 0.2), y - 0.28, 0), 0.3, 0.3, INK, { late: 0.02 }, X); write(p, word, y); }
  const e = long / 2;
  p.person(-e + 0.4, 1.7, 2.7, BLUE, { mask: true, hands: [[-0.1, 1.25, 0.6], [0.2, 1.2, 0.5]] }); p.sparks(V(-e + 0.72, 1.05, 0.5), 12, 0.9, 1);
  p.person(e * 0.3, 2, 2.4, SKY, { hands: [[-0.5, 1.9, 0.1], [0.3, 0.82, 0.05]] }); p.person(e - 0.6, 1.8, 3.4, WHITE, { hands: [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]] }).put(0, 1.12, 0.4, 0.36, 0.03, 0.28, SKY);
  if (!narrow) { p.person(-e * 0.42, 1.6, 2.9, DEEP, { mask: true, hands: [[-0.1, 1.25, 0.6], [0.2, 1.2, 0.5]] }); p.sparks(V(-e * 0.42 + 0.1, 1.2, 0.45), 12, 0.9, 6); }
  return p;
}
{
  const root = document.getElementById('about-hero'); let stage, A, B, m = calm ? 1 : 0;
  loop(root, (t, dt) => { m = Math.min(1, m + dt / 2.8); stage.draw(A, B, m, t, dt, { spread: 0.7, fly: 0 }); }, () => {
    B = name(innerWidth <= 820); A = new Picture({ yaw: B.yaw + 0.5, pitch: 0.3, mid: B.mid, radius: B.radius * 1.15 });
    B.items.forEach((e, i) => A.items.push({ ...e, live: null, p: e.p.clone().add(V((hash(i) - 0.5) * 9, 6 + hash(i + 9) * 7, (hash(i + 5) - 0.5) * 10)), q: turn(V(hash(i + 1) - 0.5, hash(i + 2), 0.3).normalize(), hash(i + 4) * 3), s: e.s.clone().multiplyScalar(e.live ? 0.001 : 1) }));
    stage = new Stage(root.querySelector('canvas'), [A, B], { wide: { w: 0.4, h: 0.8, x: 0, y: -0.1 }, tall: { w: 0.43, h: 0.3, x: 0, y: -0.13 } });
  });
}

/* ---------- history: one floor tile is 20 m², one beam is a ton a month, a unit is four metres ---------- */
const TILES = 140, TONS = 200;
const pad = (p, n) => { while (p.items.length < n) p.items.push(null); };
// a hall seen through its frame; x0, z0 is its middle
function hall(p, x0, z0, w, l, h, frames, col, { crane = 1, load = STEEL, k = 1 } = {}) {
  const at = (f) => z0 - l / 2 + l * f / (frames - 1), s = 0.26 * k;
  for (let f = 0; f < frames; f++) for (const m of [-1, 1]) { p.beam(V(x0 + m * w / 2, 0, at(f)), V(x0 + m * w / 2, h, at(f)), s, s * 0.85, col, {}, X); p.beam(V(x0 + m * w / 2, h, at(f)), V(x0, h + w * 0.11, at(f)), s, s * 0.8, col); }
  for (let f = 1; f < frames; f++) { for (const u of [-1, -0.5, 0, 0.5, 1]) p.bar(V(x0 + u * w / 2, h + (1 - Math.abs(u)) * w * 0.11 + s * 0.6, at(f - 1)), V(x0 + u * w / 2, h + (1 - Math.abs(u)) * w * 0.11 + s * 0.6, at(f)), 0.09 * k, STEEL); for (let r = 0; r < 2; r++) p.box(x0 - w / 2 - s * 0.7, h * (0.25 + r * 0.5), (at(f - 1) + at(f)) / 2, 0.06, h * 0.48, l / (frames - 1) * 0.97, r ? col : WHITE); }
  for (const m of [-1, 1]) p.bar(V(x0 + m * (w / 2 - s), h * 0.8, z0 - l / 2), V(x0 + m * (w / 2 - s), h * 0.8, z0 + l / 2), 0.13 * k, INK);
  for (let c = 0; c < crane; c++) gantry(p, x0, w - s * 2, h * 0.8, z0 + (crane > 1 ? (c - 0.5) * l * 0.45 : -l * 0.12), l * (crane > 1 ? 0.1 : 0.22), c * 2.4, h * 0.42, load, k);
}
// overhead crane; it rides along the hall together with what hangs on it
function gantry(p, x0, w, y, z, ride, phase, drop, load, k = 1, thing) {
  const from = p.items.length, tx = x0 + w * (phase ? -0.12 : 0.14);
  for (const m of [-1, 1]) p.bar(V(x0 - w / 2, y + 0.2 * k, z + m * 0.28 * k), V(x0 + w / 2, y + 0.2 * k, z + m * 0.28 * k), 0.17 * k, SKY, {}, 0.3 * k); for (const m of [-1, 1]) p.box(x0 + m * w / 2, y + 0.16 * k, z, 0.24 * k, 0.24 * k, 1.1 * k, INK);
  p.box(tx, y + 0.42 * k, z, 0.6 * k, 0.26 * k, 0.7 * k, INK); p.bar(V(tx, y + 0.3 * k, z), V(tx, drop + 0.7 * k, z), 0.05 * k, INK); p.box(tx, drop + 0.6 * k, z, 0.2 * k, 0.24 * k, 0.2 * k, INK);
  for (const m of [-1, 1]) p.bar(V(tx, drop + 0.55 * k, z), V(tx, drop + 0.12 * k, z + m * 0.9 * k), 0.035 * k, INK);
  if (thing) thing(tx, drop, z); else p.beam(V(tx, drop, z - 1.5 * k), V(tx, drop, z + 1.5 * k), 0.3 * k, 0.26 * k, load);
  for (let i = from; i < p.items.length; i++) p.items[i].live = (a, _, t) => { a.z += Math.sin(t * 0.32 + phase) * ride; };
}
// floors come first, then beams, so that they stay the same things from year to year
function year(view, floors, tons, build) {
  const p = new Picture({ push: 0.3, ...view });
  let n = 0; for (const [x0, z0, nx, nz] of floors) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) p.box(x0 + (i + 0.5 - nx / 2), 0.03, z0 + (j + 0.5 - nz / 2) * 1.25, 0.95, 0.06, 1.2, n > 99 ? ((i + j) % 2 ? SKY : PALE) : (i + j) % 2 ? PALE : WHITE, { push: 0, late: (n++ % 100) / 100 });
  pad(p, TILES);
  for (let i = 0; i < TONS; i++) { const q = tons(i); if (q) p.beam(V(q[0], q[1], q[2] - 0.75), V(q[0], q[1], q[2] + 0.75), 0.17, 0.15, i < 50 ? BLUE : i < 100 ? DEEP : i % 2 ? BLUE : SKY, { late: 0.25 + i / TONS * 0.6 }); else pad(p, p.items.length + 3); }
  build(p); return p;
}
const stack = (x, z, across) => (i) => [x + (i % across) * 0.22, 0.17 + Math.floor(i / across) * 0.19, z];
function start() {
  return year({ yaw: 0.6, pitch: 0.3, mid: V(0, 0.9, 0), radius: 3.7 }, [], () => null, (p) => {
    for (let i = 0; i < 7; i++) { p.box(-2.6 + i * 5.2 / 6, 0.006, 0, 0.02, 0.012, 4.6, SKY, { push: 0 }); p.box(0, 0.006, -2.3 + i * 4.6 / 6, 5.2, 0.012, 0.02, SKY, { push: 0 }); }
    for (const x of [-2.6, 2.6]) for (const z of [-2.3, 2.3]) { p.box(x, 0.35, z, 0.08, 0.7, 0.08, INK); p.box(x, 0.74, z, 0.16, 0.12, 0.16, BLUE); }
    for (const z of [-2.3, 2.3]) p.bar(V(-2.6, 0.6, z), V(2.6, 0.6, z), 0.025, BLUE); for (const x of [-2.6, 2.6]) p.bar(V(x, 0.6, -2.3), V(x, 0.6, 2.3), 0.025, BLUE);
    p.box(0, 0.86, 0, 1.9, 0.08, 1.05, WHITE); for (const a of [-0.8, 0.8]) for (const b of [-0.4, 0.4]) p.box(a, 0.41, b, 0.08, 0.82, 0.08, INK); p.box(-0.1, 0.92, 0, 1.2, 0.02, 0.75, SKY); for (let k = 0; k < 4; k++) p.box(-0.1, 0.935, -0.24 + k * 0.16, 0.9 - k * 0.12, 0.01, 0.03, WHITE);
    p.person(-0.5, 0.98, Math.PI, BLUE, { hands: [[-0.2, 1.05, 0.5], [0.2, 1.02, 0.5]] }); p.person(0.5, -0.98, 0, DEEP, { hands: [[-0.2, 1.05, 0.5], [0.2, 1.02, 0.5]] }); p.person(1.45, 0.15, -1.6, SKY, { hands: [[-0.3, 0.82, 0.05], [0.12, 1.08, 0.42]] });
  });
}
{
  const root = document.getElementById('history'); let stage, list;
  story(root, (at, t, dt) => { const i = Math.min(list.length - 2, Math.floor(at)); stage.draw(list[i], list[i + 1], at - i, t, dt, { spread: 0.6 }); }, () => {
    const small = [[0, 0, 6, 5]], big = [[0, 0, 10, 10]], both = [[-3.6, 0, 10, 10], [5.6, -1.25, 5, 8]];
    list = [start(),
      year({ yaw: 0.62, pitch: 0.36, mid: V(0, 1.2, 0), radius: 4.8 }, small, () => null, (p) => { hall(p, 0, 0, 6, 6.25, 2, 4, BLUE); }),
      year({ yaw: 0.74, pitch: 0.36, mid: V(0, 1.2, 0), radius: 4.9 }, small, (i) => i < 50 && stack(-2.2 + (i > 24 ? 2.6 : 0), 1.7, 5)(i % 25), (p) => { hall(p, 0, 0, 6, 6.25, 2, 4, BLUE); }),
      year({ yaw: 0.62, pitch: 0.38, mid: V(0, 1.3, 0), radius: 8 }, big, (i) => i < 100 && stack(-4 + Math.floor(i / 25) * 2, i < 50 ? 4 : 1.6, 5)(i % 25), (p) => { hall(p, 0, 0, 10, 12.5, 2.4, 6, BLUE); }),
      year({ yaw: 0.5, pitch: 0.4, mid: V(0.2, 1.3, 0), radius: 11 }, both, (i) => (i < 120 ? stack(-7.6 + Math.floor(i / 30) * 2, i < 60 ? 4 : 1.6, 6)(i % 30) : stack(3.6 + (Math.floor((i - 120) / 20) % 2) * 2, i < 160 ? 2.4 : 0.2, 5)((i - 120) % 20)), (p) => { hall(p, -3.6, 0, 10, 12.5, 2.4, 6, BLUE); hall(p, 5.6, -1.25, 5, 10, 2.1, 5, DEEP, { crane: 2, load: WHITE }); })];
    stage = new Stage(root.querySelector('canvas'), list, { wide: { w: 0.29, h: 0.46, x: -0.21, y: 0.02 }, tall: { w: 0.47, h: 0.21, x: 0, y: -0.23 } });
  });
}

/* ---------- the two halls ---------- */
const slab = (p, w, l) => { for (let i = 0; i < w; i++) for (let j = 0; j < l; j++) p.box(i - w / 2 + 0.5, -0.03, j - l / 2 + 0.5, 0.97, 0.06, 0.97, (i + j) % 2 ? DEEP : INK, { push: 0 }); };
const bench = (p, x, z, f, seed, c = BLUE) => { p.box(x, 0.84, z, 1.8, 0.1, 0.9, STEEL); for (const a of [-0.75, 0.75]) p.box(x + a, 0.4, z, 0.1, 0.8, 0.7, INK); const s = Math.sign(Math.cos(f)); p.person(x - 0.3, z - s * 0.85, f, c, { mask: true, hands: [[-0.1, 1.2, 0.5], [0.2, 1.2, 0.5]] }); p.sparks(V(x - 0.2, 1.08, z - s * 0.12), 10, 0.8, seed); };
function first() {
  const p = new Picture({ yaw: 0.62, pitch: 0.3, mid: V(0, 1.5, 0), radius: 6.4, push: 0.3 }); slab(p, 8, 10); hall(p, 0, 0, 8, 10, 3.4, 5, BLUE, { k: 1.1 });
  for (let i = 0; i < 12; i++) p.beam(V(-3 + (i % 4) * 0.4, 0.2 + Math.floor(i / 4) * 0.32, 0.6), V(-3 + (i % 4) * 0.4, 0.2 + Math.floor(i / 4) * 0.32, 4.4), 0.3, 0.26, i % 3 ? BLUE : SKY);
  bench(p, 1.9, 2.6, Math.PI, 1); bench(p, 1.9, -1.2, Math.PI, 5, SKY); p.beam(V(1.2, 1.06, 2.6), V(2.6, 1.06, 2.6), 0.3, 0.26, BLUE); p.person(-0.4, 3.6, 0.6, DEEP); return p;
}
function heavy() {
  const p = new Picture({ yaw: 0.72, pitch: 0.12, mid: V(0, 2.4, 0), radius: 4.5, push: 0.4 });
  for (const m of [-1, 1]) { for (const z of [-2.8, 0, 2.8]) { p.beam(V(m * 3.6, 0, z), V(m * 3.6, 4, z), 0.36, 0.3, BLUE, {}, X); p.box(m * 3.6, 0.04, z, 0.6, 0.08, 0.6, STEEL); } p.beam(V(m * 3.5, 4.1, -3.4), V(m * 3.5, 4.1, 3.4), 0.36, 0.3, DEEP); }
  gantry(p, 0, 7, 4.3, 0, 1.1, 0, 1.9, BLUE, 1.35, (x, y, z) => { for (const m of [-1, 1]) p.beam(V(x - 1.7, y, z + m * 0.55), V(x + 1.7, y, z + m * 0.55), 0.5, 0.4, m > 0 ? BLUE : SKY); for (let k = 0; k < 5; k++) p.beam(V(x - 1.6 + k * 0.8, y, z - 0.45), V(x - 1.6 + k * 0.8, y, z + 0.45), 0.3, 0.24, WHITE); });
  p.person(-2.2, 2.2, 1.6, SKY, { hands: [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]] }).put(0, 1.1, 0.42, 0.14, 0.3, 0.1, WHITE); p.person(2.5, 2.4, -0.8, BLUE, { hands: [[-0.5, 1.9, 0.1], [0.3, 0.82, 0.05]] }); return p;
}
function vessel(p, x, z, R, rows, y0 = 0.7) { const n = 14; for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.box(x + Math.cos(a) * R, y0 + 0.25 + r * 0.52, z + Math.sin(a) * R, 2 * R * Math.PI / n * 1.03, 0.5, 0.06, (i + r) % 5 === 2 ? STEEL : i % 2 ? WHITE : PALE, { q: turn(Y, Math.PI / 2 - a) }); } for (const k of [0.6, 0.3]) p.box(x, y0 + rows * 0.52 + (k < 0.5 ? 0.2 : 0.06), z, R * 2 * k * 1.1, 0.14, R * 2 * k * 1.1, STEEL); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; p.box(x + Math.cos(a) * R * 0.8, y0 / 2, z + Math.sin(a) * R * 0.8, 0.12, y0, 0.12, STEEL); } }
function second() {
  const p = new Picture({ yaw: 0.6, pitch: 0.3, mid: V(0, 1.4, 0), radius: 5.4, push: 0.3 }); slab(p, 6, 9); hall(p, 0, 0, 6, 9, 3, 5, DEEP, { crane: 2, load: WHITE, k: 1 });
  vessel(p, -1.5, 2.6, 0.8, 3); vessel(p, -1.5, 0.2, 0.62, 2); bench(p, 1.5, 2.4, Math.PI, 3, WHITE); bench(p, 1.5, -0.8, Math.PI, 7, SKY);
  for (let k = 0; k < 6; k++) p.box(1.5, 0.95 + k * 0.02, -0.8, 1.3 - k * 0.05, 0.02, 0.7, k % 2 ? WHITE : PALE); return p;
}
function pair() {
  const p = new Picture({ yaw: 0.86, pitch: 0.14, mid: V(0, 2.1, 0), radius: 4.8, push: 0.4 });
  for (const m of [-1, 1]) { for (const z of [-3.6, -1.2, 1.2, 3.6]) p.beam(V(m * 2.6, 0, z), V(m * 2.6, 3.5, z), 0.32, 0.28, DEEP, {}, X); p.beam(V(m * 2.5, 3.6, -4), V(m * 2.5, 3.6, 4), 0.32, 0.28, BLUE); }
  for (const k of [0, 1]) gantry(p, 0, 5, 3.8, k ? 1.7 : -1.7, 0.5, 0, 1.75, WHITE, 1, () => {});
  const from = p.items.length, x = 0.7; p.beam(V(x, 1.6, -3), V(x, 1.6, 3), 0.6, 0.44, WHITE); for (let k = 0; k < 7; k++) p.box(x, 1.6, -2.7 + k * 0.9, 0.42, 0.46, 0.05, SKY);
  for (let i = from; i < p.items.length; i++) p.items[i].live = (a, _, t) => { a.z += Math.sin(t * 0.32) * 0.5; };
  p.person(-0.9, 2.4, 1.4, BLUE, { hands: [[-0.5, 1.9, 0.1], [0.3, 0.82, 0.05]] }); p.person(-1.1, -1.8, 1.7, SKY, { hands: [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]] }).put(0, 1.1, 0.42, 0.14, 0.3, 0.1, WHITE); return p;
}
picker(document.getElementById('range'), [first(), heavy(), second(), pair()], { night: 1, wide: { w: 0.25, h: 0.42, x: 0.23, y: 0 }, tall: { w: 0.46, h: 0.23, x: 0, y: -0.23 } });
