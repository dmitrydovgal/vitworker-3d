// Process outsourcing: a crowd on the first screen and a walk along six workplaces.
import { Picture, Stage, loop, story, V, X, Y, Z, mix, hash, turn, smooth, clamp, calm, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=44';

const tones = [BLUE, SKY, DEEP, BLUE, PALE];
function crowd() {
  const p = new Picture({ yaw: 0.35, pitch: 0.34, mid: V(0, 0.9, 0), radius: 6.4, push: 0 });
  for (let i = 0; i < 46; i++) {
    const r = 0.98 * Math.sqrt(i + 0.4), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r, from = p.items.length;
    p.person(x, z, 0.35 + (hash(i + 31) - 0.5) * 1.1, tones[i % 5], { hat: i % 4 === 1 ? BLUE : WHITE, mask: i % 9 === 4, hands: i % 6 === 2 ? [[-0.12, 1.05, 0.3], [0.12, 1.05, 0.3]] : undefined });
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
  for (let i = 0; i < 6 * 5 + 2; i++) p.box(-3 + i * STEP / 5, -0.05, 0.3, STEP / 5 * 0.97, 0.08, 4.6, i % 2 ? PALE : WHITE, { push: 0 });
  let x = 0;
  // welder
  for (const a of [-1, 1]) for (const b of [-1, 1]) p.box(x + 0.4 + a * 0.85, 0.42, b * 0.45, 0.1, 0.84, 0.1, INK); p.box(x + 0.4, 0.88, 0, 2, 0.1, 1.1, STEEL);
  p.beam(V(x - 0.4, 1.14, 0), V(x + 1.2, 1.14, 0), 0.4, 0.34, BLUE); p.box(x + 0.7, 1.5, 0, 0.1, 0.5, 0.6, PALE);
  p.person(x - 0.05, 0.95, Math.PI - 0.5, BLUE, { mask: true, hands: [[-0.2, 1.2, 0.5], [0.05, 1.3, 0.6]] }); p.sparks(V(x + 0.62, 1.38, 0.18), 16, 1, 2);
  p.box(x + 2.2, 0.5, -0.5, 0.7, 1, 0.9, DEEP); p.box(x + 2.2, 1.04, -0.5, 0.6, 0.08, 0.8, WHITE); p.bar(V(x + 2, 0.7, -0.05), V(x + 0.7, 0.2, 0.7), 0.05, INK);
  for (let k = 0; k < 6; k++) p.box(x - 1.2 + k * 0.62, 1.2, -1.5, 0.58, 2.3, 0.06, k % 2 ? SKY : BLUE);
  // fitter
  x = STEP; for (const a of [-1.1, 1.3]) { p.beam(V(x + a, 0, -0.4), V(x + a, 3, -0.4), 0.28, 0.24, BLUE, {}, X); p.box(x + a, 0.04, -0.4, 0.5, 0.08, 0.5, INK); }
  p.beam(V(x - 0.98, 1.62, -0.4), V(x + 1.18, 1.62, -0.4), 0.28, 0.22, DEEP); p.beam(V(x - 0.98, 2.86, -0.4), V(x + 1.18, 2.86, -0.4), 0.28, 0.22, DEEP);
  for (const b of [-0.07, 0.07]) for (const c of [-0.07, 0.07]) p.box(x + 1.05, 1.62 + b, -0.26 + c * 0.2, 0.08, 0.08, 0.1, WHITE);
  { const g = p.person(x + 0.45, 0.55, Math.PI - 0.45, SKY, { hands: [[-0.1, 1.45, 0.55], [0.25, 1.05, 0.3]] }), e = g.put(-0.1, 1.45, 0.72, 0.09, 0.62, 0.07, INK); const q0 = e.q.clone(); e.live = (a, _, t, q) => q.copy(q0).multiply(turn(Z, Math.sin(t * 2.2) * 0.7)); }
  p.box(x - 1.6, 0.25, 1.1, 0.8, 0.5, 0.45, BLUE); p.bar(V(x - 1.9, 0.62, 1.1), V(x - 1.3, 0.62, 1.1), 0.05, INK);
  // locksmith at the bench grinder
  x = STEP * 2; p.box(x + 0.2, 0.92, -0.2, 2.6, 0.12, 1, STEEL); for (const a of [-1, 1.4]) p.box(x + a, 0.43, -0.2, 0.14, 0.86, 0.9, INK); p.box(x + 0.9, 0.55, -0.2, 0.8, 0.5, 0.8, DEEP);
  p.box(x - 0.35, 1.12, -0.2, 0.4, 0.3, 0.4, BLUE); p.box(x - 0.35, 1.32, -0.02, 0.5, 0.12, 0.12, INK); p.box(x - 0.35, 1.32, -0.28, 0.5, 0.12, 0.12, INK); p.bar(V(x - 0.35, 1.4, -0.15), V(x + 0.9, 1.4, -0.15), 0.12, PALE);
  { const g = p.person(x + 0.1, 0.85, Math.PI - 0.25, DEEP, { hands: [[-0.28, 1.45, 0.6], [0.12, 1.45, 0.62]] }); const w = g.put(-0.12, 1.46, 0.84, 0.3, 0.3, 0.05, WHITE); w.live = (a, _, t, q) => q.multiply(turn(Z, t * 14)); g.put(-0.1, 1.5, 0.72, 0.14, 0.14, 0.32, INK); p.sparks(V(x + 0.32, 1.44, -0.1), 14, 1.2, 5); }
  for (let k = 0; k < 7; k++) p.box(x - 0.9 + k * 0.38, 2.05, -1.1, 0.08, 0.4 + hash(k) * 0.3, 0.05, k % 2 ? INK : BLUE); p.box(x + 0.25, 2.1, -1.16, 3, 1.1, 0.06, WHITE);
  // painter
  x = STEP * 3; for (let k = 0; k < 7; k++) { const e = p.box(x + 0.2 + (k - 3) * 0.42, 1.5, -0.7, 0.4, 2.2, 0.08, WHITE); const c = [WHITE.clone(), BLUE]; e.c = c[0]; e.live = (a, s, t) => { e.c.lerpColors(WHITE, BLUE, smooth(k / 7 - 0.05, k / 7 + 0.1, ((t * 0.12) % 1.35)) * (1 - smooth(1.2, 1.34, (t * 0.12) % 1.35))); }; }
  p.bar(V(x - 1.4, 2.75, -0.7), V(x + 1.8, 2.75, -0.7), 0.1, INK); for (const a of [-1.4, 1.8]) p.bar(V(x + a, 0, -0.7), V(x + a, 2.75, -0.7), 0.1, INK);
  { const from = p.items.length, g = p.person(x - 1.05, 0.95, Math.PI - 0.1, WHITE, { mask: true, hat: SKY, hands: [[-0.1, 1.4, 0.6], [0.25, 0.95, 0.15]] }); g.put(-0.1, 1.48, 0.74, 0.07, 0.1, 0.34, INK); g.put(-0.1, 1.3, 0.72, 0.12, 0.2, 0.12, BLUE);
    for (let k = 0; k < 20; k++) { const s = g.at(-0.1, 1.5, 0.95); p.box(s.x, s.y, s.z, 0.05, 0.05, 0.05, k % 2 ? BLUE : SKY, { push: 0, spray: k }); }
    for (let i = from; i < p.items.length; i++) { const e = p.items[i]; e.live = (a, s, t) => { a.x += clamp((t * 0.12) % 1.35 * 1, 0, 1) * 2.6 * (1 - smooth(1.05, 1.34, (t * 0.12) % 1.35)); if (e.spray !== undefined) { const u = (t * 2 + e.spray / 20) % 1; a.z -= u * 0.75; a.x += (hash(e.spray) - 0.5) * u * 0.7; a.y += (hash(e.spray + 3) - 0.5) * u * 1.2; if ((t * 0.12) % 1.35 > 1) s.setScalar(0.001); } }; } }
  // CNC operator
  x = STEP * 4; p.box(x + 0.3, 0.45, -0.6, 3, 0.9, 1.5, INK); p.box(x + 0.3, 2.35, -0.6, 3, 0.35, 1.5, BLUE); p.box(x + 0.3, 1.6, -1.3, 3, 1.4, 0.1, WHITE); for (const a of [-1.2, 1.8]) p.box(x + a, 1.6, -0.6, 0.3, 1.2, 1.5, BLUE);
  p.box(x + 0.3, 1, -0.6, 2, 0.14, 0.9, STEEL, { live: (a, _, t) => { a.x += Math.sin(t * 0.9) * 0.3; } }); p.box(x + 0.3, 1.2, -0.6, 0.7, 0.28, 0.5, PALE, { live: (a, _, t) => { a.x += Math.sin(t * 0.9) * 0.3; } });
  p.box(x + 0.3, 1.95, -0.6, 0.5, 0.55, 0.5, DEEP); p.box(x + 0.3, 1.52, -0.6, 0.14, 0.42, 0.14, WHITE, { live: (a, _, t, q) => q.multiply(turn(Y, t * 16)) }); p.sparks(V(x + 0.3, 1.36, -0.5), 6, 0.5, 8);
  p.bar(V(x + 1.8, 2.1, 0.2), V(x + 1.9, 1.9, 0.55), 0.08, INK); p.box(x + 1.6, 1.65, 0.6, 0.62, 0.62, 0.08, INK, { q: turn(Y, 0.4) }); p.box(x + 1.62, 1.7, 0.65, 0.5, 0.36, 0.05, SKY, { q: turn(Y, 0.4) }); p.person(x + 1.7, 1.5, Math.PI + 0.1, BLUE, { hands: [[-0.1, 1.35, 0.6], [0.2, 1.3, 0.6]] });
  // production worker at the conveyor
  x = STEP * 5; p.box(x + 0.2, 0.8, -0.35, 5, 0.14, 0.95, INK); for (const a of [-2, -0.2, 1.6, 2.4]) p.box(x + a, 0.36, -0.35, 0.12, 0.74, 0.8, STEEL); for (let k = 0; k < 16; k++) p.box(x - 2.2 + k * 0.32, 0.89, -0.35, 0.24, 0.05, 0.84, k % 2 ? PALE : WHITE);
  for (let k = 0; k < 5; k++) for (const top of [0, 1]) p.box(x, 1.12 + top * 0.24, -0.35, top ? 0.56 : 0.52, top ? 0.06 : 0.4, top ? 0.56 : 0.52, top ? WHITE : [BLUE, SKY, DEEP][k % 3], { live: (a, s, t) => { const u = ((t * 0.5 + k * 0.96) % 4.8); a.x += -2.2 + u; const g = smooth(0, 0.3, u) * (1 - smooth(4.5, 4.8, u)); s.multiplyScalar(Math.max(0.001, g)); if (top) { const on = smooth(2, 2.4, u); a.y += (1 - on) * 0.5; if (u < 1.7) s.setScalar(0.001); } } });
  { const g = p.person(x + 0.1, 0.6, Math.PI, SKY, { hands: [[-0.24, 1.38, 0.6], [0.24, 1.38, 0.6]] }); } p.box(x + 1.9, 2.2, -0.9, 0.12, 2, 0.12, INK); p.box(x + 1.9, 3.1, -0.4, 0.3, 0.2, 1, BLUE);
  return p;
}
{
  const root = document.getElementById('trades'); let stage, A;
  story(root, (at, t, dt) => { stage.draw(A, A, 1, t, dt, { view: (mid) => { mid.x = at * STEP + 0.6 + 0.5 * smooth(3, 5, at); } }); }, () => { A = places(); stage = new Stage(root.querySelector('canvas'), [A], { wide: { w: 0.3, h: 0.42, x: -0.23, y: 0 }, tall: { w: 0.5, h: 0.2, x: 0, y: -0.23 } }); });
}
