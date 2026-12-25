// Drawings for Career and the five job offers: a giant tool for every trade and small scenes of the work.
import { Picture, V, X, Y, Z, clamp, smooth, hash, turn, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=59';

const HOLD = [[-0.2, 1.1, 0.42], [0.2, 1.1, 0.42]], REACH = [[-0.2, 1.3, 0.55], [0.2, 1.3, 0.55]], UP = [[-0.3, 0.82, 0.05], [0.35, 1.95, 0.25]];
const none = (s) => s.setScalar(0.0001);
const round = (p, x, y, z, r, l, c, axis = Y, o = {}) => [p.drum(x, y, z, r, l, c, axis, o)];
const hexagon = (p, x, y, z, f, h, c, o) => [p.box(x, y, z, f, h, f, c, { ...o, k: 'hex' })];
const spin = (axis, speed) => (a, s, t, q) => q.premultiply(turn(axis, t * speed));
// everything added by the function moves together
function group(p, make, live) { const from = p.items.length; make(); for (const e of p.items.slice(from)) { const own = e.live; e.push = 0; e.live = (a, s, t, q) => { own?.(a, s, t, q); live(a, s, t, q); }; } }
const table = (p, x, z, w, d, y = 0.9) => p.table(x, z, w, d, y);
const tools = (p, x, z, c = BLUE) => { p.box(x, 0.22, z, 0.8, 0.44, 0.42, c); p.box(x, 0.47, z, 0.84, 0.06, 0.46, INK); for (const m of [-1, 1]) { p.box(x + m * 0.22, 0.38, z + 0.22, 0.09, 0.14, 0.03, STEEL); p.tube(V(x + m * 0.22, 0.49, z), V(x + m * 0.22, 0.62, z), 0.04, INK); } p.tube(V(x - 0.24, 0.62, z), V(x + 0.24, 0.62, z), 0.06, INK); };
// oil drum with its hoops, gas bottle with its valve
const keg = (p, x, z, r, h, c, lid) => { p.drum(x, h / 2, z, r, h, c); for (const y of [0.04, h * 0.36, h * 0.66, h - 0.03]) p.drum(x, y, z, r + 0.018, 0.035, c); if (lid) p.drum(x, h + 0.004, z, r * 0.9, 0.012, lid); };
const gas = (p, x, z, r = 0.2, h = 1.35, c = BLUE) => { p.drum(x, h / 2 + 0.03, z, r, h, c); p.drum(x, h + 0.06, z, r * 0.75, 0.07, c); p.drum(x, h + 0.16, z, 0.05, 0.14, STEEL); p.drum(x, h + 0.24, z, 0.08, 0.04, INK); p.drum(x, 0.03, z, r + 0.03, 0.06, INK); };
// a hose or a cable: tubes with a round piece at every bend
const hose = (p, pts, d, c) => pts.slice(1).forEach((b, i) => { p.tube(pts[i], b, d, c); });
const wrench = (g, hand) => {
  const axis = Z.clone().applyQuaternion(g.q), c = g.at(...hand), piece = (x, y, w, h) => { const e = g.put(hand[0] + x, hand[1] + y, hand[2], w, h, 0.035, STEEL), d = e.p.clone().sub(c); e.live = (a, s, t, q) => { const r = turn(axis, Math.sin(t * 2.4) * 0.3); a.sub(d).add(d.clone().applyQuaternion(r)); q.premultiply(r); }; };
  piece(0, 0.11, 0.05, 0.4); piece(0, 0.335, 0.15, 0.07); for (const m of [-1, 1]) piece(m * 0.055, 0.4, 0.04, 0.08);
};
// a panel taken off a machine leans against its side at x, its foot stands on the floor
const lean = (p, x, z, tilt, h = 1.2, w = 0.8) => p.box(x - h / 2 * Math.sin(tilt) - 0.03 * Math.cos(tilt), h / 2 * Math.cos(tilt) + 0.03 * Math.sin(tilt), z, 0.06, h, w, SKY, { q: turn(Z, -tilt) });

/* ---------- giant tools ---------- */
export function mask() {
  const p = new Picture({ yaw: 0.55, pitch: 0.16, mid: V(0, 2.1, 0), radius: 4.1, push: 0.35 });
  p.box(0, 0.1, 0, 4.4, 0.2, 3.4, PALE);
  p.add(V(0, 2.02, 0), V(1, 1, 1), BLUE, turn(Y, 0), { k: 'giant', solo: true, push: 0 });
  // the window: a deep frame bolted to the shell, the glass in it
  const F = 1.3, y0 = 2.45; p.box(0, y0, F, 2.0, 1.1, 0.62, INK); const glass = p.box(0, y0, F + 0.32, 1.66, 0.76, 0.03, SKY.clone(), { f: 'glass' });
  for (const m of [-1, 1]) { const a = p.box(m * 0.93, y0, F + 0.35, 0.2, 1.16, 0.12, DEEP), b = p.box(0, y0 + m * 0.48, F + 0.35, 1.66, 0.2, 0.12, DEEP); for (const n of [-1, 1]) { p.bolt(a, V(m * 0.93, y0 + n * 0.48, F + 0.41), Z, 0.1); p.bolt(b, V(n * 0.42, y0 + m * 0.48, F + 0.41), Z, 0.08); } }
  for (const m of [-1, 1]) { round(p, m * 1.5, 2.5, 0.1, 0.36, 0.2, INK, X); round(p, m * 1.62, 2.5, 0.1, 0.2, 0.14, SKY, X); }
  for (let k = 0; k < 13; k++) { const a = Math.PI + (k / 12) * Math.PI; p.box(Math.cos(a) * 1.35, 2.5, 0.05 + Math.sin(a) * 1.3, 0.38, 0.3, 0.09, STEEL, { q: turn(Y, -a + Math.PI / 2) }); }
  glass.live = (a, s, t) => glass.c.lerpColors(SKY, WHITE, hash(Math.floor(t * 9)) * 0.9);
  p.person(-0.75, 2.35, Math.PI - 0.2, SKY, { mask: true, hands: REACH, y: 0.0 }); p.sparks(V(-0.62, 1.3, 1.62), 18, 0.9, 3);
  p.person(1.9, 2.3, 2.7, DEEP, { hands: UP }); p.box(2.6, 0.45, 1.2, 0.7, 0.9, 0.8, INK); p.box(2.6, 0.95, 1.2, 0.6, 0.1, 0.7, SKY);
  return p;
}
export function roller() {
  const p = new Picture({ yaw: 0.72, pitch: 0.42, mid: V(0, 0.9, 0), radius: 5, push: 0.3 }), R = 0.85, go = (t) => -Math.cos(t * 0.5) * 3.2, ahead = (a, s, t) => { a.z += go(t); };
  for (let i = 0; i < 13; i++) { const z = -4.2 + i * 0.7; p.box(0, 0.04, z, 5.6, 0.08, 0.66, WHITE); const k = (z + 3.2) / 6.4; p.box(0, 0.1, z, 3.5, 0.05, 0.7, i % 2 ? BLUE : DEEP, { push: 0, live: (a, s, t) => { const u = (t * 0.5 % (2 * Math.PI)) / Math.PI, on = u < 1 ? smooth(z - 0.4, z + 0.3, go(t)) : 1 - smooth(1.55, 1.95, u + (hash(i) - 0.5) * 0.2); s.x *= Math.max(0.0001, k > 1.1 || k < -0.1 ? 0 : on); if (on < 0.01) none(s); } }); }
  for (const e of round(p, 0, R + 0.1, 0, R, 3.4, SKY, X, { push: 0 })) e.live = (a, s, t, q) => { a.z += go(t); q.premultiply(turn(X, go(t) / R)); };
  for (const m of [-1, 1]) for (const e of round(p, m * 1.76, R + 0.1, 0, 0.3, 0.14, INK, X, { push: 0 })) e.live = ahead;
  group(p, () => { const P = [V(1.8, R + 0.1, 0), V(2.25, R + 0.1, 0), V(2.25, 1.35, -1.5), V(0, 1.35, -1.5), V(0, 1.6, -2.6)]; hose(p, P, 0.16, INK); for (const e of P.slice(1, 4)) p.add(e.clone(), V(0.17, 0.17, 0.17), INK, turn(Y, 0), { k: 'spot', solo: true }); p.tube(V(0, 1.57, -2.45), V(0, 2, -4.3), 0.4, BLUE); p.tube(V(0, 1.55, -2.36), V(0, 1.58, -2.47), 0.46, INK); }, ahead);
  group(p, () => { p.person(-0.62, -3, 0, WHITE, { hands: [[0.1, 1.6, 0.3], [0.45, 1.6, 0.35]] }); p.person(0.62, -3.5, 0, SKY, { hands: [[-0.45, 1.65, 0.3], [-0.1, 1.65, 0.35]] }); }, ahead);
  keg(p, -3.6, 1.6, 0.75, 1.2, DEEP, SKY); p.person(-3.4, 0.2, 0.6, DEEP, { hands: HOLD });
  return p;
}
export function cutter() {
  const p = new Picture({ yaw: 0.5, pitch: 0.42, mid: V(0, 1.6, 0), radius: 4.9, push: 0.3 }), P = [V(-1.7, 0, -1.3), V(0, 0, 1.4), V(1.7, 0, -1.3)], K = 0.13;
  const way = (u) => { u = clamp(u); return u < 0.5 ? P[0].clone().lerp(P[1], u * 2) : P[1].clone().lerp(P[2], u * 2 - 1); }, at = (t) => { const c = (t * K + 0.35) % 1; return { u: smooth(0, 0.72, c) * 1, lift: smooth(0.72, 0.8, c) * (1 - smooth(0.93, 1, c)), wipe: smooth(0.8, 0.95, c), c }; };
  const ride = (a, s, t) => { const g = at(t), w = g.c > 0.8 ? P[2].clone().lerp(P[0], smooth(0.8, 0.95, g.c)) : way(g.u); a.x += w.x; a.z += w.z; a.y += g.lift * 0.9; };
  p.box(0, 0.2, 0, 7.2, 0.4, 5.6, INK); p.box(0, 0.65, 0, 5.6, 0.5, 4.2, WHITE); for (const m of [-1, 1]) p.box(m * 3.2, 0.44, 0, 0.2, 0.08, 5.4, STEEL);
  const along = (a, s, t) => { const g = at(t), w = g.c > 0.8 ? P[2].clone().lerp(P[0], smooth(0.8, 0.95, g.c)) : way(g.u); a.z += w.z; }, across = (a, s, t) => { const y = a.y; ride(a, s, t); a.y = y; };
  group(p, () => { for (const m of [-1, 1]) { p.box(m * 3.2, 0.6, -0.95, 0.44, 0.24, 1.2, INK); p.box(m * 3.2, 2.36, -0.95, 0.36, 3.28, 0.7, BLUE); } p.box(0, 3.56, -0.95, 6.04, 0.88, 0.56, BLUE); for (const y of [3.3, 3.82]) p.box(0, y, -0.64, 6.0, 0.1, 0.06, STEEL); }, along);
  group(p, () => { p.box(0, 3.56, -0.55, 1.1, 1.0, 0.12, INK); for (const x of [-0.45, 0.45]) for (const y of [3.16, 3.96]) p.bolt(p.items.at(-1), V(x, y, -0.49), Z, 0.12); }, across);
  for (let i = 0; i < 64; i++) { const u = (i + 0.5) / 64, w = way(u); p.drum(w.x, 0.901, w.z, 0.3, 0.012, BLUE, Y, { push: 0, live: (a, s, t) => { const g = at(t); if (g.u < u || g.wipe > 1 - u * 0.9) none(s); } }); }
  for (const [y, r, l, c] of [[1.7, 0.3, 1.62, STEEL], [2.7, 0.4, 0.6, BLUE], [3.48, 0.5, 1.0, DEEP], [4.3, 0.42, 0.7, INK]]) for (const e of round(p, 0, y, 0, r, l, c, Y, { push: 0 })) e.live = (a, s, t, q) => { q.premultiply(turn(Y, t * 5)); ride(a, s, t); };
  for (let k = 0; k < 22; k++) p.box(0, 0.98 + k * 0.066, 0, 0.66, 0.067, 0.13, WHITE, { push: 0, live: (a, s, t, q) => { q.setFromAxisAngle(Y, t * 5 + k * 0.17); ride(a, s, t); } });
  for (let k = 0; k < 18; k++) p.box(0, 1, 0, 0.12, 0.05, 0.12, k % 2 ? SKY : BLUE, { push: 0, live: (a, s, t) => { const g = at(t), u = (t * 1.5 + k / 18) % 1, d = k * 2.4; ride(a, s, t); if (g.c > 0.72) { none(s); return; } a.x += Math.cos(d) * (0.4 + u * 1.2); a.z += Math.sin(d) * (0.4 + u * 1.2); a.y += Math.sin(u * 3.1) * 0.7; } });
  p.box(4.4, 0.03, 1.6, 0.9, 0.06, 0.6, STEEL, { q: turn(Y, -0.4) }); p.box(4.4, 0.55, 1.6, 0.4, 1, 0.3, INK, { q: turn(Y, -0.4) }); p.box(4.4, 1.35, 1.6, 1.06, 0.7, 0.12, INK, { q: turn(Y, -0.4) }); p.box(4.4, 1.35, 1.6, 0.94, 0.58, 0.14, SKY, { q: turn(Y, -0.4) }); p.person(4.75, 2.5, Math.PI + 0.4, BLUE, { hands: REACH }); p.person(-4.15, 1.7, 1.9, SKY, { hands: HOLD }).put(0, 1.12, 0.5, 0.4, 0.03, 0.3, WHITE);
  return p;
}
export function vice() {
  const p = new Picture({ yaw: 0.6, pitch: 0.26, mid: V(0.3, 2.1, 0), radius: 5.2, push: 0.3 }), open = (t) => (0.5 + 0.5 * Math.sin(t * 0.7)) * 0.7, slide = (a, s, t) => { a.x += open(t); };
  p.box(-0.3, 0.15, 0, 5, 0.3, 3, INK); round(p, -0.8, 0.38, 0, 1.25, 0.16, STEEL); p.box(-0.8, 0.8, 0, 2.6, 0.7, 1.6, DEEP); p.box(-0.6, 1.14, 0, 3, 0.04, 1.7, DEEP);
  { const e = p.items[0]; for (const m of [-1, 1]) for (const a of [1.05, 1.57, 2.09]) p.bolt(e, V(-0.8 + Math.cos(a) * 1.09, 0.46, m * Math.sin(a) * 1.09), Y, 0.16); for (const a of [-2.5, 1.9]) for (const b of [-1.2, 1.2]) p.bolt(e, V(a, 0.3, b), Y, 0.2); }
  { const j = p.box(-1.5, 2.1, 0, 0.9, 1.9, 2.3, BLUE); p.box(-0.97, 2.75, 0, 0.16, 0.6, 2.3, STEEL); p.box(-1.95, 1.4, 0, 0.9, 0.5, 1.9, DEEP); p.box(-2.1, 2.5, 0, 0.3, 0.4, 1.2, INK); for (const b of [-1, 1]) for (const y of [1.5, 2.6]) p.bolt(j, V(-1.5, y, b * 1.15), V(0, 0, b), 0.16); }
  for (const m of [-1, 1]) p.box(-0.35, 1.855, m * 0.67, 0.5, 1.39, 0.32, INK);
  group(p, () => { p.box(1, 1.42, 0, 3, 0.5, 1, DEEP); const j = p.box(0.77, 2.1, 0, 0.8, 1.9, 2.3, SKY); p.box(0.29, 2.75, 0, 0.16, 0.6, 2.3, STEEL); for (const y of [1.5, 2.6]) p.bolt(j, V(0.77, y, 1.15), Z, 0.16); round(p, 2.75, 1.45, 0, 0.3, 0.9, STEEL, X); round(p, 3.25, 1.45, 0, 0.4, 0.34, INK, X); }, slide);
  const up = p.drum(3.25, 1.45, 0, 0.08, 2.7, WHITE).q; p.items.at(-1).push = 0; p.items.at(-1).live = (a, s, t, q) => { slide(a, s, t); q.copy(up).premultiply(turn(X, open(t) * 7)); }; for (const m of [-1, 1]) p.drum(3.25, 1.45, 0, 0.16, 0.2, BLUE, Y, { push: 0, live: (a, s, t, q) => { slide(a, s, t); const r = turn(X, open(t) * 7); q.copy(up).premultiply(r); a.add(V(0, m * 1.3, 0).applyQuaternion(r)); } });
  p.beam(V(-0.35, 3.05, -2.6), V(-0.35, 3.05, 2.6), 1, 1.07, WHITE, { push: 0 });
  { const g = p.person(-1.5, 0.75, Math.PI / 2, SKY, { y: 3.05, hands: REACH }); g.put(-0.1, 1.2, 0.7, 0.4, 0.1, 0.12, INK); } p.person(4.35, 1.7, -2.3, BLUE, { hands: REACH }); p.person(1.6, 2.3, Math.PI - 0.6, DEEP, { hands: HOLD }).put(0, 1.12, 0.5, 0.42, 0.03, 0.3, WHITE);
  return p;
}
export function bolt() {
  const p = new Picture({ yaw: 0.5, pitch: 0.36, mid: V(0, 1.5, 0), radius: 5.7, push: 0.25 }), w = 0.4, all = (a, s, t, q) => { a.applyAxisAngle(Y, t * w); q.premultiply(turn(Y, t * w)); };
  p.box(-0.7, 0.32, 0, 7, 0.16, 4.4, DEEP); p.box(0.7, 0.58, 0, 6, 0.36, 4, BLUE); round(p, 0, 0.84, 0, 1.6, 0.14, WHITE); round(p, 0, 2.7, 0, 0.78, 3.7, STEEL);
  for (let k = 0; k < 9; k++) round(p, 0, 2.05 + k * 0.28, 0, 0.88, 0.12, k % 2 ? PALE : WHITE);
  group(p, () => {
    hexagon(p, 0, 1.385, 0, 2.3, 0.95, SKY, { q: turn(Y, Math.PI / 6) }); for (const m of [-1, 1]) p.box(0.195, 1.4, m * 1.4, 2.29, 0.5, 0.5, INK); p.box(1.72, 1.4, 0, 0.76, 0.5, 3.3, INK); p.bar(V(2.05, 1.4, 0), V(4.8, 1.4, 0), 0.62, INK, {}, 0.36); p.box(5, 1.4, 0, 0.5, 0.42, 0.84, BLUE);
    for (const [x, c] of [[3, WHITE], [3.9, SKY], [4.8, DEEP]]) p.person(x, 0.85, Math.PI, c, { y: x > 3.6 ? 0.24 : 0.76, hands: [[-0.2, 1.05, 0.45], [0.2, 1.05, 0.45]] });
  }, all);
  round(p, 0, 0.12, 0, 5.5, 0.24, PALE, Y, { push: 0 }); return p;
}
export const TOOLS = { welder: mask, painter: roller, cnc: cutter, machinist: vice, assembler: bolt };

/* ---------- scenes shared by the offers ---------- */
export function measure(kind) {
  const p = new Picture({ yaw: 0.5, pitch: 0.24, mid: V(0, 1.15, 0), radius: 3.1 });
  if (kind === 'part') { table(p, 0, 0, 3.4, 1.5); round(p, 0, 1.15, 0, 0.75, 0.5, BLUE); round(p, 0, 1.45, 0, 0.45, 0.14, WHITE); for (let k = 0; k < 6; k++) round(p, Math.cos(k * 1.047) * 0.58, 1.43, Math.sin(k * 1.047) * 0.58, 0.07, 0.08, INK); }
  else { for (const x of [-1.6, 1.6]) p.trestle(x, 0, 0.86, 1.3); p.tips(p.beam(V(-2.5, 1.15, 0), V(2.5, 1.15, 0), 0.56, 0.5, BLUE), [-1, 1], 0.04, 0); for (let i = 0; i < 9; i++) for (const m of [-1, 1]) { p.tube(V(-1.8 + i * 0.4, 1.42, m * 0.15), V(-1.8 + i * 0.4, 1.5, m * 0.15), 0.045, STEEL); p.tube(V(-1.8 + i * 0.4, 1.49, m * 0.15), V(-1.8 + i * 0.4, 1.52, m * 0.15), 0.08, WHITE); } }
  const w = kind === 'part' ? 0.86 : 1, y = kind === 'part' ? 1.62 : 1.62, move = (a, s, t) => { a.x += (kind === 'part' ? 0.2 : 1.1) * Math.sin(t * 0.8); };
  group(p, () => { p.box(0, y + 0.08, 0.28, w * 2.1, 0.12, 0.05, PALE); for (let i = 0; i < 9; i++) p.box(-w + i * w / 4, y + 0.08, 0.31, 0.03, i % 2 ? 0.06 : 0.1, 0.03, INK); for (const m of [-1, 1]) p.box(m * w, y - 0.14, 0.28, 0.1, 0.5, 0.06, INK); }, move);
  group(p, () => p.person(-0.35, 0.93, Math.PI, SKY, { hands: [[-0.25, 1.67, 0.58], [0.22, 1.67, 0.58]] }), move); p.person(kind === 'part' ? 2.1 : 2.2, 1.1, Math.PI + 0.6, DEEP, { hands: HOLD }).put(0, 1.15, 0.5, 0.42, 0.03, 0.3, WHITE); return p;
}
function care(kind) {
  const p = new Picture({ yaw: 0.6, pitch: 0.24, mid: V(0.2, 1.15, 0), radius: 2.9 }); let side = -1.6, tilt = 0.18;
  if (kind === 'cnc') { p.box(0, 0.45, -0.5, 3.2, 0.9, 1.5, INK); p.box(0, 2.3, -0.5, 3.2, 0.4, 1.5, BLUE); p.box(0, 1.5, -1.19, 2.62, 1.2, 0.08, PALE); for (const a of [-1.45, 1.45]) p.box(a, 1.5, -0.5, 0.3, 1.2, 1.5, BLUE); p.box(-0.4, 1.75, -0.5, 0.5, 0.7, 0.5, DEEP); p.box(-0.4, 1.3, -0.5, 0.14, 0.3, 0.14, WHITE); }
  else if (kind === 'pump') { p.box(0, 0.12, -0.3, 3.4, 0.24, 1.5, INK); side = -1.45; tilt = 0.3; round(p, -0.7, 0.95, -0.3, 0.62, 1.5, BLUE, X); for (let k = 0; k < 5; k++) round(p, -1.2 + k * 0.25, 0.95, -0.3, 0.7, 0.07, SKY, X); for (const e of round(p, 0.45, 0.95, -0.3, 0.2, 0.9, STEEL, X)) e.live = spin(X, 3); round(p, 1.2, 0.95, -0.3, 0.78, 0.7, DEEP, X); p.tube(V(1.2, 1.6, -0.3), V(1.2, 2.8, -0.3), 0.36, SKY); p.tube(V(1.2, 2.8, -0.3), V(-1.8, 2.8, -0.3), 0.36, SKY); p.add(V(1.2, 2.8, -0.3), V(0.37, 0.37, 0.37), SKY, turn(Y, 0), { k: 'spot', solo: true }); for (const y of [2.06, 2.13]) { p.drum(1.2, y, -0.3, 0.31, 0.06, INK); } { const e = p.items.at(-1); for (let k = 0; k < 8; k++) p.bolt(e, V(1.2 + Math.cos(k * 0.785) * 0.245, 2.16, -0.3 + Math.sin(k * 0.785) * 0.245), Y, 0.06); } for (const x of [-1.77, -1.7]) p.drum(x, 2.8, -0.3, 0.31, 0.06, INK, X); { const e = p.items.at(-2); for (let k = 0; k < 8; k++) p.bolt(e, V(-1.8, 2.8 + Math.sin(k * 0.785) * 0.245, -0.3 + Math.cos(k * 0.785) * 0.245), V(-1, 0, 0), 0.06); } p.box(-0.7, 0.36, -0.3, 1.2, 0.24, 0.9, DEEP); p.box(1.2, 0.3, -0.3, 0.5, 0.14, 0.9, DEEP); p.tube(V(-1.4, 0.05, -0.75), V(-1.4, 2.62, -0.75), 0.07, INK); p.bar(V(-1.4, 2.58, -0.8), V(-1.4, 2.58, -0.1), 0.08, INK); }
  else if (kind === 'paint') { side = -1.23; round(p, 0, 0.95, -0.3, 0.7, 2.2, BLUE, X); for (const m of [-1, 1]) { round(p, m * 1.16, 0.95, -0.3, 0.56, 0.14, DEEP, X); p.box(m * 0.8, 0.2, -0.3, 0.2, 0.4, 1, INK); p.box(m * 0.8, 0.02, -0.3, 0.3, 0.04, 1.14, INK); } p.box(0.2, 1.8, -0.3, 1, 0.4, 0.6, INK); round(p, -0.38, 1.96, -0.3, 0.07, 0.2, STEEL, X); for (const e of round(p, -0.46, 1.96, -0.3, 0.3, 0.14, SKY, X)) e.live = spin(X, 4); p.tube(V(0.9, 1.6, -0.3), V(0.9, 1.84, -0.3), 0.06, STEEL); round(p, 0.9, 1.98, -0.3, 0.17, 0.08, INK, Z); round(p, 0.9, 1.98, -0.255, 0.14, 0.02, WHITE, Z); for (let k = 0; k < 5; k++) round(p, -2.1, 0.03 + k * 0.06, 0.9, 0.36 - k * 0.012, 0.055, k % 2 ? INK : DEEP); }
  else { side = -0.95; p.box(-0.2, 0.95, -0.3, 1.5, 1.5, 1, BLUE); p.box(-0.2, 1.75, -0.3, 1.56, 0.12, 1.06, INK); p.box(-0.2, 1.4, 0.22, 1.2, 0.4, 0.05, INK); for (const m of [-0.3, 0.1]) p.box(m, 1.4, 0.27, 0.2, 0.2, 0.06, SKY); for (const m of [-1, 1]) for (const z of [0.26, -0.86]) p.wheel(-0.2 + m * 0.55, 0.2, z, 0.2, 0.12); for (const k of [0.16, 0.24, 0.32]) round(p, 1.6, 0.04 + (k - 0.16), -0.2, 0.4 - (k - 0.16) * 0.4, 0.08, INK); hose(p, [V(0.55, 0.7, 0.1), V(0.8, 0.3, 0.3), V(1.1, 0.05, 0.25), V(1.4, 0.05, 0)], 0.07, INK); p.box(-0.2, 0.25, -1.17, 0.64, 0.1, 0.76, INK); for (const m of [-1, 1]) p.box(-0.2 + m * 0.24, 0.1, -1.46, 0.1, 0.2, 0.1, INK);
    { const n = p.items.length; gas(p, -0.2, -1.15, 0.24, 1.7, SKY); for (const e of p.items.slice(n)) e.p.y += 0.3; } for (const y of [0.8, 1.5]) { p.drum(-0.2, y, -1.15, 0.255, 0.06, INK); p.box(-0.2, y, -0.85, 0.2, 0.06, 0.12, INK); } }
  // the cover that was taken off and a spanner
  lean(p, side, -0.3, tilt); const g = p.person(0.35, 1.05, Math.PI + 0.15, SKY, { hands: [[-0.15, 1.35, 0.6], [0.25, 1.15, 0.45]] }); wrench(g, [-0.15, 1.35, 0.63]);
  tools(p, 1.5, 1.1); p.person(-1.2, 1.35, 2.6, DEEP, { hands: HOLD }).put(0, 1.15, 0.5, 0.42, 0.03, 0.3, WHITE); return p;
}
function team(tone = BLUE, yaw = 0.6) {
  const p = new Picture({ yaw, pitch: 0.34, mid: V(0, 1.25, 0), radius: 3 }); table(p, 0, 0, 2.8, 1.7); p.box(0, 0.91, 0, 2.3, 0.02, 1.3, WHITE); for (const m of [-1, 1]) for (let i = 0; i < 2; i++) p.box(m * (0.88 + i * 0.1), 0.925, 0.3, 0.04, 0.012, 0.5 - i * 0.16, i % 2 ? SKY : BLUE);
  // what they are talking about: a model of a steel frame on a turntable
  const from = p.items.length, mark = p.mark, H = 0.24, W = 0.2, B = H * 0.87, y = 2.2; p.rack(0, 0, [-1.5, 1.5], [-0.8, 0.8], [y], { h: H, w: W, color: tone, beam: DEEP });
  for (const m of [-1, 1]) p.cross(V(-1.5 + H / 2, 0.05, m * 0.8), V(1.5 - H / 2, y - B, m * 0.8), V(1.5 - H / 2, 0.05, m * 0.8), V(-1.5 + H / 2, y - B, m * 0.8), 0.09, SKY, V(0, 0, m));
  for (let k = 0; k < 5; k++) p.box(-1.12 + k * 0.56, y + 0.03, 0, 0.55, 0.06, 1.75, k % 2 ? WHITE : STEEL);
  p.shift(mark, 0.36, V(0, 0.98, 0)); p.drum(0, 0.95, 0, 0.7, 0.06, INK);
  for (const e of p.items.slice(from)) { e.push = 0; e.live = (a, s, t, q) => { a.applyAxisAngle(Y, t * 0.25); q.premultiply(turn(Y, t * 0.25)); }; }
  p.person(-0.75, 1.35, Math.PI - 0.3, SKY, { hands: [[-0.2, 1.05, 0.5], [0.35, 1.6, 0.4]] }); p.person(1, 1.3, Math.PI + 0.4, DEEP, { hands: HOLD }); p.person(-0.5, -1.35, 0.25, WHITE, { hands: [[-0.2, 1.05, 0.5], [0.2, 1.05, 0.5]] }); p.person(1.95, -0.3, -1.4, BLUE, { hands: HOLD }); return p;
}
function safe(kind) {
  const p = new Picture({ yaw: 0.45, pitch: 0.2, mid: V(0, 1.35, 0), radius: 3 }); p.box(0, 1.5, -0.88, 4.4, 2.56, 0.06, PALE); for (const y of [1.2, 2.1]) p.box(0, y, -0.65, 4.4, 0.08, 0.5, STEEL); for (const m of [-1, 1]) p.box(m * 2.25, 1.4, -0.65, 0.1, 2.8, 0.5, INK);
  for (let i = 0; i < 5; i++) { const x = -1.7 + i * 0.85; p.box(x, 2.145, -0.6, 1.5, 1.5, 1.5, i % 2 ? BLUE : WHITE, { k: 'hat', solo: true }); if (kind === 'paint') { round(p, x, 1.44, -0.62, 0.22, 0.4, [BLUE, SKY, DEEP, WHITE, BLUE][i]); round(p, x, 1.66, -0.62, 0.23, 0.05, INK); } else { p.box(x, 1.466, -0.757, 0.36, 0.44, 0.1, INK, { q: turn(X, -0.2) }); p.box(x, 1.529, -0.703, 0.26, 0.12, 0.04, SKY, { q: turn(X, -0.2) }); } }
  if (kind === 'paint') { p.box(0, 2.84, -0.65, 4.6, 0.08, 0.5, INK); p.box(1.6, 3.38, -0.7, 1, 1, 0.2, INK); round(p, 1.6, 3.38, -0.595, 0.47, 0.02, STEEL, Z); round(p, 1.6, 3.38, -0.54, 0.09, 0.12, INK, Z); for (const k of [0, 1]) p.box(1.6, 3.38, -0.545 + k * 0.012, 0.86, 0.16, 0.05, SKY, { push: 0, live: (a, s, t, q) => q.setFromAxisAngle(Z, t * 5 + k * 1.57) }); } else gas(p, 1.8, -0.5, 0.2, 0.8, BLUE);
  // the helmet goes on and comes off
  const lift = (t) => smooth(-0.2, 0.5, Math.sin(t * 0.9)); p.box(-0.5, 1.692, 0.9, 1, 1, 1, WHITE, { k: 'hat', solo: true, push: 0, live: (a, s, t) => { a.y += 0.01 + lift(t) * 0.16; } });
  p.person(-0.5, 0.9, 0, SKY, { hands: [[-0.13, 1.78, 0.03], [0.13, 1.78, 0.03]], bare: true });
  p.person(1.1, 0.75, 0.2, DEEP, { mask: true, hands: HOLD }); if (kind !== 'paint') p.box(-1.7, 0.4, -0.5, 1, 0.8, 0.5, DEEP); return p;
}

/* ---------- welder ---------- */
export function weld() {
  const p = new Picture({ yaw: 0.55, pitch: 0.2, mid: V(0, 1.2, 0), radius: 3 }); for (let k = 0; k < 6; k++) p.box(-1.8 + k * 0.72, 1.35, -1.2, 0.7, 2.42, 0.04, k % 2 ? SKY : BLUE); p.tube(V(-2.3, 2.6, -1.2), V(2.3, 2.6, -1.2), 0.08, INK); for (const m of [-1, 1]) { p.tube(V(m * 2.25, 0.03, -1.2), V(m * 2.25, 2.6, -1.2), 0.08, INK); p.box(m * 2.25, 0.02, -1.2, 0.3, 0.04, 0.7, INK); }
  table(p, 0, 0, 3.2, 1.3); p.tips(p.beam(V(-1.3, 1.15, 0), V(1.3, 1.15, 0), 0.5, 0.44, BLUE), [-1, 1], 0.04, 0); for (const n of [-1, 1]) for (const m of [-1, 1]) p.box(0.1 + n * 0.19, 1.15, m * 0.13, 0.035, 0.375, 0.17, BLUE); p.cap(p.seat(p.beam(V(0.1, 1.44, 0), V(0.1, 2.3, 0), 0.42, 0.36, DEEP, {}, X), 0.72, 0.43, 0.04)); p.person(-0.35, 1.05, Math.PI - 0.35, SKY, { mask: true, hands: [[-0.2, 1.5, 0.66], [0.2, 1.38, 0.52]] }); p.sparks(V(0.12, 1.45, 0.26), 20, 1, 1);
  p.box(2.1, 0.55, 0.5, 0.6, 0.86, 0.8, DEEP); p.box(2.1, 1.0, 0.5, 0.64, 0.05, 0.84, INK); p.box(2.1, 0.72, 0.905, 0.46, 0.26, 0.02, INK); for (const m of [-1, 1]) { p.wheel(2.1 + m * 0.36, 0.13, 0.25, 0.13, 0.08).q = turn(Y, Math.PI / 2); p.box(2.1 + m * 0.2, 0.06, 0.8, 0.1, 0.12, 0.1, INK); p.drum(2.1 + m * 0.12, 0.72, 0.925, 0.05, 0.03, SKY, Z); } p.tube(V(1.88, 1.14, 0.2), V(2.32, 1.14, 0.2), 0.04, INK); for (const m of [-1, 1]) p.tube(V(2.1 + m * 0.22, 1.02, 0.2), V(2.1 + m * 0.22, 1.14, 0.2), 0.04, INK); return p;
}
/* ---------- painter ---------- */
export function paint() {
  const p = new Picture({ yaw: 0.45, pitch: 0.18, mid: V(0, 1.4, 0), radius: 3.1 }), at = (t) => (t * 0.13) % 1.3, x = (t) => -1.7 + clamp(at(t)) * 3.4 - 3.4 * smooth(1.1, 1.3, at(t)), up = (t) => Math.sin(t * 4) * 0.16, walk = (a, s, t) => { a.x += x(t); };
  for (let k = 0; k < 9; k++) { const e = p.box(-1.7 + k * 0.425, 1.5, -0.6, 0.4, 2.5, 0.1, WHITE); e.c = WHITE.clone(); e.live = (a, s, t) => { const u = at(t); e.c.lerpColors(WHITE, BLUE, smooth(k / 9 - 0.04, k / 9 + 0.08, u) * (1 - smooth(1.1, 1.28, u))); }; for (const m of [-1, 1]) p.box(e.p.x + m * 0.12, 2.77, -0.6, 0.03, 0.08, 0.04, STEEL); }
  p.bar(V(-2.21, 2.85, -0.6), V(2.21, 2.85, -0.6), 0.12, INK); for (const m of [-1, 1]) { p.bar(V(m * 2.15, 0.03, -0.6), V(m * 2.15, 2.79, -0.6), 0.12, INK); p.box(m * 2.15, 0.02, -0.6, 0.3, 0.04, 0.9, INK); }
  // the pole runs through both hands and turns between them; the roller hangs on it in a bent wire
  group(p, () => p.person(0, 0.95, Math.PI, SKY, { hat: BLUE, hands: [[0.07, 1.35, 0.63], [0.18, 0.98, 0.33]] }), walk);
  const low = V(-0.18, 0.98, 0.62), top = V(0.1, 1.9, -0.22), hold = low.clone().lerp(top, 0.2), L = 1.3, pole = p.tube(low, top, 0.045, INK, { push: 0 }); pole.s.x = L;
  pole.live = (a, s, t, q) => { const e = top.clone(); e.y += up(t); const d = e.clone().sub(hold).normalize(); a.copy(e).addScaledVector(d, -L / 2); a.x += x(t); q.setFromUnitVectors(X, d); };
  group(p, () => { const c = V(top.x, top.y, -0.41); round(p, c.x, c.y, c.z, 0.14, 0.5, DEEP, X); round(p, c.x, c.y, c.z, 0.03, 0.6, STEEL, X); p.tube(V(c.x, c.y, top.z), V(c.x + 0.3, c.y, top.z), 0.035, STEEL); p.tube(V(c.x + 0.3, c.y, top.z + 0.015), V(c.x + 0.3, c.y, c.z - 0.015), 0.035, STEEL); }, (a, s, t) => { a.x += x(t); a.y += up(t); });
  keg(p, 2.75, 0.55, 0.3, 0.55, DEEP, BLUE); return p;
}
function sand() {
  const p = new Picture({ yaw: 0.5, pitch: 0.3, mid: V(0, 1.1, 0), radius: 3 }), x = (t) => Math.sin(t * 0.6) * 1.25; table(p, 0, -0.1, 3.8, 1.5); p.box(0, 0.97, -0.1, 3.5, 0.14, 1.3, WHITE);
  for (let i = 0; i < 48; i++) { const a = -1.65 + (i % 12) * 0.3, b = -0.55 + Math.floor(i / 12) * 0.3; p.box(a, 1.055, b, 0.2 + hash(i) * 0.12, 0.04, 0.2 + hash(i + 7) * 0.12, i % 3 ? INK : DEEP, { push: 0, live: (v, s, t) => { const d = Math.abs(x(t) - a), k = smooth(0.15, 0.9, d); if (k < 0.02) none(s); else s.multiplyScalar(k); } }); }
  group(p, () => { const g = p.person(0.1, 1.1, Math.PI, BLUE, { mask: true, torch: false, hands: [[-0.15, 1.23, 0.6], [0.35, 1.23, 0.6]] }); p.box(0, 1.22, 0.22, 0.2, 0.18, 0.62, INK); p.tube(V(-0.32, 1.22, 0.5), V(0.32, 1.22, 0.5), 0.055, INK); p.drum(0, 1.17, -0.1, 0.13, 0.16, STEEL); let c = V(0, 1.22, 0.53); for (const b of [V(0.1, 1.0, 0.72), V(0.3, 0.4, 0.8), V(0.55, 0.02, 0.8), V(1.0, 0.02, 1.0)]) { p.tube(c, b, 0.03, INK); c = b; } }, (a, s, t) => { a.x += x(t); }); for (const e of round(p, 0, 1.08, -0.1, 0.32, 0.07, SKY, Y, { push: 0 })) e.live = (a, s, t, q) => { q.premultiply(turn(Y, t * 15)); a.x += x(t); };
  group(p, () => p.sparks(V(0, 1.14, -0.3), 12, 0.7, 6), (a, s, t) => { a.x += x(t); }); keg(p, -2.4, 0.9, 0.33, 0.85, DEEP); return p;
}
function colours() {
  const p = new Picture({ yaw: 0.45, pitch: 0.36, mid: V(0, 1.1, 0), radius: 3 }), C = [BLUE, SKY, DEEP, PALE, INK]; p.box(0, 1.615, -1.2, 4.2, 2.13, 0.1, WHITE); for (const m of [-1, 1]) { p.box(m * 2.13, 1.35, -1.2, 0.08, 2.66, 0.14, INK); p.box(m * 2.13, 0.02, -1.2, 0.3, 0.04, 0.7, INK); } p.box(0, 2.71, -1.2, 4.34, 0.06, 0.14, INK); for (let i = 0; i < 24; i++) p.box(-1.72 + (i % 8) * 0.49, 2.2 - Math.floor(i / 8) * 0.55, -1.12, 0.42, 0.46, 0.06, C[(i * 2 + Math.floor(i / 8)) % 5], { live: (a, s, t, q) => { const f = 0.55 * smooth(0.75, 1, Math.sin(t * 1.2 - i * 0.5)); a.y += 0.23 * (1 - Math.cos(f)); a.z += 0.23 * Math.sin(f); q.premultiply(turn(X, -f)); } });
  for (let i = 0; i < 4; i++) { const x = -1.8 + i * 1.2; keg(p, x, 0.1, 0.43, 0.76, i === 1 ? WHITE : STEEL, C[i]); }
  p.tube(V(-0.6, 0.6, 0.1), V(-0.6, 1.45, 0.1), 0.05, INK); p.box(-0.6, 1.55, 0.1, 0.22, 0.24, 0.3, INK); p.tube(V(-0.84, 1.52, 0.2), V(-0.36, 1.52, 0.2), 0.05, INK); for (const k of [0, 1]) p.box(-0.6, 0.782, 0.1, 0.56, 0.04, 0.08, WHITE, { push: 0, live: (a, s, t, q) => q.setFromAxisAngle(Y, t * 6 + k * 1.57) }); p.person(-0.6, 0.78, Math.PI, SKY, { hands: [[-0.2, 1.51, 0.56], [0.2, 1.51, 0.56]] }); p.person(1.3, 1.2, Math.PI + 0.3, BLUE, { hands: UP }).put(0.35, 2, 0.32, 0.3, 0.36, 0.03, SKY); return p;
}
/* ---------- CNC operator ---------- */
function machine() {
  const p = new Picture({ yaw: 0.5, pitch: 0.22, mid: V(0, 1.35, 0), radius: 3 }), x = 0, go = (a, s, t) => { a.x += Math.sin(t * 0.9) * 0.4; }; p.box(x, 0.45, -0.6, 3.6, 0.9, 1.6, INK); p.box(x, 2.45, -0.6, 3.6, 0.4, 1.6, BLUE); p.box(x, 1.575, -1.33, 3.02, 1.35, 0.08, WHITE); for (const a of [-1.65, 1.65]) p.box(a, 1.575, -0.6, 0.3, 1.35, 1.6, BLUE);
  p.box(0, 0.925, -0.6, 2.9, 0.05, 0.6, WHITE); { const e = p.box(0, 1.01, -0.6, 2.2, 0.12, 1, STEEL, { live: go }); for (const a of [-1, 1]) for (const b of [-1, 1]) p.bolt(e, V(a * 0.62, 1.07, -0.6 + b * 0.3), Y, 0.1); } p.box(0, 1.2, -0.6, 0.9, 0.28, 0.6, SKY, { live: go }); p.box(0, 2, -0.6, 0.56, 0.6, 0.56, DEEP); for (const e of round(p, 0, 1.55, -0.6, 0.1, 0.42, WHITE)) e.live = spin(Y, 14); p.sparks(V(0, 1.38, -0.5), 10, 0.6, 8);
  p.tube(V(1.65, 2.35, 0.15), V(1.65, 2.35, 0.62), 0.08, INK); p.tube(V(1.65, 2.38, 0.6), V(1.65, 1.85, 0.6), 0.08, INK); p.box(1.5, 1.6, 0.65, 0.66, 0.66, 0.08, INK, { q: turn(Y, 0.3) }); p.box(1.52, 1.66, 0.7, 0.54, 0.38, 0.05, SKY, { q: turn(Y, 0.3) }); p.person(1.6, 1.5, Math.PI, SKY, { hands: REACH }); return p;
}
function program() {
  const p = new Picture({ yaw: 0.42, pitch: 0.16, mid: V(0, 1.55, 0), radius: 3.1 }), P = [V(-1.05, 2.75, -0.635), V(0, 0.95, -0.635), V(1.05, 2.75, -0.635)]; p.box(0, 1.85, -0.8, 4.2, 2.6, 0.16, INK); p.box(0, 1.85, -0.7, 3.95, 2.35, 0.05, WHITE); for (const m of [-1, 1]) p.box(m * 1.4, 0.28, -0.8, 0.2, 0.56, 0.7, INK); for (let i = 0; i < 9; i++) p.box(-1.8 + i * 0.45, 1.85, -0.67, 0.02, 2.3, 0.02, PALE); for (let i = 0; i < 5; i++) p.box(0, 0.95 + i * 0.45, -0.67, 3.9, 0.02, 0.02, PALE);
  const n = 26, way = (u) => u < 0.5 ? P[0].clone().lerp(P[1], u * 2) : P[1].clone().lerp(P[2], u * 2 - 1); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, w = way(u); p.box(w.x, w.y, w.z, 0.17, 0.26, 0.05, BLUE, { push: 0, q: turn(Z, (u < 0.5 ? -1 : 1) * 1.0427), live: (a, s, t) => { const k = (t * 0.22) % 1.3; if (k < u) s.multiplyScalar(0.22); } }); }
  p.box(0, 0, 0, 0.26, 0.26, 0.1, DEEP, { push: 0, live: (a, s, t, q) => { a.copy(way(clamp((t * 0.22) % 1.3))); a.z += 0.07; q.setFromAxisAngle(Z, t * 3); } }); table(p, 0.2, 0.75, 1.9, 0.6, 1); p.box(0.2, 1.02, 0.72, 0.9, 0.04, 0.3, INK); p.person(0.2, 1.5, Math.PI, SKY, { hands: [[-0.25, 1.1, 0.65], [0.25, 1.1, 0.65]] }); p.person(-1.7, 0.7, Math.PI - 0.4, BLUE, { hands: UP }); return p;
}
/* ---------- machinist ---------- */
export function bend() {
  const p = new Picture({ yaw: 0.62, pitch: 0.24, mid: V(0, 1.4, 0), radius: 3.1 }), k = (t) => smooth(-0.3, 0.7, Math.sin(t * 1.1));
  for (const m of [-1, 1]) {
    const e = p.box(m * 1.93, 1.53, -0.5, 0.22, 3, 1.4, BLUE); p.box(m * 1.93, 0.02, -0.5, 0.5, 0.04, 1.8, INK); for (const n of [-1, 1]) for (const z of [-1.1, 0.24]) p.bolt(e, V(m * 1.93 + n * 0.17, 0.04, z), Y, 0.09);
    for (const [y, z] of [[0.3, -0.1], [0.7, -0.1], [2.55, -0.6], [2.95, -0.6], [2.55, -0.1], [2.95, -0.1]]) p.bolt(e, V(m * 2.04, y, z), V(m, 0, 0), 0.1);
    // cylinders clamped to the upper beam; their rods carry the ram
    p.drum(m * 1.35, 2.72, 0.02, 0.15, 0.64, STEEL); const b = p.box(m * 1.35, 2.74, 0.075, 0.46, 0.14, 0.05, INK); for (const n of [-1, 1]) p.bolt(b, V(m * 1.35 + n * 0.19, 2.74, 0.1), Z, 0.06);
  }
  p.box(0, 0.5, -0.1, 3.64, 1, 0.4, DEEP); p.box(0, 1.03, -0.1, 3.4, 0.1, 0.22, INK); p.box(0, 2.75, -0.35, 3.64, 0.7, 0.8, BLUE);
  group(p, () => { p.box(0, 2, -0.1, 3.62, 0.8, 0.3, SKY); p.box(0, 1.5, -0.1, 3.3, 0.24, 0.12, WHITE); for (const m of [-1, 1]) p.drum(m * 1.35, 2.45, -0.06, 0.075, 0.5, WHITE); }, (a, s, t) => { a.y -= k(t) * 0.26; });
  for (const m of [-1, 1]) p.box(0, 1.105, -0.1, 2.9, 0.05, 0.85, m > 0 ? PALE : WHITE, { push: 0, live: (a, s, t, q) => { const f = k(t) * 0.5; q.setFromAxisAngle(X, -m * f); a.z += m * 0.42 * Math.cos(f); a.y += 0.42 * Math.sin(f) - k(t) * 0.02; } });
  // the control desk stands in front of the machine, nobody holds the sheet while it is being bent
  p.box(-0.75, 0.02, 1.15, 0.44, 0.04, 0.36, INK); p.box(-0.75, 0.48, 1.15, 0.12, 0.88, 0.12, INK); p.box(-0.75, 0.97, 1.15, 0.5, 0.12, 0.26, DEEP); for (const [x, c] of [[-0.16, SKY], [0, WHITE], [0.16, SKY]]) p.drum(-0.75 + x, 1.045, 1.15, 0.035, 0.03, c);
  p.person(-0.75, 1.62, Math.PI, SKY, { hands: [[-0.16, 1.08, 0.45], [0.16, 1.08, 0.45]] }); p.person(0.95, 1.55, Math.PI + 0.25, DEEP, { hands: HOLD }).put(0, 1.12, 0.5, 0.42, 0.03, 0.3, WHITE);
  for (const z of [0.4, 0.9, 1.4]) p.box(2.8, 0.05, z, 1, 0.1, 0.1, INK); for (let i = 0; i < 5; i++) p.box(2.8, 0.13 + i * 0.06, 0.9, 1, 0.06, 1.4, i % 2 ? STEEL : WHITE); return p;
}
export function repair() {
  const p = new Picture({ yaw: 0.6, pitch: 0.2, mid: V(0, 1.55, 0), radius: 3.2 }); for (const x of [-1.7, 1.7]) p.column(x, 0, 2.98, 0.34, 0.3, BLUE); p.tips(p.beam(V(-2.1, 3.15, 0), V(2.1, 3.15, 0), 0.34, 0.3, DEEP), [-1, 1], 0.03, 0, false); p.span(V(-1.53, 0.6, 0), V(1.53, 0.6, 0), 0.26, 0.24, DEEP);
  // a brace from corner to corner; its damaged middle has been cut out and a new piece is welded in
  const a = V(-1.53, 0.73, 0), b = V(1.53, 2.98, 0), W = b.clone().sub(a).normalize(), m = p.brace(a, b, 0.16, SKY, Z), half = m.s.x / 2, mid = m.p.clone(), on = (d) => mid.clone().addScaledVector(W, d), th = 0.16 * 0.7;
  m.p.copy(on(-(half + 0.5) / 2)); m.s.x = half - 0.5; p.bar(on(0.5), on(half), 0.16, SKY, {}, th, Z); const e = p.bar(on(-0.49), on(0.49), 0.16, WHITE, { push: 0 }, th, Z); e.live = (v, s, t) => { v.z += 0.16 * (1 - smooth(-0.5, 0.3, Math.sin(t * 0.7))); };
  p.person(-0.75, 0.95, Math.PI - 0.3, SKY, { mask: true, hands: [[-0.1, 1.6, 0.7], [0.25, 1.4, 0.5]] }); const w = on(-0.5); p.sparks(V(w.x, w.y, 0.14), 14, 0.9, 5); p.person(0.17, 0.52, Math.PI, BLUE, { hands: [[-0.15, 1.95, 0.4], [0.15, 1.73, 0.4]] }); tools(p, 2.3, 1.1); return p;
}
function fit() {
  const p = new Picture({ yaw: 0.62, pitch: 0.24, mid: V(0, 1.2, 0), radius: 3 }), gap = (t) => 0.55 * (1 - smooth(-0.5, 0.4, Math.sin(t * 0.8))); for (const x of [-1.6, 1.6]) { p.trestle(x, 0, 0.86, 1.1); for (const m of [-1, 1]) p.box(x, 0.93, m * 0.3, 0.2, 0.15, 0.1, STEEL); }
  for (const m of [-1, 1]) { group(p, () => { round(p, m * 1.35, 1.24, 0, 0.36, 2.3, m > 0 ? BLUE : SKY, X); round(p, m * 0.1, 1.24, 0, 0.72, 0.18, m > 0 ? DEEP : BLUE, X); round(p, m * 0.25, 1.24, 0, 0.42, 0.12, m > 0 ? DEEP : BLUE, X); round(p, m * 2.505, 1.24, 0, 0.31, 0.012, INK, X); }, (a, s, t) => { a.x += m * gap(t); }); p.person(m * 1.1, 1.05, Math.PI + m * 0.4, m > 0 ? DEEP : WHITE, { hands: REACH }); }
  for (let k = 0; k < 6; k++) {
    const y = 1.24 + Math.sin(k * 1.047) * 0.57, z = Math.cos(k * 1.047) * 0.57, hex = (x, live) => p.add(V(x, y, z), V(0.17, 0.09, 0.17), INK, turn(Z, Math.PI / 2), { k: 'hex', push: 0, live });
    round(p, -0.02, y, z, 0.05, 0.5, STEEL, X, { push: 0, live: (a, s, t) => { a.x += gap(t); } }); hex(0.235, (a, s, t) => { a.x += gap(t); }); hex(-0.235, (a, s, t) => { s.multiplyScalar(Math.max(0.0001, smooth(0.03 - k * 0.004, 0, gap(t)))); });
  }
  tools(p, 2.6, 1); return p;
}
function order() {
  const p = new Picture({ yaw: 0.45, pitch: 0.22, mid: V(0, 1.3, 0), radius: 3 }); p.box(0, 1.92, -0.9, 4.2, 1.68, 0.1, WHITE); p.box(0, 0.5, -0.5, 4.2, 1, 0.9, DEEP); p.box(0, 1.04, -0.5, 4.3, 0.1, 1, STEEL); for (let i = 0; i < 12; i++) { const h = 0.45 + hash(i) * 0.55, x = -1.75 + i * 0.32; p.box(x, 2.6 - h / 2, -0.82, 0.09, h, 0.06, i % 3 ? INK : BLUE); p.box(x, 2.6, -0.81, 0.2, 0.18, 0.08, i % 3 ? INK : BLUE); }
  for (let i = 0; i < 8; i++) { const x = -1.55 + (i % 4) * 1.03, y = 0.3 + Math.floor(i / 4) * 0.44, live = (a, s, t) => { a.z += 0.36 * smooth(0.6, 1, Math.sin(t * 0.9 - i * 1.7)); }; p.box(x, y, -0.2, 0.95, 0.38, 0.5, i % 2 ? BLUE : SKY, { live, push: 0 }); p.box(x, y + 0.05, 0.08, 0.4, 0.05, 0.06, WHITE, { live, push: 0 }); }
  const g = p.person(0.5, 0.85, Math.PI, SKY, { hands: [[-0.27, 1.74, 0.52], [0.3, 0.85, 0.1]] }); wrench(g, [-0.27, 1.74, 0.52]); p.person(-1.3, 1, Math.PI - 0.5, DEEP, { hands: HOLD }).put(0, 1.12, 0.5, 0.42, 0.03, 0.3, WHITE); return p;
}
/* ---------- assembler ---------- */
export function erect() {
  const p = new Picture({ yaw: 0.6, pitch: 0.2, mid: V(0, 2.2, 0), radius: 4.1 }), y = (t) => 0.9 * (1 - smooth(-0.7, 0.3, Math.sin(t * 0.6))); for (const x of [-2, 2]) for (const z of [-1.2, 1.2]) p.column(x, z, 3.2, 0.32, 0.28, BLUE);
  for (const x of [-2, 2]) p.tips(p.beam(V(x, 3.35, -1.45), V(x, 3.35, 1.45), 0.3, 0.26, DEEP)); { const e = p.tips(p.beam(V(-2.2, 3.65, -1.2), V(2.2, 3.65, -1.2), 0.3, 0.26, BLUE)); for (const x of [-2.06, -1.94, 1.94, 2.06]) for (const n of [-1, 1]) p.bolt(e, V(x, 3.536, -1.2 + n * 0.085), Y, 0.055); } for (const z of [-1.2, 1.2]) p.span(V(-1.84, 1.82, z), V(1.84, 1.82, z), 0.26, 0.22, SKY); for (const x of [-2, 2]) p.span(V(x, 1.82, -1.06), V(x, 1.82, 1.06), 0.26, 0.2, DEEP);
  for (let k = 0; k < 8; k++) { const e = p.box(-1.6 + k * 0.457, 1.975, 0, 0.45, 0.05, 2.56, k % 2 ? WHITE : STEEL, { f: 'plate' }); for (const m of [-1, 1]) p.bolt(e, V(e.p.x, 2.0, m * 1.17), Y, 0.05); }
  p.cross(V(-2, 0.05, -1.06), V(-2, 1.69, 1.06), V(-2, 0.05, 1.06), V(-2, 1.69, -1.06), 0.07, SKY, X, { du: 0.115 });
  group(p, () => { const m = p.tips(p.beam(V(-2.2, 3.65, 1.2), V(2.2, 3.65, 1.2), 0.3, 0.26, WHITE)); p.slings(p.hook(V(0, 9.5, 1.2), V(0, 5.1, 1.2)), m, 1.1); }, (a, s, t) => { a.y += y(t); }); p.person(-1.3, 0.55, 0.5, SKY, { y: 2, hands: UP }); p.person(1.3, 0.5, -0.5, DEEP, { y: 2, hands: UP }); p.person(0.4, 2.7, Math.PI, WHITE, { hands: [[-0.5, 1.9, 0.1], [0.5, 1.9, 0.1]] }); return p;
}
function base() {
  const p = new Picture({ yaw: 0.6, pitch: 0.42, mid: V(0, 0.7, 0), radius: 3.4 }), y = (t) => 0.8 * (1 - smooth(-0.6, 0.35, Math.sin(t * 0.6))); for (let i = 0; i < 15; i++) p.box(-2.2 + (i % 5) * 1.1, 0.06, -1.1 + Math.floor(i / 5) * 1.1, 1.09, 0.12, 1.09, i % 2 ? PALE : WHITE, { push: 0 });
  // anchors in the concrete; one column is already tightened, the other is being lowered on its anchors
  for (const x of [-1.6, 1.6]) for (const a of [-1, 1]) for (const b of [-1, 1]) { p.drum(x + a * 0.38, 0.3, b * 0.38, 0.045, 0.36, INK, Y, { push: 0 }); const e = hexagon(p, x + a * 0.38, 0.3, b * 0.38, 0.17, 0.08, STEEL, { push: 0 })[0]; if (x > 0) e.live = (v, s, t) => s.multiplyScalar(Math.max(0.0001, smooth(0.02, 0, y(t)))); }
  const post = (x) => {
    p.box(x, 0.19, 0, 1, 0.14, 1, BLUE, { push: 0 }); const m = p.cap(p.beam(V(x, 0.26, 0), V(x, 2, 0), 0.44, 0.4, BLUE, { push: 0 }, X));
    for (const m of [-1, 1]) { p.quad([[0, 0], [0, 0.34], [0.2, 0.34], [0.4, 0]], 0.04, BLUE, { at: V(x, 0.26, m * 0.036), q: turn(Y, -m * Math.PI / 2), push: 0 }); p.quad([[0, 0], [0, 0.34], [0.08, 0.34], [0.24, 0]], 0.04, BLUE, { at: V(x + m * 0.22, 0.26, 0), q: turn(Y, m > 0 ? 0 : Math.PI), push: 0 }); } return m;
  };
  post(-1.6); group(p, () => { post(1.6); const e = p.hook(V(1.6, 9, 0), V(1.6, 3.05, 0)); for (const m of [-1, 1]) { p.tube(e, V(1.6 + m * 0.17, 2.1, 0), 0.03, INK); p.box(1.6 + m * 0.17, 2.07, 0, 0.09, 0.08, 0.06, INK); } }, (a, s, t) => { a.y += y(t); });
  { const g = p.person(-0.75, 0.9, Math.PI + 0.75, SKY, { y: 0.12, hands: REACH }); wrench(g, [-0.2, 1.3, 0.58]); } p.person(0.55, 0.95, Math.PI - 0.7, DEEP, { y: 0.12, hands: [[-0.45, 1.5, 0.3], [0.3, 0.82, 0.05]] }); tools(p, 2.5, 1.95); return p;
}
function wires() {
  const p = new Picture({ yaw: 0.5, pitch: 0.2, mid: V(0, 1.4, 0), radius: 3.1 }); p.box(-1.3, 1.35, -0.6, 1.7, 2.5, 0.6, BLUE); p.box(-1.3, 1.35, -0.28, 1.45, 2.2, 0.05, WHITE); p.box(-2.43, 1.35, 0.22, 0.05, 2.4, 1.1, DEEP, { q: turn(Y, -0.5) }); for (const y of [0.5, 2.2]) p.drum(-2.17, y, -0.28, 0.04, 0.2, INK); p.box(-1.3, 0.05, -0.6, 1.74, 0.1, 0.64, INK); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const e = p.box(-1.8 + i * 0.25, 2.1 - r * 0.6, -0.2, 0.18, 0.34, 0.14, INK); const l = p.box(-1.8 + i * 0.25, 2.2 - r * 0.6, -0.11, 0.08, 0.08, 0.05, SKY, { push: 0 }); l.live = (a, s, t) => s.multiplyScalar(Math.sin(t * 3 - i - r * 1.3) > 0 ? 1.4 : 0.6); }
  const run = [V(-0.45, 0.35, -0.5), V(0.4, 0.12, -0.3), V(0.75, 0.12, -0.3), V(1.38, 0.74, -0.4)]; let a = run[0]; for (const b of run.slice(1)) { p.tube(a, b, 0.1, INK); p.add(b.clone(), V(0.1, 0.1, 0.1), INK, turn(Y, 0), { k: 'spot', solo: true }); a = b; } for (let k = 0; k < 4; k++) p.box(0, 0.2, -0.3, 0.17, 0.17, 0.17, SKY, { push: 0, k: 'spot', solo: true, glow: 1, live: (v, s, t) => { const u = ((t * 0.6 + k / 4) % 1) * 2.98, i = Math.min(2, Math.floor(u)); v.copy(run[i]).lerp(run[i + 1], u - i); } });
  p.box(1.9, 0.2, -0.5, 1.7, 0.4, 1, INK); p.box(1.9, 0.47, -0.6, 0.9, 0.16, 0.7, INK); round(p, 1.9, 1.05, -0.6, 0.62, 0.9, BLUE, Z); round(p, 1.9, 1.05, -0.12, 0.2, 0.3, INK, Z); for (const k of [0, 1, 2]) p.box(1.9, 1.05, 0.04 + k * 0.004, 1.12, 0.2, 0.05, SKY, { push: 0, live: (v, s, t, q) => q.setFromAxisAngle(Z, t * 3 + k * 1.047) }); p.person(-1.1, 0.75, Math.PI, SKY, { hands: REACH }); p.person(0.75, 1, 2.6, DEEP, { hands: HOLD }).put(0, 1.12, 0.5, 0.42, 0.03, 0.3, WHITE); return p;
}
export const WORK = {
  welder: () => [weld(), measure(), care(), team(BLUE, 0.6), safe()], painter: () => [paint(), sand(), colours(), care('paint'), safe('paint')],
  cnc: () => [machine(), program(), measure('part'), care('cnc'), team(SKY, 0.4)], machinist: () => [bend(), repair(), fit(), order(), team(DEEP, 0.7)], assembler: () => [erect(), base(), wires(), care('pump'), team(BLUE, 0.45)],
};
