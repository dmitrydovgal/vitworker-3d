// Career: people climb a staircase of steel beams; every offer has its own giant tool.
import { Picture, Stage, loop, picker, V, hash, smooth, calm, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=59';
import { TOOLS } from './jobs.js?v=59';

const N = 8, DX = 1.35, DY = 0.62;
function stairs() {
  const p = new Picture({ yaw: -0.42, pitch: 0.2, mid: V(0, 2.9, 0), radius: 5.6, push: 0.35 }), x0 = -(N - 1) / 2 * DX;
  for (let i = 0; i < N; i++) {
    const x = x0 + i * DX, y = (i + 1) * DY, e = p.box(x, y - 0.05, 0, DX * 0.97, 0.1, 2.7, i % 2 ? WHITE : PALE); for (const z of [-1.05, 1.05]) p.column(x, z, y - 0.38, 0.32, 0.28, i % 2 ? BLUE : DEEP);
    p.tips(p.beam(V(x, y - 0.24, -1.28), V(x, y - 0.24, 1.28), 0.28, 0.24, i % 2 ? SKY : BLUE), [-1, 1], 0.03, 0, false); for (const a of [-1, 1]) for (const z of [-0.85, 0.85]) p.bolt(e, V(x + a * 0.5, y, z), V(0, 1, 0), 0.07);
    for (const m of [-1, 1]) { const q = p.bar(V(x, y, m * 1.27), V(x, y + 1.02, m * 1.27), 0.06, STEEL); p.fix(q, V(x, y + 0.012, m * 1.26), V(0.2, 0.024, 0.14)); for (const a of [-1, 1]) p.bolt(q, V(x + a * 0.07, y + 0.024, m * 1.26), V(0, 1, 0), 0.05); }
  }
  for (const m of [-1, 1]) for (const [h, d, c] of [[1.05, 0.09, INK], [0.55, 0.045, SKY]]) { const g = h > 1 ? 0.25 : 0; p.tube(V(x0 - g, DY + h - g * DY / DX, m * 1.27), V(x0 + (N - 1) * DX + g, N * DY + h + g * DY / DX, m * 1.27), d, c); }
  for (const i of [3, 5]) for (const z of [-1.05, 1.05]) { const x = x0 + i * DX, h = (i + 1) * DY - 0.42; p.cross(V(x + 0.16, 0.05, z), V(x + DX - 0.16, h, z), V(x + DX - 0.16, 0.05, z), V(x + 0.16, h, z), 0.08, SKY, V(0, 0, 1)); }
  const tone = [SKY, BLUE, WHITE, DEEP, PALE], M = 9;
  for (let k = 0; k < M; k++) {
    const from = p.items.length, z = (hash(k + 3) - 0.5) * 1.3; p.person(0, z, Math.PI / 2, tone[k % 5], { hat: k % 3 === 1 ? BLUE : WHITE, mask: k % 4 === 2, torch: false, hands: k % 3 === 0 ? [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]] : undefined });
    if (k % 3 === 0) p.box(0.42, 1.12, z, 0.3, 0.26, 0.5, STEEL);
    for (const e of p.items.slice(from)) { e.push = 0; e.live = (a, s, t) => { const u = (t * 0.42 + k * (N + 1) / M) % (N + 1), i = Math.floor(u), f = smooth(0.55, 1, u - i), at = i - 1 + f; a.x += x0 + at * DX; a.y += Math.max(0, (at + 1) * DY) + Math.sin(f * Math.PI) * 0.3; const g = smooth(0.1, 0.7, u) * (1 - smooth(N + 0.2, N + 0.6, u)); s.multiplyScalar(Math.max(0.0001, g)); if (g < 1) a.y -= (1 - g) * 0.2; }; }
  }
  return p;
}
{
  const root = document.getElementById('career-hero'); let stage, A, B, m = calm ? 1 : 0;
  loop(root, (t, dt) => { m = Math.min(1, m + dt / 2.6); stage.draw(A, B, m, t, dt, { spread: 0.6, fly: 0 }); }, () => {
    B = stairs(); A = new Picture({ yaw: -0.9, pitch: 0.34, mid: B.mid, radius: 6.6 }); B.items.forEach((e) => A.items.push({ ...e, live: null, p: e.p.clone().add(V(0, -5, 0)), s: e.s.clone().multiplyScalar(e.push === 0 ? 0.001 : 1) }));
    stage = new Stage(root.querySelector('canvas'), [A, B], { wide: { w: 0.32, h: 0.4, x: 0.14, y: -0.12 }, tall: { w: 0.5, h: 0.3, x: 0, y: -0.15 } });
  });
}
const root = document.getElementById('range'), names = [...root.querySelectorAll('[role=tab]')];
// a mouse click on a name that is already open goes to the offer (the pointer has opened it by then)
if (matchMedia('(hover: hover)').matches) names.forEach((n) => n.addEventListener('click', (e) => { if (e.detail) location.href = n.dataset.href; }));
picker(root, names.map((n) => TOOLS[n.dataset.job]()), { night: 1, wide: { w: 0.26, h: 0.42, x: 0.22, y: 0 }, tall: { w: 0.46, h: 0.23, x: 0, y: -0.23 } });
