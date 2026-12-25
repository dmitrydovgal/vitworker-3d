// Certificates and references: a press that stamps steel sheets, and a drawing of what each certificate covers.
import { Picture, Stage, loop, story, V, X, Y, Z, clamp, smooth, hash, turn, calm, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=59';

/* ---------- first screen: the press ---------- */
const N = 7, STEP = 2.4, TIME = 2.7;
const beat = (t) => { const c = t / TIME, k = Math.floor(c), u = c - k; return { u, s: k + smooth(0, 0.48, u), down: smooth(0.52, 0.64, u) * (1 - smooth(0.74, 0.94, u)) }; };
const slot = (i, s) => (((i + s) % N) + N) % N, seen = (j) => clamp(Math.min(j * 2.2, (N - 0.5 - j) * 2), 0.0001), place = (j) => (j < N - 1 ? (j - 3) * STEP : (N - 4) * STEP + j - N + 1);     // a finished sheet is taken away before the end of the table
function press() {
  const p = new Picture({ yaw: -0.5, pitch: 0.3, mid: V(0, 2.3, 0), radius: 6, push: 0.4 });
  for (const m of [-1, 1]) { p.tips(p.beam(V(-8, 0.78, m * 1.05), V(8, 0.78, m * 1.05), 0.36, 0.24, BLUE), [-1, 1], 0.03, 0, false); for (let i = 0; i < 6; i++) p.foot(p.beam(V(-7.5 + i * 3, 0.05, m * 1.05), V(-7.5 + i * 3, 0.6, m * 1.05), 0.2, 0.18, INK, {}, X), 0.9); }
  for (let i = 0; i < 31; i++) { const x = -7.8 + i * 0.52; p.tube(V(x, 0.905, -0.93), V(x, 0.905, 0.93), 0.19, i % 2 ? STEEL : PALE); for (const m of [-1, 1]) p.tube(V(x, 0.905, m * 1.17), V(x, 0.905, m * 1.19), 0.08, INK); }
  // frame of the press, the cylinder and the ram
  for (const x of [-0.95, 0.95]) for (const m of [-1, 1]) p.column(x, m * 1.75, 4.65, 0.42, 0.36, BLUE);
  for (const x of [-0.95, 0.95]) p.tips(p.beam(V(x, 4.9, -2.05), V(x, 4.9, 2.05), 0.5, 0.4, DEEP), [-1, 1], 0.03, 0, false); for (const m of [-1, 1]) p.span(V(-0.915, 4.9, m * 1.75), V(0.915, 4.9, m * 1.75), 0.37, 0.3, DEEP);
  { const top = p.box(0, 5.18, 0, 2.3, 0.06, 2.9, STEEL); for (const a of [-1, 1]) for (const b of [-1.25, -0.75, 0.75, 1.25]) p.bolt(top, V(a * 1.04, 5.21, b), Y, 0.11); }
  p.drum(0, 5.6, 0, 0.62, 0.78, INK); p.drum(0, 6.04, 0, 0.68, 0.1, SKY); p.drum(0, 5.25, 0, 0.72, 0.08, SKY); p.drum(0, 4.8, 0, 0.5, 0.7, INK); p.box(0, 0.29, 0, 1.44, 0.58, 2.8, INK); for (const m of [-1, 1]) p.tube(V(0, 0.58, m * 1.3), V(0, 5.15, m * 1.3), 0.13, WHITE);
  const ride = (a, s, t) => { a.y -= beat(t).down * 1.33; };
  p.tube(V(0, 3.06, 0), V(0, 5.6, 0), 0.55, STEEL, { push: 0, live: ride }); { const e = p.box(0, 2.86, 0, 1.7, 0.4, 2, BLUE, { push: 0, live: ride }); for (const a of [-1, 1]) for (const b of [-1, 1]) p.bolt(e, V(a * 0.45, 3.1, b * 0.45), Y, 0.13); } p.box(0, 3.08, 0, 1.1, 0.04, 1.1, DEEP, { push: 0, live: ride }); p.box(0, 2.57, 0, 1.35, 0.18, 1.5, WHITE, { push: 0, live: ride }); for (const m of [-1, 1]) p.box(0, 2.88, m * 1.22, 0.46, 0.3, 0.44, INK, { push: 0, live: ride });
  // sheets; the mark is on them after the blow
  for (let i = 0; i < N; i++) {
    const x = (i - 3) * STEP, late = 0.75 + i * 0.03;
    p.box(x, 1.06, 0, 1.9, 0.1, 1.7, i % 2 ? WHITE : PALE, { push: 0, late, live: (a, s, t) => { const j = slot(i, beat(t).s); a.x = place(j); s.x *= seen(j); s.z *= seen(j); if (seen(j) < 0.01) s.y = 0.0001; } });
    for (const m of [-1, 1]) p.quad([[m * 0.62, 0.5], [0, -0.5], [0, -0.05], [m * 0.34, 0.5]], 0.05, BLUE, { at: V(x, 1.13, 0), q: turn(X, -Math.PI / 2), push: 0, late, live: (a, s, t) => { const b = beat(t), j = slot(i, b.s), on = j > 3.0001 || (j > 2.9999 && b.u > 0.62); a.x += place(j) - (i - 3) * STEP; s.multiplyScalar(on ? seen(j) : 0.0001); } });
  }
  for (let k = 0; k < 22; k++) { const a0 = k * 2.4; p.box(0, 1.2, 0, 0.09, 0.09, 0.09, k % 3 ? SKY : BLUE, { push: 0, k: 'spot', solo: true, glow: 1, late: 0.99, live: (a, s, t) => { const u = (beat(t).u - 0.63) / 0.3, r = 0.9 + u * (1.2 + hash(k)); if (u < 0 || u > 1) { s.setScalar(0.0001); return; } a.x += Math.cos(a0) * r; a.z += Math.sin(a0) * r; a.y += Math.sin(u * 2.6) * 0.8 - u * 0.8; s.multiplyScalar(1 - u); } }); }
  p.person(-3.4, 2.1, Math.PI * 0.9, SKY, { hands: [[-0.2, 1.15, 0.45], [0.25, 1.15, 0.45]] }).put(0.02, 1.17, 0.52, 0.5, 0.04, 0.36, WHITE);
  p.person(3.3, 2.2, Math.PI, BLUE, { hands: [[-0.4, 1.05, 0.5], [0.3, 1.2, 0.55]] }).put(0.3, 1.22, 0.66, 0.1, 0.36, 0.1, INK); p.person(5.6, -2, 0.1, DEEP, { hands: [[-0.5, 1.9, 0.1], [0.3, 0.82, 0.05]] });
  return p;
}
{
  const root = document.getElementById('papers-hero'); let stage, A, B, m = calm ? 1 : 0;
  loop(root, (t, dt) => { m = Math.min(1, m + dt / 2.6); stage.draw(A, B, m, t, dt, { spread: 0.7, fly: 0 }); }, () => {
    B = press(); A = new Picture({ yaw: B.yaw - 0.5, pitch: 0.42, mid: B.mid, radius: B.radius * 1.15 });
    B.items.forEach((e, i) => A.items.push({ ...e, live: null, p: e.p.clone().add(V((hash(i) - 0.5) * 9, 6 + hash(i + 9) * 7, (hash(i + 5) - 0.5) * 9)), q: turn(V(hash(i + 1) - 0.5, hash(i + 2), 0.3).normalize(), hash(i + 4) * 3), s: e.s.clone().multiplyScalar(e.push === 0 ? 0.001 : 1) }));
    stage = new Stage(root.querySelector('canvas'), [A, B], { wide: { w: 0.31, h: 0.36, x: 0.13, y: -0.13 }, tall: { w: 0.5, h: 0.3, x: 0, y: -0.15 } });
  });
}

/* ---------- what the certificates are about ---------- */
const gauge = (w) => w.put(0, 1.12, 0.42, 0.42, 0.03, 0.3, WHITE), CARRY = [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]];
function frame() {
  const p = new Picture({ yaw: 0.62, pitch: 0.24, mid: V(0, 2.3, 0), radius: 5 });
  p.rack(0, 0, [-3, 0, 3], [-2, 2], [2.36, 4.5], { h: 0.34, w: 0.3, beam: SKY, side: DEEP });
  for (const [a, b] of [[0.05, 2.064], [2.41, 4.204]]) p.cross(V(-2.83, a, -2), V(-0.17, b, -2), V(-0.17, a, -2), V(-2.83, b, -2), 0.09, INK, V(0, 0, 1));
  for (let k = 0; k < 5; k++) { const e = p.box(-2.55 + k * 0.52, 2.385, 0, 0.51, 0.05, 4.1, k % 2 ? WHITE : STEEL, { f: 'grate' }); for (const m of [-1, 1]) p.bolt(e, V(e.p.x, 2.41, m * 1.97), V(0, 1, 0), 0.05); }
  gauge(p.person(1.2, 3, 2.4, SKY, { hands: CARRY })); p.person(-1.4, 0.3, 0.6, DEEP, { y: 2.41, hands: [[-0.5, 1.9, 0.1], [0.3, 0.82, 0.05]] }); return p;
}
function weld() {
  const p = new Picture({ yaw: 0.5, pitch: 0.2, mid: V(0, 1.5, 0), radius: 3.6 });
  for (const x of [-2, 2]) p.trestle(x, 0, 0.84, 1.9);
  p.tips(p.beam(V(-3.2, 1.27, 0), V(3.2, 1.27, 0), 0.86, 0.66, BLUE), [-1, 1], 0.05, 0); for (let i = 0; i < 5; i++) for (const m of [-1, 1]) p.box(-2.5 + i * 1.25, 1.27, m * 0.19, 0.05, 0.65, 0.26, SKY); p.cap(p.seat(p.beam(V(0.4, 1.75, 0), V(0.4, 3.4, 0), 0.6, 0.5, DEEP, {}, X), 0.95, 0.64));
  for (let i = 0; i < 9; i++) for (const m of [-1, 1]) { const x = -2.9 + i * 0.3; p.tube(V(x, 1.7, m * 0.2), V(x, 1.83, m * 0.2), 0.05, STEEL); p.tube(V(x, 1.81, m * 0.2), V(x, 1.84, m * 0.2), 0.085, WHITE); }
  p.person(1.3, 1.3, Math.PI + 0.35, SKY, { mask: true, hands: [[-0.12, 1.5, 0.55], [0.2, 1.4, 0.5]] }); p.sparks(V(0.82, 1.84, 0.36), 16, 1, 2); gauge(p.person(-1.9, 1.5, 2.8, BLUE, { hands: CARRY })); return p;
}
function wagon() {
  const p = new Picture({ yaw: 0.56, pitch: 0.18, mid: V(0, 1.8, 0), radius: 6 });
  for (let i = 0; i < 15; i++) p.box(-6.3 + i * 0.9, 0.045, 0, 0.32, 0.09, 3, STEEL, { f: 'concrete' }); for (const m of [-1, 1]) { const r = p.beam(V(-6.5, 0.17, m * 0.95), V(6.5, 0.17, m * 0.95), 0.16, 0.12, INK); for (let i = 0; i < 15; i++) for (const n of [-1, 1]) p.bolt(r, V(-6.3 + i * 0.9, 0.09, m * 0.95 + n * 0.1), V(0, 1, 0), 0.07); }
  for (const b of [-3, 3]) {
    p.box(b, 0.86, 0, 0.6, 0.3, 1.66, INK); p.drum(b, 1.06, 0, 0.3, 0.12, STEEL);
    for (const m of [-1, 1]) { const e = p.box(b, 0.8, m * 1.095, 2.5, 0.2, 0.16, INK); for (const a of [-0.8, 0.8]) { p.drum(b + a, 0.67, m * 0.95, 0.42, 0.12, STEEL, Z); p.drum(b + a, 0.67, m * 0.865, 0.47, 0.05, INK, Z); p.box(b + a, 0.67, m * 1.17, 0.3, 0.3, 0.12, DEEP); for (const n of [-1, 1]) p.bolt(e, V(b + a + n * 0.09, 0.67, m * 1.23), V(0, 0, m), 0.06); } for (const a of [-0.2, 0, 0.2]) p.tube(V(b + a, 0.9, m * 1.045), V(b + a, 1.05, m * 1.045), 0.12, STEEL); }
    for (const a of [-0.8, 0.8]) p.tube(V(b + a, 0.67, -0.85), V(b + a, 0.67, 0.85), 0.14, INK);
  }
  for (const m of [-1, 1]) p.tips(p.beam(V(-4.95, 1.25, m * 0.95), V(4.95, 1.25, m * 0.95), 0.4, 0.26, BLUE), [-1, 1], 0.03, 0, false); for (const x of [-4.6, -3, -1, 1, 3, 4.6]) p.span(V(x, 1.25, -0.92), V(x, 1.25, 0.92), 0.29, 0.2, BLUE); p.box(0, 1.51, 0, 9.96, 0.12, 2.78, DEEP);
  for (const m of [-1, 1]) { p.box(m * 5.0, 1.25, 0, 0.1, 0.3, 2.6, INK); p.box(m * 5.14, 1.25, 0, 0.2, 0.16, 0.2, STEEL); for (const z of [-0.85, 0.85]) { p.tube(V(m * 5.05, 1.25, z), V(m * 5.32, 1.25, z), 0.15, STEEL); p.tube(V(m * 5.3, 1.25, z), V(m * 5.36, 1.25, z), 0.42, INK); } }
  for (const m of [-1, 1]) {
    for (let i = 0; i < 9; i++) p.box(-4.32 + i * 1.08, 2.45, m * 1.2, 1.07, 1.76, 0.08, i % 2 ? BLUE : SKY); for (let i = 0; i < 10; i++) { const e = p.box(-4.86 + i * 1.08, 2.45, m * 1.305, 0.12, 1.76, 0.13, DEEP); for (const y of [1.72, 3.18]) p.bolt(e, V(e.p.x, y, m * 1.37), V(0, 0, m), 0.07); }
    p.bar(V(-4.96, 3.4, m * 1.265), V(4.96, 3.4, m * 1.265), 0.23, INK, {}, 0.14); p.box(m * 4.9, 2.45, 0, 0.1, 1.76, 2.32, BLUE); p.bar(V(m * 4.88, 3.4, -1.15), V(m * 4.88, 3.4, 1.15), 0.16, INK, {}, 0.14);
  }
  p.person(-1.6, 2.28, Math.PI, SKY, { mask: true, hands: [[-0.12, 1.55, 0.55], [0.2, 1.4, 0.5]] }); p.sparks(V(-1.5, 1.52, 1.44), 12, 0.8, 4); gauge(p.person(2.4, 2.7, 2.7, WHITE, { hands: CARRY })); return p;
}
// freight container: frame with corner castings, ribbed walls between its rails, two doors with locking rods
function box(p, x, y, z, a, b, live) {
  const from = p.items.length; p.box(x, y + 1.05, z, 4.84, 1.9, 1.9, b);
  for (const m of [-1, 1]) {
    for (let i = 0; i < 11; i++) p.box(x - 2.05 + i * 0.41, y + 1.05, z + m * 0.965, 0.2, 1.8, 0.05, a);
    for (const k of [-1, 1]) { p.box(x + m * 2.42, y + 1.05, z + k * 0.97, 0.16, 1.78, 0.16, INK); p.box(x, y + 1.05 + k * 0.98, z + m * 0.99, 4.6, 0.14, 0.12, INK); p.box(x + m * 2.44, y + 1.05 + k * 0.98, z, 0.12, 0.14, 1.74, INK); for (const n of [-1, 1]) { p.box(x + m * 2.4, y + 1.05 + n * 0.97, z + k * 0.95, 0.22, 0.18, 0.22, STEEL); p.box(x + m * 2.4, y + 1.05 + n * 0.97, z + k * 1.062, 0.09, 0.07, 0.006, INK); } }
    p.box(x + 2.435, y + 1.05, z + m * 0.435, 0.05, 1.8, 0.85, a); for (const k of [0.2, 0.66]) { p.tube(V(x + 2.49, y + 0.12, z + m * k), V(x + 2.49, y + 1.98, z + m * k), 0.045, WHITE); for (const h of [0.35, 1.05, 1.75]) p.box(x + 2.475, y + h, z + m * k, 0.05, 0.06, 0.11, INK); } p.box(x + 2.52, y + 0.8, z + m * 0.33, 0.03, 0.05, 0.3, INK);
  }
  if (live) for (const e of p.items.slice(from)) { e.live = live; e.push = 0; }
}
function container() {
  const p = new Picture({ yaw: 0.6, pitch: 0.2, mid: V(0, 2.9, 0), radius: 5 }), sway = (a, s, t) => { a.y += Math.sin(t * 0.7) * 0.22; };
  box(p, -1, 0, -1.3, BLUE, DEEP); box(p, -1, 0, 1.3, SKY, BLUE); box(p, -0.6, 3.2, 0, WHITE, PALE, sway);
  const from = p.items.length, e = p.hook(V(-0.6, 11, 0), V(-0.6, 7.2, 0)); for (const a of [-2.4, 2.4]) for (const b of [-0.95, 0.95]) { p.tube(e, V(-0.6 + a, 5.34, b), 0.045, INK); p.box(-0.6 + a, 5.33, b, 0.1, 0.08, 0.1, INK); } for (const e of p.items.slice(from)) { e.live = sway; e.push = 0; }
  p.person(3, 1.6, -1.2, BLUE, { hands: [[-0.5, 1.9, 0.1], [0.5, 1.9, 0.1]] }); gauge(p.person(2.8, -1.4, -0.6, SKY, { hands: CARRY })); return p;
}
function round() {
  const p = new Picture({ yaw: 0.7, pitch: 0.42, mid: V(0, 0.9, 0), radius: 4.6 }), R = 2.7;
  // a square of roller conveyors: rails, rollers between them, legs on plates
  for (const m of [-1, 1]) {
    p.bar(V(-R - 0.53, 0.8, m * (R + 0.5)), V(R + 0.53, 0.8, m * (R + 0.5)), 0.06, DEEP, {}, 0.18); p.bar(V(m * (R + 0.5), 0.8, -R - 0.47), V(m * (R + 0.5), 0.8, R + 0.47), 0.06, DEEP, {}, 0.18); p.bar(V(-R + 0.47, 0.8, m * (R - 0.5)), V(R - 0.47, 0.8, m * (R - 0.5)), 0.06, DEEP, {}, 0.18); p.bar(V(m * (R - 0.5), 0.8, -R + 0.53), V(m * (R - 0.5), 0.8, R - 0.53), 0.06, DEEP, {}, 0.18);
    for (let i = 0; i < 17; i++) { const u = -R - 0.32 + i * (2 * R + 0.64) / 16, deep = Math.abs(u) < R - 0.5; p.tube(V(u, 0.8, m * R + (deep ? -0.47 : m > 0 ? -0.47 : -0.47)), V(u, 0.8, m * R + 0.47), 0.14, i % 2 ? STEEL : PALE); }
    for (let i = 0; i < 11; i++) { const u = -R + 0.72 + i * (2 * R - 1.44) / 10; p.tube(V(m * R - 0.47, 0.8, u), V(m * R + 0.47, 0.8, u), 0.14, i % 2 ? STEEL : PALE); }
    for (const k of [-1, 1]) for (const [a, b] of [[0.5, 0.5], [0.5, -0.5], [-0.5, 0.5], [-0.5, -0.5]]) { p.box(m * (R + a), 0.37, k * (R + b), 0.1, 0.7, 0.1, INK); p.box(m * (R + a), 0.01, k * (R + b), 0.2, 0.02, 0.2, INK); }
  }
  // parts go round and come back a little better each time
  for (let i = 0; i < 6; i++) for (const part of [0, 1, 2]) p.box(R, 1, 0, 0.62, 0.2, 0.62, [BLUE, WHITE, SKY][part], { push: 0, live: (a, s, t) => { const g = ((t * 0.16 + i * 4 / 6) % 4), k = Math.floor(g), u = (g - k) * 2 - 1, [x, z] = [[u, -1], [1, u], [-u, 1], [-1, -u]][k]; a.set(x * R, 0.97 + part * 0.2, z * R); s.multiplyScalar(part === 0 || g > part * 1.25 ? clamp((4 - g) * 5, 0.0001) : 0.0001); } });
  [[0, -R - 1.1, 0, SKY], [R + 1.1, 0, -Math.PI / 2, BLUE], [0, R + 1.1, Math.PI, DEEP], [-R - 1.1, 0, Math.PI / 2, WHITE]].forEach(([x, z, f, c], i) => { const w = p.person(x, z, f, c, { hands: i % 2 ? CARRY : [[-0.2, 1.05, 0.5], [0.2, 1.05, 0.5]] }); if (i % 2) gauge(w); });
  p.box(0, 0.06, 0, 2.6, 0.12, 2.6, PALE); p.box(0, 0.2, 0, 0.5, 0.16, 0.42, INK); for (const c of [[[-0.65, 1.3], [0, 0], [0, 0.8], [-0.25, 1.3]], [[0, 0], [1.2, 2.4], [0.8, 2.4], [0, 0.8]]]) p.quad(c, 0.32, BLUE, { at: V(-0.15, 0.2, 0), beam: true }); return p;
}
{
  const root = document.getElementById('certificates'); let stage, list;
  story(root, (at, t, dt) => { const i = Math.min(list.length - 2, Math.floor(at)); stage.draw(list[i], list[i + 1], at - i, t, dt, { spread: 0.5 }); }, () => {
    list = [frame(), weld(), wagon(), container(), round()];
    stage = new Stage(root.querySelector('canvas'), list, { wide: { w: 0.28, h: 0.42, x: -0.225, y: 0.02 }, tall: { w: 0.44, h: 0.19, x: 0, y: -0.23 } });
  });
}

/* ---------- a scan opens over the page ---------- */
const view = document.getElementById('scan'), img = view.querySelector('img'), head = view.querySelector('h2');
document.querySelectorAll('[data-scan]').forEach((b) => b.addEventListener('click', () => { img.src = b.dataset.scan; img.alt = head.textContent = b.dataset.name; view.showModal(); }));
view.addEventListener('click', (e) => { if (e.target === view || e.target.closest('button')) view.close(); });
