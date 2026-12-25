// Drawings for the articles: the six from the book on the Blog page and the scenes inside the articles.
import { Picture, V, X, Y, Z, clamp, smooth, hash, turn, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=59';

export const draw = {
structure: [(p) => {
  p.spun(Math.PI / 2, () => { const h = p.portals({ at: [-3.6, -1.8, 0, 1.8, 3.6], w: 3.8, h: 2.35, rise: 0.75, s: 0.26, over: 0.1 }); for (const m of [-1, 1]) h.cross(1, m); });
  p.person(-0.9, 0.5, -0.4, SKY, { hands: [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]] }).put(0, 1.12, 0.4, 0.5, 0.03, 0.34, WHITE); p.person(1.7, 0.7, 0.4, DEEP, { hands: [[-0.5, 1.9, 0.1], [0.3, 0.82, 0.05]] });
}, 0.98],
stairs: [(p) => {
  p.stair(V(-3.4, 0, 0), V(0.8, 2.7, 0), 1.6, 12); p.landing(2.2, 2.7, 0, 2.8, 1.75, { rails: ['z-', 'z+', 'x+'] });
  p.person(2.4, 0, -Math.PI / 2, BLUE, { y: 2.7, hands: [[-0.5, 1.9, 0.1], [0.3, 0.82, 0.05]] }); p.person(-1.12, 0, Math.PI / 2, SKY, { y: 1.57 });
}, 0.92],
solar: [(p) => {
  for (const r of [0, 1]) for (let i = 0; i < 4; i++) {
    const x = -3.15 + i * 2.1, z = -1.5 + r * 2.5, q = turn(X, 0.62), on = (a, b, c) => V(a, b, c).applyQuaternion(q).add(V(x, 1.15, z));
    panel(p, on, q, 1.98, 1.9);
    for (const m of [-1, 1]) p.add(on(0, -0.085, m * 0.5), V(2.09, 0.09, 0.08), STEEL, q);
    for (const m of [-0.7, 0.7]) {                              // rear and front leg, a brace between them; the rails lie on their heads
      const back = on(m, -0.085, -0.5), front = on(m, -0.085, 0.5), legs = [back, front].map((e) => { const c = p.beam(V(e.x, 0.05, e.z), V(e.x, e.y - 0.06, e.z), 0.12, 0.1, BLUE, {}, X); p.foot(c, 0.75); p.fix(c, V(e.x, e.y - 0.035, e.z), V(0.16, 0.05, 0.14), undefined, q); return c; });
      p.brace(V(m + x + 0.06, 0.16, front.z), V(m + x + 0.06, back.y - 0.2, back.z), 0.05, SKY, X, { one: true });
    }
  }
  p.person(-0.3, 0.1, 2.7, BLUE, { hands: [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]] }).put(0, 1.12, 0.4, 0.4, 0.03, 0.3, WHITE);
}, 1.02],
welding: [(p) => {
  for (const x of [-2.5, 2.5]) p.trestle(x, 0, 0.84, 1.9);
  p.tips(p.beam(V(-3.8, 1.27, 0), V(3.8, 1.27, 0), 0.86, 0.66, BLUE), [-1, 1], 0.05, 0); for (let i = 0; i < 6; i++) for (const m of [-1, 1]) p.box(-3 + i * 1.2, 1.27, m * 0.19, 0.05, 0.65, 0.26, SKY);
  p.cap(p.seat(p.beam(V(0.6, 1.75, 0), V(0.6, 3.5, 0), 0.6, 0.5, DEEP, {}, X), 0.95, 0.64));
  p.person(1.5, 1.35, Math.PI + 0.35, SKY, { mask: true, hands: [[-0.12, 1.5, 0.55], [0.2, 1.4, 0.5]] }); p.sparks(V(1.02, 1.84, 0.36), 14, 0.9, 2);
  p.person(-2.1, 1.35, Math.PI - 0.2, DEEP, { mask: true, hands: [[-0.12, 1.3, 0.6], [0.2, 1.25, 0.5]] }); p.sparks(V(-1.9, 1.02, 0.42), 14, 0.9, 7);
}, 1.02],
dismantling: [(p) => {
  { const from = p.crane(2.3, -1.1, V(-2.9, 6.1, 0.1), V(-2.9, 4.5, 0.1)), m = p.tips(p.beam(V(-4.3, 3.25, 0.1), V(-1.5, 3.25, 0.1), 0.3, 0.26, SKY)); p.slings(from, m, 0.85); }
  // what is still standing: beams stop at the columns, the free columns are cut lower
  const xs = [-4.1, -2.9, -1.7], B = -1.4, F = 1.5; for (const x of xs) for (const z of [B, F]) p.column(x, z, x < -4 || z < 0 ? 2.4 : 1.3, 0.26, 0.22, BLUE);
  for (const i of [0, 1]) p.span(V(xs[i] + 0.13, 2.26, B), V(xs[i + 1] - 0.13, 2.26, B), 0.23, 0.18, DEEP); p.span(V(xs[0], 2.26, B + 0.11), V(xs[0], 2.26, F - 0.11), 0.23, 0.18, DEEP); p.cross(V(xs[0], 0.05, B + 0.11), V(xs[0], 2.145, F - 0.11), V(xs[0], 0.05, F - 0.11), V(xs[0], 2.145, B + 0.11), 0.07, SKY, X, { du: 0.09 });
  for (const x of [1.5, 3.8]) p.box(x, 0.03, 2.6, 0.12, 0.06, 1.4, INK); for (const x of [1.5, 3.8]) p.box(x, 0.35, 2.6, 0.12, 0.06, 1.4, INK); for (let i = 0; i < 7; i++) p.tips(p.beam(V(1.2, i > 3 ? 0.51 : 0.19, 2.06 + (i % 4) * 0.36), V(4.1, i > 3 ? 0.51 : 0.19, 2.06 + (i % 4) * 0.36), 0.26, 0.24, i % 2 ? BLUE : STEEL), [-1, 1], 0.02, 0); p.person(-0.4, 2.2, -0.9, SKY, { hands: [[-0.5, 1.9, 0.1], [0.3, 1.9, 0.1]] });
}, 0.8, 0.1, -0.7],
steels: [(p) => {
  // square and round pipes: hollow ends, rows on one another
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r > 2); i++) { const x = -3.7 + i * 0.8, y = 0.45 + r * 0.785, z = ((i * 3 + r * 2) % 4) * 0.1 - 0.2; p.box(x, y, z, 0.78, 0.78, 3.4, r % 2 ? BLUE : DEEP); p.box(x, y, z + 1.7, 0.64, 0.64, 0.012, INK, { push: 0 }); }
  const tube = (x, y, r, z) => { const late = clamp((x + y) * 0.1); p.drum(x, y, z, r, 3.4, (x * 10 | 0) % 2 ? WHITE : PALE, Z, { late }); p.drum(x, y, z + 1.7, r * 0.88, 0.012, INK, Z, { push: 0, late }); };
  for (const z of [-1, 1]) { p.box(-2.5, 0.03, z, 3.4, 0.06, 0.14, INK); p.box(2.25, 0.03, z, 4.1, 0.06, 0.14, INK); for (const x of [0.35, 4.15]) p.box(x, 0.16, z, 0.1, 0.2, 0.14, INK); }
  for (const [x, y, r] of [[1, 0.67, 0.61], [2.25, 0.67, 0.61], [3.5, 0.67, 0.61], [1.625, 1.725, 0.61], [2.875, 1.725, 0.61], [2.25, 2.78, 0.61]]) tube(x, y, r, ((x * 7) % 3) * 0.1 - 0.2);
}, 0.98],
};
// one solar panel: dark glass in a frame, lines of its cells
function panel(p, on, q, w, d, o) {
  p.add(on(0, 0, 0), V(w - 0.05, 0.06, d - 0.05), DEEP, q, o); for (const m of [-1, 1]) { p.add(on(0, 0.005, m * (d / 2 - 0.02)), V(w, 0.08, 0.04), STEEL, q, o); p.add(on(m * (w / 2 - 0.02), 0.005, 0), V(0.04, 0.08, d - 0.08), STEEL, q, o); }
  for (let k = 1; k < 4; k++) p.add(on(-w / 2 + k * w / 4, 0.031, 0), V(0.02, 0.006, d - 0.08), SKY, q, o); for (let k = 1; k < 4; k++) p.add(on(0, 0.031, -d / 2 + k * d / 4), V(w - 0.08, 0.006, 0.02), SKY, q, o);
}
export function tower(cols) {
  const [A, B, C2, F] = cols, p = new Picture({ yaw: 0.36, pitch: 0.16, mid: V(0, 2.1, 0), radius: 4.6, push: 0, plate: cols[4] }), xs = [-5, -3, -1, 1, 3, 5];
  p.rack(0, 0, xs, [-1.6, 1.6], [2.25], { color: A, beam: B, h: 0.32, w: 0.28 });
  // the upper storey stands on the caps of the lower one
  for (const x of xs) for (const z of [-1.6, 1.6]) p.cap(p.ends(p.beam(V(x, 2.3, z), V(x, 4.32, z), 0.32, 0.28, A, {}, X), [-1], 0.04, 0.05));
  for (const x of xs) p.span(V(x, 4.16, -1.46), V(x, 4.16, 1.46), 0.28, 0.2, B); for (let i = 0; i < 5; i++) for (const z of [-1.6, 1.6]) p.span(V(xs[i] + 0.16, 4.16, z), V(xs[i + 1] - 0.16, 4.16, z), 0.28, 0.2, A);
  for (let i = 0; i < 5; i++) {
    const x = xs[i], l = x + 0.16, r = x + 1.84;
    p.cross(V(l, 0.05, -1.6), V(r, 1.972, -1.6), V(r, 0.05, -1.6), V(l, 1.972, -1.6), 0.07, C2, Z); p.brace(V(l, 2.25, -1.6), V(r, 4.02, -1.6), 0.07, C2, Z);
    for (let k = 0; k < 4; k++) p.box(x + 0.25 + k * 0.5, 2.285, 0, 0.49, 0.05, 2.86, k % 2 ? F : C2, { f: 'grate' });
    for (const h of [0.5, 0.95]) p.tube(V(x + 0.16, 2.26 + h, 1.6), V(x + 1.84, 2.26 + h, 1.6), h > 0.9 ? 0.07 : 0.04, C2); const e = p.bar(V(x + 1, 2.26, 1.6), V(x + 1, 3.2, 1.6), 0.05, B); p.fix(e, V(x + 1, 2.27, 1.6), V(0.18, 0.02, 0.13)); for (const k of [-1, 1]) p.bolt(e, V(x + 1 + k * 0.06, 2.28, 1.6), Y, 0.045);
  }
  for (const e of p.items) e.late = clamp((e.p.x + 5.2) / 10.4);
  return p;
}

/* ---------- scenes inside the articles ---------- */
const HOLD = [[-0.2, 1.1, 0.42], [0.2, 1.1, 0.42]], REACH = [[-0.2, 1.3, 0.55], [0.2, 1.3, 0.55]], SIGNAL = [[-0.5, 1.9, 0.1], [0.5, 1.9, 0.1]];
const sheet = (g) => g.put(0, 1.12, 0.5, 0.42, 0.03, 0.3, WHITE);
const round = (p, x, y, z, r, l, c, axis = Y, o = {}) => [p.drum(x, y, z, r, l, c, axis, o)];
export function big(name, view) {                         // a drawing of the book without the book
  const [make, k] = draw[name], p = new Picture({ yaw: -0.42, pitch: 0.26, mid: V(0, 1.6, 0), radius: 4.6, push: 0.4, ...view }); make(p); p.shift([0, 0], k); return p;
}
// one hall in four stages: ground, columns, girders, walls and roof
export function hall(stage) {
  const p = new Picture({ yaw: 0.62, pitch: 0.28, mid: V(0, 1.6, 0), radius: 5.4 }), xs = [-4.2, -1.4, 1.4, 4.2];
  p.box(0, 0.06, 0, 10, 0.12, 5.8, PALE, { f: 'concrete' }); for (const x of xs) for (const z of [-2.2, 2.2]) { p.box(x, 0.16, z, 0.8, 0.08, 0.8, STEEL, { f: 'concrete' }); for (const a of [-1, 1]) for (const b of [-1, 1]) p.tube(V(x + a * 0.21, 0.2, z + b * 0.21), V(x + a * 0.21, 0.34, z + b * 0.21), 0.035, INK); }
  p.spun(Math.PI / 2, () => {
    const h = p.portals({ at: xs, w: 4.4, h: 3, rise: 0.9, s: 0.34, b: 0.3, y0: 0.2, girts: [0.9, 2.1], over: 0.35, o2: { step: 2 }, o3: { step: 3 } }), l = 0.9;
    for (let i = 0; i < 10; i++) { const z = -4.05 + i * l; h.wall(1, 0.16, 3.36, z, l - 0.01, i % 2 ? WHITE : SKY, { step: 4 }); if (i < 7) h.roof(1, -0.16, 0.985, z, l - 0.01, i % 2 ? WHITE : PALE, { step: 4 }); if (i < 4) h.wall(-1, 0.16, 3.36, z, l - 0.01, i % 2 ? WHITE : SKY, { step: 4 }); }
  });
  p.items = p.items.map((e) => (e.step > stage ? null : e));
  const S = [[[-2.6, 0.6, 2.6, REACH], [0.6, -0.4, 0.4, HOLD]], [[-2.4, 1.4, -1, REACH], [0.2, 2.9, 2.9, SIGNAL]], [[0, 1.2, 2.6, SIGNAL], [2.6, 0.2, -2.4, HOLD]], [[2.2, 1.2, 0.3, HOLD], [0.6, 3, 2.7, REACH]]][stage - 1];
  S.forEach(([x, z, f, h], i) => { const g = p.person(x, z, f, i ? DEEP : SKY, { y: 0.12, hands: h }); if (h === HOLD) sheet(g); }); return p;
}
// dismantling: the site is closed, then the steel goes away on a trailer
export function closed() {
  const p = big('structure', { yaw: 0.6, pitch: 0.3, mid: V(0, 1.1, 0), radius: 5.6 });
  for (let i = 0; i < 10; i++) { const x = -5.625 + i * 1.25; p.tube(V(x, 0.04, 3.4), V(x, 1.0, 3.4), 0.07, INK); p.box(x, 0.03, 3.4, 0.3, 0.06, 0.5, INK); if (i < 9) for (const y of [0.42, 0.78]) p.box(x + 0.625, y, 3.4, 1.17, 0.22, 0.04, i % 2 ? WHITE : BLUE); }
  p.box(4.6, 0.7, 1.8, 0.8, 1.2, 0.4, INK); for (const m of [-1, 1]) p.box(4.6 + m * 0.3, 0.05, 1.8, 0.1, 0.1, 0.4, STEEL); p.box(4.6, 0.85, 2.01, 0.5, 0.5, 0.03, SKY, { live: (a, s, t) => s.multiplyScalar(Math.sin(t * 4) > 0 ? 1 : 0.4) }); p.person(4.5, 2.9, Math.PI, SKY, { hands: REACH }); sheet(p.person(0.4, 4.3, 0.2, DEEP, { hands: HOLD })); return p;
}
export function haul() {
  const p = new Picture({ yaw: 0.6, pitch: 0.26, mid: V(0.8, 1.2, 0), radius: 5.8 }); p.trailer(-1, 0, 7.4);
  for (const x of [-3.9, -1.3, 1.3]) for (const r of [0, 1]) p.box(x, 1.025 + r * 0.35, 0, 0.1, 0.05, 2.1, INK);
  for (let i = 0; i < 8; i++) p.tips(p.beam(V(-4.4, 1.2 + (i >> 2) * 0.35, -0.81 + (i % 4) * 0.54), V(1.8, 1.2 + (i >> 2) * 0.35, -0.81 + (i % 4) * 0.54), 0.3, 0.3, [BLUE, SKY, STEEL][i % 3]), [-1, 1], 0.025, 0);
  { const n = p.items.length, m = p.tips(p.beam(V(-4, 2.9, 0), V(1.4, 2.9, 0), 0.32, 0.3, WHITE)); p.slings(p.hook(V(-1.3, 9, 0), V(-1.3, 4.4, 0)), m, 1.3); for (const e of p.items.slice(n)) { e.push = 0; e.live = (a, s, t) => { a.y += Math.sin(t * 0.8) * 0.3; }; } }
  // scrap goes into its own skip
  for (const m of [-1, 1]) { p.box(-1.4, 0.45, 3.4 + m * 0.67, 2.6, 0.8, 0.06, BLUE); p.box(-1.4 + m * 1.27, 0.45, 3.4, 0.06, 0.8, 1.28, BLUE); p.bar(V(-2.72, 0.88, 3.4 + m * 0.67), V(-0.08, 0.88, 3.4 + m * 0.67), 0.1, INK); p.bar(V(-1.4 + m * 1.27, 0.88, 2.78), V(-1.4 + m * 1.27, 0.88, 4.02), 0.1, INK); for (let i = 0; i < 4; i++) p.box(-2.3 + i * 0.6, 0.45, 3.4 + m * 0.72, 0.08, 0.76, 0.04, DEEP); p.box(-1.4, 0.03, 3.4 + m * 0.5, 2.5, 0.06, 0.12, INK); }
  p.box(-1.4, 0.5, 3.4, 2.46, 0.6, 1.26, INK); for (let i = 0; i < 6; i++) p.beam(V(-2.5, 0.88, 2.94 + i * 0.185), V(-0.5 + (i % 3) * 0.12, 0.88, 2.94 + i * 0.185), 0.16, 0.15, i % 2 ? STEEL : DEEP); p.person(1.4, 2.4, Math.PI - 0.3, SKY, { hands: SIGNAL }); sheet(p.person(3, 2.7, 2.6, DEEP, { hands: HOLD })); return p;
}
export function tig() {
  const p = new Picture({ yaw: 0.5, pitch: 0.22, mid: V(0, 1.25, 0), radius: 3, push: 0.3 });
  for (const x of [-1.3, 1.3]) { p.trestle(x, 0, 0.68, 1.1); for (const m of [-1, 1]) { p.drum(x, 0.875, m * 0.32, 0.16, 0.13, DEEP, X); p.drum(x, 0.875, m * 0.32, 0.05, 0.23, STEEL, X); for (const a of [-1, 1]) p.box(x + a * 0.084, 0.795, m * 0.32, 0.03, 0.24, 0.16, INK); } }
  for (const m of [-1, 1]) { p.drum(m * 1.03, 1.4, 0, 0.46, 2.04, m > 0 ? WHITE : SKY, X); p.drum(m * 2.05, 1.4, 0, 0.41, 0.012, INK, X); } p.drum(0, 1.4, 0, 0.475, 0.06, BLUE, X);
  p.person(-0.15, 1.35, Math.PI, BLUE, { mask: true, hands: [[-0.15, 1.52, 0.62], [0.25, 1.35, 0.6]] }); p.sparks(V(0, 1.5, 0.48), 5, 0.3, 4);
  gas(p, 2.4, -0.9); return p;
}
const gas = (p, x, z) => { p.drum(x, 0.72, z, 0.2, 1.4, SKY); p.drum(x, 1.45, z, 0.15, 0.08, SKY); p.drum(x, 1.55, z, 0.06, 0.14, STEEL); p.drum(x, 1.64, z, 0.09, 0.05, INK); p.drum(x, 0.03, z, 0.23, 0.06, INK); };
/* fire protection: a column in the flames, covered in three ways */
export function coat(kind) {
  const p = new Picture({ yaw: 0.6, pitch: 0.2, mid: V(0, 1.75, 0), radius: 3.5, push: 0 }), grow = (t) => smooth(-0.6, 0.6, Math.sin(t * 0.7)); p.box(0, 0.08, 0, 3.8, 0.16, 3.2, STEEL, { f: 'concrete' }); p.column(0, 0, 3.58, 1, 0.9, BLUE, { y0: 0.16 }); p.tips(p.beam(V(-1.9, 3.79, 0), V(1.9, 3.79, 0), 0.42, 0.5, DEEP)); for (const m of [-1, 1]) for (const n of [-1, 1]) p.box(m * 0.44, 3.79, n * 0.14, 0.04, 0.32, 0.19, DEEP);
  // a layer on every face of the section; `deep(y, t)` is how thick it is at that height
  const layer = (rows, deep, tint) => {
    const H = 3.3 / rows; for (let r = 0; r < rows; r++) for (const m of [-1, 1]) {
      const y = 0.23 + (r + 0.5) * H, c = tint(r), put = (x, z, w, d, along) => p.box(x, y, z, w, H, d, c, { f: 'matt', live: (a, s, t) => { const k = deep(y, t); if (k < 0.004) { s.setScalar(0.0001); return; } along(a, s, k); } });
      put(m * 0.5, 0, 1, 0.9, (a, s, k) => { a.x += m * k / 2; s.x = k; s.z = 0.9 + 2 * k; });
      for (const n of [-1, 1]) { put(m * 0.44, n * 0.45, 0.12, 1, (a, s, k) => { a.z += n * k / 2; s.z = k; }); put(m * 0.38, n * 0.2655, 1, 0.369, (a, s, k) => { a.x -= m * k / 2; s.x = k; s.z = 0.369 + k; a.z += n * k / 2; }); }
      put(0, m * 0.081, 0.76, 1, (a, s, k) => { a.z += m * k / 2; s.z = k; s.x = Math.max(0.01, 0.76 - 2 * k); });
    }
  };
  if (kind === 'paint') layer(11, (y, t) => 0.012 + 0.15 * smooth(0, 1, grow(t) * 1.7 - y * 0.2), () => WHITE);
  if (kind === 'spray') layer(15, (y, t) => 0.1 * clamp((((t * 0.16) % 1.4) * 3.6 + 0.3 - y) * 4), (r) => (r % 2 ? PALE : STEEL));
  if (kind === 'boards') for (const [x, z, w, d] of [[-0.62, 0, 0.1, 1.2], [0.62, 0, 0.1, 1.2], [0, 0.56, 1.14, 0.1], [0, -0.56, 1.14, 0.1]]) for (let r = 0; r < 3; r++) p.box(x, 0.772 + r * 1.104, z, w, 1.104, d, r % 2 ? WHITE : PALE, { live: (v, s, t) => { const o = 1 - smooth(-0.75 + r * 0.25, -0.1 + r * 0.25, Math.sin(t * 0.6)); v.x += Math.sign(x) * o * 0.9; v.z += Math.sign(z) * o * 0.9; } });
  for (let k = 0; k < 46; k++) { const a = k * 2.4, r = 1.05 + hash(k) * 0.5; p.box(Math.cos(a) * r, 0.3, Math.sin(a) * r, 0.42, 0.62, 0.42, [WHITE, SKY, PALE, SKY, BLUE][k % 5], { k: 'flame', glow: 0.8, solo: true, push: 0, live: (v, s, t, q) => { const u = (t * (0.5 + hash(k + 2) * 0.4) + hash(k + 6)) % 1; v.y += u * 1.1; v.x *= 1 - u * 0.25; v.z *= 1 - u * 0.25; s.multiplyScalar(Math.sin(Math.min(1, u * 1.15 + 0.12) * Math.PI) + 0.0001); q.premultiply(turn(Y, t * 2 + k)); } }); }
  return p;
}
/* stairs of five kinds */
export function steps(kind) {
  const p = new Picture({ yaw: 0.6, pitch: 0.26, mid: V(0, 1.6, 0), radius: 3.6, push: 0.35 }); let base = 6;
  if (kind === 'one' || kind === 'two') { p.stair(V(-2.4, 0, 0), V(1.2, 2.5, 0), 1.3, 11, kind === 'one' ? { single: true, f: 'plate', tone: [WHITE, PALE] } : {}); p.landing(2.05, 2.5, 0, 1.7, 1.5, { rails: ['z-', 'z+', 'x+'] }); p.person(2.05, 0, -Math.PI / 2, SKY, { y: 2.5 }); }
  if (kind === 'winder') {                                       // a quarter turn on three wedge-shaped treads around a newel post
    const N = V(0.4, 0, 1), flat = turn(X, Math.PI / 2), W = [[[0, 0.09], [0, 1.135], [0.655, 1.135], [0.052, 0.09]], [[0.075, 0.075], [0.655, 1.135], [1.135, 1.135], [1.135, 0.655]], [[0.09, 0.052], [1.135, 0.655], [1.135, 0], [0.09, 0]]];
    p.stair(V(-1.8, 0, 1.6), V(0.4, 1.2, 1.6), 1.2, 6, { sides: [1], f: 'plate', posts: 3 }); W.forEach((c, i) => p.quad(c, 0.05, i % 2 ? PALE : WHITE, { at: V(N.x, 1.375 + i * 0.2, N.z), q: flat, f: 'plate' }));
    p.quad([[0, -0.15], [1.2, 0.26], [1.2, 0.62], [0, 0.2]], 0.06, BLUE, { at: V(0.4, 1.2, 2.17) }); p.quad([[0, -0.18], [1.2, 0.01], [1.2, 0.33], [0, 0.18]], 0.06, BLUE, { at: V(1.57, 1.64, 2.2), q: turn(Y, Math.PI / 2) });
    const post = p.bar(V(N.x, 0.05, N.z), V(N.x, 2.9, N.z), 0.14, DEEP); Object.assign(post, { h: 0.14, w: 0.14 }); p.foot(post, 0.8); const c = p.bar(V(1.57, 0.05, 2.17), V(1.57, 2.75, 2.17), 0.1, DEEP); Object.assign(c, { h: 0.1, w: 0.1 }); p.foot(c, 0.8);
    p.stair(V(1, 1.8, 1), V(1, 2.8, -0.75), 1.2, 5, { sides: [1], f: 'plate', posts: 3, plumb: true }); p.landing(1, 2.8, -1.35, 1.2, 1.2, { rails: ['x-', 'z-', 'x+'], f: 'plate' });
    // the rails go on round the corner: along the lower flight, to the corner post, along the upper one
    for (const [h, d, c] of [[1.02, 0.07, INK], [0.7, 0.035, SKY], [0.4, 0.035, SKY]]) { const k = h > 1 ? 0.03 : 0, low = (u) => V(-1.8 + 2.2 * u, 1.2 * u + h, 2.222), high = (u) => V(1.622, 1.8 + u + h, 1 - 1.75 * u), way = [low(11 / 12 + k), low(1), V(1.57, 1.58 + h, 2.17), high(0), high(0.1 - k)]; way.slice(1).forEach((b, i) => p.tube(way[i], b, d, c)); }
    p.person(-0.75, 1.6, Math.PI / 2, SKY, { y: 0.8 });
  }
  if (kind === 'flights') { base = 7; p.stair(V(-1.9, 0, 0.75), V(0.7, 1.5, 0.75), 1.2, 8, { posts: 3 }); p.landing(1.4, 1.5, 0, 1.4, 2.8, { rails: ['x+', 'z+', 'z-'] }); p.stair(V(1.05, 1.5, -0.75), V(-1.55, 3, -0.75), 1.2, 8, { posts: 3 }); p.landing(-2.25, 3, -0.75, 1.4, 1.4, { rails: ['x-', 'z-', 'z+'] }); p.person(1.5, 0.3, -Math.PI / 2, SKY, { y: 1.5 }); }
  if (kind === 'spiral') {
    const at = (r, a, y) => V(Math.sin(a) * r, y, Math.cos(a) * r), pole = p.tube(V(0, 0.05, 0), V(0, 4.45, 0), 0.2, BLUE), S = 0.42; p.drum(0, 4.47, 0, 0.12, 0.04, INK); p.fix(pole, V(0, 0.025, 0), V(0.6, 0.05, 0.6)); for (const a of [-1, 1]) for (const b of [-1, 1]) p.bolt(pole, V(a * 0.22, 0.05, b * 0.22), Y, 0.09);
    for (let i = 0; i < 16; i++) {
      const a = i * S, y = 0.2 + i * 0.2; p.quad([[-0.07, 0.1], [-0.36, 1.5], [0.36, 1.5], [0.07, 0.1]], 0.05, i % 2 ? WHITE : PALE, { at: V(0, y - 0.025, 0), q: turn(Y, a).multiply(turn(X, Math.PI / 2)), f: 'plate' });
      p.drum(0, y - 0.05, 0, 0.13, 0.12, DEEP); p.bar(at(0.12, a, y - 0.09), at(1.3, a, y - 0.09), 0.05, DEEP, {}, 0.08); p.tube(at(1.44, a, y - 0.05), at(1.44, a, y + 1), 0.045, SKY); if (i) p.tube(at(1.44, a - S, y + 0.8), at(1.44, a, y + 1), 0.07, INK);
    }
    for (let i = 16; i < 20; i++) {                              // the exit: four wedges side by side on one level
      const a = i * S, y = 3.4; p.quad([[-0.021, 0.1], [-0.318, 1.5], [0.318, 1.5], [0.021, 0.1]], 0.05, i % 2 ? WHITE : PALE, { at: V(0, y - 0.025, 0), q: turn(Y, a).multiply(turn(X, Math.PI / 2)), f: 'plate' }); p.bar(at(0.12, a, y - 0.09), at(1.3, a, y - 0.09), 0.05, DEEP, {}, 0.08);
      p.tube(at(1.44, a, y - 0.05), at(1.44, a, y + 1), 0.045, SKY); p.tube(at(1.44, a - S, y + (i > 16 ? 1 : 0.8)), at(1.44, a, y + 1), 0.07, INK);
    }
    p.drum(0, 3.33, 0, 0.13, 0.18, DEEP);
    p.person(Math.sin(1.68) * 0.95, Math.cos(1.68) * 0.95, 1.68 + 1.5, DEEP, { y: 1 });
  }
  p.box(0, -0.05, 0, base, 0.08, 4.8, STEEL, { f: 'concrete', push: 0 }); p.items.unshift(p.items.pop()); return p;   // the floor comes first, so that it turns into the floor
}
/* four ways to hold a panel; the ground is cut open in front */
export function mount(kind) {
  const p = new Picture({ yaw: 0.42, pitch: 0.16, mid: V(0, 0.75, 0), radius: 3.6, push: 0.25 }), q = turn(X, 0.6), pad = kind === 'blocks', d = pad ? 2.95 : 2.1, zc = pad ? -0.875 : -1.3, ZB = kind === 'driven' ? -1.35 : 0;
  for (let i = 0; i < 9; i++) for (let r = 0; r < 3; r++) p.box(-2.4 + i * 0.6, -0.25 - r * 0.5, zc, 0.6, 0.5, d, [PALE, STEEL, INK][r]); p.box(0, -1.54, 0, 5.4, 0.08, 4.7, INK);
  const on = (a, b, c) => V(a, b, c).applyQuaternion(q).add(V(0, 1.75, ZB)), low = ZB ? -0.02 : pad ? 0.47 : -1.25;   // driven posts go into the ground as they are, without a base plate
  for (const m of [-1, 1]) {
    const x = m * 1.35, top = 1.36, c = p.beam(V(x, low, ZB), V(x, top, ZB), 0.16, 0.14, BLUE, {}, X); if (pad) p.foot(c, 0.9);
    // the head: a sloping rafter on the post, a strut under it
    p.bar(on(x, -0.21, -0.85), on(x, -0.21, 0.85), 0.16, DEEP, {}, 0.12, X); p.fix(c, V(x + 0.085, top + 0.02, ZB), V(0.02, 0.3, 0.26)); for (const [y, z] of [[-0.08, 0], [0.1, -0.06], [0.1, 0.06]]) p.bolt(c, V(x + 0.095, top + 0.02 + y, ZB + z), X, 0.05);
    const f = on(x, -0.21, 0.62); p.brace(V(x + 0.08, 0.62, ZB), V(x + 0.08, f.y, f.z), 0.05, SKY, X, { one: true });
    if (kind === 'driven') { p.beam(V(x, -1.25, 0), V(x, m > 0 ? 0.95 : 0.6, 0), 0.16, 0.14, SKY, {}, X); if (m > 0) { p.box(x, 1.2, 0, 0.3, 0.4, 0.3, INK, { push: 0, live: (a, s, t) => { a.y += Math.abs(Math.sin(t * 2.4)) * 0.45; } }); p.box(x, 0.975, 0, 0.26, 0.05, 0.24, STEEL); p.box(x, 1.2, -0.2, 0.2, 0.3, 0.12, STEEL, { push: 0, live: (a, s, t) => { a.y += Math.abs(Math.sin(t * 2.4)) * 0.45; } });
      // the hammer slides on the mast of its rig
      p.box(x, 0.03, -0.56, 0.8, 0.06, 0.86, INK); p.cap(p.beam(V(x, 0.06, -0.33), V(x, 2.2, -0.33), 0.16, 0.14, DEEP, {}, X)); for (const n of [-1, 1]) p.bar(V(x + n * 0.05, 0.06, -0.86), V(x + n * 0.05, 1, -0.38), 0.05, INK); } }
    if (kind === 'screwed') { p.drum(x, -0.6, 0, 0.1, 1.2, STEEL); for (let i = 0; i < 24; i++) p.box(x, -0.12 - i * 0.045, 0, 0.5 - Math.max(0, i - 17) * 0.05, 0.02, 0.14, SKY, { push: 0, live: (a, s, t, r) => r.setFromAxisAngle(Y, t * 1.2 + i * 0.32) }); }
    if (kind === 'concrete') p.drum(x, -0.61, 0, 0.4, 1.26, WHITE, Y, { f: 'concrete' }); if (pad) p.box(x, 0.21, 0, 1.25, 0.42, 1.1, m > 0 ? WHITE : PALE, { f: 'concrete' });
  }
  for (const m of [-1, 1]) p.add(on(0, -0.09, m * 0.55), V(4.36, 0.12, 0.1), STEEL, q); for (let i = 0; i < 3; i++) { const x = (i - 1) * 1.45; panel(p, (a, b, c) => on(x + a, b - 0.02, c), q, 1.43, 2.1); }
  p.person(2.35, -0.7, -0.9, SKY, { hands: HOLD }); return p;
}
