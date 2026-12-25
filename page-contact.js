// Contact: a model of the streets around ul. Grunwaldzka 235, the same model for the way by car, bus and train.
import { Picture, Stage, loop, story, V, X, Y, clamp, hash, turn, calm, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=59';
import { HOUSES, WAYS, TREES, STOPS } from './place.js?v=44';

const TOP = 0.7, HALF = 13;
const EAST = [[-11.93, -13], [-11.01, -12.5], [-6.29, -10.29], [-4.59, -9.46], [-0.05, -7.31], [2.54, -6.2], [7.37, -3.96], [9.52, -2.98], [13, -1.36]];
const WEST = [[13, -1.97], [10.13, -3.31], [8.53, -4.06], [0.3, -8.03], [-0.53, -8.45], [-5.94, -11.05], [-9.64, -12.65], [-10.36, -13]];
const RAIL = [[13, 10.38], [-13, -3.79]];
// the piece of a line inside the square that is shown
function clip(ax, az, bx, bz, w, wide = 0) {
  let s = 0, e = 1; const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, X1 = w.h - wide / 2 * Math.abs(dz) / l, Z1 = w.h - wide / 2 * Math.abs(dx) / l;       // its corners stay inside too
  for (const [p, q] of [[-dx, ax - w.x + X1], [dx, w.x + X1 - ax], [-dz, az - w.z + Z1], [dz, w.z + Z1 - az]]) { if (!p) { if (q < 0) return null; } else if (p < 0) s = Math.max(s, q / p); else e = Math.min(e, q / p); }
  return s < e ? [ax + dx * s, az + dz * s, ax + dx * e, az + dz * e] : null;
}
const inside = (x, z, w, gap = 0) => Math.max(Math.abs(x - w.x), Math.abs(z - w.z)) < w.h - gap;
function measure(line) { let l = 0; const at = [0]; for (let i = 1; i < line.length; i++) at.push(l += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return { line, at, l }; }
// something that drives along a line and is seen only inside the square
function drive(way, start, speed, y, w, gap = 0) {
  return (a, s, t, q) => {
    let d = start + t * speed; d -= Math.floor(d / (way.l + gap)) * (way.l + gap); if (d > way.l) { s.setScalar(0.0001); return; }
    let i = 1; while (i < way.at.length - 1 && way.at[i] < d) i++; const [p, n] = [way.line[i - 1], way.line[i]], k = (d - way.at[i - 1]) / (way.at[i] - way.at[i - 1]);
    a.set(p[0] + (n[0] - p[0]) * k, y, p[1] + (n[1] - p[1]) * k); q.setFromAxisAngle(Y, -Math.atan2(n[1] - p[1], n[0] - p[0]));
    const f = clamp((w.h - Math.max(Math.abs(a.x - w.x), Math.abs(a.z - w.z)) - 0.4) / 0.5, 0.0001); a.y -= s.y * (1 - f) / 2; s.multiplyScalar(f);       // it gets smaller towards the edge and stays on the road
  };
}
const ways = { east: measure(EAST), west: measure(WEST), rail: measure(RAIL) };
/* mode: what is shown in colour; w: the square that is cut out of the model */
function place(mode, w, view) {
  const p = new Picture({ yaw: 0.35, pitch: 0.62, mid: V(w.x, TOP + w.h * 0.06, w.z), radius: w.h * 1.3, push: 0.25, ...view }), none = () => p.items.push(null), far = (x, z) => clamp(Math.hypot(x - w.x, z - w.z) / w.h / 1.45), still = (late = 0) => ({ push: 0, late });
  p.box(w.x, TOP - 0.11, w.z, w.h * 2, 0.22, w.h * 2, PALE, still()); p.box(w.x, TOP - 0.38, w.z, w.h * 2, 0.32, w.h * 2, BLUE, still()); p.box(w.x, TOP - 0.62, w.z, w.h * 2, 0.16, w.h * 2, INK, still());
  for (const [ax, az, bx, bz, width, kind] of WAYS) {
    const c = clip(ax, az, bx, bz, w, width); if (!c) { none(); continue; }
    const rail = kind === 4, hot = (mode === 'car' && kind === 5 && width > 0.5) || (mode === 'rail' && rail), y = TOP + (rail ? 0.022 : kind * 0.004 - 0.007);
    p.bar(V(c[0], y, c[1]), V(c[2], y, c[3]), width, hot ? BLUE : rail ? INK : kind > 2 ? SKY : WHITE, still(far((c[0] + c[2]) / 2, (c[1] + c[3]) / 2)), rail ? 0.05 : 0.06);
  }
  for (const [x, z, a, b, angle, h] of HOUSES) { const c = Math.abs(Math.cos(angle)), n = Math.abs(Math.sin(angle)); if (Math.max(Math.abs(x - w.x) + (c * a + n * b) / 2, Math.abs(z - w.z) + (n * a + c * b) / 2) > w.h - 0.08) { none(); continue; } const big = a * b > 0.75; p.box(x, TOP + h / 2, z, a, h, b, big ? SKY : WHITE, { q: turn(Y, -angle), late: far(x, z) }); }
  for (const [x, z] of TREES) if (inside(x, z, w, 0.3)) p.box(x, TOP + 0.26, z, 0.3, 0.52, 0.3, DEEP, { late: far(x, z), q: turn(Y, x) }); else none();
  for (const [way, n, sp] of [[ways.east, 7, 1.5], [ways.west, 7, 1.6]]) for (let i = 0; i < n; i++) { const lorry = i % 3 === 1; p.box(way.line[0][0], TOP + 0.16, way.line[0][1], lorry ? 0.78 : 0.4, lorry ? 0.3 : 0.18, 0.2, lorry ? WHITE : i % 2 ? INK : DEEP, { push: 0, late: 0.9, live: drive(way, (i + hash(i + n)) * way.l / n * 0.9, sp, TOP + (lorry ? 0.2 : 0.14), w) }); }
  for (let i = 0; i < 5; i++) p.box(13, TOP + 0.205, 10.38, 1.12, 0.32, 0.26, i ? WHITE : BLUE, { push: 0, late: 0.9, live: drive(ways.rail, 14 - i * 1.18, mode === 'rail' ? 2.6 : 2, TOP + 0.205, w, 9) });
  // bus stops: a post with a plate
  for (const [x, z] of STOPS) if (mode === 'bus' && inside(x, z, w)) { p.bar(V(x, TOP, z), V(x, TOP + 1, z), 0.06, INK, still(0.5)); p.box(x, TOP + 1.05, z, 0.46, 0.46, 0.08, BLUE, still(0.6)); p.box(x, TOP + 1.05, z + 0.05, 0.26, 0.2, 0.03, WHITE, still(0.7)); } else { none(); none(); none(); }
  const goal = mode === 'bus' ? [1.73, -6.05] : mode === 'rail' ? [-8.3, -1.7] : null;            // steps from the stop to the gate
  for (let i = 0; i < 9; i++) if (goal) { const k = (i + 1) / 10; p.box(goal[0] * k, TOP + 0.03, goal[1] * k, 0.2, 0.07, 0.2, BLUE, { push: 0, late: 1 - k, live: (a, s, t) => { s.multiplyScalar(0.75 + 0.75 * Math.max(0, Math.sin(t * 3 + k * 9))); } }); } else none();
  // the place itself: the letter V stands on it
  const size = clamp(w.h / 13, 0.42), pin = p.items.length;
  p.beam(V(0, TOP + 0.15, 0), V(-1.05 * size, TOP + 3.3 * size, 0), 0.72 * size, 0.6 * size, BLUE, { late: 1 }, V(0, 0, 1)); p.beam(V(0, TOP + 0.15, 0.01), V(1.05 * size, TOP + 3.3 * size, 0.01), 0.72 * size, 0.6 * size, BLUE, { late: 1 }, V(0, 0, 1));
  for (const e of p.items.slice(pin)) { e.push = 0; e.live = (a, s, t, q) => { const r = turn(Y, 0.35 + Math.sin(t * 0.6) * 0.7); a.applyQuaternion(r); q.premultiply(r); a.y += Math.abs(Math.sin(t * 1.7)) * 0.4 * size; }; }
  for (let k = 0; k < 4; k++) { const m = k % 2 ? 1 : -1, side = k > 1; p.box(side ? m : 0, TOP + 0.05, side ? 0 : m, side ? 0.08 : 2.08, 0.05, side ? 2.08 : 0.08, BLUE, { push: 0, late: 1, live: (a, s, t) => { const u = (t * 0.54) % 1, r = (0.25 + u * 1.3) * Math.max(size, 0.6); a.x *= r; a.z *= r; if (side) s.z *= r; else s.x *= r; s.y *= 1 - u; if (side) s.x *= 1 - u; else s.z *= 1 - u; } }); }
  return p;
}

/* ---------- first screen: the model grows out of its board and can be turned ---------- */
{
  const root = document.getElementById('contact-hero'), canvas = root.querySelector('canvas'); let stage, A, B, m = calm ? 1 : 0, grab = null, speed = 0;
  canvas.addEventListener('pointerdown', (e) => { grab = e.clientX; canvas.setPointerCapture(e.pointerId); root.classList.add('grab'); });
  canvas.addEventListener('pointermove', (e) => { if (grab === null || !stage) return; const d = (e.clientX - grab) * 0.006; grab = e.clientX; stage.turnBy -= d; speed = -d * 40; });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { grab = null; root.classList.remove('grab'); });
  loop(root, (t, dt) => { m = Math.min(1, m + dt / 2.6); if (grab === null) { stage.turnBy += speed * dt; speed *= Math.exp(-3 * dt); } stage.draw(A, B, m, t, dt, { spread: 0.65, fly: 0 }); }, () => {
    B = place('', { x: 0, z: 0, h: HALF }); A = new Picture({ yaw: B.yaw + 0.7, pitch: 0.95, mid: B.mid, radius: B.radius * 1.12 });
    A.items = B.items.map((e, i) => e && (i < 3 ? { ...e } : { ...e, live: null, p: V(e.p.x, e.late === 1 ? 16 : TOP - 0.05, e.p.z), s: V(e.s.x, e.late === 1 ? e.s.y : 0.001, e.s.z) }));
    stage = new Stage(canvas, [A, B], { wide: { w: 0.38, h: 0.44, x: 0.03, y: -0.135 }, tall: { w: 0.48, h: 0.3, x: 0, y: -0.15 } });
  });
}

/* ---------- how to get here ---------- */
{
  const root = document.getElementById('way'); let stage, list;
  story(root, (at, t, dt) => { const i = Math.min(list.length - 2, Math.floor(at)); stage.draw(list[i], list[i + 1], at - i, t, dt, { spread: 0.45, fly: 0 }); }, () => {
    list = [place('', { x: 0.4, z: 0, h: 5.2 }, { pitch: 0.5 }), place('car', { x: 1, z: -4, h: 9 }, { yaw: 0.2 }), place('bus', { x: 0.7, z: -5, h: 6.75 }, { yaw: -0.25, pitch: 0.55 }), place('rail', { x: -1.4, z: 0, h: 8.9 }, { yaw: 0.5 })];
    stage = new Stage(root.querySelector('canvas'), list, { wide: { w: 0.265, h: 0.44, x: -0.225, y: 0.02 }, tall: { w: 0.46, h: 0.2, x: 0, y: -0.2 } });
  });
}

/* ---------- a subject chosen above is written into the form ---------- */
const form = document.querySelector('#order form');
document.querySelectorAll('.whom [data-topic]').forEach((b) => b.addEventListener('click', () => {
  form.topic.value = b.dataset.topic; form.topic.dispatchEvent(new Event('input'));
  form.scrollIntoView({ behavior: calm ? 'instant' : 'smooth', block: 'center' }); form.person.focus({ preventScroll: true });
}));
