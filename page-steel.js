// Steel structures: a frame on the first screen, the way of a structure from drawing to assembly, seven kinds of work.
import { Picture, Stage, loop, story, picker, V, X, Y, Z, mix, hash, turn, smooth, calm, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=43';

/* ---------- frames, stairs, railings ---------- */
function rack(p, x0, z0, xs, zs, ys, o = {}) {                  // columns and beams of a skeleton
  const top = ys[ys.length - 1], col = o.color || BLUE;
  for (const x of xs) for (const z of zs) { p.beam(V(x0 + x, 0, z0 + z), V(x0 + x, top, z0 + z), 0.3, 0.26, col, {}, X); p.box(x0 + x, 0.03, z0 + z, 0.5, 0.06, 0.5, INK); }
  for (const y of ys) {
    for (const z of zs) for (let i = 1; i < xs.length; i++) p.beam(V(x0 + xs[i - 1] + 0.15, y - 0.14, z0 + z), V(x0 + xs[i] - 0.15, y - 0.14, z0 + z), 0.26, 0.2, o.beam || DEEP);
    for (const x of xs) for (let i = 1; i < zs.length; i++) p.beam(V(x0 + x, y - 0.14, z0 + zs[i - 1] + 0.15), V(x0 + x, y - 0.14, z0 + zs[i] - 0.15), 0.26, 0.2, o.beam || DEEP);
  }
}
function deck(p, x0, x1, z0, z1, y, n = 5) { for (let i = 0; i < n; i++) p.box(mix(x0, x1, (i + 0.5) / n), y, (z0 + z1) / 2, (x1 - x0) / n * 0.96, 0.07, z1 - z0, i % 2 ? PALE : WHITE); }
function rail(p, a, b, n = 5) {
  for (let i = 0; i <= n; i++) { const q = a.clone().lerp(b, i / n); p.bar(q, q.clone().add(V(0, 1, 0)), 0.06, STEEL); }
  for (const h of [0.52, 1]) p.bar(a.clone().add(V(0, h, 0)), b.clone().add(V(0, h, 0)), h === 1 ? 0.09 : 0.05, h === 1 ? INK : SKY);
}
function flight(p, x, z, y0, y1, w, run, dir = 1) {              // stairs climbing along z
  const n = Math.round((y1 - y0) / 0.24);
  for (let i = 0; i < n; i++) p.box(x, mix(y0, y1, (i + 1) / n) - 0.04, z + dir * run * (i + 0.5) / n, w, 0.06, run / n * 1.05, i % 2 ? PALE : STEEL);
  for (const m of [-1, 1]) { const a = V(x + m * w / 2, y0, z), b = V(x + m * w / 2, y1, z + dir * run); p.bar(a, b, 0.08, BLUE, {}, 0.26); rail(p, a.clone().lerp(b, 0.06), b, 5); }
}
const lift = (p) => { for (const e of p.items) e.late = Math.min(1, e.p.y / 8 * 0.7 + hash(e.p.x * 3 + e.p.z) * 0.3); return p; };

/* ---------- first screen ---------- */
function tower() {
  const p = new Picture({ yaw: 0.72, pitch: 0.2, mid: V(0.3, 3.7, 0), radius: 5.8, push: 0.9 });
  rack(p, 0, 0, [-3.4, 0, 3.4], [-2, 2], [2.4, 4.8, 7.2]);
  deck(p, -3.3, 3.3, -1.9, 1.9, 2.45, 8); deck(p, -3.3, 0, -1.9, 1.9, 4.85, 4);
  rail(p, V(-3.4, 2.5, 2), V(3.4, 2.5, 2), 8); rail(p, V(-3.4, 4.9, 2), V(0, 4.9, 2), 4); rail(p, V(0, 4.9, 1.9), V(0, 4.9, -1.9), 4);
  for (const [a, b] of [[0, 2.3], [2.4, 4.7]]) { p.bar(V(3.4, a, -2), V(3.4, b, 2), 0.09, SKY); p.bar(V(3.4, a, 2), V(3.4, b, -2), 0.09, SKY); }
  p.bar(V(-3.4, 4.8, -2), V(0, 7.1, -2), 0.09, SKY); p.bar(V(-3.4, 7.1, -2), V(0, 4.8, -2), 0.09, SKY);
  flight(p, 1.6, 6.2, 0, 2.45, 1.2, 4.1, -1);
  p.person(-1.6, 1, 0.5, BLUE, { y: 2.5 }); p.person(-2.4, 0.4, 2.2, SKY, { y: 4.9 }); p.person(3.4, 5, -0.7, DEEP);
  return lift(p);
}
const scatter = (from) => {                                     // the same parts thrown wide, the picture is built out of them
  const p = new Picture({ yaw: from.yaw + 0.7, pitch: from.pitch + 0.1, mid: from.mid, radius: from.radius, push: 0 });
  from.items.forEach((e, i) => p.items.push({ ...e, live: null, p: e.p.clone().add(V((hash(i) - 0.5) * 22, 3 + hash(i + 9) * 9, (hash(i + 5) - 0.5) * 18)), q: turn(V(hash(i + 1) - 0.5, hash(i + 2), hash(i + 3) - 0.5).normalize(), hash(i + 4) * 3) }));
  return p;
};
export function hero(id, make, options) {
  const root = document.getElementById(id); let stage, A, B, m = calm ? 1 : 0;
  loop(root, (t, dt) => { m = Math.min(1, m + dt / 2.4); stage.draw(A, B, m, t, dt, { spread: 0.55, fly: 0 }); }, () => { B = make(); A = scatter(B); stage = new Stage(root.querySelector('canvas'), [A, B], options); });
}

/* ---------- from drawing to assembly: the same members in six places ---------- */
const H = 3, EAVE = 3.2, RIDGE = 4.4, FR = 4, BAY = 3;
const members = [], small = [];
for (let f = 0; f < FR; f++) { const z = -4.5 + f * BAY; for (const m of [-1, 1]) { members.push([V(m * H, 0, z), V(m * H, EAVE, z), X, 0, f]); members.push([V(m * H, EAVE - 0.1, z), V(0, RIDGE, z), Y, 1, f]); } }
for (let f = 0; f < FR - 1; f++) for (const m of [-1, 1]) { const z = -4.5 + f * BAY; for (const u of [0.05, 0.5, 0.95]) small.push([V(m * mix(H, 0, u), mix(EAVE, RIDGE, u) + 0.24, z), V(m * mix(H, 0, u), mix(EAVE, RIDGE, u) + 0.24, z + BAY)]); small.push([V(m * (H + 0.2), 1.7, z), V(m * (H + 0.2), 1.7, z + BAY)]); }
const LEN = members.map(([a, b]) => a.distanceTo(b));
function standing(p, big, thin, gap = 0) {
  members.forEach(([a, b, up, kind, f], i) => { const o = kind ? V(Math.sign(a.x) * -gap * 0.2, gap, 0) : V(0, 0, 0); p.beam(a.clone().add(o), b.clone().add(o), 0.34, 0.28, big, {}, up); });
  small.forEach(([a, b]) => p.bar(a.clone().add(V(0, gap * 1.7, 0)), b.clone().add(V(0, gap * 1.7, 0)), 0.1, thin, {}, 0.16));
}
function lying(p, big, thin, at) {                               // stacks: at(i, length) gives both ends
  members.forEach((_, i) => p.beam(...at(i, LEN[i]), 0.34, 0.28, big));
  small.forEach((_, i) => { const r = i % 8, k = i >> 3, a = at(16 + i, 3, r, k); p.bar(a[0], a[1], 0.1, thin, {}, 0.16); });
}
const VIEW = { yaw: 0.66, pitch: 0.27, mid: V(0, 1.9, 0), radius: 5.6 };
function drawing() {
  const p = new Picture({ ...VIEW, draft: 1 }); standing(p, WHITE, WHITE);
  for (let i = 0; i < 11; i++) { p.box(0, -0.01, -6 + i * 1.2, 11, 0.015, 0.02, SKY, { push: 0 }); p.box(-5.5 + i * 1.1, -0.01, 0, 0.02, 0.015, 12, SKY, { push: 0 }); }
  const dim = (a, b, s) => { p.bar(a, b, 0.03, BLUE, { push: 0 }); for (const q of [a, b]) p.bar(q.clone().sub(s), q.clone().add(s), 0.03, BLUE, { push: 0 }); };
  dim(V(-H, 0.02, 5.4), V(H, 0.02, 5.4), V(0, 0, 0.25)); dim(V(4.2, 0.02, -4.5), V(4.2, 0.02, 4.5), V(0.25, 0, 0)); dim(V(4.2, 0, 4.7), V(4.2, EAVE, 4.7), V(0.25, 0, 0));
  return p;
}
function stock() {
  const p = new Picture({ ...VIEW, mid: V(0, 0.8, 0), radius: 4.4, yaw: 0.8, pitch: 0.42 });
  lying(p, STEEL, SKY, (i, l, r, k) => i < 16 ? [V(-2.6 + (i % 4) * 0.42, 0.42 + (i >> 2) * 0.36, -l / 2), V(-2.6 + (i % 4) * 0.42, 0.42 + (i >> 2) * 0.36, l / 2)] : [V(0.3 + r * 0.17, 0.34 + k * 0.2, -1.5), V(0.3 + r * 0.17, 0.34 + k * 0.2, 1.5)]);
  for (const z of [-1.1, 1.1]) { p.box(-1.95, 0.12, z, 2, 0.24, 0.2, INK); p.box(0.9, 0.12, z, 1.7, 0.24, 0.2, INK); }
  for (let i = 0; i < 7; i++) p.box(3.5 + hash(i) * 0.08, 0.3 + i * 0.09, 0, 1.7, 0.07, 3.2, i % 2 ? PALE : STEEL);
  for (const z of [-1, 1]) p.box(3.5, 0.12, z, 1.9, 0.24, 0.2, INK);
  p.person(-0.5, 2.7, 0.3, BLUE, { hands: [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]] }).put(0, 1.12, 0.38, 0.4, 0.03, 0.3, WHITE);
  return p;
}
function welding() {
  const p = new Picture({ ...VIEW, yaw: 0.5, mid: V(0, 2.1, 0.4), radius: 5.8 }); standing(p, STEEL, SKY, 0.55);
  [[-H, 4.5, 1], [H, 1.5, -1], [-H, -1.5, 1]].forEach(([x, z, s], i) => {
    const px = x + s * 1.25; p.box(px, 0.9, z + 0.1, 1.2, 1.8, 0.9, INK); p.box(px, 1.83, z + 0.1, 1.3, 0.07, 1, PALE);
    p.person(px + s * 0.1, z + 0.1, -s * Math.PI / 2, i === 1 ? SKY : BLUE, { y: 1.87, mask: true, hands: [[-0.12, 1.2, 0.62], [0.14, 1.16, 0.55]] });
    p.sparks(V(x + s * 0.2, 3.2, z), 9, 0.9, i * 3);
  });
  p.box(0.2, 0.55, 4.6, 0.7, 1.1, 0.9, DEEP); p.box(0.2, 1.13, 4.6, 0.6, 0.06, 0.8, WHITE);
  return p;
}
function painted() {
  const p = new Picture({ ...VIEW, yaw: 0.85 }); standing(p, BLUE, WHITE);
  const g = p.person(-0.6, 6, 2.7, WHITE, { hat: SKY, mask: true, hands: [[-0.15, 1.2, 0.4], [0.16, 1.32, 0.6]] }); g.put(0.16, 1.4, 0.75, 0.08, 0.1, 0.34, INK);
  const from = g.at(0.16, 1.42, 0.95), to = V(0.6, 0.7, -1.6);
  for (let k = 0; k < 34; k++) p.box(from.x, from.y, from.z, 0.07, 0.07, 0.07, k % 3 ? SKY : BLUE, { push: 0, live: (a, s, t) => { const u = (t * 1.1 + k / 34) % 1; a.addScaledVector(to, u * 0.95); a.x += (hash(k) - 0.5) * u * 1.6; a.y += (hash(k + 7) - 0.5) * u * 1.5; s.multiplyScalar(0.6 + u * 1.6 * (1 - u)); } });
  for (let k = 0; k < 3; k++) p.box(1.2 + k * 0.55, 0.28, 6.2, 0.42, 0.56, 0.42, k % 2 ? WHITE : BLUE);
  p.items.forEach((e) => { e.late = Math.min(1, Math.max(0, (5 - e.p.z) / 10)); });
  return p;
}
function transport() {
  const p = new Picture({ yaw: 0.5, pitch: 0.24, mid: V(2.4, 1.6, 0), radius: 7.8 });
  lying(p, BLUE, WHITE, (i, l, r, k) => {
    if (i < 16) { const g = i % 2, c = (i >> 1) % 4, y = 1.32 + (i >> 3) * 0.37, x = -2.3 + g * 3.7; return [V(x - l / 2, y, (c - 1.5) * 0.5), V(x + l / 2, y, (c - 1.5) * 0.5)]; }
    return [V(-1.9, 2.08 + k * 0.2, (r - 3.5) * 0.24), V(1.1, 2.08 + k * 0.2, (r - 3.5) * 0.24)];
  });
  p.trailer(0, 0, 9.4);
  for (const x of [-3.2, -1.2, 0.6, 2.4]) { const y = Math.abs(x) < 1.5 ? 2.65 : 1.95; p.box(x, y, 0, 0.12, 0.05, 2.3, INK); for (const m of [-1, 1]) p.bar(V(x, y, m * 1.13), V(x, 1, m * 1.24), 0.05, INK, {}, 0.12); }
  for (const x of [-4.2, 3.3]) for (const z of [-0.7, 0.7]) p.box(x, 1.12, z, 0.24, 0.24, 0.34, WHITE);
  p.person(-2.2, 2.4, 2.9, BLUE, { hands: [[-0.2, 1.4, 0.4], [0.2, 1.4, 0.4]] });
  return p;
}
function ready() {
  const p = new Picture({ ...VIEW, yaw: 0.7, mid: V(2.6, 3, 0), radius: 8 }); standing(p, BLUE, STEEL);
  const s = Math.atan2(RIDGE - EAVE, H), long = Math.hypot(RIDGE - EAVE, H);
  for (let f = 0; f < 2; f++) for (const m of [-1, 1]) for (let k = 0; k < 3; k++) { const u = (k + 0.5) / 3; p.box(m * mix(H + 0.1, 0, u), mix(EAVE, RIDGE, u) + 0.4, -3 + f * BAY, long / 3 * 0.98, 0.06, BAY * 0.97, k === 1 ? SKY : PALE, { q: turn(Z, -m * s) }); }
  for (let f = 0; f < 2; f++) for (const m of [-1, 1]) for (let k = 0; k < 2; k++) p.box(m * (H + 0.34), 0.85 + k * 1.6, -3 + f * BAY, 0.07, 1.55, BAY * 0.97, k ? BLUE : WHITE);
  p.crane(7.2, 1.5, V(1.4, 7.6, 3), V(1.4, 5.7, 3));
  p.box(1.4, 4.95, 3, 2.9, 0.07, 2.8, PALE, { q: turn(Z, -s), live: (a, _, t) => { a.y += Math.sin(t * 0.8) * 0.12; } });
  for (const m of [-1, 1]) p.bar(V(1.4, 5.6, 3), V(1.4 + m * 1.2, 5 - m * 0.45, 3), 0.03, INK);
  p.person(-0.4, 5.6, 0.4, BLUE, { hands: [[-0.3, 0.82, 0.05], [0.5, 1.9, 0.1]] }); p.person(-1.6, 1.2, 2, SKY);
  return p;
}

/* ---------- seven kinds of work ---------- */
function light() {
  const p = new Picture({ yaw: 0.6, pitch: 0.2, mid: V(0, 1.5, 0), radius: 3 });
  for (const m of [-1, 1]) p.bar(V(-2.2 + m * 0.3, 0, 1), V(-2.2 + m * 0.3, 3.3, -0.1), 0.09, BLUE);
  for (let k = 0; k < 10; k++) { const u = (k + 0.7) / 10.4; p.bar(V(-2.5, 3.3 * u, 1 - 1.1 * u), V(-1.9, 3.3 * u, 1 - 1.1 * u), 0.06, INK); }
  for (const x of [-1, 0.9]) for (const z of [-0.5, 0.4]) p.bar(V(x, 0, z), V(x, 2.5, z), 0.08, BLUE);
  for (let s = 0; s < 4; s++) p.box(-0.05, 0.25 + s * 0.7, -0.05, 1.9, 0.06, 0.95, s % 2 ? PALE : WHITE);
  for (let i = 0; i < 9; i++) p.box(-0.7 + (i % 3) * 0.55, 0.47 + Math.floor(i / 3) * 0.7, 0, 0.4, 0.36, 0.5, [STEEL, DEEP, SKY][(i * 5) % 3]);
  rail(p, V(1.6, 0, 0.6), V(3.3, 0, 0.6), 4); p.person(0.3, 1.5, 0.4, BLUE);
  return p;
}
function skeleton() { const p = new Picture({ yaw: 0.7, pitch: 0.24, mid: V(0, 2.6, 0), radius: 4.6 }); rack(p, 0, 0, [-3, 0, 3], [-1.6, 1.6], [2.6, 5.2]); for (const [a, b] of [[-3, 0], [0, -3]]) p.bar(V(a, 0.1, 1.6), V(b, 2.4, 1.6), 0.08, SKY); p.bar(V(0, 2.6, 1.6), V(3, 5, 1.6), 0.08, SKY); p.bar(V(3, 2.6, 1.6), V(0, 5, 1.6), 0.08, SKY); p.person(4, 2.4, -0.6, DEEP); return lift(p); }
function stairs() {
  const p = new Picture({ yaw: 0.95, pitch: 0.2, mid: V(0, 2.1, -0.2), radius: 3.8 });
  flight(p, 0.85, 3.2, 0, 2.2, 1.2, 3.4, -1); rack(p, 0, -1.2, [-1.5, 1.5], [-0.85, 0.9], [2.2]); deck(p, -1.5, 1.5, -2.1, -0.25, 2.24, 5);
  flight(p, -0.85, -0.2, 2.25, 4.2, 1.2, 3.2, 1); rail(p, V(1.5, 2.3, -0.3), V(1.5, 2.3, -2.05), 4); rail(p, V(1.5, 2.3, -2.05), V(-1.5, 2.3, -2.05), 6); rail(p, V(-1.5, 2.3, -2.05), V(-1.5, 2.3, -0.3), 4);
  for (const x of [-1.5, -0.2]) p.beam(V(x, 0, 3.1), V(x, 4.2, 3.1), 0.22, 0.2, BLUE, {}, X); p.person(0.85, 0.9, Math.PI, SKY, { y: 1.5 });
  return lift(p);
}
function industrial() {                                         // a tank with a walkway
  const p = new Picture({ yaw: 0.55, pitch: 0.22, mid: V(0.3, 2.4, 0), radius: 4.4 }), n = 20, R = 1.7;
  for (let r = 0; r < 4; r++) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.box(Math.cos(a) * R, 1.55 + r * 0.85, Math.sin(a) * R, 2 * R * Math.PI / n * 1.02, 0.82, 0.08, r === 1 ? BLUE : r % 2 ? PALE : STEEL, { q: turn(Y, Math.PI / 2 - a) }); }
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.box(Math.cos(a) * 2.2, 3.35, Math.sin(a) * 2.2, 0.72, 0.06, 0.85, i % 2 ? PALE : WHITE, { q: turn(Y, Math.PI / 2 - a) }); if (i % 2) p.box(Math.cos(a) * 2.58, 3.85, Math.sin(a) * 2.58, 0.05, 1, 0.05, STEEL); p.box(Math.cos(a) * 2.58, 4.35, Math.sin(a) * 2.58, 0.84, 0.07, 0.07, INK, { q: turn(Y, Math.PI / 2 - a) }); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; p.beam(V(Math.cos(a) * 1.6, 0, Math.sin(a) * 1.6), V(Math.cos(a) * 1.6, 1.15, Math.sin(a) * 1.6), 0.24, 0.22, DEEP, {}, X); }
  p.box(0, 4.72, 0, 1.1, 0.3, 1.1, INK); p.box(0, 5.1, 0, 0.5, 0.6, 0.5, BLUE);
  for (const m of [-1, 1]) p.bar(V(3 + 0 * m, 0, m * 0.28), V(3, 4.4, m * 0.28), 0.07, BLUE); for (let k = 0; k < 13; k++) p.bar(V(3, 0.3 + k * 0.32, -0.28), V(3, 0.3 + k * 0.32, 0.28), 0.045, INK);
  p.bar(V(-1.6, 1.8, 0.8), V(-3.6, 1.8, 0.8), 0.36, SKY); p.bar(V(-3.6, 1.95, 0.8), V(-3.6, 0, 0.8), 0.36, SKY); p.person(3.4, 2, -0.8, BLUE);
  return lift(p);
}
function hall() { const p = new Picture({ yaw: 0.66, pitch: 0.27, mid: V(0, 2, 0), radius: 5.4 }); standing(p, BLUE, STEEL); const s = Math.atan2(RIDGE - EAVE, H), long = Math.hypot(RIDGE - EAVE, H);
  for (let f = 0; f < 3; f++) for (const m of [-1, 1]) { for (let k = 0; k < 3; k++) { const u = (k + 0.5) / 3; if (f < 2) p.box(m * mix(H + 0.1, 0, u), mix(EAVE, RIDGE, u) + 0.4, -3 + f * BAY, long / 3 * 0.98, 0.06, BAY * 0.97, k === 1 ? SKY : PALE, { q: turn(Z, -m * s) }); } for (let k = 0; k < 2; k++) if (f < 2 || k === 0) p.box(m * (H + 0.34), 0.85 + k * 1.6, -3 + f * BAY, 0.07, 1.55, BAY * 0.97, k ? BLUE : WHITE); }
  p.person(0.6, 3.6, 0.4, SKY); p.person(-1, 2, 2, BLUE); return lift(p); }
function chute() {                                              // a hopper in a frame, like the one in our projects
  const p = new Picture({ yaw: 0.62, pitch: 0.2, mid: V(0, 2, 0), radius: 4.8 });
  rack(p, 0, 0, [-4, -2, 0, 2, 4], [-1.4, 1.4], [3.7]);
  for (let i = 0; i < 4; i++) for (const m of [-1, 1]) { p.box(-3 + i * 2, 3, m * 1.18, 1.9, 1.25, 0.06, i % 2 ? STEEL : PALE); p.box(-3 + i * 2, 1.8, m * 0.76, 1.9, 1.42, 0.06, i % 2 ? PALE : STEEL, { q: turn(X, m * 0.62) }); }
  for (const x of [-3.96, 3.96]) { p.box(x, 3, 0, 0.06, 1.25, 2.3, SKY); p.box(x, 1.95, 0, 0.06, 0.8, 1.6, SKY); }
  for (let i = 0; i < 4; i++) { p.box(-3 + i * 2, 1.05, 0, 0.8, 0.5, 0.8, BLUE); p.bar(V(-4 + i * 2, 0.2, 1.4), V(-2 + i * 2, 1.6, 1.4), 0.07, SKY); }
  for (let i = 0; i < 9; i++) p.box(-4 + i, 0.4, 0, 0.94, 0.08, 0.9, i % 2 ? PALE : WHITE); p.person(1.2, 2.8, 0.4, BLUE);
  return lift(p);
}
function bridge() {                                             // lattice footbridge on two supports
  const p = new Picture({ yaw: 0.5, pitch: 0.2, mid: V(0, 2.5, 0), radius: 5.4 }), n = 8, L = 11, y0 = 2.5, y1 = 4.3;
  for (const m of [-1, 1]) { const z = m * 0.95; p.beam(V(-L / 2, y0, z), V(L / 2, y0, z), 0.3, 0.24, BLUE); p.beam(V(-L / 2, y1, z), V(L / 2, y1, z), 0.26, 0.22, BLUE);
    for (let i = 0; i <= n; i++) { const x = -L / 2 + i * L / n; p.bar(V(x, y0, z), V(x, y1, z), 0.12, DEEP); if (i < n) p.bar(V(x, i % 2 ? y1 : y0, z), V(x + L / n, i % 2 ? y0 : y1, z), 0.1, SKY); } }
  for (let i = 0; i < 14; i++) p.box(-L / 2 + (i + 0.5) * L / 14, y0 + 0.18, 0, L / 14 * 0.95, 0.06, 1.7, i % 2 ? PALE : WHITE);
  for (let i = 0; i <= n; i += 2) p.bar(V(-L / 2 + i * L / n, y1, -0.95), V(-L / 2 + i * L / n, y1, 0.95), 0.1, DEEP);
  for (const x of [-4.2, 4.2]) { for (const m of [-1, 1]) p.beam(V(x, 0, m * 1.25), V(x, y0 - 0.15, m * 0.95), 0.34, 0.3, INK, {}, X); p.bar(V(x, 0.9, -1.15), V(x, 0.9, 1.15), 0.14, STEEL); p.box(x, 0.08, 0, 1.2, 0.16, 3.2, STEEL); }
  p.person(-1.4, 0.1, 1.2, BLUE, { y: y0 + 0.2 }); p.person(1.5, -0.2, -1.4, SKY, { y: y0 + 0.2 });
  return p;
}

if (document.getElementById('steel-hero')) {
  hero('steel-hero', tower, { wide: { w: 0.3, h: 0.45, x: 0.17, y: -0.01 }, tall: { w: 0.5, h: 0.27, x: 0, y: -0.13 } });
  { const root = document.getElementById('way'), list = [drawing(), stock(), welding(), painted(), transport(), ready()]; let stage;
    story(root, (at, t, dt) => { const i = Math.min(list.length - 2, Math.floor(at)); stage.draw(list[i], list[i + 1], at - i, t, dt, { spread: i === 2 ? 0.6 : 0.45, fly: i === 2 ? 0 : 1 }); }, () => { stage = new Stage(root.querySelector('canvas'), list, { wide: { w: 0.27, h: 0.42, x: -0.22, y: 0 } }); }); }
  picker(document.getElementById('range'), [light(), skeleton(), stairs(), industrial(), hall(), chute(), bridge()], { night: 1, wide: { w: 0.235, h: 0.4, x: 0.245, y: 0 }, tall: { w: 0.46, h: 0.2, x: 0, y: -0.26 } });
}
