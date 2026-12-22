// Drawings for Career and the five job offers: a giant tool for every trade and small scenes of the work.
import { Picture, V, X, Y, Z, clamp, smooth, hash, turn, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=44';

const HOLD = [[-0.2, 1.1, 0.42], [0.2, 1.1, 0.42]], REACH = [[-0.2, 1.3, 0.55], [0.2, 1.3, 0.55]], UP = [[-0.3, 0.82, 0.05], [0.35, 1.95, 0.25]];
const none = (s) => s.setScalar(0.0001);
// a round part made of four crossed boxes; axis is the one it turns about
function round(p, x, y, z, r, l, c, axis = Y, o = {}) {
  const base = axis === Y ? turn(X, Math.PI / 2) : axis === X ? turn(Y, Math.PI / 2) : turn(Z, 0);
  return [0, 1, 2, 3].map((k) => p.add(V(x, y, z), V(r * 1.848, r * 0.765, l), c, base.clone().multiply(turn(Z, k * Math.PI / 4)), o));
}
const hexagon = (p, x, y, z, f, h, c, o) => [0, 1, 2].map((k) => p.box(x, y, z, f, h, f / 1.732, c, { ...o, q: turn(Y, k * Math.PI / 3) }));
const spin = (axis, speed) => (a, s, t, q) => q.premultiply(turn(axis, t * speed));
// everything added by the function moves together
function group(p, make, live) { const from = p.items.length; make(); for (const e of p.items.slice(from)) { const own = e.live; e.push = 0; e.live = (a, s, t, q) => { own?.(a, s, t, q); live(a, s, t, q); }; } }
const table = (p, x, z, w, d, y = 0.9) => { p.box(x, y - 0.05, z, w, 0.1, d, STEEL); for (const a of [-1, 1]) for (const b of [-1, 1]) p.box(x + a * (w / 2 - 0.1), (y - 0.1) / 2, z + b * (d / 2 - 0.1), 0.1, y - 0.1, 0.1, INK); };
const tools = (p, x, z, c = BLUE) => { p.box(x, 0.24, z, 0.8, 0.46, 0.42, c); p.box(x, 0.49, z, 0.84, 0.06, 0.46, INK); p.bar(V(x - 0.25, 0.66, z), V(x + 0.25, 0.66, z), 0.05, INK); for (const m of [-1, 1]) p.bar(V(x + m * 0.25, 0.5, z), V(x + m * 0.25, 0.66, z), 0.05, INK); };
const wrench = (g, at) => { const e = g.put(...at, 0.08, 0.6, 0.06, INK), q0 = e.q.clone(); e.live = (a, s, t, q) => q.copy(q0).multiply(turn(Z, Math.sin(t * 2.4) * 0.6)); };

/* ---------- giant tools ---------- */
export function mask() {
  const p = new Picture({ yaw: 0.55, pitch: 0.16, mid: V(0, 2.1, 0), radius: 4.1, push: 0.35 });
  p.box(0, 0.1, 0, 4.4, 0.2, 3.4, PALE);
  p.box(0, 0.75, 1.2, 1.9, 1.1, 0.22, BLUE, { q: turn(X, -0.16) }); p.box(0, 1.55, 1.3, 2.3, 0.7, 0.22, BLUE);
  p.box(0, 2.45, 1.32, 2.5, 1.2, 0.18, INK); p.box(0, 2.45, 1.44, 1.95, 0.74, 0.08, SKY, { live: () => {} });
  for (const m of [-1, 1]) { p.box(m * 1.12, 2.45, 1.44, 0.28, 1.2, 0.14, BLUE); p.box(0, 2.45 + m * 0.52, 1.44, 2.5, 0.2, 0.14, BLUE); }
  p.box(0, 3.35, 1.15, 2.4, 0.75, 0.22, BLUE, { q: turn(X, -0.4) }); p.box(0, 3.8, 0.5, 2.2, 0.2, 1.1, DEEP, { q: turn(X, 0.16) });
  for (const m of [-1, 1]) { for (const [y, h, w] of [[0.95, 1.2, 1.2], [2.1, 1.3, 1.7], [3.15, 1, 1.5]]) p.box(m * 1.32, y, 0.55, 0.2, h, w, DEEP, { q: turn(Y, m * 0.12) }); round(p, m * 1.52, 2.5, 0.1, 0.42, 0.22, INK, X); round(p, m * 1.64, 2.5, 0.1, 0.2, 0.2, SKY, X); }
  for (let k = 0; k < 7; k++) { const a = Math.PI + (k / 6) * Math.PI; p.box(Math.cos(a) * 1.35, 2.5, -0.1 + Math.sin(a) * 1.35, 0.72, 0.34, 0.12, STEEL, { q: turn(Y, -a + Math.PI / 2) }); }
  const glass = p.items.find((e) => e.c === SKY); glass.c = SKY.clone(); glass.live = (a, s, t) => glass.c.lerpColors(SKY, WHITE, hash(Math.floor(t * 9)) * 0.9);
  p.person(-0.75, 2.35, Math.PI - 0.2, SKY, { mask: true, hands: REACH, y: 0.0 }); p.sparks(V(-0.62, 1.3, 1.62), 18, 0.9, 3);
  p.person(1.9, 2.3, 2.7, DEEP, { hands: UP }); p.box(2.6, 0.45, 1.2, 0.7, 0.9, 0.8, INK); p.box(2.6, 0.95, 1.2, 0.6, 0.1, 0.7, SKY);
  return p;
}
export function roller() {
  const p = new Picture({ yaw: 0.72, pitch: 0.42, mid: V(0, 0.9, 0), radius: 5, push: 0.3 }), R = 0.85, go = (t) => -Math.cos(t * 0.5) * 3.2, ahead = (a, s, t) => { a.z += go(t); };
  for (let i = 0; i < 13; i++) { const z = -4.2 + i * 0.7; p.box(0, 0.04, z, 5.6, 0.08, 0.66, WHITE); const k = (z + 3.2) / 6.4; p.box(0, 0.1, z, 3.5, 0.05, 0.7, i % 2 ? BLUE : DEEP, { push: 0, live: (a, s, t) => { const u = (t * 0.5 % (2 * Math.PI)) / Math.PI, on = u < 1 ? smooth(z - 0.4, z + 0.3, go(t)) : 1 - smooth(1.55, 1.95, u + (hash(i) - 0.5) * 0.2); s.x *= Math.max(0.0001, k > 1.1 || k < -0.1 ? 0 : on); if (on < 0.01) none(s); } }); }
  for (const e of round(p, 0, R + 0.1, 0, R, 3.4, SKY, X, { push: 0 })) e.live = (a, s, t, q) => { a.z += go(t); q.premultiply(turn(X, go(t) / R)); };
  for (const m of [-1, 1]) for (const e of round(p, m * 1.76, R + 0.1, 0, 0.3, 0.14, INK, X, { push: 0 })) e.live = ahead;
  group(p, () => { p.bar(V(1.85, R + 0.1, 0), V(2.25, R + 0.1, 0), 0.16, INK); p.bar(V(2.25, R + 0.02, 0), V(2.25, 1.35, -1.5), 0.16, INK); p.bar(V(2.3, 1.35, -1.5), V(0, 1.35, -1.5), 0.16, INK); p.bar(V(0, 1.35, -1.5), V(0, 1.6, -2.6), 0.18, INK); p.bar(V(0, 1.55, -2.4), V(0, 2, -4.3), 0.4, BLUE); }, ahead);
  group(p, () => { p.person(-0.62, -3, 0, WHITE, { hands: [[0.1, 1.6, 0.3], [0.45, 1.6, 0.35]] }); p.person(0.62, -3.5, 0, SKY, { hands: [[-0.45, 1.65, 0.3], [-0.1, 1.65, 0.35]] }); }, ahead);
  round(p, -3.6, 0.6, 1.6, 0.75, 1.2, DEEP); round(p, -3.6, 1.22, 1.6, 0.64, 0.06, SKY); p.person(-3.4, 0.2, 0.6, DEEP, { hands: HOLD });
  return p;
}
export function cutter() {
  const p = new Picture({ yaw: 0.5, pitch: 0.42, mid: V(0, 1.6, 0), radius: 4.9, push: 0.3 }), P = [V(-1.7, 0, -1.3), V(0, 0, 1.4), V(1.7, 0, -1.3)], K = 0.13;
  const way = (u) => { u = clamp(u); return u < 0.5 ? P[0].clone().lerp(P[1], u * 2) : P[1].clone().lerp(P[2], u * 2 - 1); }, at = (t) => { const c = (t * K + 0.35) % 1; return { u: smooth(0, 0.72, c) * 1, lift: smooth(0.72, 0.8, c) * (1 - smooth(0.93, 1, c)), wipe: smooth(0.8, 0.95, c), c }; };
  const ride = (a, s, t) => { const g = at(t), w = g.c > 0.8 ? P[2].clone().lerp(P[0], smooth(0.8, 0.95, g.c)) : way(g.u); a.x += w.x; a.z += w.z; a.y += g.lift * 0.9; };
  p.box(0, 0.2, 0, 6.4, 0.4, 4.8, INK); p.box(0, 0.65, 0, 5.6, 0.5, 4.2, WHITE);
  for (let i = 0; i < 28; i++) { const u = (i + 0.5) / 28, w = way(u); p.box(w.x, 0.91, w.z, 0.62, 0.06, 0.34, i % 2 ? BLUE : DEEP, { push: 0, q: turn(Y, 0), live: (a, s, t) => { const g = at(t); if (g.u < u || g.wipe > 1 - u * 0.9) none(s); } }); }
  for (const [y, r, l, c] of [[1.75, 0.34, 1.6, STEEL], [2.75, 0.62, 0.7, BLUE], [3.45, 0.85, 0.8, DEEP], [4.3, 0.6, 1, INK]]) for (const e of round(p, 0, y, 0, r, l, c, Y, { push: 0 })) e.live = (a, s, t, q) => { q.premultiply(turn(Y, t * 5)); ride(a, s, t); };
  for (let k = 0; k < 8; k++) p.box(0, 1.1 + k * 0.17, 0, 0.86, 0.12, 0.2, WHITE, { push: 0, live: (a, s, t, q) => { q.setFromAxisAngle(Y, t * 5 + k * 0.42); ride(a, s, t); } });
  for (let k = 0; k < 18; k++) p.box(0, 1, 0, 0.12, 0.05, 0.12, k % 2 ? SKY : BLUE, { push: 0, live: (a, s, t) => { const g = at(t), u = (t * 1.5 + k / 18) % 1, d = k * 2.4; ride(a, s, t); if (g.c > 0.72) { none(s); return; } a.x += Math.cos(d) * (0.4 + u * 1.2); a.z += Math.sin(d) * (0.4 + u * 1.2); a.y += Math.sin(u * 3.1) * 0.7; } });
  p.box(3.9, 0.55, 1.6, 0.9, 1.1, 0.5, INK, { q: turn(Y, -0.4) }); p.box(3.88, 1.35, 1.6, 1, 0.65, 0.12, SKY, { q: turn(Y, -0.4) }); p.person(4.25, 2.5, Math.PI + 0.4, BLUE, { hands: REACH }); p.person(-3.7, 1.7, 1.9, SKY, { hands: HOLD }).put(0, 1.12, 0.5, 0.4, 0.03, 0.3, WHITE);
  return p;
}
export function vice() {
  const p = new Picture({ yaw: 0.6, pitch: 0.26, mid: V(0.3, 2.1, 0), radius: 5.2, push: 0.3 }), open = (t) => (0.5 + 0.5 * Math.sin(t * 0.7)) * 0.7, slide = (a, s, t) => { a.x += open(t); };
  p.box(-0.3, 0.15, 0, 5, 0.3, 3, INK); p.box(-0.8, 0.75, 0, 2.6, 0.9, 1.6, DEEP); round(p, -0.8, 0.36, 0, 1.25, 0.16, STEEL);
  p.box(-1.5, 2.1, 0, 0.9, 1.9, 2.3, BLUE); p.box(-0.98, 2.75, 0, 0.18, 0.6, 2.3, STEEL); p.box(-1.7, 1.4, 0, 1.4, 0.5, 1.9, DEEP); p.box(-2.3, 2.5, 0, 0.8, 0.4, 1.2, INK);
  group(p, () => { p.box(1, 1.4, 0, 3, 0.55, 1, DEEP); p.box(0.75, 2.1, 0, 0.8, 1.9, 2.3, SKY); p.box(0.3, 2.75, 0, 0.18, 0.6, 2.3, STEEL); round(p, 2.75, 1.45, 0, 0.3, 0.9, STEEL, X); for (const e of round(p, 3.25, 1.45, 0, 0.42, 0.34, INK, X)) e.live = (a, s, t, q) => q.premultiply(turn(X, open(t) * 7)); }, slide);
  p.box(3.25, 1.45, 0, 0.16, 3, 0.16, WHITE, { push: 0, live: (a, s, t, q) => { slide(a, s, t); q.setFromAxisAngle(X, open(t) * 7); } }); for (const m of [-1, 1]) p.box(3.25, 1.45, 0, 0.3, 0.3, 0.3, BLUE, { push: 0, live: (a, s, t, q) => { slide(a, s, t); q.setFromAxisAngle(X, open(t) * 7); a.add(V(0, m * 1.5, 0).applyQuaternion(q)); } });
  p.beam(V(-0.35, 3.05, -2.6), V(-0.35, 3.05, 2.6), 1, 0.9, WHITE, { push: 0 });
  { const g = p.person(-1.5, 0.75, Math.PI / 2, SKY, { y: 3.05, hands: REACH }); g.put(-0.1, 1.2, 0.7, 0.4, 0.1, 0.12, INK); } p.person(4.35, 1.7, -2.3, BLUE, { hands: REACH }); p.person(1.6, 2.3, Math.PI - 0.6, DEEP, { hands: HOLD }).put(0, 1.12, 0.5, 0.42, 0.03, 0.3, WHITE);
  return p;
}
export function bolt() {
  const p = new Picture({ yaw: 0.5, pitch: 0.36, mid: V(0, 1.5, 0), radius: 5.7, push: 0.25 }), w = 0.4, all = (a, s, t, q) => { a.applyAxisAngle(Y, t * w); q.premultiply(turn(Y, t * w)); };
  p.box(-0.7, 0.2, 0, 7, 0.4, 4.4, DEEP); p.box(0.7, 0.6, 0, 6, 0.36, 4, BLUE); round(p, 0, 0.84, 0, 1.6, 0.14, WHITE); round(p, 0, 2.7, 0, 0.78, 3.7, STEEL);
  for (let k = 0; k < 9; k++) round(p, 0, 2.05 + k * 0.28, 0, 0.88, 0.12, k % 2 ? PALE : WHITE);
  group(p, () => {
    hexagon(p, 0, 1.4, 0, 2.3, 0.95, SKY); for (const m of [-1, 1]) p.box(0.1, 1.4, m * 1.4, 2.3, 0.5, 0.5, INK); p.box(1.55, 1.4, 0, 0.8, 0.5, 3.2, INK); p.bar(V(1.8, 1.4, 0), V(5, 1.4, 0), 0.62, INK, {}, 0.36); p.box(5, 1.4, 0, 0.5, 0.42, 0.84, BLUE);
    for (const [x, c] of [[3, WHITE], [3.9, SKY], [4.8, DEEP]]) p.person(x, 0.85, Math.PI, c, { y: x > 3.6 ? 0.28 : 0.78, hands: [[-0.2, 1.05, 0.45], [0.2, 1.05, 0.45]] });
  }, all);
  round(p, 0, 0.12, 0, 5.5, 0.24, PALE, Y, { push: 0 }); return p;
}
export const TOOLS = { welder: mask, painter: roller, cnc: cutter, machinist: vice, assembler: bolt };

/* ---------- scenes shared by the offers ---------- */
export function measure(kind) {
  const p = new Picture({ yaw: 0.5, pitch: 0.24, mid: V(0, 1.15, 0), radius: 3.1 });
  if (kind === 'part') { table(p, 0, 0, 3.4, 1.5); round(p, 0, 1.15, 0, 0.75, 0.5, BLUE); round(p, 0, 1.45, 0, 0.45, 0.14, WHITE); for (let k = 0; k < 6; k++) round(p, Math.cos(k * 1.047) * 0.58, 1.43, Math.sin(k * 1.047) * 0.58, 0.07, 0.08, INK); }
  else { for (const x of [-1.6, 1.6]) { p.box(x, 0.4, 0, 0.2, 0.8, 1.1, INK); p.box(x, 0.83, 0, 0.3, 0.08, 1.3, STEEL); } p.beam(V(-2.5, 1.15, 0), V(2.5, 1.15, 0), 0.56, 0.5, BLUE); for (let i = 0; i < 9; i++) p.box(-1.8 + i * 0.2, 1.46, 0, 0.16, 0.06, 0.12, i % 2 ? WHITE : STEEL); }
  const w = kind === 'part' ? 0.86 : 1, y = kind === 'part' ? 1.62 : 1.62, move = (a, s, t) => { a.x += (kind === 'part' ? 0.2 : 1.1) * Math.sin(t * 0.8); };
  group(p, () => { p.box(0, y + 0.08, 0.28, w * 2.1, 0.12, 0.05, PALE); for (let i = 0; i < 9; i++) p.box(-w + i * w / 4, y + 0.08, 0.31, 0.03, i % 2 ? 0.06 : 0.1, 0.03, INK); for (const m of [-1, 1]) p.box(m * w, y - 0.14, 0.28, 0.1, 0.5, 0.06, INK); }, move);
  group(p, () => p.person(-0.35, 1.15, Math.PI, SKY, { hands: [[-0.35, 1.62, 0.7], [0.3, 1.62, 0.7]] }), move); p.person(kind === 'part' ? 2.1 : 2.2, 1.1, Math.PI + 0.6, DEEP, { hands: HOLD }).put(0, 1.15, 0.5, 0.42, 0.03, 0.3, WHITE); return p;
}
function care(kind) {
  const p = new Picture({ yaw: 0.6, pitch: 0.24, mid: V(0.2, 1.15, 0), radius: 2.9 });
  if (kind === 'cnc') { p.box(0, 0.45, -0.5, 3.2, 0.9, 1.5, INK); p.box(0, 2.3, -0.5, 3.2, 0.4, 1.5, BLUE); p.box(0, 1.5, -1.2, 3.2, 1.3, 0.1, PALE); for (const a of [-1.45, 1.45]) p.box(a, 1.5, -0.5, 0.3, 1.2, 1.5, BLUE); p.box(-0.4, 1.75, -0.5, 0.5, 0.7, 0.5, DEEP); p.box(-0.4, 1.3, -0.5, 0.14, 0.3, 0.14, WHITE); }
  else if (kind === 'pump') { p.box(0, 0.12, -0.3, 3.4, 0.24, 1.5, INK); round(p, -0.7, 0.95, -0.3, 0.62, 1.5, BLUE, X); for (let k = 0; k < 5; k++) round(p, -1.2 + k * 0.25, 0.95, -0.3, 0.7, 0.07, SKY, X); for (const e of round(p, 0.45, 0.95, -0.3, 0.2, 0.9, STEEL, X)) e.live = spin(X, 3); round(p, 1.2, 0.95, -0.3, 0.78, 0.7, DEEP, X); p.bar(V(1.2, 1.6, -0.3), V(1.2, 2.9, -0.3), 0.36, SKY); p.box(1.2, 2.1, -0.3, 0.62, 0.12, 0.62, INK); p.bar(V(1.2, 2.8, -0.3), V(-1.8, 2.8, -0.3), 0.36, SKY); }
  else if (kind === 'paint') { round(p, 0, 0.95, -0.3, 0.7, 2.2, BLUE, X); for (const m of [-1, 1]) { round(p, m * 1.16, 0.95, -0.3, 0.56, 0.14, DEEP, X); p.box(m * 0.8, 0.2, -0.3, 0.2, 0.4, 1, INK); } p.box(0.2, 1.8, -0.3, 1, 0.4, 0.6, INK); for (const e of round(p, -0.6, 1.95, -0.3, 0.36, 0.2, SKY, X)) e.live = spin(X, 4); round(p, 0.9, 1.95, 0, 0.2, 0.08, WHITE, Z); for (let k = 0; k < 5; k++) { const h = p.box(-2.1, 1 + k * 0.05, 0.6, 0.7 - k * 0.04, 0.06, 0.7 - k * 0.04, INK); h.p.y = 0.05 + k * 0.08; } }
  else { p.box(-0.2, 0.95, -0.3, 1.5, 1.5, 1, BLUE); p.box(-0.2, 1.75, -0.3, 1.56, 0.12, 1.06, INK); p.box(-0.2, 1.4, 0.23, 1.2, 0.4, 0.05, INK); for (const m of [-0.3, 0.1]) p.box(m, 1.4, 0.28, 0.2, 0.2, 0.06, SKY); for (const m of [-1, 1]) p.wheel(-0.2 + m * 0.55, 0.2, 0.15, 0.2, 0.12); round(p, -0.2, 1.25, -1.15, 0.24, 2.1, SKY); round(p, 1.6, 0.8, -0.2, 0.46, 0.16, INK, Z); let a = V(0.55, 0.7, 0.1); for (const b of [V(0.9, 0.25, 0.5), V(1.4, 0.12, 0.4), V(1.6, 0.36, 0)]) { p.bar(a, b, 0.09, INK); a = b; } }
  // the open cover and a part taken out for a look
  p.box(-2, 0.62, 0.3, 0.08, 1.2, 0.9, SKY, { q: turn(Z, -0.22) }); const g = p.person(0.35, 1.05, Math.PI + 0.15, SKY, { hands: [[-0.15, 1.35, 0.6], [0.25, 1.15, 0.45]] }); wrench(g, [-0.15, 1.45, 0.72]);
  tools(p, 1.5, 1.1); p.person(-1.2, 1.35, 2.6, DEEP, { hands: HOLD }).put(0, 1.15, 0.5, 0.42, 0.03, 0.3, WHITE); return p;
}
function team(tone = BLUE, yaw = 0.6) {
  const p = new Picture({ yaw, pitch: 0.34, mid: V(0, 1.25, 0), radius: 3 }); table(p, 0, 0, 2.8, 1.7); p.box(0, 0.93, 0, 2.3, 0.03, 1.3, WHITE); for (let i = 0; i < 6; i++) p.box(-0.9 + i * 0.36, 0.95, 0.45, 0.2, 0.02, 0.04, i % 2 ? SKY : BLUE);
  // what they are talking about: a small frame that puts itself together over the drawing
  const from = p.items.length, c = [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]]; for (const [x, z] of c) p.bar(V(x, 1.3, z), V(x, 2.1, z), 0.09, tone); for (const z of [-0.35, 0.35]) { p.bar(V(-0.8, 2.12, z), V(0.8, 2.12, z), 0.1, DEEP); p.bar(V(-0.7, 1.35, z), V(0.7, 2.05, z), 0.05, SKY); } for (let k = 0; k < 5; k++) p.bar(V(-0.7 + k * 0.35, 2.2, -0.45), V(-0.7 + k * 0.35, 2.2, 0.45), 0.07, SKY);
  p.items.slice(from).forEach((e, i) => { e.push = 0; e.live = (a, s, t, q) => { const k = 0.5 + 0.5 * Math.sin(t * 0.8 + i * 0.14), o = smooth(0.45, 1, k); a.x *= 1 + o * 0.5; a.z *= 1 + o * 0.9; a.y += o * 0.35 * hash(i); a.applyAxisAngle(Y, t * 0.25); q.premultiply(turn(Y, t * 0.25)); }; });
  p.person(-0.75, 1.35, Math.PI - 0.3, SKY, { hands: [[-0.2, 1.05, 0.5], [0.35, 1.6, 0.4]] }); p.person(1, 1.3, Math.PI + 0.4, DEEP, { hands: HOLD }); p.person(-0.5, -1.35, 0.25, WHITE, { hands: [[-0.2, 1.05, 0.5], [0.2, 1.05, 0.5]] }); p.person(1.95, -0.3, -1.4, BLUE, { hands: HOLD }); return p;
}
function safe(kind) {
  const p = new Picture({ yaw: 0.45, pitch: 0.2, mid: V(0, 1.35, 0), radius: 3 }); p.box(0, 1.5, -0.9, 4.6, 2.6, 0.1, PALE); for (const y of [1.2, 2.1]) p.box(0, y, -0.65, 4.4, 0.08, 0.5, STEEL); for (const m of [-1, 1]) p.box(m * 2.25, 1.4, -0.65, 0.1, 2.8, 0.5, INK);
  for (let i = 0; i < 5; i++) { const x = -1.7 + i * 0.85; p.box(x, 2.26, -0.62, 0.42, 0.22, 0.42, i % 2 ? BLUE : WHITE); p.box(x, 2.17, -0.38, 0.42, 0.04, 0.2, i % 2 ? BLUE : WHITE); if (kind === 'paint') { round(p, x, 1.44, -0.62, 0.22, 0.4, [BLUE, SKY, DEEP, WHITE, BLUE][i]); round(p, x, 1.66, -0.62, 0.23, 0.05, INK); } else { p.box(x, 1.5, -0.55, 0.36, 0.44, 0.1, INK, { q: turn(X, -0.2) }); p.box(x, 1.55, -0.47, 0.26, 0.12, 0.06, SKY, { q: turn(X, -0.2) }); } }
  if (kind === 'paint') { p.box(1.6, 3.1, -0.8, 1, 1, 0.2, INK); for (const k of [0, 1]) p.box(1.6, 3.1, -0.64, 0.86, 0.16, 0.06, SKY, { push: 0, live: (a, s, t, q) => q.setFromAxisAngle(Z, t * 5 + k * 1.57) }); } else { round(p, 1.8, 0.45, -0.5, 0.2, 0.8, BLUE); p.box(1.8, 0.95, -0.5, 0.12, 0.2, 0.12, INK); }
  // the helmet goes on and comes off
  const lift = (t) => smooth(-0.2, 0.5, Math.sin(t * 0.9)); group(p, () => { p.box(-0.5, 1.79, 0.9, 0.3, 0.12, 0.32, WHITE); p.box(-0.5, 1.74, 1.02, 0.3, 0.04, 0.22, WHITE); p.box(-0.5, 1.6, 1.06, 0.3, 0.32, 0.08, INK); }, (a, s, t) => { a.y += lift(t) * 0.42; });
  p.box(-0.5, 1.62, 0.9, 0.25, 0.28, 0.26, WHITE); { const n = p.items.length; p.person(-0.5, 0.9, 0, SKY, { hands: [[-0.24, 1.8, 0.1], [0.24, 1.8, 0.1]], hat: STEEL }); for (const e of p.items.slice(n)) { if (e.c === STEEL) e.s.setScalar(0.0001); if (e.c === WHITE && e.s.x < 0.2) e.live = (a, s, t) => { a.y += lift(t) * 0.42; }; } }
  p.person(1.1, 0.75, 0.2, DEEP, { mask: true, hands: HOLD }); if (kind !== 'paint') p.box(-1.7, 0.4, -0.5, 1, 0.8, 0.5, DEEP); return p;
}

/* ---------- welder ---------- */
export function weld() {
  const p = new Picture({ yaw: 0.55, pitch: 0.2, mid: V(0, 1.2, 0), radius: 3 }); for (let k = 0; k < 6; k++) p.box(-1.8 + k * 0.72, 1.35, -1.2, 0.68, 2.4, 0.06, k % 2 ? SKY : BLUE); p.bar(V(-2.3, 2.6, -1.2), V(2.3, 2.6, -1.2), 0.09, INK);
  table(p, 0, 0, 3.2, 1.3); p.beam(V(-1.3, 1.16, 0), V(1.3, 1.16, 0), 0.5, 0.44, BLUE); p.beam(V(0.1, 1.42, 0), V(0.1, 2.3, 0), 0.44, 0.4, DEEP, {}, X); p.person(-0.35, 1.05, Math.PI - 0.35, SKY, { mask: true, hands: REACH }); p.sparks(V(0.08, 1.44, 0.24), 20, 1, 1);
  p.box(2, 0.5, 0.5, 0.7, 1, 0.8, DEEP); p.box(2, 1.05, 0.5, 0.6, 0.08, 0.7, WHITE); return p;
}
/* ---------- painter ---------- */
export function paint() {
  const p = new Picture({ yaw: 0.45, pitch: 0.18, mid: V(0, 1.4, 0), radius: 3.1 }), at = (t) => (t * 0.13) % 1.3, x = (t) => -1.7 + clamp(at(t)) * 3.4 - 3.4 * smooth(1.1, 1.3, at(t));
  for (let k = 0; k < 9; k++) { const e = p.box(-1.7 + k * 0.425, 1.5, -0.6, 0.4, 2.5, 0.1, WHITE); e.c = WHITE.clone(); e.live = (a, s, t) => { const u = at(t); e.c.lerpColors(WHITE, BLUE, smooth(k / 9 - 0.04, k / 9 + 0.08, u) * (1 - smooth(1.1, 1.28, u))); }; } p.bar(V(-2.2, 2.85, -0.6), V(2.2, 2.85, -0.6), 0.12, INK); for (const m of [-1, 1]) p.bar(V(m * 2.15, 0, -0.6), V(m * 2.15, 2.85, -0.6), 0.12, INK);
  group(p, () => { const g = p.person(0, 0.95, Math.PI, SKY, { hat: BLUE, hands: [[-0.1, 1.35, 0.55], [0.15, 1.05, 0.4]] }); p.bar(g.at(0.2, 0.9, 0.3), g.at(-0.1, 2, 1.1), 0.05, INK); round(p, 0.08, 2.05, -0.32, 0.17, 0.7, DEEP, X); }, (a, s, t) => { a.x += x(t); }); for (const e of p.items.filter((e) => e.c === DEEP && e.push === 0)) { const own = e.live; e.live = (a, s, t, q) => { own(a, s, t, q); a.y += Math.sin(t * 4) * 0.35; }; }
  round(p, 1.6, 0.28, 0.9, 0.32, 0.55, DEEP); round(p, 1.6, 0.56, 0.9, 0.27, 0.04, BLUE); return p;
}
function sand() {
  const p = new Picture({ yaw: 0.5, pitch: 0.3, mid: V(0, 1.1, 0), radius: 3 }), x = (t) => Math.sin(t * 0.6) * 1.25; table(p, 0, -0.1, 3.8, 1.5); p.box(0, 0.98, -0.1, 3.5, 0.14, 1.3, WHITE);
  for (let i = 0; i < 48; i++) { const a = -1.65 + (i % 12) * 0.3, b = -0.55 + Math.floor(i / 12) * 0.3; p.box(a, 1.06, b, 0.2 + hash(i) * 0.12, 0.04, 0.2 + hash(i + 7) * 0.12, i % 3 ? INK : DEEP, { push: 0, live: (v, s, t) => { const d = Math.abs(x(t) - a), k = smooth(0.15, 0.9, d); if (k < 0.02) none(s); else s.multiplyScalar(k); } }); }
  group(p, () => { const g = p.person(0.1, 1.1, Math.PI, BLUE, { mask: true, hands: [[-0.15, 1.25, 0.6], [0.25, 1.25, 0.6]] }); p.box(0, 1.24, 0.25, 0.2, 0.2, 0.6, INK); }, (a, s, t) => { a.x += x(t); }); for (const e of round(p, 0, 1.14, -0.1, 0.32, 0.06, SKY, Y, { push: 0 })) e.live = (a, s, t, q) => { q.premultiply(turn(Y, t * 15)); a.x += x(t); };
  group(p, () => p.sparks(V(0, 1.14, -0.3), 12, 0.7, 6), (a, s, t) => { a.x += x(t); }); round(p, -2.4, 0.4, 0.9, 0.35, 0.8, DEEP); return p;
}
function colours() {
  const p = new Picture({ yaw: 0.45, pitch: 0.36, mid: V(0, 1.1, 0), radius: 3 }), C = [BLUE, SKY, DEEP, PALE, INK]; p.box(0, 1.6, -1.2, 4.2, 2.1, 0.1, WHITE); for (let i = 0; i < 24; i++) p.box(-1.72 + (i % 8) * 0.49, 2.2 - Math.floor(i / 8) * 0.55, -1.12, 0.42, 0.46, 0.06, C[(i * 2 + Math.floor(i / 8)) % 5], { live: (a, s, t) => { a.z += 0.22 * smooth(0.75, 1, Math.sin(t * 1.2 - i * 0.5)); } });
  for (let i = 0; i < 4; i++) { const x = -1.8 + i * 1.2; round(p, x, 0.38, 0.1, 0.45, 0.75, i === 1 ? WHITE : STEEL); round(p, x, 0.77, 0.1, 0.39, 0.05, C[i]); }
  p.bar(V(-0.6, 0.6, 0.1), V(-0.6, 1.45, 0.1), 0.06, INK); p.box(-0.6, 1.55, 0.1, 0.22, 0.24, 0.3, INK); for (const k of [0, 1]) p.box(-0.6, 0.82, 0.1, 0.56, 0.05, 0.08, WHITE, { push: 0, live: (a, s, t, q) => q.setFromAxisAngle(Y, t * 6 + k * 1.57) }); p.person(-0.6, 1.15, Math.PI, SKY, { hands: [[-0.16, 1.5, 0.95], [0.16, 1.5, 0.95]] }); p.person(1.3, 1.2, Math.PI + 0.3, BLUE, { hands: UP }).put(0.35, 2, 0.32, 0.3, 0.36, 0.03, SKY); return p;
}
/* ---------- CNC operator ---------- */
function machine() {
  const p = new Picture({ yaw: 0.5, pitch: 0.22, mid: V(0, 1.35, 0), radius: 3 }), x = 0, go = (a, s, t) => { a.x += Math.sin(t * 0.9) * 0.4; }; p.box(x, 0.45, -0.6, 3.6, 0.9, 1.6, INK); p.box(x, 2.45, -0.6, 3.6, 0.4, 1.6, BLUE); p.box(x, 1.6, -1.35, 3.6, 1.4, 0.1, WHITE); for (const a of [-1.65, 1.65]) p.box(a, 1.6, -0.6, 0.3, 1.3, 1.6, BLUE);
  p.box(0, 1, -0.6, 2.2, 0.14, 1, STEEL, { live: go }); p.box(0, 1.2, -0.6, 0.9, 0.28, 0.6, SKY, { live: go }); p.box(0, 2, -0.6, 0.56, 0.6, 0.56, DEEP); for (const e of round(p, 0, 1.55, -0.6, 0.1, 0.42, WHITE)) e.live = spin(Y, 14); p.sparks(V(0, 1.38, -0.5), 10, 0.6, 8);
  p.bar(V(1.7, 2.1, 0.2), V(1.8, 1.9, 0.55), 0.08, INK); p.box(1.5, 1.6, 0.65, 0.66, 0.66, 0.08, INK, { q: turn(Y, 0.3) }); p.box(1.52, 1.66, 0.7, 0.54, 0.38, 0.05, SKY, { q: turn(Y, 0.3) }); p.person(1.6, 1.5, Math.PI, SKY, { hands: REACH }); return p;
}
function program() {
  const p = new Picture({ yaw: 0.42, pitch: 0.16, mid: V(0, 1.55, 0), radius: 3.1 }), P = [V(-1.05, 2.75, -0.62), V(0, 0.95, -0.62), V(1.05, 2.75, -0.62)]; p.box(0, 1.85, -0.8, 4.2, 2.6, 0.16, INK); p.box(0, 1.85, -0.7, 3.95, 2.35, 0.05, WHITE); for (const m of [-1, 1]) p.box(m * 1.4, 0.28, -0.8, 0.2, 0.56, 0.7, INK); for (let i = 0; i < 9; i++) p.box(-1.8 + i * 0.45, 1.85, -0.67, 0.02, 2.3, 0.02, PALE); for (let i = 0; i < 5; i++) p.box(0, 0.95 + i * 0.45, -0.67, 3.9, 0.02, 0.02, PALE);
  const n = 26, way = (u) => u < 0.5 ? P[0].clone().lerp(P[1], u * 2) : P[1].clone().lerp(P[2], u * 2 - 1); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, w = way(u); p.box(w.x, w.y, w.z, 0.3, 0.13, 0.05, BLUE, { push: 0, live: (a, s, t) => { const k = (t * 0.22) % 1.3; if (k < u) s.multiplyScalar(0.22); } }); }
  p.box(0, 0, 0, 0.26, 0.26, 0.1, DEEP, { push: 0, live: (a, s, t, q) => { a.copy(way(clamp((t * 0.22) % 1.3))); a.z += 0.08; q.setFromAxisAngle(Z, t * 3); } }); table(p, 0.2, 0.75, 1.9, 0.6, 1); p.box(0.2, 1.04, 0.72, 0.9, 0.04, 0.3, INK); p.person(0.2, 1.5, Math.PI, SKY, { hands: [[-0.25, 1.1, 0.65], [0.25, 1.1, 0.65]] }); p.person(-1.7, 0.7, Math.PI - 0.4, BLUE, { hands: UP }); return p;
}
/* ---------- machinist ---------- */
export function bend() {
  const p = new Picture({ yaw: 0.62, pitch: 0.24, mid: V(0, 1.4, 0), radius: 3.1 }), k = (t) => smooth(-0.3, 0.7, Math.sin(t * 1.1)); for (const m of [-1, 1]) p.box(m * 1.9, 1.5, -0.5, 0.24, 3, 1.4, BLUE); p.box(0, 0.5, -0.1, 3.6, 1, 0.4, DEEP); p.box(0, 1.03, -0.1, 3.4, 0.1, 0.22, INK); p.box(0, 2.75, -0.35, 3.6, 0.7, 0.8, BLUE); group(p, () => { p.box(0, 2, -0.1, 3.5, 0.8, 0.3, SKY); p.box(0, 1.5, -0.1, 3.3, 0.24, 0.12, WHITE); }, (a, s, t) => { a.y -= k(t) * 0.24; });
  for (const m of [-1, 1]) p.box(0, 1.12, -0.1, 2.9, 0.05, 0.85, m > 0 ? PALE : WHITE, { push: 0, live: (a, s, t, q) => { const f = k(t) * 0.6; q.setFromAxisAngle(X, -m * f); a.z += m * 0.42 * Math.cos(f); a.y += 0.42 * Math.sin(f) - k(t) * 0.02; } }); for (const x of [-0.75, 0.8]) p.person(x, 1.45, Math.PI, x < 0 ? SKY : DEEP, { hands: [[-0.2, 1.15, 0.6], [0.2, 1.15, 0.6]] }); for (let i = 0; i < 5; i++) p.box(2.7, 0.2 + i * 0.09, 0.8, 1, 0.06, 1.4, i % 2 ? STEEL : WHITE); return p;
}
export function repair() {
  const p = new Picture({ yaw: 0.6, pitch: 0.2, mid: V(0, 1.55, 0), radius: 3.2 }); for (const x of [-1.7, 1.7]) { p.box(x, 0.05, 0, 0.6, 0.1, 0.6, STEEL); p.beam(V(x, 0.1, 0), V(x, 3, 0), 0.34, 0.3, BLUE, {}, X); } p.beam(V(-2.1, 3.15, 0), V(2.1, 3.15, 0), 0.34, 0.3, DEEP); p.beam(V(-1.53, 0.6, 0), V(1.53, 0.6, 0), 0.26, 0.24, DEEP);
  p.bar(V(-1.5, 0.8, 0), V(-0.45, 1.65, 0), 0.18, SKY); p.bar(V(0.45, 2.1, 0), V(1.5, 2.95, 0), 0.18, SKY); const e = p.bar(V(-0.45, 1.65, 0), V(0.45, 2.1, 0), 0.19, WHITE, { push: 0 }); e.live = (a, s, t, q) => { const o = 1 - smooth(-0.5, 0.3, Math.sin(t * 0.7)); a.z += o * 0.7; a.y -= o * 0.25; q.premultiply(turn(Y, o * 0.5)); };
  p.person(-0.65, 0.95, Math.PI - 0.3, SKY, { mask: true, hands: [[-0.1, 1.6, 0.7], [0.25, 1.4, 0.5]] }); p.sparks(V(-0.42, 1.68, 0.14), 14, 0.9, 5); p.person(0.85, 1, Math.PI + 0.3, BLUE, { hands: [[-0.2, 1.75, 0.6], [0.2, 1.7, 0.6]] }); tools(p, 2.3, 1.1); return p;
}
function fit() {
  const p = new Picture({ yaw: 0.62, pitch: 0.24, mid: V(0, 1.2, 0), radius: 3 }), gap = (t) => 0.55 * (1 - smooth(-0.5, 0.4, Math.sin(t * 0.8))); for (const x of [-1.4, 1.4]) { p.box(x, 0.4, 0, 0.2, 0.8, 1, INK); p.box(x, 0.82, 0, 0.34, 0.1, 1.1, STEEL); }
  for (const m of [-1, 1]) { group(p, () => { round(p, m * 1.35, 1.3, 0, 0.36, 2.3, m > 0 ? BLUE : SKY, X); round(p, m * 0.13, 1.3, 0, 0.72, 0.18, m > 0 ? DEEP : BLUE, X); }, (a, s, t) => { a.x += m * gap(t); }); p.person(m * 1.1, 1.05, Math.PI + m * 0.4, m > 0 ? DEEP : WHITE, { hands: REACH }); }
  for (let k = 0; k < 6; k++) round(p, 0, 1.3 + Math.sin(k * 1.047) * 0.55, Math.cos(k * 1.047) * 0.55, 0.07, 0.62, INK, X, { push: 0 }).forEach((e) => { e.live = (a, s, t) => { a.x += gap(t) * 2.2 * (1 + k * 0.05); }; }); tools(p, 2.6, 1); return p;
}
function order() {
  const p = new Picture({ yaw: 0.45, pitch: 0.22, mid: V(0, 1.3, 0), radius: 3 }); p.box(0, 1.95, -0.9, 4.2, 1.6, 0.1, WHITE); p.box(0, 0.5, -0.5, 4.2, 1, 0.9, DEEP); p.box(0, 1.04, -0.5, 4.3, 0.1, 1, STEEL); for (let i = 0; i < 12; i++) { const h = 0.45 + hash(i) * 0.55, x = -1.75 + i * 0.32; p.box(x, 2.6 - h / 2, -0.8, 0.09, h, 0.06, i % 3 ? INK : BLUE); p.box(x, 2.6, -0.8, 0.2, 0.18, 0.08, i % 3 ? INK : BLUE); }
  for (let i = 0; i < 8; i++) { const x = -1.55 + (i % 4) * 1.03, y = 0.3 + Math.floor(i / 4) * 0.44, live = (a, s, t) => { a.z += 0.45 * smooth(0.6, 1, Math.sin(t * 0.9 - i * 1.7)); }; p.box(x, y, -0.2, 0.95, 0.38, 0.5, i % 2 ? BLUE : SKY, { live, push: 0 }); p.box(x, y + 0.05, 0.08, 0.4, 0.05, 0.06, WHITE, { live, push: 0 }); }
  const g = p.person(0.5, 0.85, Math.PI, SKY, { hands: [[-0.3, 1.8, 0.7], [0.3, 0.85, 0.1]] }); g.put(-0.3, 1.95, 0.8, 0.09, 0.6, 0.06, INK); p.person(-1.3, 1, Math.PI - 0.5, DEEP, { hands: HOLD }).put(0, 1.12, 0.5, 0.42, 0.03, 0.3, WHITE); return p;
}
/* ---------- assembler ---------- */
export function erect() {
  const p = new Picture({ yaw: 0.6, pitch: 0.2, mid: V(0, 2.2, 0), radius: 4.1 }), y = (t) => 0.9 * (1 - smooth(-0.7, 0.3, Math.sin(t * 0.6))); for (const x of [-2, 2]) for (const z of [-1.2, 1.2]) { p.box(x, 0.05, z, 0.56, 0.1, 0.56, STEEL); p.beam(V(x, 0.1, z), V(x, 3.2, z), 0.32, 0.28, BLUE, {}, X); } for (const x of [-2, 2]) p.beam(V(x, 3.35, -1.4), V(x, 3.35, 1.4), 0.3, 0.26, DEEP); p.beam(V(-2.2, 3.65, -1.2), V(2.2, 3.65, -1.2), 0.3, 0.26, BLUE); for (const z of [-1.2, 1.2]) p.beam(V(-1.85, 1.8, z), V(1.85, 1.8, z), 0.26, 0.22, SKY); for (let k = 0; k < 8; k++) p.box(-1.7 + k * 0.48, 1.97, 0, 0.45, 0.05, 2.5, k % 2 ? WHITE : STEEL);
  group(p, () => { p.beam(V(-2.2, 3.65, 1.2), V(2.2, 3.65, 1.2), 0.3, 0.26, WHITE); for (const m of [-1, 1]) p.bar(V(m * 1.3, 3.8, 1.2), V(0, 4.7, 1.2), 0.04, INK); p.box(0, 4.8, 1.2, 0.24, 0.3, 0.24, INK); p.bar(V(0, 4.9, 1.2), V(0, 7.4, 1.2), 0.05, INK); }, (a, s, t) => { a.y += y(t); }); p.person(-1.3, 0.55, 0.5, SKY, { y: 2, hands: UP }); p.person(1.3, 0.5, -0.5, DEEP, { y: 2, hands: UP }); p.person(0.4, 2.7, Math.PI, WHITE, { hands: [[-0.5, 1.9, 0.1], [0.5, 1.9, 0.1]] }); return p;
}
function base() {
  const p = new Picture({ yaw: 0.6, pitch: 0.42, mid: V(0, 0.7, 0), radius: 3.4 }); for (let i = 0; i < 15; i++) p.box(-2.2 + (i % 5) * 1.1, 0.06, -1.1 + Math.floor(i / 5) * 1.1, 1.05, 0.12, 1.05, i % 2 ? PALE : WHITE, { push: 0, live: (a, s, t) => { a.y += 1.1 * smooth(0.55, 1, Math.sin(t * 0.7 - i * 0.22)); } });
  for (const x of [-1.6, 1.6]) { p.box(x, 0.2, 0, 1, 0.14, 1, BLUE, { push: 0 }); for (const a of [-1, 1]) for (const b of [-1, 1]) { p.box(x + a * 0.36, 0.42, b * 0.36, 0.09, 0.4, 0.09, INK, { push: 0 }); hexagon(p, x + a * 0.36, 0.33, b * 0.36, 0.2, 0.1, SKY, { push: 0 }); } } p.beam(V(-1.6, 0.27, 0), V(-1.6, 2, 0), 0.44, 0.4, BLUE, { push: 0 }, X);
  { const g = p.person(-0.75, 0.9, Math.PI + 0.75, SKY, { y: 0.12, hands: REACH }); wrench(g, [-0.2, 1.35, 0.65]); } p.person(0.65, 0.95, Math.PI - 0.7, DEEP, { y: 0.12, hands: HOLD }).put(0, 1.1, 0.55, 1.1, 0.12, 0.08, WHITE); tools(p, 2.5, 1.9); return p;
}
function wires() {
  const p = new Picture({ yaw: 0.5, pitch: 0.2, mid: V(0, 1.4, 0), radius: 3.1 }); p.box(-1.3, 1.35, -0.6, 1.7, 2.5, 0.6, BLUE); p.box(-1.3, 1.35, -0.28, 1.45, 2.2, 0.05, WHITE); p.box(-2.55, 1.35, 0.05, 0.08, 2.4, 1.2, DEEP, { q: turn(Y, -0.5) }); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const e = p.box(-1.8 + i * 0.25, 2.1 - r * 0.6, -0.2, 0.18, 0.34, 0.14, INK); const l = p.box(-1.8 + i * 0.25, 2.2 - r * 0.6, -0.11, 0.08, 0.08, 0.05, SKY, { push: 0 }); l.live = (a, s, t) => s.multiplyScalar(Math.sin(t * 3 - i - r * 1.3) > 0 ? 1.4 : 0.6); }
  let a = V(-0.45, 0.35, -0.5); for (const b of [V(0.4, 0.12, -0.3), V(0.9, 0.12, -0.3), V(1.3, 0.6, -0.4)]) { p.bar(a, b, 0.1, INK); a = b; } for (let k = 0; k < 4; k++) p.box(0, 0.2, -0.3, 0.13, 0.13, 0.13, SKY, { push: 0, live: (v, s, t) => { const u = (t * 0.6 + k / 4) % 1; v.x = -0.45 + u * 1.75; v.y = u < 0.5 ? 0.35 - u * 0.46 : 0.12 + smooth(0.74, 1, u) * 0.48; } });
  p.box(1.9, 0.2, -0.5, 1.7, 0.4, 1, INK); round(p, 1.9, 1.05, -0.6, 0.62, 0.9, BLUE, Z); round(p, 1.9, 1.05, -0.12, 0.2, 0.3, INK, Z); for (const k of [0, 1, 2]) p.box(1.9, 1.05, 0.04, 1.5, 0.22, 0.06, SKY, { push: 0, live: (v, s, t, q) => q.setFromAxisAngle(Z, t * 3 + k * 1.047) }); p.person(-1.1, 0.75, Math.PI, SKY, { hands: REACH }); p.person(0.75, 1, 2.6, DEEP, { hands: HOLD }).put(0, 1.12, 0.5, 0.42, 0.03, 0.3, WHITE); return p;
}
export const WORK = {
  welder: () => [weld(), measure(), care(), team(BLUE, 0.6), safe()], painter: () => [paint(), sand(), colours(), care('paint'), safe('paint')],
  cnc: () => [machine(), program(), measure('part'), care('cnc'), team(SKY, 0.4)], machinist: () => [bend(), repair(), fit(), order(), team(DEEP, 0.7)], assembler: () => [erect(), base(), wires(), care('pump'), team(BLUE, 0.45)],
};
