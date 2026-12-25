// Process outsourcing: a crowd on the first screen and a walk along six workplaces.
import { Picture, Stage, loop, story, V, X, Y, Z, mix, hash, turn, smooth, clamp, calm, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=59';

const tones = [BLUE, SKY, DEEP, BLUE, PALE];
function crowd() {
  const p = new Picture({ yaw: 0.35, pitch: 0.34, mid: V(0, 0.9, 0), radius: 6.4, push: 0 });
  for (let i = 0; i < 46; i++) {
    const r = 0.98 * Math.sqrt(i + 0.4), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r, from = p.items.length;
    const g = p.person(x, z, 0.35 + (hash(i + 31) - 0.5) * 1.1, tones[i % 5], { hat: i % 4 === 1 ? BLUE : i % 7 === 3 ? SKY : WHITE, mask: i % 9 === 4, hands: i % 9 === 4 ? [[-0.2, 1.06, 0.34], [0.27, 0.8, 0.06]] : i % 6 === 2 ? [[-0.15, 1.12, 0.36], [0.17, 1.1, 0.36]] : i % 6 === 5 ? [[-0.27, 0.8, 0.06], [0.1, 1.24, 0.3]] : undefined });
    if (i % 9 !== 4 && i % 6 === 2) { g.put(0.01, 1.13, 0.37, 0.3, 0.02, 0.4, WHITE); g.put(0.01, 1.145, 0.54, 0.12, 0.02, 0.04, INK); }
    else if (i % 9 !== 4 && i % 6 === 5) g.put(0.1, 1.29, 0.35, 0.08, 0.15, 0.015, INK);   // a phone
    else if (i % 9 !== 4 && i % 6 === 0) { g.put(0.27, 0.55, 0.08, 0.15, 0.24, 0.4, BLUE); g.put(0.27, 0.6, 0.08, 0.155, 0.02, 0.405, INK); g.put(0.27, 0.7, 0.08, 0.03, 0.03, 0.2, INK); }
    for (let k = from; k < p.items.length; k++) { p.items[k].late = r / 7; p.items[k].live = (q, _, t) => { const w = ((t * 3 - r) % 15 + 15) % 15; if (w < 1.4) q.y += Math.sin(w / 1.4 * Math.PI) * 0.4; }; p.items[k].home = V(x, 0, z); }
  }
  return p;
}
{
  const root = document.getElementById('crew-hero'); let stage, A, B, m = calm ? 1 : 0;
  loop(root, (t, dt) => { m = Math.min(1, m + dt / 2.6); stage.draw(A, B, m, t, dt, { spread: 0.6, fly: 0 }); }, () => {
    B = crowd(); A = new Picture({ yaw: 1, pitch: 0.5, mid: B.mid, radius: 8 });
    B.items.forEach((e) => { const out = e.home.clone().multiplyScalar(2.2); A.items.push({ ...e, live: null, p: e.p.clone().add(out), s: e.s.clone().multiplyScalar(0.001) }); });
    stage = new Stage(root.querySelector('canvas'), [A, B], { wide: { w: 0.3, h: 0.42, x: 0.17, y: -0.02 }, tall: { w: 0.52, h: 0.25, x: 0, y: -0.13 } });
  });
}

/* ---------- six workplaces in one row ---------- */
const STEP = 11;
function places() {
  const p = new Picture({ yaw: 0.45, pitch: 0.2, mid: V(0, 1.2, 0), radius: 2.7, push: 0.22 });
  for (let i = 0; i < 6 * 5 + 2; i++) p.box(-3 + i * STEP / 5, -0.05, 0.3, STEP / 5 * 0.994, 0.08, 4.6, i % 2 ? PALE : WHITE, { push: 0 });
  // a foot plate with two bolts under a square post
  const foot = (e, x, z, w = 0.3) => { p.fix(e, V(x, 0.012, z), V(w, 0.024, w)); for (const k of [-1, 1]) for (const n of [-1, 1]) p.bolt(e, V(x + k * w * 0.36, 0.024, z + n * w * 0.36), Y, 0.045); };
  let x = 0;
  // welder
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const e = p.box(x + 0.4 + a * 0.85, 0.42, b * 0.45, 0.1, 0.8, 0.1, INK); p.fix(e, V(x + 0.4 + a * 0.85, 0.012, b * 0.45), V(0.22, 0.024, 0.22)); for (const k of [-1, 1]) p.bolt(e, V(x + 0.4 + a * 0.85 + k * 0.08, 0.024, b * 0.45), Y, 0.04); } for (const b of [-0.45, 0.45]) p.box(x + 0.4, 0.25, b, 1.6, 0.06, 0.05, INK); p.box(x + 0.4, 0.88, 0, 2, 0.1, 1.1, STEEL, { f: 'plate' });
  p.beam(V(x - 0.4, 1.14, 0), V(x + 1.2, 1.14, 0), 0.4, 0.34, BLUE); p.box(x + 0.7, 1.56, 0, 0.05, 0.44, 0.56, STEEL); for (const m of [-1, 1]) p.box(x + 0.7, 1.14, m * 0.1, 0.03, 0.3, 0.13, BLUE); for (const m of [-1, 1]) { p.box(x + 0.0 + m * 0.24, 1.0, 0.36, 0.06, 0.16, 0.1, INK); p.tube(V(x + m * 0.24, 1.0, 0.36), V(x + m * 0.24, 1.0, 0.165), 0.05, STEEL); }
  p.person(x + 0.11, 0.76, Math.PI - 0.5, BLUE, { mask: true, hands: [[-0.2, 1.4, 0.5], [0.08, 1.2, 0.5]] }); p.sparks(V(x + 0.66, 1.36, 0.16), 16, 1, 2);
  p.box(x + 2.2, 0.58, -0.5, 0.62, 0.8, 0.86, DEEP); p.box(x + 2.2, 1.01, -0.5, 0.66, 0.06, 0.9, INK); p.box(x + 2.2, 0.8, -0.055, 0.46, 0.22, 0.03, WHITE); for (const k of [-0.12, 0.12]) p.tube(V(x + 2.2 + k, 0.48, -0.08), V(x + 2.2 + k, 0.48, -0.02), 0.1, INK); for (const a of [-0.26, 0.26]) for (const b of [-0.34, 0.34]) p.wheel(x + 2.2 + a, 0.1, -0.5 + b, 0.1, 0.07); p.box(x + 2.2, 0.225, -1.1, 0.5, 0.05, 0.36, INK); p.tube(V(x + 2.2, 0.25, -1.08), V(x + 2.2, 1.5, -1.08), 0.26, SKY); p.tube(V(x + 2.2, 1.5, -1.08), V(x + 2.2, 1.64, -1.08), 0.12, INK); p.box(x + 2.2, 0.9, -1.08, 0.3, 0.06, 0.3, INK);   // the bottle stands on a shelf of the trolley, strapped to it
  p.tube(V(x + 2.08, 0.45, -0.03), V(x + 1.6, 0.03, 0.7), 0.045, INK); p.tube(V(x + 1.6, 0.03, 0.7), V(x + 0.54, 0.02, 0.81), 0.035, INK);
  for (let k = 0; k < 6; k++) { p.box(x - 1.2 + k * 0.62, 1.22, -1.5 + (k % 2 ? 0.02 : -0.02), 0.66, 2.2, 0.03, k % 2 ? SKY : BLUE); for (const m of [-1, 1]) p.box(x - 1.2 + k * 0.62 + m * 0.2, 2.35, -1.5, 0.05, 0.12, 0.09, STEEL); }   // the curtain hangs on a rail between two posts
  p.tube(V(x - 1.62, 2.38, -1.5), V(x + 2.32, 2.38, -1.5), 0.06, INK); for (const a of [-1.62, 2.32]) foot(p.box(x + a, 1.22, -1.5, 0.08, 2.42, 0.08, INK), x + a, -1.5);
  // fitter
  x = STEP; for (const a of [-1.1, 1.3]) { p.cap(p.foot(p.beam(V(x + a, 0.05, -0.4), V(x + a, 3, -0.4), 0.28, 0.24, BLUE, {}, X))); }
  for (const y of [1.62, 2.82]) p.ends(p.beam(V(x - 0.96, y, -0.4), V(x + 1.16, y, -0.4), 0.28, 0.22, DEEP));
  { p.person(x + 0.86, 0.56, Math.PI, SKY, { hands: [[-0.23, 1.53, 0.5], [0.25, 1.05, 0.3]] });                                                            // the spanner turns about the lower bolt of the joint
    const at = V(x + 1.09, 1.62 - 0.076, -0.332), swing = (t) => Math.sin(t * 2.2) * 0.16; p.box(at.x, at.y, at.z, 0.03, 0.11, 0.11, STEEL, { live: (a, _, t, q) => q.copy(turn(X, swing(t))) });
    p.box(at.x, at.y, at.z + 0.24, 0.026, 0.045, 0.42, STEEL, { live: (a, _, t, q) => { const f = swing(t); a.set(at.x, at.y - Math.sin(f) * 0.24, at.z + Math.cos(f) * 0.24); q.copy(turn(X, f)); } }); }
  p.box(x - 1.6, 0.2, 1.1, 0.8, 0.36, 0.42, BLUE); p.box(x - 1.6, 0.42, 1.1, 0.84, 0.07, 0.46, INK); for (const k of [-0.2, 0.2]) p.box(x - 1.6 + k, 0.36, 1.33, 0.1, 0.12, 0.03, STEEL); for (const k of [-0.24, 0.24]) p.tube(V(x - 1.6 + k, 0.45, 1.1), V(x - 1.6 + k, 0.56, 1.1), 0.03, INK); p.tube(V(x - 1.85, 0.56, 1.1), V(x - 1.35, 0.56, 1.1), 0.045, INK);
  // locksmith at the bench grinder
  x = STEP * 2; p.box(x + 0.2, 0.92, -0.2, 2.6, 0.12, 1, STEEL); for (const a of [-1, 1.4]) p.box(x + a, 0.43, -0.2, 0.14, 0.86, 0.9, INK); p.box(x + 0.915, 0.58, -0.2, 0.83, 0.56, 0.8, DEEP);
  p.box(x - 0.35, 1.12, -0.2, 0.4, 0.3, 0.4, BLUE); p.box(x - 0.35, 1.32, -0.02, 0.5, 0.12, 0.12, INK); p.box(x - 0.35, 1.32, -0.28, 0.5, 0.12, 0.12, INK); p.tube(V(x - 0.35, 1.32, 0.04), V(x - 0.35, 1.32, 0.4), 0.05, STEEL); p.tube(V(x - 0.5, 1.32, 0.38), V(x - 0.2, 1.32, 0.38), 0.03, STEEL); for (const a of [0.7, 1.1]) p.box(x + a, 0.55, 0.21, 0.36, 0.42, 0.02, BLUE); p.bar(V(x - 0.68, 1.36, -0.15), V(x + 0.9, 1.36, -0.15), 0.14, STEEL);
  { const g = p.person(x + 0.1, 0.85, Math.PI - 0.25, DEEP, { hands: [[-0.28, 1.45, 0.6], [0.12, 1.45, 0.62]] }); const w = g.put(-0.12, 1.46, 0.84, 0.3, 0.3, 0.035, STEEL, { k: 'disc' }); w.live = (a, _, t, q) => q.multiply(turn(Z, t * 14)); g.put(-0.1, 1.5, 0.72, 0.14, 0.14, 0.32, INK); p.sparks(V(x + 0.32, 1.43, -0.1), 14, 1.2, 5); }
  for (let k = 0; k < 7; k++) p.box(x - 0.9 + k * 0.38, 2.05, -1.1, 0.08, 0.4 + hash(k) * 0.3, 0.05, k % 2 ? INK : STEEL); for (let k = 0; k < 7; k++) p.box(x - 0.9 + k * 0.38, 2.36, -1.09, 0.13, 0.06, 0.07, BLUE); p.box(x + 0.25, 2.1, -1.16, 3, 1.1, 0.06, WHITE); for (const a of [-1.15, 1.65]) foot(p.box(x + a, 1.32, -1.2, 0.08, 2.64, 0.08, INK), x + a, -1.2);
  // painter
  x = STEP * 3; for (let k = 0; k < 7; k++) { const e = p.box(x + 0.2 + (k - 3) * 0.42, 1.5, -0.7, 0.4, 2.2, 0.08, WHITE); const c = [WHITE.clone(), BLUE]; e.c = c[0]; e.live = (a, s, t) => { e.c.lerpColors(WHITE, BLUE, smooth(k / 7 - 0.05, k / 7 + 0.1, ((t * 0.12) % 1.35)) * (1 - smooth(1.2, 1.34, (t * 0.12) % 1.35))); }; }
  p.bar(V(x - 1.45, 2.75, -0.7), V(x + 1.85, 2.75, -0.7), 0.1, INK); for (const a of [-1.4, 1.8]) foot(p.box(x + a, 1.35, -0.7, 0.1, 2.7, 0.1, INK), x + a, -0.7, 0.34); for (let k = 0; k < 7; k++) for (const m of [-0.12, 0.12]) p.tube(V(x + 0.2 + (k - 3) * 0.42 + m, 2.58, -0.7), V(x + 0.2 + (k - 3) * 0.42 + m, 2.72, -0.7), 0.025, INK);   // panels on hooks
  { const from = p.items.length, g = p.person(x - 1.05, 0.95, Math.PI - 0.1, WHITE, { mask: true, hat: SKY, hands: [[-0.1, 1.4, 0.6], [0.25, 0.95, 0.15]] }); g.put(-0.1, 1.48, 0.74, 0.07, 0.1, 0.34, INK); g.put(-0.1, 1.3, 0.72, 0.12, 0.2, 0.12, BLUE);
    for (let k = 0; k < 20; k++) { const s = g.at(-0.1, 1.5, 0.95); p.box(s.x, s.y, s.z, 0.05, 0.05, 0.05, k % 2 ? BLUE : SKY, { push: 0, spray: k }); }
    for (let i = from; i < p.items.length; i++) { const e = p.items[i]; e.live = (a, s, t) => { a.x += clamp((t * 0.12) % 1.35 * 1, 0, 1) * 2.6 * (1 - smooth(1.05, 1.34, (t * 0.12) % 1.35)); if (e.spray !== undefined) { const u = (t * 2 + e.spray / 20) % 1; a.z -= u * 0.75; a.x += (hash(e.spray) - 0.5) * u * 0.7; a.y += (hash(e.spray + 3) - 0.5) * u * 1.2; if ((t * 0.12) % 1.35 > 1) s.setScalar(0.001); } }; } }
  // CNC operator
  x = STEP * 4; p.box(x + 0.3, 0.45, -0.6, 3, 0.9, 1.5, INK); p.box(x + 0.3, 2.35, -0.6, 3, 0.35, 1.5, BLUE); p.box(x + 0.3, 1.6, -1.3, 3, 1.4, 0.1, WHITE); p.box(x - 0.63, 1.5375, 0.13, 0.84, 1.275, 0.03, PALE, { f: 'glass' }); p.box(x - 0.24, 1.55, 0.16, 0.05, 0.4, 0.05, INK); for (let k = 0; k < 6; k++) p.box(x - 0.9 + k * 0.12, 0.45, 0.16, 0.06, 0.4, 0.02, BLUE); for (const a of [-1.2, 1.8]) p.box(x + a, 1.6, -0.6, 0.3, 1.2, 1.5, BLUE);
  p.box(x + 0.3, 0.97, -0.6, 2, 0.14, 0.9, STEEL, { live: (a, _, t) => { a.x += Math.sin(t * 0.9) * 0.3; } }); p.box(x + 0.3, 1.18, -0.6, 0.7, 0.28, 0.5, PALE, { live: (a, _, t) => { a.x += Math.sin(t * 0.9) * 0.3; } });
  p.box(x + 0.3, 1.95, -0.6, 0.5, 0.55, 0.5, DEEP); p.box(x + 0.3, 1.52, -0.6, 0.14, 0.42, 0.14, WHITE, { live: (a, _, t, q) => q.multiply(turn(Y, t * 16)) }); p.sparks(V(x + 0.3, 1.36, -0.5), 6, 0.5, 8);
  p.bar(V(x + 1.8, 2.1, 0.12), V(x + 1.84, 1.9, 0.5), 0.08, INK); p.box(x + 1.6, 1.65, 0.6, 0.62, 0.62, 0.08, INK, { q: turn(Y, 0.4) }); p.box(x + 1.62, 1.7, 0.65, 0.5, 0.32, 0.05, PALE, { q: turn(Y, 0.4), f: 'glass' }); for (let k = 0; k < 4; k++) p.box(x + 1.46 + k * 0.11, 1.43, 0.72 - k * 0.045, 0.06, 0.06, 0.04, k % 2 ? BLUE : WHITE, { q: turn(Y, 0.4) }); p.person(x + 1.7, 1.5, Math.PI + 0.1, BLUE, { hands: [[-0.1, 1.35, 0.6], [0.2, 1.3, 0.6]] });
  // production worker at the conveyor
  x = STEP * 5; for (const m of [-1, 1]) p.box(x + 0.2, 0.84, -0.35 + m * 0.47, 5, 0.17, 0.05, BLUE); for (const a of [-2, -0.2, 1.6, 2.4]) { for (const m of [-1, 1]) { const e = p.box(x + a, 0.38, -0.35 + m * 0.44, 0.09, 0.74, 0.07, STEEL); p.fix(e, V(x + a, 0.012, -0.35 + m * 0.44), V(0.2, 0.024, 0.16)); for (const k of [-1, 1]) p.bolt(e, V(x + a + k * 0.07, 0.024, -0.35 + m * 0.44), Y, 0.04); p.bolt(e, V(x + a, 0.82, -0.35 + m * 0.495), V(0, 0, m), 0.055); } p.box(x + a, 0.25, -0.35, 0.05, 0.06, 0.84, STEEL); } for (let k = 0; k < 30; k++) p.tube(V(x - 2.22 + k * 0.167, 0.86, -0.79), V(x - 2.22 + k * 0.167, 0.86, 0.09), 0.115, STEEL);
  // cartons: the two flaps are hinged to the walls and close under the hands of the worker
  for (let k = 0; k < 5; k++) { const ride = (t) => (t * 0.5 + k * 0.96) % 4.8, grow = (u) => Math.max(0.001, smooth(0, 0.3, u) * (1 - smooth(4.5, 4.8, u))), move = (a, s, t) => { const u = ride(t), g = grow(u); a.x += -2.2 + u; a.y = 0.92 + (a.y - 0.92) * g; a.z = -0.35 + (a.z + 0.35) * g; s.multiplyScalar(g); return u; };
    p.box(x, 1.12, -0.35, 0.52, 0.4, 0.52, [BLUE, SKY, DEEP][k % 3], { live: move }); p.box(x, 1.322, -0.35, 0.47, 0.006, 0.47, INK, { live: move });
    for (const m of [-1, 1]) p.box(x, 1.332, -0.35 + m * 0.13, 0.52, 0.016, 0.258, WHITE, { live: (a, s, t, q) => { const f = 2.1 * (1 - smooth(1.9, 2.5, ride(t))); a.y = 1.328 + Math.sin(f) * 0.129; a.z = -0.35 + m * (0.26 - Math.cos(f) * 0.129); move(a, s, t); q.copy(turn(X, m * f)); } }); }
  { const g = p.person(x + 0.1, 0.6, Math.PI, SKY, { hands: [[-0.24, 1.38, 0.6], [0.24, 1.38, 0.6]] }); } foot(p.box(x + 1.9, 1.6, -0.96, 0.12, 3.2, 0.12, INK), x + 1.9, -0.96, 0.36); p.box(x + 1.9, 3.14, -0.45, 0.3, 0.12, 1.1, BLUE); p.box(x + 1.9, 3.07, -0.35, 0.2, 0.03, 0.8, WHITE, { glow: 1 });
  return p;
}
{
  const root = document.getElementById('trades'); let stage, A;
  story(root, (at, t, dt) => { stage.draw(A, A, 1, t, dt, { view: (mid) => { mid.x = at * STEP + 0.6 + 0.5 * smooth(3, 5, at); } }); }, () => { A = places(); stage = new Stage(root.querySelector('canvas'), [A], { wide: { w: 0.3, h: 0.42, x: -0.23, y: 0 }, tall: { w: 0.5, h: 0.2, x: 0, y: -0.23 } }); });
}
