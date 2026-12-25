// About us: the name welded out of beams, the history of the halls to scale, the two halls with their cranes.
import { Picture, Stage, loop, story, picker, V, X, Y, Z, hash, turn, calm, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=59';

/* ---------- the name ---------- */
// strokes of every letter in a frame three units high: four corners each, cut so that the strokes meet edge to edge
const bar4 = (x0, y0, x1, y1) => (x1 - x0 > y1 - y0 ? [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] : [[x0, y0], [x0, y1], [x1, y1], [x1, y0]]), STEM = bar4(0, 0, 0.4, 3);
const FONT = {
  V: [1.7, [[0, 3], [0.85, 0], [0.85, 1.55], [0.44, 3]], [[1.7, 3], [0.85, 0], [0.85, 1.55], [1.26, 3]]], I: [0.4, STEM], T: [1.6, bar4(0, 2.6, 1.6, 3), bar4(0.6, 0, 1, 2.6)],
  W: [2.52, [[0, 3], [0.85, 0], [0.85, 1.55], [0.44, 3]], [[0.85, 0], [1.26, 1.45], [1.26, 3], [0.85, 1.55]], [[1.67, 0], [1.26, 1.45], [1.26, 3], [1.67, 1.55]], [[2.52, 3], [1.67, 0], [1.67, 1.55], [2.08, 3]]],
  O: [1.6, [[0, 0], [0, 3], [0.4, 2.6], [0.4, 0.4]], [[1.6, 0], [1.6, 3], [1.2, 2.6], [1.2, 0.4]], [[0, 3], [1.6, 3], [1.2, 2.6], [0.4, 2.6]], [[0, 0], [1.6, 0], [1.2, 0.4], [0.4, 0.4]]],
  R: [1.57, STEM, [[0.4, 3], [1.55, 3], [1.15, 2.6], [0.4, 2.6]], [[1.55, 1.2], [1.55, 3], [1.15, 2.6], [1.15, 1.6]], [[0.4, 1.2], [1.55, 1.2], [1.15, 1.6], [0.4, 1.6]], [[0.62, 1.2], [1.12, 0], [1.57, 0], [1.07, 1.2]]],
  K: [1.58, STEM, [[0.4, 1.05], [1.55, 3], [1.05, 3], [0.4, 1.9]], [[0.48, 1.186], [1.09, 0], [1.58, 0], [0.74, 1.627]]],
  E: [1.4, STEM, bar4(0.4, 2.6, 1.4, 3), bar4(0.4, 1.3, 1.25, 1.7), bar4(0.4, 0, 1.4, 0.4)],
};
const wide = (word) => [...word].reduce((s, c) => s + FONT[c][0] + 0.5, -0.5);
function write(p, word, y) {
  let x = -wide(word) / 2;
  [...word].forEach((c, i) => {
    const [w, ...strokes] = FONT[c];
    strokes.forEach((q, k) => { const e = p.quad(q, 0.62, i % 3 === 1 ? SKY : i % 3 ? DEEP : BLUE, { at: V(x, y, 0), beam: true, late: i / word.length * 0.8 + k * 0.04 }); for (const u of [0.13, 0.87]) for (const v of [0.24, 0.76]) p.bolt(e, e.on(u, v, 0.31), Z, 0.09); });
    x += w + 0.5;
  });
}
function name(narrow) {
  const rows = narrow ? [['VIT', 3.85], ['WORKER', 0.28]] : [['VITWORKER', 0.28]], long = wide(narrow ? 'WORKER' : 'VITWORKER');
  const p = new Picture({ yaw: narrow ? -0.3 : -0.26, pitch: 0.13, mid: V(0, narrow ? 3 : 1.5, 0), radius: long / 2 + 0.4, push: 0.7 });
  for (const [word, y] of rows) {
    const l = wide(word) + (y > 1 ? 1.6 : 1.2); p.tips(p.beam(V(-l / 2, y - 0.14, 0), V(l / 2, y - 0.14, 0), 0.26, 0.9, INK, { late: 0.05 }), [-1, 1], 0.03, 0, false); write(p, word, y);
    if (y > 1) for (const x of [-2.53, -1.03, 1.02, 3.1]) p.ends(p.beam(V(x, 3.28, 0), V(x, y - 0.27, 0), 0.34, 0.34, INK, { late: 0.02 }, X), [-1, 1], 0.03, 0.08);          // the upper word stands on the lower one
  }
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
    B.items.forEach((e, i) => A.items.push({ ...e, live: null, p: e.p.clone().add(V((hash(i) - 0.5) * 9, 6 + hash(i + 9) * 7, (hash(i + 5) - 0.5) * 10)), q: turn(V(hash(i + 1) - 0.5, hash(i + 2), 0.3).normalize(), hash(i + 4) * 3), s: e.s.clone().multiplyScalar(e.live || e.solo ? 0.001 : 1) }));
    stage = new Stage(root.querySelector('canvas'), [A, B], { wide: { w: 0.4, h: 0.8, x: 0, y: -0.1 }, tall: { w: 0.43, h: 0.3, x: 0, y: -0.13 } });
  });
}

/* ---------- history: one floor tile is 20 m², one beam is a ton a month, a unit is four metres ---------- */
const TILES = 140, TONS = 200;
const pad = (p, n) => { while (p.items.length < n) p.items.push(null); };
// a hall seen through its frame; x0, z0 is its middle
function hall(p, x0, z0, w, l, h, frames, col, { crane = 1, load = STEEL, k = 0.65, y0 = 0.06, drop = h * 0.42 } = {}) {
  const at = Array.from({ length: frames }, (_, f) => z0 - l / 2 + l * f / (frames - 1)), s = 0.26 * k, step = l / (frames - 1), top = h - 1.1 * k, bh = 0.26 * k, rx = w / 2 - s / 2 - 0.17 * k;
  const r = p.portals({ x: x0, at, w, h, rise: w * 0.11, s, y0, col, raf: col, girts: [0.3 * h, 0.72 * h], over: 0.12 * k });
  for (let f = 1; f < frames; f++) for (const [a, b, c] of [[y0 + 0.05 + 0.09 * k, h * 0.5, WHITE], [h * 0.5 + 0.01, h, col]]) r.wall(-1, a, b, (at[f - 1] + at[f]) / 2, step - 0.02, c);
  // runway beams of the crane lie on brackets
  r.cols.forEach((c, i) => { const m = i % 2 ? 1 : -1, z = at[i >> 1], a = 0.34 * k; p.fix(c, V(x0 + m * (w / 2 - s / 2 - a / 2), top - bh - 0.025 * k, z), V(a, 0.05 * k, 0.26 * k)); p.fix(c, V(x0 + m * (w / 2 - s / 2 - a * 0.3), top - bh - 0.13 * k, z), V(a * 0.6, 0.17 * k, 0.04 * k)); });
  for (const m of [-1, 1]) p.tips(p.beam(V(x0 + m * rx, top - bh / 2, z0 - l / 2 - s * 0.4), V(x0 + m * rx, top - bh / 2, z0 + l / 2 + s * 0.4), bh, 0.18 * k, INK), [-1, 1], 0.02 * k, 0.03 * k, false);
  for (let c = 0; c < crane; c++) gantry(p, x0, rx * 2, top, z0 + (crane > 1 ? (c - 0.5) * l * 0.45 : -l * 0.12), l * (crane > 1 ? 0.1 : 0.22), c * 2.4, drop, load, k);
}
// overhead crane; it rides along the hall together with what hangs on it. w is between the runway beams, y the top of them.
// Drawn at the origin in its own size and then put in place
function gantry(p, x0, w, y, z, ride, phase, drop, load, k = 1, thing) {
  const mark = p.mark, W = w / k, H = y / k, d = drop / k, tx = W * (phase ? -0.12 : 0.14);
  for (const m of [-1, 1]) {
    p.box(m * W / 2, H + 0.18, 0, 0.2, 0.2, 1.5, INK); for (const n of [-1, 1]) { p.tube(V(m * W / 2 - 0.05, H + 0.1, n * 0.52), V(m * W / 2 + 0.05, H + 0.1, n * 0.52), 0.2, STEEL); p.box(m * W / 2, H + 0.18, n * 0.78, 0.12, 0.12, 0.06, SKY); }
    const g = p.bar(V(-W / 2 - 0.1, H + 0.43, m * 0.28), V(W / 2 + 0.1, H + 0.43, m * 0.28), 0.17, SKY, {}, 0.3); p.bar(V(-W / 2 + 0.1, H + 0.595, m * 0.28), V(W / 2 - 0.1, H + 0.595, m * 0.28), 0.05, INK, {}, 0.03);
    for (const n of [-1, 1]) { p.fix(g, V(n * W / 2, H + 0.295, m * 0.28), V(0.3, 0.03, 0.3)); for (const q of [-1, 1]) p.bolt(g, V(n * W / 2 + q * 0.06, H + 0.31, m * 0.4), Y, 0.05); }
  }
  p.box(tx, H + 0.7, 0, 0.7, 0.08, 0.74, INK); for (const a of [-1, 1]) for (const b of [-1, 1]) p.tube(V(tx + a * 0.25, H + 0.655, b * 0.28 - 0.03), V(tx + a * 0.25, H + 0.655, b * 0.28 + 0.03), 0.09, STEEL);
  p.tube(V(tx - 0.24, H + 0.84, 0), V(tx + 0.2, H + 0.84, 0), 0.2, STEEL); p.box(tx + 0.28, H + 0.84, 0, 0.14, 0.24, 0.3, BLUE); p.box(tx - 0.27, H + 0.82, 0, 0.06, 0.2, 0.26, INK);
  if (thing) thing(tx, d, (at) => p.hook(V(tx, H + 0.66, 0), V(tx, at, 0)));
  else { const from = p.hook(V(tx, H + 0.66, 0), V(tx, d + 1.0, 0)), m = p.beam(V(tx, d, -1.5), V(tx, d, 1.5), 0.3, 0.26, load); p.tips(m, [-1, 1], 0.03, 0); p.slings(from, m, 0.8); }
  p.shift(mark, k, V(x0, 0, z)); for (const e of p.items.slice(mark[0])) e.live = (a, _, t) => { a.z += Math.sin(t * 0.32 + phase) * ride; };
}
// floors come first, then beams, so that they stay the same things from year to year
function year(view, floors, tons, build) {
  const p = new Picture({ push: 0.3, ...view });
  let n = 0; for (const [x0, z0, nx, nz] of floors) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) p.box(x0 + (i + 0.5 - nx / 2), 0.03, z0 + (j + 0.5 - nz / 2) * 1.25, 0.95, 0.06, 1.2, n > 99 ? ((i + j) % 2 ? SKY : PALE) : (i + j) % 2 ? PALE : WHITE, { push: 0, late: (n++ % 100) / 100 });
  pad(p, TILES);
  for (let i = 0; i < TONS; i++) { const q = tons(i); if (q) p.beam(V(q[0], q[1], q[2] - 0.75), V(q[0], q[1], q[2] + 0.75), 0.17, 0.15, i < 50 ? BLUE : i < 100 ? DEEP : i % 2 ? BLUE : SKY, { late: 0.25 + i / TONS * 0.6 }); else pad(p, p.items.length + 3); }
  build(p); return p;
}
const stack = (x, z, across) => (i) => [x + (i % across) * 0.22, 0.145 + Math.floor(i / across) * 0.17, z];
function start() {
  return year({ yaw: 0.6, pitch: 0.3, mid: V(0, 0.9, 0), radius: 3.7 }, [], () => null, (p) => {
    for (let i = 0; i < 7; i++) { p.box(-2.6 + i * 5.2 / 6, 0.006, 0, 0.02, 0.012, 4.6, SKY, { push: 0 }); p.box(0, 0.006, -2.3 + i * 4.6 / 6, 5.2, 0.012, 0.02, SKY, { push: 0 }); }
    for (const x of [-2.6, 2.6]) for (const z of [-2.3, 2.3]) { p.box(x, 0.35, z, 0.08, 0.7, 0.08, INK); p.box(x, 0.74, z, 0.16, 0.12, 0.16, BLUE); }
    for (const z of [-2.3, 2.3]) p.tube(V(-2.6, 0.6, z), V(2.6, 0.6, z), 0.025, BLUE); for (const x of [-2.6, 2.6]) p.tube(V(x, 0.6, -2.3), V(x, 0.6, 2.3), 0.025, BLUE);
    p.table(0, 0, 1.9, 1.05); p.box(-0.1, 0.912, 0, 1.2, 0.02, 0.75, SKY); for (let k = 0; k < 4; k++) p.box(-0.1, 0.926, -0.24 + k * 0.16, 0.9 - k * 0.12, 0.01, 0.03, WHITE);
    p.person(-0.5, 0.98, Math.PI, BLUE, { hands: [[-0.2, 1.05, 0.5], [0.2, 1.02, 0.5]] }); p.person(0.5, -0.98, 0, DEEP, { hands: [[-0.2, 1.05, 0.5], [0.2, 1.02, 0.5]] }); p.person(1.45, 0.15, -1.6, SKY, { hands: [[-0.3, 0.82, 0.05], [0.12, 1.08, 0.42]] });
  });
}
{
  const root = document.getElementById('history'); let stage, list;
  story(root, (at, t, dt) => { const i = Math.min(list.length - 2, Math.floor(at)); stage.draw(list[i], list[i + 1], at - i, t, dt, { spread: 0.6 }); }, () => {
    const small = [[0, 0, 6, 5]], big = [[0, 0, 10, 10]], both = [[-3.6, 0, 10, 10], [5.6, -1.25, 5, 8]];
    list = [start(),
      year({ yaw: 0.62, pitch: 0.36, mid: V(0, 1.2, 0), radius: 4.8 }, small, () => null, (p) => { hall(p, 0, 0, 6, 6.25, 2, 4, BLUE); }),
      year({ yaw: 0.74, pitch: 0.36, mid: V(0, 1.2, 0), radius: 4.9 }, small, (i) => i < 50 && stack(-2.1, i > 24 ? -1.7 : 1.7, 5)(i % 25), (p) => { hall(p, 0, 0, 6, 6.25, 2, 4, BLUE); }),
      year({ yaw: 0.62, pitch: 0.38, mid: V(0, 1.3, 0), radius: 8 }, big, (i) => i < 100 && stack(-4 + Math.floor(i / 25) * 2, i < 50 ? 4 : 1.6, 5)(i % 25), (p) => { hall(p, 0, 0, 10, 12.5, 2.4, 6, BLUE); }),
      year({ yaw: 0.5, pitch: 0.4, mid: V(0.2, 1.3, 0), radius: 11 }, both, (i) => (i < 120 ? stack(-7.6 + Math.floor(i / 30) * 2, i < 60 ? 4 : 1.6, 6)(i % 30) : stack(3.7 + (Math.floor((i - 120) / 20) % 2) * 3, i < 160 ? 2.4 : 0.2, 5)((i - 120) % 20)), (p) => { hall(p, -3.6, 0, 10, 12.5, 2.4, 6, BLUE); hall(p, 5.6, -1.25, 5, 10, 2.1, 5, DEEP, { crane: 2, load: WHITE }); })];
    stage = new Stage(root.querySelector('canvas'), list, { wide: { w: 0.29, h: 0.46, x: -0.21, y: 0.02 }, tall: { w: 0.47, h: 0.21, x: 0, y: -0.23 } });
  });
}

/* ---------- the two halls ---------- */
const slab = (p, w, l) => { for (let i = 0; i < w; i++) for (let j = 0; j < l; j++) p.box(i - w / 2 + 0.5, -0.03, j - l / 2 + 0.5, 0.97, 0.06, 0.97, (i + j) % 2 ? DEEP : INK, { push: 0 }); };
const bench = (p, x, z, f, seed, c = BLUE) => { p.table(x, z, 1.8, 0.9); const s = Math.sign(Math.cos(f)); p.person(x - 0.3, z - s * 0.85, f, c, { mask: true, hands: [[-0.1, 1.2, 0.5], [0.2, 1.2, 0.5]] }); p.sparks(V(x - 0.2, 1.08, z - s * 0.12), 10, 0.8, seed); };
function first() {
  const p = new Picture({ yaw: 0.62, pitch: 0.3, mid: V(0, 1.5, 0), radius: 6.4, push: 0.3 }); slab(p, 9, 11); hall(p, 0, 0, 8, 10, 3.4, 5, BLUE, { k: 1.1, y0: 0 });
  for (let r = 0; r < 3; r++) { for (const z of [1.2, 3.8]) p.box(-2.4, 0.025 + r * 0.35, z, 1.6, 0.05, 0.1, INK); for (let i = 0; i < 4; i++) p.tips(p.beam(V(-3 + i * 0.4, 0.2 + r * 0.35, 0.6), V(-3 + i * 0.4, 0.2 + r * 0.35, 4.4), 0.3, 0.26, (r + i) % 3 ? BLUE : SKY), [-1, 1], 0.02, 0); }
  bench(p, 1.9, 2.6, Math.PI, 1); bench(p, 1.9, -1.2, Math.PI, 5, SKY); p.beam(V(1.2, 1.05, 2.5), V(2.6, 1.05, 2.5), 0.3, 0.26, BLUE); p.box(1.9, 0.94, -1.2, 1.1, 0.08, 0.4, SKY); p.person(-0.4, 3.6, 0.6, DEEP); return p;
}
function heavy() {
  const p = new Picture({ yaw: 0.72, pitch: 0.12, mid: V(0, 2.4, 0), radius: 4.5, push: 0.4 });
  for (const m of [-1, 1]) { for (const z of [-2.8, 0, 2.8]) p.column(m * 3.6, z, 3.9, 0.36, 0.3, BLUE); p.tips(p.beam(V(m * 3.6, 4.08, -3.4), V(m * 3.6, 4.08, 3.4), 0.36, 0.3, DEEP), [-1, 1], 0.03, 0, false); p.bar(V(m * 3.6, 4.275, -3.38), V(m * 3.6, 4.275, 3.38), 0.07, INK, {}, 0.03); for (const z of [-2.8, 0, 2.8]) for (const n of [-1, 1]) p.box(m * 3.6 + n * 0.09, 4.08, z, 0.1, 0.27, 0.03, DEEP); }
  gantry(p, 0, 7.2, 4.29, 0, 1.1, 0, 1.9, BLUE, 1.35, (x, y, hook) => {
    for (const m of [-1, 1]) { const g = p.tips(p.beam(V(x - 1.3, y, m * 0.42), V(x + 1.3, y, m * 0.42), 0.38, 0.28, m > 0 ? BLUE : SKY), [-1, 1], 0.03, 0); for (let k = 0; k < 5; k++) p.fix(g, V(x - 1.16 + k * 0.58, y, m * 0.49), V(0.02, 0.28, 0.12), g.c); }
    for (let k = 0; k < 4; k++) p.span(V(x - 0.87 + k * 0.58, y, -0.39), V(x - 0.87 + k * 0.58, y, 0.39), 0.24, 0.18, WHITE);
    const from = hook(y + 1.25); for (const a of [-1, 1]) for (const b of [-1, 1]) { const e = V(x + a * 0.87, y + 0.25, b * 0.42); p.tube(from, e, 0.028, INK); p.box(e.x, y + 0.22, e.z, 0.1, 0.07, 0.05, INK); }
  });
  p.person(-2.2, 2.2, 1.6, SKY, { hands: [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]] }).put(0, 1.1, 0.42, 0.14, 0.3, 0.1, WHITE); p.person(2.5, 2.4, -0.8, BLUE, { hands: [[-0.5, 1.9, 0.1], [0.3, 0.82, 0.05]] }); return p;
}
// round vessel of steel rings on legs, with a lid and flanged pipes
function vessel(p, x, z, R, rows, y0 = 0.7) {
  const h = rows * 0.52, top = y0 + h, ring = (y, r, t, c) => p.tube(V(x, y, z), V(x, y + t, z), r * 2, c); let body;
  for (let r = 0; r < rows; r++) { const e = ring(y0 + r * 0.52, R, 0.52, r % 2 ? PALE : WHITE); body ||= e; if (r) ring(y0 + r * 0.52 - 0.012, R + 0.012, 0.024, STEEL); }
  ring(top - 0.03, R + 0.07, 0.06, STEEL); [[0.97, 0.08], [0.84, 0.08], [0.6, 0.06]].reduce((y, [k, t]) => { ring(y, R * k, t, PALE); return y + t; }, top + 0.03); ring(top + 0.2, 0.13, 0.22, STEEL); ring(top + 0.4, 0.2, 0.05, STEEL); ring(y0 - 0.09, R * 0.84, 0.09, STEEL);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; p.bolt(body, V(x + Math.cos(a) * (R + 0.04), top + 0.03, z + Math.sin(a) * (R + 0.04)), Y, 0.05); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4, c = Math.cos(a) * R * 0.92, s = Math.sin(a) * R * 0.92; p.tube(V(x + c, 0.03, z + s), V(x + c, y0 + 0.1, z + s), 0.1, STEEL); p.box(x + c, 0.015, z + s, 0.24, 0.03, 0.24, INK); }
  p.tube(V(x + R * 0.9, y0 + 0.3, z), V(x + R + 0.2, y0 + 0.3, z), 0.16, STEEL); p.tube(V(x + R + 0.18, y0 + 0.3, z), V(x + R + 0.23, y0 + 0.3, z), 0.3, STEEL);
}
function second() {
  const p = new Picture({ yaw: 0.6, pitch: 0.3, mid: V(0, 1.4, 0), radius: 5.4, push: 0.3 }); slab(p, 7, 10); hall(p, 0, 0, 6, 9, 3, 5, DEEP, { crane: 2, load: WHITE, k: 0.9, y0: 0, drop: 1.05 });
  vessel(p, -1.75, 2.6, 0.62, 2, 0.5); vessel(p, -1.75, 0.6, 0.5, 2, 0.5); bench(p, 1.75, 2.4, Math.PI, 3, WHITE); bench(p, 1.75, -0.8, Math.PI, 7, SKY);
  for (let k = 0; k < 6; k++) p.box(1.75, 0.911 + k * 0.022, -0.8, 1.3, 0.02, 0.6, k % 2 ? WHITE : PALE); p.box(1.75, 0.95, 2.4, 1, 0.1, 0.36, PALE); return p;
}
function pair() {
  const p = new Picture({ yaw: 0.86, pitch: 0.14, mid: V(0, 2.1, 0), radius: 4.8, push: 0.4 });
  for (const m of [-1, 1]) { for (const z of [-3.6, -1.2, 1.2, 3.6]) p.column(m * 2.6, z, 3.44, 0.32, 0.28, DEEP); p.tips(p.beam(V(m * 2.6, 3.6, -4), V(m * 2.6, 3.6, 4), 0.32, 0.28, BLUE), [-1, 1], 0.03, 0, false); p.bar(V(m * 2.6, 3.775, -3.98), V(m * 2.6, 3.775, 3.98), 0.07, INK, {}, 0.03); }
  // one long girder on two hooks
  const from = p.items.length, x = 0.728, m = p.tips(p.beam(V(x, 1.5, -3), V(x, 1.5, 3), 0.6, 0.44, WHITE)); for (let k = 0; k < 7; k++) p.box(x, 1.5, -2.7 + k * 0.9, 0.42, 0.455, 0.04, SKY);
  for (const z of [-1.7, 1.7]) for (const s of [-1, 1]) p.fix(m, V(x, 1.5, z + s * 0.45), V(0.48, 0.64, 0.08), INK);
  for (let i = from; i < p.items.length; i++) p.items[i].live = (a, _, t) => { a.z += Math.sin(t * 0.32) * 0.5; };
  for (const z of [-1.7, 1.7]) gantry(p, 0, 5.2, 3.79, z, 0.5, 0, 1.5, WHITE, 1, (tx, y, hook) => { const e = hook(2.75); for (const s of [-1, 1]) p.tube(e, V(tx, 1.82, s * 0.45), 0.03, INK); });
  p.person(-0.9, 2.4, 1.4, BLUE, { hands: [[-0.5, 1.9, 0.1], [0.3, 0.82, 0.05]] }); p.person(-1.1, -1.8, 1.7, SKY, { hands: [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]] }).put(0, 1.1, 0.42, 0.14, 0.3, 0.1, WHITE); return p;
}
picker(document.getElementById('range'), [first(), heavy(), second(), pair()], { night: 1, wide: { w: 0.25, h: 0.42, x: 0.23, y: 0 }, tall: { w: 0.46, h: 0.23, x: 0, y: -0.23 } });
