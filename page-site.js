// Assembly and disassembly: a frame built and taken apart by hand, the five stages both ways, four machines.
import { Picture, Stage, loop, story, picker, V, X, Y, Z, mix, hash, turn, smooth, clamp, calm, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=43';

/* the frame: two storeys, three by two columns; every part knows its two ends */
const parts = [];
for (const x of [-3.2, 0, 3.2]) for (const z of [-1.8, 1.8]) parts.push([V(x, 0, z), V(x, 5.2, z), X, 0]);
for (const [y, l] of [[2.6, 1], [5.2, 2]]) { for (const z of [-1.8, 1.8]) for (const x of [-3.2, 0]) parts.push([V(x + 0.15, y - 0.14, z), V(x + 3.05, y - 0.14, z), Y, l]); for (const x of [-3.2, 0, 3.2]) parts.push([V(x, y - 0.14, -1.65), V(x, y - 0.14, 1.65), Y, l]); }
const decks = []; for (let i = 0; i < 8; i++) decks.push([-2.8 + i * 0.8, 2.65]);
const COL = [BLUE, DEEP, DEEP];
function frame(p, o = {}) {
  const shown = o.shown || (() => true), colour = o.color;
  parts.forEach(([a, b, up, l], i) => { if (shown(i, l)) p.beam(a, b, 0.3, 0.26, colour || COL[l], { late: a.y / 5.2 * 0.7 + (i % 5) * 0.05 + (l ? 0.1 : 0) }, up); else pile(p, i, colour || COL[l]); });
  decks.forEach(([x, y], i) => { if (o.deck === false) p.box(-3.4 + 0.02 * i, 0.32 + i * 0.09, 5.3, 0.77, 0.07, 3.4, i % 2 ? PALE : WHITE, { late: 0.75 + i * 0.03 }); else p.box(x, y, 0, 0.77, 0.07, 3.4, i % 2 ? PALE : WHITE, { late: 0.75 + i * 0.03 }); });
}
function pile(p, i, c) {                                        // the same part lying on the ground
  const [a, b] = parts[i], l = a.distanceTo(b), n = i < 6 ? i : i - 6, row = i < 6 ? [n % 3, Math.floor(n / 3)] : [n % 5, Math.floor(n / 5)], x = i < 6 ? 0.2 + row[0] * 0.45 : 2.6 + row[0] * 0.42, y = 0.36 + row[1] * 0.34, z = 5.4;
  p.beam(V(x, y, z - l / 2), V(x, y, z + l / 2), 0.3, 0.26, c, { late: 0.1 + hash(i) * 0.2 });
}
const heap = (p, o) => frame(p, { ...o, shown: () => false, deck: false });
const sleepers = (p) => { for (const z of [4.3, 6.5]) { p.box(0.65, 0.1, z, 1.5, 0.18, 0.2, INK); p.box(3.4, 0.1, z, 2.3, 0.18, 0.2, INK); p.box(-3.3, 0.12, z, 1, 0.22, 0.2, INK); } };
const fence = (p) => { for (let i = 0; i < 7; i++) { const x = -6 + i * 1.5; p.box(x, 0.55, -3.6, 0.07, 1.1, 0.07, INK, { push: 0 }); if (i < 6) for (const y of [0.45, 0.95]) p.box(x + 0.75, y, -3.6, 1.44, 0.14, 0.04, y > 0.6 ? BLUE : WHITE, { push: 0 }); } for (let i = 0; i < 5; i++) { const x = -5.8 + i * 0.1, z = -2 + i * 1.8; p.box(-6, 0.03, z, 0.5, 0.06, 0.5, INK, { push: 0 }); p.box(-6, 0.33, z, 0.2, 0.6, 0.2, i % 2 ? BLUE : WHITE, { push: 0 }); } };
const marks = (p) => { for (const x of [-3.2, 0, 3.2]) for (const z of [-1.8, 1.8]) p.box(x, 0.03, z, 0.7, 0.06, 0.7, STEEL, { push: 0 }); for (const z of [-1.8, 1.8]) p.box(0, 0.005, z, 8, 0.01, 0.04, BLUE, { push: 0 }); for (const x of [-3.2, 0, 3.2]) p.box(x, 0.005, 0, 0.04, 0.01, 5.4, BLUE, { push: 0 }); };
const VIEW = { yaw: 0.62, pitch: 0.26, mid: V(0.4, 1.9, 1), radius: 6.2 };

/* ---------- first screen: drag to build or to take apart ---------- */
{
  const root = document.getElementById('site-hero'), input = root.querySelector('input'), out = root.querySelector('output'); let stage, A, B, at = calm ? 1 : 0, goal = 1, byHand = false;
  const word = () => { const v = Math.round(at * 100); out.textContent = v > 99 ? 'Assembled' : v < 1 ? 'Taken apart' : `${v} %`; };
  input.addEventListener('input', () => { byHand = true; goal = input.value / 100; });
  loop(root, (t, dt) => {
    at = byHand ? at + (goal - at) * (1 - Math.exp(-7 * dt)) : Math.min(goal, at + dt / 5); if (Math.abs(goal - at) < 0.002) at = goal;
    if (!byHand) input.value = at * 100;
    input.style.setProperty('--v', byHand ? goal : at); word(); stage.draw(A, B, at, t, dt, { spread: 0.72 });
  }, () => {
    A = new Picture({ ...VIEW, push: 0.6 }); heap(A); sleepers(A); marks(A);
    B = new Picture({ ...VIEW, push: 0.6 }); frame(B); sleepers(B); marks(B);
    for (const p of [A, B]) { p.crane(-7.6, -3.4, V(-0.6, 7.6, 0.4), V(-0.6, 6.4, 0.4)); p.person(4.9, 3, -1, BLUE, { hands: [[-0.5, 1.85, 0.1], [0.3, 0.82, 0.05]] }); p.person(-1.9, 4.2, 2.6, SKY); p.person(5.6, 1.6, -1.2, DEEP); }
    stage = new Stage(root.querySelector('canvas'), [A, B], { wide: { w: 0.33, h: 0.47, x: 0.15, y: 0.07 }, tall: { w: 0.56, h: 0.26, x: 0, y: -0.14 } });
  });
}

/* ---------- five stages, up or down ---------- */
function table(p, x, z) { p.box(x, 0.9, z, 1.7, 0.08, 1, WHITE); for (const a of [-0.7, 0.7]) p.box(x + a, 0.43, z, 0.08, 0.86, 0.8, INK); p.box(x, 0.96, z, 1.1, 0.02, 0.7, SKY); p.person(x - 0.5, z + 0.95, Math.PI, BLUE, { hands: [[-0.2, 1.05, 0.5], [0.2, 1.02, 0.5]] }); p.person(x + 0.6, z - 0.95, 0, DEEP, { hands: [[-0.2, 1.05, 0.5], [0.2, 1.02, 0.5]] }); p.person(x + 1.5, z + 0.2, -1.6, SKY); }
function bins(p) { for (const [x, c] of [[-3.3, BLUE], [-0.7, DEEP]]) { p.box(x, 0.12, 5.4, 2.3, 0.14, 1.7, INK); for (const m of [-1, 1]) { p.box(x, 0.75, 5.4 + m * 0.85, 2.3, 1.15, 0.08, c); p.box(x + m * 1.15, 0.75, 5.4, 0.08, 1.15, 1.7, c); } } }
const UP = [
  () => { const p = new Picture({ ...VIEW, draft: 1 }); frame(p, { color: WHITE }); marks(p); table(p, -1.6, 5.2); return p; },
  () => { const p = new Picture({ ...VIEW, pitch: 0.34, mid: V(0, 1.2, 1.2), radius: 7.2 }); heap(p); sleepers(p); marks(p); fence(p); p.trailer(-2.6, -1.2, 7); p.person(1.8, 2.6, 0.4, BLUE); p.person(-1.6, 3.3, 2.4, SKY); return p; },
  () => { const p = new Picture({ ...VIEW, radius: 6.8, mid: V(-0.6, 2.5, 1) }); frame(p, { shown: (i, l) => l < 2, deck: true }); sleepers(p); marks(p); fence(p); p.crane(-7.4, -1, V(-0.2, 8.6, 1.8), V(-0.2, 7, 1.8)); const live = (a, _, t) => { a.y += Math.sin(t * 0.7) * 0.25; }; p.beam(V(-1.65, 6.1, 1.8), V(1.25, 6.1, 1.8), 0.26, 0.24, WHITE, { live }); for (const m of [-1, 1]) p.bar(V(-0.2, 6.9, 1.8), V(-0.2 + m * 1.2, 6.25, 1.8), 0.035, INK, { live }); p.person(-3.2, 1.2, 1, BLUE, { y: 2.7, hands: [[-0.3, 0.82, 0.05], [0.4, 1.95, 0.2]] }); p.person(2.2, 0.8, -1, SKY, { y: 2.7 }); p.person(4.9, 3.2, -1, DEEP); return p; },
  () => { const p = new Picture({ ...VIEW, yaw: 0.8 }); frame(p); marks(p); fence(p); const a = p.person(-1.4, 0.9, 0.6, WHITE, { y: 2.7, hands: [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]] }); a.put(0, 1.12, 0.4, 0.36, 0.03, 0.28, SKY); const b = p.person(4.4, 3.4, 3.6, WHITE, { hands: [[-0.2, 1.4, 0.3], [0.2, 1.4, 0.3]] }); b.put(0, 1.5, 0.36, 0.3, 0.2, 0.24, BLUE); for (const m of [0, 2.1, 4.2]) p.bar(b.at(0, 0, 0.36), b.at(0, 1.4, 0.36).add(V(0, 0, 0)), 0.05, INK); for (const [x, y, z] of [[-3.2, 2.5, 1.8], [0, 2.5, 1.8], [3.2, 2.5, 1.8], [-3.2, 5.1, 1.8], [0, 5.1, 1.8], [3.2, 5.1, 1.8]]) p.box(x, y, z + 0.24, 0.3, 0.3, 0.08, WHITE, { push: 0, live: (q, s, t) => s.multiplyScalar(0.7 + 0.5 * Math.max(0, Math.sin(t * 2.4 - x * 0.7 - y))) }); return p; },
  () => { const p = new Picture({ ...VIEW, yaw: 0.55 }); frame(p); for (let i = 0; i < 8; i++) for (const y of [1.35, 3.95]) p.box(-2.8 + i * 0.8, y, -2, 0.78, 2.45, 0.07, y > 2 ? BLUE : WHITE); for (let j = 0; j < 4; j++) for (const y of [1.35, 3.95]) p.box(-3.42, y, -1.4 + j * 0.92, 0.07, 2.45, 0.9, y > 2 ? BLUE : WHITE); for (let i = 0; i < 8; i++) p.box(-2.8 + i * 0.8, 5.36, 0, 0.78, 0.08, 4, i % 3 === 1 ? SKY : PALE); p.person(0.4, 4.4, 1.5, BLUE, { hands: [[-0.3, 0.82, 0.05], [0.12, 1.08, 0.42]] }); p.person(1.3, 4.45, -1.6, WHITE, { hands: [[-0.3, 0.82, 0.05], [0.12, 1.08, 0.42]] }); p.person(2.2, 5, -2.2, SKY); return p; },
];
const DOWN = [
  () => { const p = new Picture(VIEW); frame(p); marks(p); table(p, -1.6, 5.2); return p; },
  () => { const p = new Picture({ ...VIEW, pitch: 0.3 }); frame(p, { deck: true }); marks(p); fence(p); bins(p); p.person(1.9, 4, 2.6, BLUE); p.person(3.6, 4.4, -0.9, SKY); return p; },
  () => { const p = new Picture({ ...VIEW, radius: 6.8, mid: V(-0.6, 2.5, 1) }); frame(p, { shown: (i, l) => l < 2, deck: false }); sleepers(p); marks(p); fence(p); p.crane(-7.4, -1, V(-0.2, 8.6, 1.8), V(-0.2, 5, 1.8)); const live = (a, _, t) => { a.y += Math.sin(t * 0.7) * 0.25; }; p.beam(V(-1.65, 4.1, 1.8), V(1.25, 4.1, 1.8), 0.26, 0.24, WHITE, { live }); for (const m of [-1, 1]) p.bar(V(-0.2, 4.9, 1.8), V(-0.2 + m * 1.2, 4.25, 1.8), 0.035, INK, { live }); p.person(3.8, 2.4, -1, BLUE, { mask: true, hands: [[-0.1, 1.2, 0.6], [0.2, 1.2, 0.5]] }); p.sparks(V(3.2, 1.2, 2), 12, 1, 3); p.person(-1.9, 4, 2.6, SKY); return p; },
  () => { const p = new Picture({ ...VIEW, pitch: 0.36, mid: V(0, 0.7, 2.6), radius: 5.4 }); heap(p); sleepers(p); marks(p); for (let i = 0; i < 16; i++) p.box(-3.4 + hash(i) * 1.8, 0.3 + hash(i + 3) * 0.7, 0.4 + hash(i + 6) * 1.5, 0.2 + hash(i + 9), 0.12, 0.14, i % 2 ? STEEL : INK, { q: turn(V(hash(i), 1, hash(i + 2)).normalize(), hash(i + 5) * 6) }); for (const x of [0.65, 3.4]) p.box(x, 1.05, 7, 0.5, 0.3, 0.04, WHITE); const g = p.person(2, 7.6, 2.9, BLUE, { hands: [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]] }); g.put(0, 1.12, 0.4, 0.36, 0.03, 0.28, WHITE); p.person(-1, 3, -1, SKY); return p; },
  () => { const p = new Picture({ ...VIEW, pitch: 0.34, mid: V(0, 0.8, 1.6), radius: 5 }); for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) p.box(-4.5 + i, -0.03, -1.6 + j, 0.96, 0.06, 0.96, (i + j) % 2 ? PALE : WHITE, { push: 0, late: (i + j) / 15 }); p.person(-0.4, 1.2, 1.5, BLUE, { hands: [[-0.3, 0.82, 0.05], [0.12, 1.08, 0.42]] }); p.person(0.5, 1.25, -1.6, WHITE, { hands: [[-0.3, 0.82, 0.05], [0.12, 1.08, 0.42]] }); p.person(1.7, 2.1, -2.2, SKY); return p; },
];
{
  const root = document.getElementById('stages'); let stage, sets, mode = 'up', swap = 1, from, last;
  root.querySelectorAll('input[name=way]').forEach((r) => r.addEventListener('change', () => { if (stage) { from = stage.freeze(stage.eye); swap = 0; } mode = r.value; root.dataset.way = mode; }));
  story(root, (at, t, dt) => {
    const list = sets[mode], i = Math.min(list.length - 2, Math.floor(at)); swap = Math.min(1, swap + dt / 1.2);
    if (swap < 1) stage.draw(from, list[Math.round(at)], swap, t, dt, { spread: 0.45 }); else stage.draw(list[i], list[i + 1], at - i, t, dt, { spread: 0.5 });
  }, () => { sets = { up: UP.map((f) => f()), down: DOWN.map((f) => f()) }; stage = new Stage(root.querySelector('canvas'), [...sets.up, ...sets.down], { wide: { w: 0.29, h: 0.44, x: -0.225, y: 0.02 }, tall: { w: 0.46, h: 0.16, x: 0, y: -0.17 } }); });
}

/* ---------- machines ---------- */
const mobile = () => { const p = new Picture({ yaw: 0.6, pitch: 0.16, mid: V(-0.4, 3.6, 0), radius: 5.4 }); p.crane(1.6, 0, V(-3.6, 8.2, 0), V(-3.6, 4.4, 0)); p.beam(V(-5.2, 3.5, 0), V(-2, 3.5, 0), 0.34, 0.28, BLUE, { live: (a, _, t) => { a.y += Math.sin(t * 0.7) * 0.2; } }); for (const m of [-1, 1]) p.bar(V(-3.6, 4.3, 0), V(-3.6 + m * 1.2, 3.7, 0), 0.04, INK); p.person(-4.4, 1.6, 0.8, BLUE, { hands: [[-0.5, 1.9, 0.1], [0.3, 0.82, 0.05]] }); return p; };
function towerCrane() {
  const p = new Picture({ yaw: 0.45, pitch: 0.1, mid: V(1, 5, 0), radius: 6.4 }), r = 0.45, H = 8.4;
  for (const a of [-r, r]) for (const b of [-r, r]) p.bar(V(a, 0, b), V(a, H, b), 0.12, BLUE); p.box(0, 0.2, 0, 2.6, 0.4, 2.6, STEEL);
  for (let k = 0; k < 9; k++) { const y = 0.5 + k * 0.88; p.bar(V(-r, y, r), V(r, y + 0.88, r), 0.07, SKY); p.bar(V(r, y, -r), V(-r, y + 0.88, -r), 0.07, SKY); p.bar(V(r, y, r), V(r, y + 0.88, -r), 0.07, SKY); p.bar(V(-r, y, -r), V(-r, y + 0.88, r), 0.07, SKY); }
  const from = p.items.length; p.box(0, H + 0.2, 0, 1.3, 0.35, 1.3, INK); p.box(0.9, H + 0.1, 0.75, 0.9, 1, 0.7, WHITE); p.box(1.36, H + 0.15, 0.75, 0.05, 0.6, 0.6, SKY); p.bar(V(0, H + 0.3, 0), V(0, H + 2, 0), 0.3, BLUE);
  for (const z of [-0.3, 0.3]) p.bar(V(-3.2, H + 0.5, z), V(7.4, H + 0.5, z), 0.12, BLUE); p.bar(V(0, H + 1.1, 0), V(7.2, H + 1.05, 0), 0.1, BLUE); for (let k = 0; k < 12; k++) for (const z of [-0.3, 0.3]) p.bar(V(0.3 + k * 0.6, H + (k % 2 ? 1.08 : 0.5), k % 2 ? 0 : z), V(0.9 + k * 0.6, H + (k % 2 ? 0.5 : 1.08), k % 2 ? z : 0), 0.06, SKY);
  p.bar(V(0, H + 2, 0), V(5.4, H + 1.1, 0), 0.05, INK); p.bar(V(0, H + 2, 0), V(-3, H + 0.6, 0), 0.05, INK); for (let k = 0; k < 3; k++) p.box(-2.9 + k * 0.45, H + 0.1, 0, 0.4, 0.9, 0.7, STEEL);
  p.box(5, H + 0.35, 0, 0.6, 0.2, 0.7, INK); p.bar(V(5, H + 0.3, 0), V(5, 4.2, 0), 0.05, INK); p.box(5, 4.1, 0, 0.28, 0.32, 0.28, INK); p.beam(V(3.6, 3.3, 0), V(6.4, 3.3, 0), 0.34, 0.28, WHITE); for (const m of [-1, 1]) p.bar(V(5, 4, 0), V(5 + m * 1.1, 3.48, 0), 0.04, INK);
  for (let i = from; i < p.items.length; i++) p.items[i].live = (a, _, t, q) => { const w = turn(Y, Math.sin(t * 0.3) * 0.45 - 0.15); a.applyQuaternion(w); q.premultiply(w); };
  p.person(2.4, 2, 0.4, BLUE); return p;
}
function basket() {
  const p = new Picture({ yaw: 0.5, pitch: 0.12, mid: V(0.4, 2.9, 0), radius: 4 });
  p.box(-1, 0.85, 0, 2.6, 0.5, 1.7, BLUE); for (const a of [-1.8, -0.2]) for (const m of [-1, 1]) p.wheel(a, 0.45, m * 0.85, 0.45, 0.36); p.box(-1.1, 1.4, 0, 1.7, 0.7, 1.2, INK); p.box(-2, 1.45, 0, 0.6, 0.9, 1.4, DEEP);
  p.bar(V(-1.5, 1.8, 0), V(-2.2, 4, 0), 0.34, BLUE); p.bar(V(-2.2, 4, 0), V(1.7, 5, 0), 0.28, DEEP); p.bar(V(-1, 1.7, 0), V(-1.8, 3, 0), 0.12, STEEL); p.box(-2.2, 4, 0, 0.44, 0.44, 0.5, INK); p.bar(V(1.7, 5, 0), V(2, 4.1, 0), 0.2, BLUE);
  p.box(2.5, 3.6, 0, 1.4, 0.1, 1, INK); for (const a of [-0.68, 0.68]) for (const b of [-0.48, 0.48]) p.box(2.5 + a, 4.15, b, 0.06, 1.1, 0.06, BLUE); for (const y of [4.15, 4.7]) { for (const b of [-0.48, 0.48]) p.box(2.5, y, b, 1.4, 0.06, 0.06, INK); for (const a of [-0.68, 0.68]) p.box(2.5 + a, y, 0, 0.06, 0.06, 1, INK); }
  p.person(2.4, 0, 1.4, SKY, { y: 3.65, hands: [[-0.2, 1.5, 0.45], [0.2, 1.3, 0.4]] }); p.beam(V(3.8, 0, 0), V(3.8, 6, 0), 0.34, 0.3, STEEL, {}, X); p.beam(V(3.8, 5.4, -1.8), V(3.8, 5.4, 1.8), 0.3, 0.24, STEEL); p.sparks(V(3.6, 5.1, 0.1), 10, 0.9, 4); return p;
}
function telehandler() {
  const p = new Picture({ yaw: 0.6, pitch: 0.16, mid: V(0.5, 1.9, 0), radius: 3.6 });
  p.box(-0.8, 1, 0, 3.8, 0.55, 1.3, BLUE); for (const a of [-2, 0.5]) for (const m of [-1, 1]) p.wheel(a, 0.62, m * 0.95, 0.62, 0.45); p.box(-0.6, 1.95, 0.5, 1.4, 1.4, 0.75, WHITE); p.box(-0.6, 2.05, 0.9, 1.2, 0.9, 0.05, SKY); p.box(-0.6, 2.7, 0.5, 1.5, 0.1, 0.85, INK); p.box(-1.7, 1.5, -0.2, 1, 0.5, 1.2, INK);
  const live = (a, _, t) => { a.y += (Math.sin(t * 0.6) * 0.5 + 0.1) * smooth(-2.4, 3, a.x); }; p.bar(V(-2.4, 1.7, -0.45), V(1.2, 2.7, -0.45), 0.38, DEEP, { live }); p.bar(V(0.9, 2.62, -0.45), V(2.9, 3.18, -0.45), 0.28, SKY, { live }); p.bar(V(2.9, 3.2, -0.45), V(3, 2.5, -0.45), 0.2, INK, { live });
  const at3 = (a, _, t) => { a.y += Math.sin(t * 0.6) * 0.5 + 0.1; }; p.box(3.05, 2.6, 0, 0.1, 0.8, 1.4, INK, { live: at3 }); for (const z of [-0.45, 0.45]) p.box(3.65, 2.22, z, 1.2, 0.07, 0.16, INK, { live: at3 });
  for (let k = 0; k < 6; k++) { const from = p.items.length; p.beam(V(3.7, 2.42 + (k > 2 ? 0.3 : 0), -1.6 + 0), V(3.7, 2.42 + (k > 2 ? 0.3 : 0), 1.6), 0.28, 0.24, k % 2 ? BLUE : STEEL); for (let i = from; i < p.items.length; i++) { p.items[i].p.x += (k % 3 - 1) * 0.32; p.items[i].live = at3; } }
  p.person(1.9, 1.9, 1, BLUE); return p;
}
picker(document.getElementById('range'), [mobile(), towerCrane(), basket(), telehandler()], { night: 1, wide: { w: 0.27, h: 0.44, x: 0.2, y: 0 }, tall: { w: 0.46, h: 0.23, x: 0, y: -0.23 } });
