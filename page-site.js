// Assembly and disassembly: a frame built and taken apart by hand, the five stages both ways, four machines.
import { Picture, Stage, loop, story, picker, V, X, Y, Z, mix, hash, turn, smooth, clamp, calm, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=59';

/* the frame: two storeys, three by two columns; every part knows its two ends */
const parts = [];
for (const x of [-3.2, 0, 3.2]) for (const z of [-1.8, 1.8]) parts.push([V(x, 0.05, z), V(x, 5.22, z), X, 0]);
for (const [y, l] of [[2.6, 1], [5.2, 2]]) { for (const z of [-1.8, 1.8]) for (const x of [-3.2, 0]) parts.push([V(x + 0.15, y - 0.14, z), V(x + 3.05, y - 0.14, z), Y, l]); for (const x of [-3.2, 0, 3.2]) parts.push([V(x, y - 0.14, -1.67), V(x, y - 0.14, 1.67), Y, l]); }
const decks = []; for (let i = 0; i < 8; i++) decks.push([-2.8 + i * 0.8, 2.635]);
const COL = [BLUE, DEEP, DEEP];
function frame(p, o = {}) {
  const shown = o.shown || (() => true), colour = o.color;
  const lying = [0, 0];
  parts.forEach(([a, b, up, l], i) => {
    if (!shown(i, l)) { pile(p, i, colour || COL[l], lying[l ? 1 : 0]++); return; }
    const e = p.beam(a, b, 0.3, 0.26, colour || COL[l], { late: a.y / 5.2 * 0.7 + (i % 5) * 0.05 + (l ? 0.1 : 0) }, up);
    if (l) p.ends(e); else p.cap(p.foot(e));                     // bolted to the columns, anchored to the ground
    if (l === 1 && up === Y && a.z === b.z) p.fix(e, V((a.x + b.x) / 2, 2.598, a.z - Math.sign(a.z) * 0.18), V(b.x - a.x, 0.024, 0.14), colour || COL[l]);   // a shelf along the beam carries the ends of the gratings
  });
  const slab = (x, y, z, i, laid = true) => { const e = p.box(x, y, z, 0.785, 0.05, 3.26, i % 2 ? PALE : WHITE, { f: 'grate', late: 0.75 + i * 0.03 }); for (const m of [-1, 1]) { p.fix(e, V(x + m * 0.38, y, z), V(0.025, 0.065, 3.26), STEEL); p.fix(e, V(x, y, z + m * 1.62), V(0.78, 0.065, 0.025), STEEL); if (laid) p.bolt(e, V(x, y + 0.025, z + m * 1.57), Y, 0.05); } };
  decks.forEach(([x, y], i) => (o.deck === false ? slab(-3.4 + 0.02 * i, 0.263 + i * 0.066, 5.3, i, false) : slab(x, y, 0, i)));
  // bracing of the back wall, on the ground it lies next to the columns
  const late = { late: 0.6 };
  if (shown(6, 1)) p.cross(V(-3.05, 0.05, -1.8), V(-0.15, 2.31, -1.8), V(-0.15, 0.05, -1.8), V(-3.05, 2.31, -1.8), 0.09, colour || SKY, V(0, 0, -1), late); else for (const x of [1.55, 1.68]) p.bar(V(x, 0.23, 3.8), V(x, 0.23, 6.95), 0.09, colour || SKY, late, 0.08);
}
function pile(p, i, c, n) {                                        // the same part lying on the ground
  const [a, b] = parts[i], l = a.distanceTo(b), row = i < 6 ? [n % 3, Math.floor(n / 3)] : [n % 5, Math.floor(n / 5)], x = i < 6 ? 0.2 + row[0] * 0.45 : 2.6 + row[0] * 0.42, y = 0.35 + row[1] * 0.32, z = 5.4;
  p.tips(p.beam(V(x, y, z - l / 2), V(x, y, z + l / 2), 0.3, 0.26, c, { late: 0.1 + hash(i) * 0.2 }), [-1, 1], 0.03, 0.02);
}
const heap = (p, o) => frame(p, { ...o, shown: () => false, deck: false });
const sleepers = (p) => { for (const z of [4.3, 6.5]) { p.box(0.85, 0.1, z, 1.9, 0.18, 0.2, INK); p.box(3.4, 0.1, z, 2.3, 0.18, 0.2, INK); p.box(-3.3, 0.12, z, 1, 0.22, 0.2, INK); } };
const fence = (p) => { for (let i = 0; i < 7; i++) { const x = -6 + i * 1.5; p.box(x, 0.55, -3.6, 0.07, 1.1, 0.07, INK, { push: 0 }); if (i < 6) for (const y of [0.45, 0.95]) p.box(x + 0.75, y, -3.6, 1.44, 0.14, 0.04, y > 0.6 ? BLUE : WHITE, { push: 0 }); } for (let i = 0; i < 5; i++) { const x = -5.8 + i * 0.1, z = -2 + i * 1.8; p.box(-6, 0.03, z, 0.5, 0.06, 0.5, INK, { push: 0 }); p.box(-6, 0.33, z, 0.2, 0.6, 0.2, i % 2 ? BLUE : WHITE, { push: 0 }); } };
const marks = (p) => { for (const x of [-3.2, 0, 3.2]) for (const z of [-1.8, 1.8]) p.box(x, -0.005, z, 0.95, 0.02, 0.95, STEEL, { push: 0, f: 'concrete' }); for (const z of [-1.8, 1.8]) p.box(0, 0.005, z, 8, 0.01, 0.04, BLUE, { push: 0 }); for (const x of [-3.2, 0, 3.2]) p.box(x, 0.005, 0, 0.04, 0.01, 5.4, BLUE, { push: 0 }); };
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
    for (const p of [A, B]) { p.crane(-7.6, -3.4, V(-0.6, 7.6, 0.4), V(-0.6, 6.4, 0.4)); p.person(4.9, 3, -1, BLUE, { hands: [[-0.5, 1.85, 0.1], [0.27, 0.8, 0.06]] }); p.person(-1.9, 4.2, 2.6, SKY, { hands: [[-0.15, 1.14, 0.36], [0.17, 1.12, 0.36]] }).put(0.01, 1.15, 0.36, 0.3, 0.02, 0.4, WHITE); p.person(5.6, 1.6, -1.2, DEEP); }
    stage = new Stage(root.querySelector('canvas'), [A, B], { wide: { w: 0.33, h: 0.47, x: 0.15, y: 0.07 }, tall: { w: 0.56, h: 0.26, x: 0, y: -0.14 } });
  });
}

// a beam on two slings under the crane; hook, slings and beam move together
function lifting(p, hook, y) {
  const live = (a, _, t) => { a.y += Math.sin(t * 0.7) * 0.05; }, eye = p.crane(-7.4, -1, V(-0.2, 9.4, 1.8), V(-0.2, hook, 1.8), { live });
  const e = p.tips(p.beam(V(-1.65, y, 1.8), V(1.25, y, 1.8), 0.26, 0.24, WHITE, { live })); p.slings(eye, e, 1.05, { live });
}

/* ---------- five stages, up or down ---------- */
function table(p, x, z) { p.box(x, 0.9, z, 1.7, 0.08, 1, WHITE); for (const a of [-0.7, 0.7]) p.box(x + a, 0.43, z, 0.08, 0.86, 0.8, INK); p.box(x, 0.96, z, 1.1, 0.02, 0.7, SKY); p.person(x - 0.5, z + 0.95, Math.PI, BLUE, { hands: [[-0.2, 1.05, 0.5], [0.2, 1.02, 0.5]] }); p.person(x + 0.6, z - 0.95, 0, DEEP, { hands: [[-0.2, 1.05, 0.5], [0.2, 1.02, 0.5]] }); p.person(x + 1.5, z + 0.2, -1.6, SKY); }
function bins(p) { for (const [x, c] of [[-3.3, BLUE], [-0.7, DEEP]]) { p.box(x, 0.12, 5.4, 2.3, 0.14, 1.7, INK); for (const m of [-1, 1]) { p.box(x, 0.025, 5.4 + m * 0.62, 2.3, 0.05, 0.14, INK); p.box(x, 0.75, 5.4 + m * 0.85, 2.3, 1.15, 0.08, c); p.box(x + m * 1.15, 0.75, 5.4, 0.08, 1.15, 1.7, c); p.box(x, 1.34, 5.4 + m * 0.87, 2.4, 0.09, 0.14, c); for (let k = 0; k < 5; k++) p.box(x - 0.96 + k * 0.48, 0.74, 5.4 + m * 0.92, 0.07, 1.12, 0.07, c); } } }
// sheets of two walls and of the roof; they are screwed to girts on the columns and to purlins on the beams
function clad(p) {
  const rows = [[0.06, 2.65, [0.45, 2.2]], [2.66, 5.3, [3.05, 4.9]]], w = 0.875, d = 0.985, screw = (e, x, y, z, way) => p.bolt(e, V(x, y, z), way, 0.04);
  for (const [, , girts] of rows) for (const y of girts) { p.bar(V(-3.42, y, -1.97), V(3.5, y, -1.97), 0.08, STEEL, {}, 0.12); p.bar(V(-3.39, y, -1.93), V(-3.39, y, 1.93), 0.08, STEEL, {}, 0.12); }
  for (const z of [-1.45, -0.5, 0.5, 1.45]) p.bar(V(-3.42, 5.26, z), V(3.5, 5.26, z), 0.08, STEEL, {}, 0.1);
  for (const [a, b, girts] of rows) {
    const c = a > 1 ? BLUE : WHITE;
    for (let i = 0; i < 8; i++) { const x = -3.5 + (i + 0.5) * w, e = p.box(x, (a + b) / 2, -2.04, w - 0.005, b - a, 0.06, c, { f: 'profile' }); for (const y of girts) for (const m of [-0.3, 0.3]) screw(e, x + m, y, -2.07, V(0, 0, -1)); }
    for (let j = 0; j < 4; j++) { const z = -2.01 + (j + 0.5) * d, e = p.box(-3.46, (a + b) / 2, z, 0.06, b - a, d - 0.005, c, { f: 'profile' }); for (const y of girts) for (const m of [-0.33, 0.33]) screw(e, -3.49, y, z + m, V(-1, 0, 0)); }
  }
  for (let i = 0; i < 8; i++) { const x = -3.5 + (i + 0.5) * w, e = p.box(x, 5.34, 0, w - 0.005, 0.06, 4.2, i % 3 === 1 ? SKY : PALE, { f: 'profile' }); for (const z of [-1.45, -0.5, 0.5, 1.45]) for (const m of [-0.3, 0.3]) screw(e, x + m, 5.37, z, Y); }
}
const UP = [
  () => { const p = new Picture({ ...VIEW, draft: 1 }); frame(p, { color: WHITE }); marks(p); table(p, -1.6, 5.2); return p; },
  () => { const p = new Picture({ ...VIEW, pitch: 0.34, mid: V(0, 1.2, 1.2), radius: 7.2 }); heap(p); sleepers(p); marks(p); fence(p); p.trailer(-2.6, -1.2, 7); p.person(1.8, 2.6, 0.4, BLUE); p.person(-1.6, 3.3, 2.4, SKY); return p; },
  () => { const p = new Picture({ ...VIEW, radius: 8.2, mid: V(-0.8, 3.7, 1) }); frame(p, { shown: (i, l) => l < 2, deck: true }); sleepers(p); marks(p); fence(p); lifting(p, 7.75, 6); p.person(-2.65, 1.2, 1, BLUE, { y: 2.66, hands: [[-0.3, 0.82, 0.05], [0.4, 1.95, 0.2]] }); p.person(2.2, 0.8, -1, SKY, { y: 2.66 }); p.person(4.9, 3.2, -1, DEEP); return p; },
  () => { const p = new Picture({ ...VIEW, yaw: 0.8 }); frame(p); marks(p); fence(p); const a = p.person(-1.4, 0.9, 0.6, WHITE, { y: 2.66, hands: [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]] }); a.put(0, 1.12, 0.4, 0.36, 0.03, 0.28, SKY); const b = p.person(4.4, 3.4, 3.6, WHITE, { hands: [[-0.2, 1.4, 0.3], [0.2, 1.4, 0.3]] }); b.put(0, 1.5, 0.36, 0.3, 0.2, 0.24, BLUE); for (const m of [0, 2.1, 4.2]) p.bar(b.at(Math.sin(m) * 0.32, 0.02, 0.4 + Math.cos(m) * 0.32), b.at(Math.sin(m) * 0.05, 1.42, 0.38 + Math.cos(m) * 0.05), 0.045, INK); for (const [x, y, z] of [[-3.2, 2.5, 1.8], [0, 2.5, 1.8], [3.2, 2.5, 1.8], [-3.2, 5.1, 1.8], [0, 5.1, 1.8], [3.2, 5.1, 1.8]]) p.box(x, y - 0.36, z + 0.142, 0.27, 0.17, 0.02, WHITE, { push: 0, live: (q, s, t) => s.multiplyScalar(0.8 + 0.25 * Math.max(0, Math.sin(t * 2.4 - x * 0.7 - y))) }); return p; },
  () => { const p = new Picture({ ...VIEW, yaw: 0.55 }); frame(p); clad(p); p.person(0.4, 4.4, 1.5, BLUE, { hands: [[-0.3, 0.82, 0.05], [0.12, 1.08, 0.42]] }); p.person(1.3, 4.45, -1.6, WHITE, { hands: [[-0.3, 0.82, 0.05], [0.12, 1.08, 0.42]] }); p.person(2.2, 5, -2.2, SKY); return p; },
];
const DOWN = [
  () => { const p = new Picture(VIEW); frame(p); marks(p); table(p, -1.6, 5.2); return p; },
  () => { const p = new Picture({ ...VIEW, pitch: 0.3 }); frame(p, { deck: true }); marks(p); fence(p); bins(p); p.person(1.9, 4, 2.6, BLUE); p.person(3.6, 4.4, -0.9, SKY); return p; },
  () => { const p = new Picture({ ...VIEW, radius: 8.2, mid: V(-0.8, 3.7, 1) }); frame(p, { shown: (i, l) => l < 2, deck: false }); sleepers(p); marks(p); fence(p); lifting(p, 7.75, 6); p.person(3.8, 2.4, -1, BLUE, { mask: true, hands: [[-0.1, 1.2, 0.6], [0.2, 1.2, 0.5]] }); p.sparks(V(3.25, 1.1, 1.95), 12, 1, 3); p.person(-1.9, 4, 2.6, SKY); return p; },
  () => { const p = new Picture({ ...VIEW, pitch: 0.36, mid: V(0, 0.7, 2.6), radius: 5.4 }); heap(p); sleepers(p); marks(p); for (let i = 0; i < 20; i++) { const k = Math.floor(i / 5), u = (i % 5 - 2) * 0.27, l = 1.1 + hash(i + 9) * 0.4, s = (hash(i) - 0.5) * 0.2; p.box(-2.5 + (k % 2 ? u : s), 0.075 + k * 0.122, 1.1 + (k % 2 ? s : u), l, 0.12, 0.14, i % 3 ? STEEL : INK, { q: turn(Y, (k % 2 ? Math.PI / 2 : 0) + (hash(i + 5) - 0.5) * 0.16) }); } /* offcuts stacked crosswise */ for (const [x, y, z] of [[0.65, 0.828, 7.2], [3.44, 1.148, 6.3]]) p.box(x, y, z, 0.2, 0.016, 0.34, WHITE); const g = p.person(2, 7.6, 2.9, BLUE, { hands: [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]] }); g.put(0, 1.12, 0.4, 0.36, 0.03, 0.28, WHITE); p.person(-1, 3, -1, SKY); return p; },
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
const mobile = () => { const p = new Picture({ yaw: 0.6, pitch: 0.16, mid: V(-0.4, 3.6, 0), radius: 5.4 }), live = (a, _, t) => { a.y += Math.sin(t * 0.7) * 0.05; }, eye = p.crane(1.6, 0, V(-3.6, 8.2, 0), V(-3.6, 5.4, 0), { live }), e = p.tips(p.beam(V(-5.2, 3.5, 0), V(-2, 3.5, 0), 0.34, 0.28, BLUE, { live })); p.slings(eye, e, 1.2, { live }); p.person(-4.4, 1.6, 0.8, BLUE, { hands: [[-0.5, 1.9, 0.1], [0.3, 0.82, 0.05]] }); return p; };
function towerCrane() {
  const p = new Picture({ yaw: 0.45, pitch: 0.1, mid: V(1, 5, 0), radius: 6.4 }), r = 0.45, H = 8.4;
  for (const a of [-r, r]) for (const b of [-r, r]) p.bar(V(a, 0, b), V(a, H, b), 0.12, BLUE); { const e = p.box(0, 0.16, 0, 2.6, 0.32, 2.6, STEEL, { f: 'concrete' }); for (const a of [-r, r]) for (const b of [-r, r]) { p.fix(e, V(a, 0.34, b), V(0.36, 0.05, 0.36)); for (const c of [-1, 1]) for (const d of [-1, 1]) p.bolt(e, V(a + c * 0.13, 0.365, b + d * 0.13), Y, 0.07); } }
  for (let k = 0; k < 9; k++) { const y = 0.5 + k * 0.88; p.bar(V(-r, y, r), V(r, y + 0.88, r), 0.07, SKY); p.bar(V(r, y, -r), V(-r, y + 0.88, -r), 0.07, SKY); p.bar(V(r, y, r), V(r, y + 0.88, -r), 0.07, SKY); p.bar(V(-r, y, -r), V(-r, y + 0.88, r), 0.07, SKY); if (k % 3 === 0 && k) for (const a of [-r, r]) for (const b of [-r, r]) { const e = p.box(a, y, b, 0.19, 0.12, 0.19, DEEP); for (const m of [-1, 1]) { p.bolt(e, V(a + m * 0.095, y, b), V(m, 0, 0), 0.055); p.bolt(e, V(a, y, b + m * 0.095), V(0, 0, m), 0.055); } } for (const m of [-1, 1]) { p.bar(V(-r, y, m * r), V(r, y, m * r), 0.06, SKY); p.bar(V(m * r, y, -r), V(m * r, y, r), 0.06, SKY); } }
  const from = p.items.length; p.box(0, H + 0.2, 0, 1.3, 0.35, 1.3, INK); p.box(0.85, H + 0.25, 0.75, 1.2, 0.1, 1.06, INK); p.box(1, H + 0.8, 0.9, 0.86, 1, 0.7, WHITE); p.box(1.44, H + 0.85, 0.9, 0.03, 0.66, 0.6, PALE, { f: 'glass' }); p.box(1, H + 0.85, 1.26, 0.7, 0.66, 0.03, PALE, { f: 'glass' }); p.box(1.02, H + 1.33, 0.9, 0.96, 0.06, 0.8, INK); p.bar(V(0, H + 0.5, -0.4), V(0, H + 0.5, 0.4), 0.16, INK); p.box(-2.45, H + 0.585, 0, 1.4, 0.05, 0.74, INK); p.bar(V(7.5, H + 0.5, -0.36), V(7.5, H + 0.5, 0.36), 0.1, SKY); p.tube(V(5.35, H + 1.09, -0.15), V(5.35, H + 1.09, 0.15), 0.09, INK); p.bar(V(0, H + 0.3, 0), V(0, H + 2, 0), 0.3, BLUE);
  for (const z of [-0.3, 0.3]) p.bar(V(-3.2, H + 0.5, z), V(7.56, H + 0.5, z), 0.14, BLUE); p.bar(V(0, H + 1.08, 0), V(6.98, H + 1.08, 0), 0.14, BLUE); for (let k = 0; k < 12; k++) for (const z of [-0.3, 0.3]) p.tube(V(0.3 + k * 0.6, H + (k % 2 ? 1.08 : 0.5), k % 2 ? 0 : z), V(0.9 + k * 0.6, H + (k % 2 ? 0.5 : 1.08), k % 2 ? z : 0), 0.06, SKY);
  for (const z of [-0.09, 0.09]) { p.tube(V(0, H + 1.98, z), V(5.4, H + 1.12, z), 0.045, INK); p.tube(V(0, H + 1.98, z), V(-3, H + 0.58, z), 0.045, INK); } p.box(0, H + 1.98, 0, 0.36, 0.14, 0.4, INK); for (let k = 0; k < 3; k++) p.box(-2.9 + k * 0.45, H + 0.1, 0, 0.42, 0.9, 0.46, k % 2 ? STEEL : INK, { f: 'concrete' }); for (let k = 0; k < 6; k++) p.box(-0.9 - k * 0.42, H + 0.55, 0, 0.4, 0.03, 0.5, STEEL, { f: 'grate' });
  p.box(5, H + 0.37, 0, 0.6, 0.14, 0.7, INK); { const eye = p.hook(V(5, H + 0.32, 0), V(5, 4.9, 0), {}, 2), e = p.tips(p.beam(V(3.6, 3.3, 0), V(6.4, 3.3, 0), 0.34, 0.28, WHITE)); p.slings(eye, e, 1); }
  for (let i = from; i < p.items.length; i++) p.items[i].live = (a, _, t, q) => { const w = turn(Y, Math.sin(t * 0.3) * 0.45 - 0.15); a.applyQuaternion(w); q.premultiply(w); };
  p.person(2.4, 2, 0.4, BLUE); return p;
}
function basket() {
  const p = new Picture({ yaw: 0.5, pitch: 0.12, mid: V(0.4, 2.9, 0), radius: 4 });
  p.box(-1, 0.85, 0, 2.6, 0.46, 1.36, BLUE); p.box(-1, 1.09, 0, 2.7, 0.05, 1.8, STEEL, { f: 'plate' }); p.box(0.32, 0.86, 0, 0.06, 0.3, 1.5, INK); for (const m of [-0.5, 0.5]) p.box(0.36, 0.92, m, 0.03, 0.12, 0.22, WHITE); for (const a of [-1.8, -0.2]) for (const m of [-1, 1]) p.wheel(a, 0.45, m * 0.85, 0.45, 0.36); p.box(-1.1, 1.4, 0, 1.7, 0.7, 1.2, INK); p.box(-2, 1.45, 0, 0.6, 0.9, 1.4, DEEP);
  p.bar(V(-1.5, 1.8, 0), V(-2.2, 4, 0), 0.34, BLUE); p.bar(V(-2.2, 4, 0), V(0.2, 4.615, 0), 0.32, DEEP); p.bar(V(0.12, 4.59, 0), V(0.28, 4.635, 0), 0.38, INK); p.bar(V(0.2, 4.615, 0), V(1.7, 5, 0), 0.23, SKY); p.tube(V(-0.8, 1.65, 0), V(-1.25, 2.4, 0), 0.19, DEEP); p.tube(V(-1.2, 2.3, 0), V(-1.7, 3.1, 0), 0.11, STEEL); p.tube(V(-2.2, 4, -0.26), V(-2.2, 4, 0.26), 0.44, INK); p.tube(V(1.7, 5, -0.18), V(1.7, 5, 0.18), 0.3, INK); p.bar(V(1.7, 5, 0), V(1.86, 3.66, 0), 0.16, BLUE);
  p.box(2.5, 3.62, 0, 1.4, 0.06, 1, STEEL, { f: 'plate' }); for (const b of [-0.48, 0.48]) p.box(2.5, 3.72, b, 1.4, 0.16, 0.03, BLUE); for (const a of [-0.68, 0.68]) { p.box(2.5 + a, 3.72, 0, 0.03, 0.16, 0.96, BLUE); for (const b of [-0.48, 0.48]) p.tube(V(2.5 + a, 3.62, b), V(2.5 + a, 4.7, b), 0.055, BLUE); } for (const y of [4.2, 4.7]) { const d = y > 4.5 ? 0.065 : 0.045; for (const b of [-0.48, 0.48]) p.tube(V(1.8, y, b), V(3.2, y, b), d, INK); for (const a of [-0.68, 0.68]) p.tube(V(2.5 + a, y, -0.49), V(2.5 + a, y, 0.49), d, INK); } p.box(2.0, 4.6, 0.4, 0.24, 0.24, 0.12, WHITE);
  p.person(2.68, 0.1, Math.PI / 2, SKY, { y: 3.65, mask: true, hat: BLUE, hands: [[-0.1, 1.5, 0.6], [0.2, 1.36, 0.5]] }); p.cap(p.foot(p.beam(V(3.8, 0.05, 0), V(3.8, 6, 0), 0.34, 0.3, STEEL, {}, X))); for (const m of [-1, 1]) p.tips(p.ends(p.beam(V(3.8, 5.4, m * 0.15), V(3.8, 5.4, m * 1.8), 0.3, 0.24, STEEL), [-1]), [1]); p.sparks(V(3.6, 5.08, 0), 10, 0.9, 4); return p;
}
function telehandler() {
  const p = new Picture({ yaw: 0.6, pitch: 0.16, mid: V(0.5, 1.9, 0), radius: 3.6 });
  p.box(-0.8, 1, 0, 3.8, 0.55, 1.3, BLUE); for (const a of [-2, 0.5]) for (const m of [-1, 1]) p.wheel(a, 0.62, m * 0.95, 0.62, 0.45); p.box(-0.6, 1.95, 0.5, 1.4, 1.4, 0.75, WHITE); p.box(-0.6, 2.12, 0.885, 1.2, 0.84, 0.03, PALE, { f: 'glass' }); p.box(0.115, 2.12, 0.5, 0.03, 0.84, 0.62, PALE, { f: 'glass' }); for (const z of [0.2, 0.8]) p.box(1.12, 1.05, z - 0.5, 0.03, 0.14, 0.2, WHITE); for (const m of [-1, 1]) for (const a of [-2, 0.5]) for (const w of [-0.7, 0, 0.7]) p.box(a + Math.sin(w) * 0.7, 0.62 + Math.cos(w) * 0.7, m * 0.92, 0.53, 0.05, 0.56, INK, { q: turn(Z, -w) }); p.box(-0.6, 2.7, 0.5, 1.5, 0.1, 0.85, INK); p.box(-1.7, 1.5, -0.2, 1, 0.5, 1.2, INK);
  for (const m of [-1, 1]) p.box(-2.42, 1.52, -0.45 + m * 0.24, 0.44, 0.7, 0.07, INK); p.tube(V(-2.4, 1.7, -0.76), V(-2.4, 1.7, -0.14), 0.16, STEEL);   // brackets and the pin of the boom
  // the boom swings about its pin as one piece, the rod follows it, the forks stay level
  const pin = V(-2.4, 1.7, -0.45), base = V(-0.9, 1.35, -0.45), grip = V(0.1, 2.39, -0.45), old = grip.clone().sub(base).normalize(), swing = (t) => turn(Z, Math.sin(t * 0.6) * 0.08 + 0.02);
  const live = (a, _, t, q) => { const w = swing(t); a.sub(pin).applyQuaternion(w).add(pin); q.premultiply(w); };
  const tip = V(3, 2.6, -0.45), at3 = (a, _, t) => { a.add(tip.clone().sub(pin).applyQuaternion(swing(t)).add(pin).sub(tip)); };
  const push = (rod) => (a, _, t, q) => { const g = grip.clone().sub(pin).applyQuaternion(swing(t)).add(pin), d = g.clone().sub(base).normalize(); if (rod) a.copy(g).addScaledVector(d, -0.45); else a.copy(base).addScaledVector(d, 0.4); q.premultiply(old.clone().cross(d).z < 0 ? turn(Z, -old.angleTo(d)) : turn(Z, old.angleTo(d))); }; p.bar(V(-2.4, 1.7, -0.45), V(1.2, 2.7, -0.45), 0.38, DEEP, { live }); p.bar(V(0.9, 2.62, -0.45), V(2.9, 3.18, -0.45), 0.28, SKY, { live }); p.bar(V(2.88, 3.24, -0.45), V(3, 2.5, -0.45), 0.2, INK, { live: at3 }); p.tube(grip.clone().addScaledVector(old, -0.9), grip, 0.1, STEEL, { live: push(true) }); p.tube(base, base.clone().addScaledVector(old, 0.8), 0.17, DEEP, { live: push(false) });
  p.box(3.05, 2.6, 0, 0.1, 0.8, 1.4, INK, { live: at3 }); for (const z of [-0.45, 0.45]) p.box(3.65, 2.22, z, 1.2, 0.07, 0.16, INK, { live: at3 });
  for (let k = 0; k < 6; k++) { const from = p.items.length, x = 3.7 + (k % 3 - 1) * 0.32, y = 2.4 + (k > 2 ? 0.29 : 0); p.tips(p.beam(V(x, y, -1.6), V(x, y, 1.6), 0.28, 0.24, k % 2 ? BLUE : STEEL), [-1, 1], 0.03, 0); for (let i = from; i < p.items.length; i++) p.items[i].live = at3; }
  p.person(1.9, 1.9, 1, BLUE); return p;
}
picker(document.getElementById('range'), [mobile(), towerCrane(), basket(), telehandler()], { night: 1, wide: { w: 0.27, h: 0.44, x: 0.2, y: 0 }, tall: { w: 0.46, h: 0.23, x: 0, y: -0.23 } });
