// Drawings for the articles: the six from the book on the Blog page and the scenes inside the articles.
import { Picture, V, X, Y, Z, clamp, smooth, hash, turn, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=44';

export const draw = {
structure: [(p) => {
  for (let i = 0; i < 5; i++) { const x = -3.6 + i * 1.8; for (const m of [-1, 1]) { p.beam(V(x, 0, m * 1.9), V(x, 2.3, m * 1.9), 0.26, 0.22, BLUE, {}, Z); p.beam(V(x, 2.3, m * 1.9), V(x, 3, 0), 0.26, 0.2, i % 2 ? BLUE : DEEP); } }
  for (const [y, z] of [[2.44, 1.9], [2.8, 0.95], [3.16, 0], [2.8, -0.95], [2.44, -1.9]]) p.bar(V(-3.7, y, z), V(3.7, y, z), 0.09, STEEL);
  for (const m of [-1, 1]) { p.bar(V(-3.6, 0.2, m * 1.9), V(-1.8, 2.2, m * 1.9), 0.06, SKY); p.bar(V(-3.6, 2.2, m * 1.9), V(-1.8, 0.2, m * 1.9), 0.06, SKY); }
  p.person(-0.9, 0.5, -0.4, SKY, { hands: [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]] }).put(0, 1.12, 0.4, 0.5, 0.03, 0.34, WHITE); p.person(1.7, 0.7, 0.4, DEEP, { hands: [[-0.5, 1.9, 0.1], [0.3, 0.82, 0.05]] });
}, 0.98],
stairs: [(p) => {
  const n = 12, a = V(-3.4, 0, 0), b = V(0.8, 2.7, 0);
  for (const m of [-1, 1]) {
    const z = m * 0.85, at = (u, y = 0) => a.clone().lerp(b, u).add(V(0, y, z)); p.beam(at(0, 0.1), at(1, 0), 0.34, 0.14, BLUE);
    for (let i = 0; i <= 4; i++) p.bar(at(i / 4, 0.1), at(i / 4, 1.05), 0.07, DEEP); for (const h of [0.6, 1.05]) p.bar(at(0, h), at(1, h), h > 1 ? 0.09 : 0.05, SKY);
    p.beam(V(0.8, 2.62, z), V(3.6, 2.62, z), 0.3, 0.16, BLUE); for (const x of [1, 3.5]) p.beam(V(x, 0, z), V(x, 2.5, z), 0.24, 0.2, DEEP); for (const h of [0.55, 1]) p.bar(V(0.8, 2.75 + h, z), V(3.6, 2.75 + h, z), h === 1 ? 0.09 : 0.05, SKY); for (let i = 0; i < 4; i++) p.bar(V(0.9 + i * 0.88, 2.7, z), V(0.9 + i * 0.88, 3.75, z), 0.07, DEEP);
  }
  for (let i = 0; i < n; i++) { const q = a.clone().lerp(b, (i + 0.6) / n); p.box(q.x, q.y + 0.16, 0, 0.38, 0.06, 1.6, i % 2 ? WHITE : STEEL); }
  for (let i = 0; i < 6; i++) p.box(1.05 + i * 0.47, 2.8, 0, 0.44, 0.06, 1.6, i % 2 ? STEEL : WHITE);
  p.person(2.4, 0, -Math.PI / 2, BLUE, { y: 2.83, hands: [[-0.5, 1.9, 0.1], [0.3, 0.82, 0.05]] }); p.person(-1.25, 0, Math.PI / 2, SKY, { y: 1.42 });
}, 0.92],
solar: [(p) => {
  for (const r of [0, 1]) for (let i = 0; i < 4; i++) {
    const x = -3.15 + i * 2.1, z = -1.5 + r * 2.5, q = turn(V(1, 0, 0), 0.62), on = (a, b, c) => V(a, b, c).applyQuaternion(q).add(V(x, 1.15, z));
    p.add(on(0, 0, 0), V(1.98, 0.08, 1.9), DEEP, q); for (let k = 1; k < 4; k++) p.add(on(-0.99 + k * 0.495, 0.045, 0), V(0.03, 0.02, 1.86), SKY, q); for (let k = 0; k < 4; k++) p.add(on(0, 0.045, -0.93 + k * 0.62), V(1.96, 0.02, 0.04), SKY, q);
    for (const m of [-1, 1]) p.add(on(0, -0.1, m * 0.5), V(2.08, 0.1, 0.1), STEEL, q); for (const m of [-0.7, 0.7]) { p.bar(V(x + m, 0, z - 0.45), V(x + m, 1.36, z - 0.45), 0.1, BLUE); p.bar(V(x + m, 0, z + 0.45), V(x + m, 0.76, z + 0.45), 0.1, BLUE); p.bar(V(x + m, 0.15, z + 0.45), V(x + m, 1.2, z - 0.45), 0.06, SKY); }
  }
  p.person(-0.3, 0.1, 2.7, BLUE, { hands: [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]] }).put(0, 1.12, 0.4, 0.4, 0.03, 0.3, WHITE);
}, 1.02],
welding: [(p) => {
  for (const x of [-2.5, 2.5]) { p.beam(V(x, 0.72, -0.9), V(x, 0.72, 0.9), 0.24, 0.24, INK); for (const z of [-0.7, 0.7]) p.bar(V(x, 0, z), V(x, 0.62, z), 0.14, INK); }
  p.beam(V(-3.8, 1.28, 0), V(3.8, 1.28, 0), 0.86, 0.66, BLUE); for (let i = 0; i < 6; i++) p.box(-3 + i * 1.2, 1.28, 0, 0.07, 0.66, 0.62, SKY);
  p.beam(V(0.6, 1.72, 0), V(0.6, 3.5, 0), 0.6, 0.5, DEEP, {}, V(1, 0, 0)); p.box(0.6, 1.76, 0, 1.1, 0.08, 0.66, WHITE); p.box(0.6, 3.54, 0, 0.9, 0.08, 0.7, WHITE);
  p.person(1.5, 1.35, Math.PI + 0.35, SKY, { mask: true, hands: [[-0.12, 1.5, 0.55], [0.2, 1.4, 0.5]] }); p.sparks(V(1.02, 1.84, 0.36), 14, 0.9, 2);
  p.person(-2.1, 1.35, Math.PI - 0.2, DEEP, { mask: true, hands: [[-0.12, 1.3, 0.6], [0.2, 1.25, 0.5]] }); p.sparks(V(-1.9, 1.02, 0.42), 14, 0.9, 7);
}, 1.02],
dismantling: [(p) => {
  p.crane(1.9, -1.1, V(-2.2, 6, 0.2), V(-2.2, 4.3, 0.2)); p.beam(V(-3.7, 3.5, 0.2), V(-0.7, 3.5, 0.2), 0.34, 0.28, SKY, { live: (a, _, t) => { a.y += Math.sin(t * 0.8) * 0.12; } }); for (const m of [-1, 1]) p.bar(V(-2.2, 4.2, 0.2), V(-2.2 + m * 1.2, 3.66, 0.2), 0.04, INK);
  for (const x of [-3.9, -2.2, -0.5]) for (const z of [-1.4, 1.5]) p.beam(V(x, 0, z), V(x, x < -3 || z < 0 ? 2.4 : 1.3, z), 0.26, 0.22, BLUE, {}, V(1, 0, 0)); p.beam(V(-3.9, 2.5, -1.4), V(-0.5, 2.5, -1.4), 0.26, 0.22, DEEP); p.beam(V(-3.9, 2.5, -1.4), V(-3.9, 2.5, 1.5), 0.26, 0.22, DEEP);
  for (let i = 0; i < 7; i++) p.beam(V(1.2, 0.16 + (i > 3) * 0.28, 1.2 + (i % 4) * 0.36), V(4.1, 0.16 + (i > 3) * 0.28, 1.2 + (i % 4) * 0.36), 0.26, 0.24, i % 2 ? BLUE : STEEL); p.person(0.2, 1.9, -0.9, SKY, { hands: [[-0.5, 1.9, 0.1], [0.3, 1.9, 0.1]] });
}, 0.8, 0.1, -0.7],
steels: [(p) => {
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r > 2); i++) { const x = -3.7 + i * 0.86, y = 0.42 + r * 0.84, z = ((i * 3 + r * 2) % 4) * 0.14 - 0.2; p.box(x, y, z, 0.8, 0.78, 3.4, r % 2 ? BLUE : DEEP); p.box(x, y, z + 1.71, 0.6, 0.58, 0.02, INK, { push: 0 }); }
  const tube = (x, y, r, z) => { const late = (x + y) * 0.1; for (let k = 0; k < 4; k++) p.box(x, y, z, r * 2, r * 0.83, 3.4, k % 2 ? WHITE : PALE, { q: turn(Z, k * Math.PI / 4), late }); for (let k = 0; k < 4; k++) p.box(x, y, z + 1.71, r * 1.6, r * 0.66, 0.03, INK, { q: turn(Z, k * Math.PI / 4), push: 0, late }); };
  for (const [x, y, r] of [[1, 0.62, 0.62], [2.3, 0.62, 0.62], [3.6, 0.62, 0.62], [1.65, 1.74, 0.62], [2.95, 1.74, 0.62], [2.3, 2.86, 0.62], [3.75, 2.54, 0.36]]) tube(x, y, r, ((x * 7) % 3) * 0.12 - 0.2);
}, 0.98],
};
export function tower(cols) {
  const [A, B, C2, F] = cols, p = new Picture({ yaw: 0.36, pitch: 0.16, mid: V(0, 2.1, 0), radius: 4.6, push: 0 });
  for (let i = 0; i < 6; i++) { const x = -5 + i * 2; for (const z of [-1.6, 1.6]) { p.beam(V(x, 0, z), V(x, 4.2, z), 0.32, 0.28, A, {}, Z); p.box(x, 0.04, z, 0.56, 0.08, 0.56, B); } for (const y of [2.1, 4.2]) p.beam(V(x, y, -1.6), V(x, y, 1.6), 0.3, 0.24, B); }
  for (let i = 0; i < 5; i++) {
    const x = -5 + i * 2;
    for (const z of [-1.6, 1.6]) for (const y of [2.1, 4.2]) p.beam(V(x, y, z), V(x + 2, y, z), 0.3, 0.24, y > 3 ? A : B);
    p.bar(V(x, 0.1, -1.6), V(x + 2, 2, -1.6), 0.07, C2); p.bar(V(x + 2, 0.1, -1.6), V(x, 2, -1.6), 0.07, C2); p.bar(V(x, 2.3, -1.6), V(x + 2, 4.1, -1.6), 0.07, C2);
    for (let k = 0; k < 4; k++) p.box(x + 0.25 + k * 0.5, 2.3, 0, 0.47, 0.05, 3, k % 2 ? F : C2);
    for (const h of [0.5, 0.95]) for (let k = 0; k < 2; k++) p.bar(V(x + k, 2.3 + h, 1.6), V(x + k + 1, 2.3 + h, 1.6), 0.07, C2);
    p.bar(V(x + 1, 2.3, 1.6), V(x + 1, 3.25, 1.6), 0.07, B);
  }
  for (const e of p.items) e.late = clamp((e.p.x + 5.2) / 10.4);
  return p;
}

/* ---------- scenes inside the articles ---------- */
const HOLD = [[-0.2, 1.1, 0.42], [0.2, 1.1, 0.42]], REACH = [[-0.2, 1.3, 0.55], [0.2, 1.3, 0.55]], SIGNAL = [[-0.5, 1.9, 0.1], [0.5, 1.9, 0.1]];
const sheet = (g) => g.put(0, 1.12, 0.5, 0.42, 0.03, 0.3, WHITE);
function round(p, x, y, z, r, l, c, axis = Y, o = {}) { const base = axis === Y ? turn(X, Math.PI / 2) : axis === X ? turn(Y, Math.PI / 2) : turn(Z, 0); return [0, 1, 2, 3].map((k) => p.add(V(x, y, z), V(r * 1.848, r * 0.765, l), c, base.clone().multiply(turn(Z, k * Math.PI / 4)), o)); }
export function big(name, view) {                         // a drawing of the book without the book
  const [make, k] = draw[name], p = new Picture({ yaw: -0.42, pitch: 0.26, mid: V(0, 1.6, 0), radius: 4.6, push: 0.4, ...view }); make(p); for (const e of p.items) { e.p.multiplyScalar(k); e.s.multiplyScalar(k); } return p;
}
// one hall in four stages: ground, columns, girders, walls and roof
export function hall(stage) {
  const p = new Picture({ yaw: 0.62, pitch: 0.28, mid: V(0, 1.6, 0), radius: 5.4 }), at = (n, f) => { const from = p.items.length; f(); if (stage < n) for (let i = from; i < p.items.length; i++) p.items[i] = null; }, xs = [-4.2, -1.4, 1.4, 4.2];
  p.box(0, 0.06, 0, 10, 0.12, 5.6, PALE); for (const x of xs) for (const z of [-2.2, 2.2]) { p.box(x, 0.2, z, 0.8, 0.22, 0.8, STEEL); for (const m of [-1, 1]) p.box(x + m * 0.26, 0.42, z, 0.07, 0.3, 0.07, INK); }
  at(2, () => { for (const x of xs) for (const z of [-2.2, 2.2]) p.beam(V(x, 0.3, z), V(x, 3, z), 0.34, 0.3, BLUE, {}, Z); });
  at(3, () => { for (const x of xs) for (const m of [-1, 1]) p.beam(V(x, 3.1, m * 2.3), V(x, 4, 0), 0.32, 0.26, DEEP); for (const [y, z] of [[3.24, 2.2], [3.66, 1.1], [4.1, 0], [3.66, -1.1], [3.24, -2.2]]) p.bar(V(-4.4, y, z), V(4.4, y, z), 0.12, STEEL); });
  at(4, () => { for (let i = 0; i < 10; i++) { const x = -4.05 + i * 0.9; p.box(x, 1.65, -2.45, 0.87, 2.7, 0.1, i % 2 ? WHITE : SKY); if (i < 7) p.add(V(x, 3.78, -1.18), V(0.87, 0.08, 2.6), i % 2 ? WHITE : PALE, turn(X, -0.36)); if (i < 4) p.box(x, 1.65, 2.45, 0.87, 2.7, 0.1, i % 2 ? WHITE : SKY); } });
  const S = [[[-2.6, 0.6, 2.6, REACH], [0.6, -0.4, 0.4, HOLD]], [[-2.4, 1.4, -1, REACH], [0.2, 2.9, 2.9, SIGNAL]], [[0, 1.2, 2.6, SIGNAL], [2.6, 0.2, -2.4, HOLD]], [[2.2, 1.2, 0.3, HOLD], [0.6, 3, 2.7, REACH]]][stage - 1];
  S.forEach(([x, z, f, h], i) => { const g = p.person(x, z, f, i ? DEEP : SKY, { y: 0.12, hands: h }); if (h === HOLD) sheet(g); }); return p;
}
// dismantling: the site is closed, then the steel goes away on a trailer
export function closed() {
  const p = big('structure', { yaw: 0.6, pitch: 0.3, mid: V(0, 1.1, 0), radius: 5.6 }); for (let i = 0; i < 9; i++) { p.box(-5 + i * 1.25, 0.55, 3.4, 1.15, 0.5, 0.05, i % 2 ? WHITE : BLUE); p.box(-5.6 + i * 1.25, 0.45, 3.4, 0.08, 0.9, 0.08, INK); }
  p.box(4.6, 0.6, 1.8, 0.8, 1.2, 0.5, INK); p.box(4.6, 0.75, 2.08, 0.5, 0.5, 0.05, SKY, { live: (a, s, t) => s.multiplyScalar(Math.sin(t * 4) > 0 ? 1 : 0.4) }); p.person(4.5, 2.9, Math.PI, SKY, { hands: REACH }); sheet(p.person(0.4, 4.3, 0.2, DEEP, { hands: HOLD })); return p;
}
export function haul() {
  const p = new Picture({ yaw: 0.6, pitch: 0.26, mid: V(0.8, 1.2, 0), radius: 5.8 }); p.trailer(-1, 0, 7.4);
  for (let i = 0; i < 9; i++) p.beam(V(-4.4, 1.2 + Math.floor(i / 4) * 0.34, -0.85 + (i % 4) * 0.55 + Math.floor(i / 4) * 0.1), V(1.8, 1.2 + Math.floor(i / 4) * 0.34, -0.85 + (i % 4) * 0.55 + Math.floor(i / 4) * 0.1), 0.3, 0.3, [BLUE, SKY, STEEL][i % 3]);
  p.beam(V(-4, 3, 0), V(1.4, 3, 0), 0.32, 0.3, WHITE, { push: 0, live: (a, s, t) => { a.y += Math.sin(t * 0.8) * 0.35; } }); for (let i = 0; i < 14; i++) p.box(-2.6 + hash(i) * 2.4, 0.2 + hash(i + 4) * 0.5, 3 + hash(i + 9) * 1, 0.7, 0.16, 0.3, i % 2 ? STEEL : DEEP, { q: turn(Y, hash(i + 2) * 3) }); p.person(1.4, 2.4, Math.PI - 0.3, SKY, { hands: SIGNAL }); sheet(p.person(3, 2.7, 2.6, DEEP, { hands: HOLD })); return p;
}
export function tig() {
  const p = new Picture({ yaw: 0.5, pitch: 0.22, mid: V(0, 1.25, 0), radius: 3, push: 0.3 }), spin = (a, s, t, q) => q.premultiply(turn(X, t * 0.6)); for (const x of [-1.3, 1.3]) { p.box(x, 0.4, 0, 0.3, 0.8, 1.1, INK); for (const m of [-1, 1]) round(p, x, 0.92, m * 0.32, 0.16, 0.3, DEEP, X); }
  for (const m of [-1, 1]) for (const e of round(p, m * 1.05, 1.4, 0, 0.46, 2, m > 0 ? WHITE : SKY, X)) e.live = spin; for (const e of round(p, 0, 1.4, 0, 0.49, 0.09, BLUE, X)) e.live = spin; for (const m of [-1, 1]) { round(p, m * 2.06, 1.4, 0, 0.36, 0.03, INK, X); }
  p.person(0.15, 1.35, Math.PI, BLUE, { mask: true, hands: [[-0.15, 1.45, 0.6], [0.25, 1.35, 0.6]] }); p.sparks(V(0, 1.5, 0.48), 5, 0.3, 4); round(p, 2.2, 0.75, -0.9, 0.24, 1.5, SKY); p.box(2.2, 1.6, -0.9, 0.12, 0.2, 0.12, INK); return p;
}
/* fire protection: a column in the flames, covered in three ways */
export function coat(kind) {
  const p = new Picture({ yaw: 0.6, pitch: 0.2, mid: V(0, 1.75, 0), radius: 3.5, push: 0 }), grow = (t) => smooth(-0.6, 0.6, Math.sin(t * 0.7)); p.box(0, 0.08, 0, 3.8, 0.16, 3.2, STEEL); p.box(0, 0.22, 0, 1.3, 0.12, 1.3, INK); p.beam(V(0, 0.28, 0), V(0, 3.6, 0), 1, 0.9, BLUE, {}, X); p.beam(V(-1.9, 3.8, 0), V(1.9, 3.8, 0), 0.42, 0.5, DEEP);
  if (kind === 'paint') for (let k = 0; k < 72; k++) { const side = k % 4, a = hash(k) - 0.5, y = 0.5 + (Math.floor(k / 4) + hash(k + 5) * 0.6) * 0.17, d = 0.52; p.box(side < 2 ? (side ? d : -d) : a * 0.9, y, side < 2 ? a * 0.85 : (side > 2 ? 0.34 : -0.34), 0.34, 0.3, 0.34, k % 3 ? WHITE : PALE, { live: (v, s, t) => { const g = clamp(grow(t) * 1.4 - hash(k + 8) * 0.4); s.multiplyScalar(0.12 + g * 0.88); } }); }
  if (kind === 'spray') for (let k = 0; k < 150; k++) { const y = 0.4 + (k % 25) * 0.13, w = Math.floor(k / 25), [x, z] = [[-0.52, -0.25], [-0.52, 0.25], [0.52, -0.25], [0.52, 0.25], [0, 0.2], [0, -0.2]][w]; p.box(x + (hash(k) - 0.5) * 0.1, y, z + (hash(k + 3) - 0.5) * 0.1, 0.2 + hash(k + 1) * 0.14, 0.18, w < 4 ? 0.52 : 0.3, k % 3 ? PALE : STEEL, { live: (v, s, t) => { const h = ((t * 0.16) % 1.4) * 3.6 + 0.3; s.multiplyScalar(clamp((h - y) * 4, 0.0001)); } }); }
  if (kind === 'boards') for (const [x, z, w, d] of [[-0.62, 0, 0.1, 1.2], [0.62, 0, 0.1, 1.2], [0, 0.56, 1.14, 0.1], [0, -0.56, 1.14, 0.1]]) for (let r = 0; r < 3; r++) p.box(x, 0.84 + r * 1.08, z, w, 1.04, d, r % 2 ? WHITE : PALE, { live: (v, s, t) => { const o = 1 - smooth(-0.75 + r * 0.25, -0.1 + r * 0.25, Math.sin(t * 0.6)); v.x += Math.sign(x) * o * 0.9; v.z += Math.sign(z) * o * 0.9; } });
  for (let k = 0; k < 46; k++) { const a = k * 2.4, r = 1.05 + hash(k) * 0.5; p.box(Math.cos(a) * r, 0.2, Math.sin(a) * r, 0.26, 0.42, 0.26, [WHITE, SKY, BLUE][k % 3], { live: (v, s, t, q) => { const u = (t * (0.5 + hash(k + 2) * 0.4) + hash(k + 6)) % 1; v.y += u * 1.7; v.x *= 1 - u * 0.25; v.z *= 1 - u * 0.25; s.multiplyScalar(Math.sin(Math.min(1, u * 1.15 + 0.12) * Math.PI) + 0.0001); q.premultiply(turn(Y, t * 2 + k)); } }); }
  return p;
}
/* stairs of five kinds */
export function steps(kind) {
  const p = new Picture({ yaw: 0.6, pitch: 0.26, mid: V(0, 1.6, 0), radius: 3.6, push: 0.35 }), rail = (a, b) => { p.bar(a.clone().add(V(0, 1, 0)), b.clone().add(V(0, 1, 0)), 0.07, INK); for (let i = 0; i < 4; i++) { const q = a.clone().lerp(b, (i + 0.5) / 4); p.bar(q, q.clone().add(V(0, 1, 0)), 0.05, SKY); } };
  const flight = (a, b, n, w, two, side) => { const d = b.clone().sub(a).setY(0).normalize(), s = V(-d.z, 0, d.x), yaw = Math.atan2(d.x, d.z); for (const m of two ? [-1, 1] : [0]) p.beam(a.clone().addScaledVector(s, m * w * 0.42), b.clone().addScaledVector(s, m * w * 0.42), two ? 0.3 : 0.36, two ? 0.16 : 0.34, BLUE); for (let i = 0; i < n; i++) { const q = a.clone().lerp(b, (i + 0.5) / n); p.add(V(q.x, q.y + 0.24, q.z), V(w, 0.08, 0.36), i % 2 ? WHITE : PALE, turn(Y, yaw)); if (!two) p.box(q.x, q.y + 0.17, q.z, 0.2, 0.1, 0.2, DEEP); } for (const m of side || [1]) rail(a.clone().addScaledVector(s, m * w * 0.48).add(V(0, 0.2, 0)), b.clone().addScaledVector(s, m * w * 0.48).add(V(0, 0.2, 0))); };
  const deck = (x, y, z, w, d) => { p.box(x, y, z, w, 0.1, d, WHITE); p.box(x, y - 0.14, z, w * 0.96, 0.18, d * 0.9, DEEP); for (const a of [-1, 1]) for (const b of [-1, 1]) p.bar(V(x + a * w * 0.42, 0, z + b * d * 0.4), V(x + a * w * 0.42, y - 0.2, z + b * d * 0.4), 0.13, BLUE); };
  if (kind === 'one' || kind === 'two') { flight(V(-2.4, 0, 0), V(1.2, 2.5, 0), 11, 1.3, kind === 'two', kind === 'two' ? [-1, 1] : [1]); deck(2.1, 2.7, 0, 1.7, 1.6); p.person(2.1, 0, -Math.PI / 2, SKY, { y: 2.75 }); }
  if (kind === 'winder') { flight(V(-1.9, 0, 1.6), V(0.2, 1.3, 1.6), 6, 1.2, true); for (let i = 0; i < 4; i++) { const a = 0.2 + i * 0.4; p.add(V(0.35 + Math.sin(a) * 0.62, 1.62 + i * 0.2, 1 + Math.cos(a) * 0.62), V(0.5, 0.08, 1.25), i % 2 ? PALE : WHITE, turn(Y, a)); } p.bar(V(0.3, 0, 1), V(0.3, 3.4, 1), 0.16, BLUE); flight(V(1.05, 2.1, 0.7), V(1.05, 3.2, -1.2), 5, 1.2, true); p.person(-1.2, 1.6, Math.PI / 2, SKY, { y: 0.72 }); }
  if (kind === 'flights') { flight(V(-1.9, 0, 0.75), V(0.7, 1.5, 0.75), 7, 1.2, true); deck(1.4, 1.75, 0, 1.4, 2.8); flight(V(0.7, 1.75, -0.75), V(-1.9, 3.3, -0.75), 7, 1.2, true, [-1]); p.person(1.4, 0.4, -Math.PI / 2, SKY, { y: 1.8 }); }
  if (kind === 'spiral') { round(p, 0, 1.9, 0, 0.17, 3.8, BLUE); let last; for (let i = 0; i < 16; i++) { const a = i * 0.42, y = 0.2 + i * 0.2; p.add(V(Math.sin(a) * 0.85, y, Math.cos(a) * 0.85), V(0.55, 0.08, 1.45), i % 2 ? WHITE : PALE, turn(Y, a)); const q = V(Math.sin(a) * 1.5, y, Math.cos(a) * 1.5); p.bar(q, q.clone().add(V(0, 1, 0)), 0.05, SKY); if (last) p.bar(last, q.clone().add(V(0, 1, 0)), 0.08, INK); last = q.clone().add(V(0, 1, 0)); } p.person(Math.sin(2.52) * 0.95, Math.cos(2.52) * 0.95, 2.52 + 1.5, DEEP, { y: 1.42 }); }
  p.box(0, -0.05, 0, 6, 0.08, 4, STEEL); return p;
}
/* four ways to hold a panel; the ground is cut open in front */
export function mount(kind) {
  const p = new Picture({ yaw: 0.42, pitch: 0.16, mid: V(0, 0.75, 0), radius: 3.6, push: 0.25 }), q = turn(X, 0.6), deep = kind === 'blocks' ? 0.3 : -1.25; for (let i = 0; i < 9; i++) for (let r = 0; r < 3; r++) p.box(-2.4 + i * 0.6, -0.28 - r * 0.5, -1.3, 0.58, 0.48, 2.1, [PALE, STEEL, INK][r]);
  p.box(0, -1.62, 0, 5.4, 0.08, 4.6, INK); for (const m of [-1, 1]) { const x = m * 1.35, z = 0, o = {}; p.bar(V(x, deep, z), V(x, 1.35, z), 0.16, BLUE, o);
    if (kind === 'driven') { p.box(x, 1.5, z, 0.44, 0.34, 0.44, INK, { push: 0, live: (a, s, t) => { a.y += Math.abs(Math.sin(t * 2.4 + m)) * 0.55; if (m < 0) s.setScalar(0.0001); } }); p.box(x, deep - 0.08, z, 0.1, 0.18, 0.1, DEEP); }
    if (kind === 'screwed') for (let i = 0; i < 10; i++) p.box(x, -0.2 - i * 0.11, z, 0.56, 0.05, 0.16, SKY, { push: 0, live: (a, s, t, r) => r.setFromAxisAngle(Y, t * 1.6 + i * 0.65) });
    if (kind === 'concrete') p.box(x, -0.62, z, 0.8, 1.15, 0.8, WHITE); if (kind === 'blocks') for (const k of [-1, 1]) p.box(x + k * 0.36, 0.22, z, 0.62, 0.42, 1.1, k > 0 ? WHITE : PALE); }
  const on = (a, b, c) => V(a, b, c).applyQuaternion(q).add(V(0, 1.75, 0)), hide = kind === 'driven' ? 1 : 0; for (let i = 0; i < 3; i++) { const x = (i - 1) * 1.45; p.add(on(x, hide * 0.55, 0), V(1.4, 0.08, 2.1), DEEP, q); for (let k = 1; k < 4; k++) { p.add(on(x - 0.7 + k * 0.35, hide * 0.55 + 0.05, 0), V(0.03, 0.02, 2.06), SKY, q); p.add(on(x, hide * 0.55 + 0.05, -1.05 + k * 0.52), V(1.38, 0.02, 0.03), SKY, q); } } if (!hide) for (const m of [-1, 1]) p.add(on(0, -0.12, m * 0.5), V(4.3, 0.12, 0.12), STEEL, q);
  p.person(2.35, -0.7, -0.9, SKY, { hands: HOLD }); return p;
}
