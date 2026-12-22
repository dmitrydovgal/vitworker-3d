// Certificates and references: a press that stamps steel sheets, and a drawing of what each certificate covers.
import { Picture, Stage, loop, story, V, X, Y, clamp, smooth, hash, turn, calm, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=43';

/* ---------- first screen: the press ---------- */
const N = 7, STEP = 2.4, TIME = 2.7;
const beat = (t) => { const c = t / TIME, k = Math.floor(c), u = c - k; return { u, s: k + smooth(0, 0.48, u), down: smooth(0.52, 0.64, u) * (1 - smooth(0.74, 0.94, u)) }; };
const slot = (i, s) => (((i + s) % N) + N) % N, seen = (j) => clamp(Math.min(j, N - j) * 2.2, 0.0001);
function press() {
  const p = new Picture({ yaw: -0.5, pitch: 0.3, mid: V(0, 2.3, 0), radius: 6, push: 0.4 });
  for (const m of [-1, 1]) { p.beam(V(-8, 0.78, m * 1.05), V(8, 0.78, m * 1.05), 0.36, 0.24, BLUE); for (let i = 0; i < 6; i++) p.bar(V(-7.5 + i * 3, 0, m * 1.05), V(-7.5 + i * 3, 0.62, m * 1.05), 0.2, INK); }
  for (let i = 0; i < 22; i++) p.box(-7.85 + i * 0.748, 0.9, 0, 0.26, 0.2, 1.9, i % 2 ? STEEL : PALE, { live: (a, s, t, q) => { const b = beat(t); q.setFromAxisAngle(V(0, 0, 1), -b.s * STEP / 0.12); } });
  // frame of the press, the cylinder and the ram
  for (const x of [-0.95, 0.95]) for (const m of [-1, 1]) p.beam(V(x, 0, m * 1.75), V(x, 4.7, m * 1.75), 0.42, 0.36, BLUE, {}, X);
  for (const x of [-0.95, 0.95]) p.beam(V(x, 4.9, -2.05), V(x, 4.9, 2.05), 0.5, 0.4, DEEP); for (const m of [-1, 1]) p.beam(V(-1.15, 4.9, m * 1.75), V(1.15, 4.9, m * 1.75), 0.46, 0.3, DEEP);
  p.box(0, 5.25, 0, 1.5, 0.9, 1.6, INK); p.box(0, 5.8, 0, 1, 0.3, 1, SKY); p.box(0, 0.4, 0, 2.4, 0.5, 1.6, INK);
  const ride = (a, s, t) => { a.y -= beat(t).down * 1.33; };
  p.box(0, 4, 0, 0.55, 2.4, 0.55, STEEL, { push: 0, live: ride }); p.box(0, 2.86, 0, 1.7, 0.4, 2, BLUE, { push: 0, live: ride }); p.box(0, 2.58, 0, 1.35, 0.2, 1.5, WHITE, { push: 0, live: ride }); for (const m of [-1, 1]) p.box(0, 2.95, m * 1.25, 0.5, 0.3, 0.5, INK, { push: 0, live: ride });
  // sheets; the mark is on them after the blow
  for (let i = 0; i < N; i++) {
    const x = (i - 3) * STEP, late = 0.75 + i * 0.03;
    p.box(x, 1.06, 0, 1.9, 0.1, 1.7, i % 2 ? WHITE : PALE, { push: 0, late, live: (a, s, t) => { const j = slot(i, beat(t).s); a.x = (j - 3) * STEP; s.multiplyScalar(seen(j)); } });
    for (const [ax, az, bx, bz] of [[-0.5, -0.5, 0, 0.5], [0.5, -0.5, 0, 0.5]]) p.bar(V(x + ax, 1.13, az), V(x + bx, 1.13, bz), 0.24, BLUE, { push: 0, late, live: (a, s, t) => { const b = beat(t), j = slot(i, b.s), on = j > 3.0001 || (j > 2.9999 && b.u > 0.62); a.x += (j - i) * STEP; s.multiplyScalar(on ? seen(j) : 0.0001); } }, 0.05);
  }
  for (let k = 0; k < 22; k++) { const a0 = k * 2.4; p.box(0, 1.2, 0, 0.09, 0.09, 0.09, k % 3 ? SKY : BLUE, { push: 0, late: 0.99, live: (a, s, t) => { const u = (beat(t).u - 0.63) / 0.3, r = 0.9 + u * (1.2 + hash(k)); if (u < 0 || u > 1) { s.setScalar(0.0001); return; } a.x += Math.cos(a0) * r; a.z += Math.sin(a0) * r; a.y += Math.sin(u * 2.6) * 0.8 - u * 0.8; s.multiplyScalar(1 - u); } }); }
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
  for (const x of [-3, 0, 3]) { for (const z of [-2, 2]) { p.box(x, 0.05, z, 0.62, 0.1, 0.62, STEEL); p.beam(V(x, 0.1, z), V(x, 4.4, z), 0.34, 0.3, BLUE, {}, X); } for (const y of [2.2, 4.4]) p.beam(V(x, y, -2), V(x, y, 2), 0.32, 0.24, DEEP); }
  for (const z of [-2, 2]) for (const y of [2.2, 4.4]) for (const x of [-3, 0]) p.beam(V(x, y, z), V(x + 3, y, z), 0.32, 0.24, y > 3 ? BLUE : SKY);
  for (const [a, b] of [[0.1, 2.1], [2.3, 4.3]]) { p.bar(V(-3, a, -2), V(0, b, -2), 0.09, INK); p.bar(V(0, a, -2), V(-3, b, -2), 0.09, INK); } for (let k = 0; k < 6; k++) p.box(-2.75 + k * 0.5, 2.42, 0, 0.47, 0.06, 3.8, k % 2 ? WHITE : STEEL);
  gauge(p.person(1.2, 3, 2.4, SKY, { hands: CARRY })); p.person(-1.4, 0.3, 0.6, DEEP, { y: 2.45, hands: [[-0.5, 1.9, 0.1], [0.3, 0.82, 0.05]] }); return p;
}
function weld() {
  const p = new Picture({ yaw: 0.5, pitch: 0.2, mid: V(0, 1.5, 0), radius: 3.6 });
  for (const x of [-2, 2]) { p.beam(V(x, 0.72, -0.9), V(x, 0.72, 0.9), 0.24, 0.24, INK); for (const z of [-0.7, 0.7]) p.bar(V(x, 0, z), V(x, 0.62, z), 0.14, INK); }
  p.beam(V(-3.2, 1.28, 0), V(3.2, 1.28, 0), 0.86, 0.66, BLUE); for (let i = 0; i < 5; i++) p.box(-2.6 + i * 1.3, 1.28, 0, 0.07, 0.66, 0.62, SKY); p.beam(V(0.4, 1.72, 0), V(0.4, 3.4, 0), 0.6, 0.5, DEEP, {}, X); p.box(0.4, 1.76, 0, 1.1, 0.08, 0.66, WHITE);
  for (let i = 0; i < 12; i++) p.box(-2.9 + i * 0.22, 1.72, 0.05, 0.17, 0.07, 0.17, i % 2 ? WHITE : STEEL, { q: turn(Y, 0.6) });
  p.person(1.3, 1.3, Math.PI + 0.35, SKY, { mask: true, hands: [[-0.12, 1.5, 0.55], [0.2, 1.4, 0.5]] }); p.sparks(V(0.82, 1.84, 0.36), 16, 1, 2); gauge(p.person(-1.9, 1.5, 2.8, BLUE, { hands: CARRY })); return p;
}
function wagon() {
  const p = new Picture({ yaw: 0.56, pitch: 0.18, mid: V(0, 1.8, 0), radius: 6 });
  for (let i = 0; i < 15; i++) p.box(-6.3 + i * 0.9, 0.04, 0, 0.32, 0.1, 3, STEEL); for (const m of [-1, 1]) p.box(0, 0.15, m * 0.95, 13, 0.16, 0.14, INK);
  for (const b of [-3, 3]) { p.box(b, 0.85, 0, 2.6, 0.34, 1.5, INK); for (const a of [-0.8, 0.8]) for (const m of [-1, 1]) p.wheel(b + a, 0.68, m * 0.95, 0.46, 0.16); }
  p.beam(V(-4.9, 1.25, 0.9), V(4.9, 1.25, 0.9), 0.4, 0.26, BLUE); p.beam(V(-4.9, 1.25, -0.9), V(4.9, 1.25, -0.9), 0.4, 0.26, BLUE); p.box(0, 1.5, 0, 9.9, 0.12, 2.5, DEEP); for (const m of [-1, 1]) { p.box(m * 5.15, 1.25, 0, 0.35, 0.3, 0.4, INK); for (const z of [-0.8, 0.8]) p.box(m * 5.15, 1.25, z, 0.45, 0.22, 0.22, STEEL); }
  for (const m of [-1, 1]) { for (let i = 0; i < 9; i++) p.box(-4.32 + i * 1.08, 2.45, m * 1.2, 1.04, 1.75, 0.08, i % 2 ? BLUE : SKY); for (let i = 0; i < 10; i++) p.box(-4.86 + i * 1.08, 2.45, m * 1.28, 0.12, 1.85, 0.14, DEEP); p.bar(V(-4.95, 3.36, m * 1.24), V(4.95, 3.36, m * 1.24), 0.18, INK); p.box(m * 4.9, 2.45, 0, 0.1, 1.75, 2.4, BLUE); }
  p.person(-1.6, 2.5, Math.PI, SKY, { mask: true, hands: [[-0.12, 1.3, 0.6], [0.2, 1.3, 0.55]] }); p.sparks(V(-1.55, 1.34, 1.6), 12, 0.8, 4); gauge(p.person(2.4, 2.7, 2.7, WHITE, { hands: CARRY })); return p;
}
function box(p, x, y, z, a, b, live) {
  const from = p.items.length; p.box(x, y + 1.05, z, 4.9, 1.95, 1.95, b);
  for (const m of [-1, 1]) { for (let i = 0; i < 12; i++) p.box(x - 2.2 + i * 0.4, y + 1.05, z + m * 1, 0.2, 1.8, 0.08, a); for (const k of [-1, 1]) { p.box(x + m * 2.45, y + 1.05, z + k * 1, 0.16, 2.1, 0.16, INK); p.box(x, y + (k > 0 ? 2.05 : 0.08), z + m * 1, 5, 0.14, 0.16, INK); } p.box(x + 2.5, y + 1.05, z + m * 0.48, 0.05, 1.8, 0.86, a); p.bar(V(x + 2.56, y + 0.2, z + m * 0.3), V(x + 2.56, y + 1.9, z + m * 0.3), 0.06, WHITE); }
  if (live) for (const e of p.items.slice(from)) { e.live = live; e.push = 0; }
}
function container() {
  const p = new Picture({ yaw: 0.6, pitch: 0.2, mid: V(0, 2.9, 0), radius: 5 }), sway = (a, s, t) => { a.y += Math.sin(t * 0.7) * 0.22; };
  box(p, -1, 0, -1.3, BLUE, DEEP); box(p, -1, 0, 1.3, SKY, BLUE); box(p, -0.6, 3.2, 0, WHITE, PALE, sway);
  const from = p.items.length; for (const a of [-2.4, 2.4]) for (const b of [-0.95, 0.95]) p.bar(V(-0.6 + a, 5.3, b), V(-0.6, 6.7, 0), 0.05, INK); p.box(-0.6, 6.85, 0, 0.36, 0.4, 0.36, INK); p.bar(V(-0.6, 7, 0), V(-0.6, 9.5, 0), 0.07, INK); for (const e of p.items.slice(from)) { e.live = sway; e.push = 0; }
  p.person(3, 1.6, -1.2, BLUE, { hands: [[-0.5, 1.9, 0.1], [0.5, 1.9, 0.1]] }); gauge(p.person(2.8, -1.4, -0.6, SKY, { hands: CARRY })); return p;
}
function round() {
  const p = new Picture({ yaw: 0.7, pitch: 0.42, mid: V(0, 0.9, 0), radius: 4.6 }), R = 2.7;
  for (const m of [-1, 1]) { p.box(0, 0.7, m * R, R * 2 + 1, 0.2, 1, DEEP); p.box(m * R, 0.7, 0, 1, 0.2, R * 2 - 1, DEEP); for (const k of [-1, 1]) p.box(m * R, 0.3, k * R, 0.5, 0.6, 0.5, INK); }
  for (let i = 0; i < 28; i++) { const s = i / 28 * 4, k = Math.floor(s), u = (s - k) * 2 - 1, [x, z] = [[u, -1], [1, u], [-u, 1], [-1, -u]][k]; p.box(x * R, 0.83, z * R, k % 2 ? 0.8 : 0.14, 0.06, k % 2 ? 0.14 : 0.8, STEEL); }
  // parts go round and come back a little better each time
  for (let i = 0; i < 6; i++) for (const part of [0, 1, 2]) p.box(R, 1, 0, 0.62, 0.2, 0.62, [BLUE, WHITE, SKY][part], { push: 0, live: (a, s, t) => { const g = ((t * 0.16 + i * 4 / 6) % 4), k = Math.floor(g), u = (g - k) * 2 - 1, [x, z] = [[u, -1], [1, u], [-u, 1], [-1, -u]][k]; a.set(x * R, 0.97 + part * 0.2, z * R); s.multiplyScalar(part === 0 || g > part * 1.25 ? clamp((4 - g) * 5, 0.0001) : 0.0001); } });
  [[0, -R - 1.1, 0, SKY], [R + 1.1, 0, -Math.PI / 2, BLUE], [0, R + 1.1, Math.PI, DEEP], [-R - 1.1, 0, Math.PI / 2, WHITE]].forEach(([x, z, f, c], i) => { const w = p.person(x, z, f, c, { hands: i % 2 ? CARRY : [[-0.2, 1.05, 0.5], [0.2, 1.05, 0.5]] }); if (i % 2) gauge(w); });
  p.box(0, 0.06, 0, 2.6, 0.12, 2.6, PALE); p.beam(V(-0.55, 1.55, 0), V(0, 0.25, 0), 0.3, 0.3, BLUE, {}, V(0, 0, 1)); p.beam(V(0.95, 2.5, 0.01), V(0, 0.25, 0.01), 0.3, 0.3, BLUE, {}, V(0, 0, 1)); return p;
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
