// Steel structures: a frame on the first screen, the way of a structure from drawing to assembly, seven kinds of work.
import { THREE, Picture, Stage, loop, story, picker, V, X, Y, Z, mix, hash, turn, smooth, clamp, calm, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE, PLATE } from './boxes.js?v=59';

/* ---------- frames, stairs, railings ---------- */
// columns and beams of a skeleton: beams stop at the columns and are bolted to them through end plates
function rack(p, x0, z0, xs, zs, ys, o = {}) {
  const top = ys[ys.length - 1], col = o.color || BLUE, c = o.beam || DEEP;
  for (const x of xs) for (const z of zs) p.cap(p.foot(p.beam(V(x0 + x, 0.05, z0 + z), V(x0 + x, top + 0.02, z0 + z), 0.3, 0.26, col, {}, X)));
  for (const y of ys) {
    for (const z of zs) for (let i = 1; i < xs.length; i++) p.ends(p.beam(V(x0 + xs[i - 1] + 0.15, y - 0.14, z0 + z), V(x0 + xs[i] - 0.15, y - 0.14, z0 + z), 0.26, 0.2, c));
    for (const x of xs) for (let i = 1; i < zs.length; i++) {
      const g = p.ends(p.beam(V(x0 + x, y - 0.14, z0 + zs[i - 1] + 0.13), V(x0 + x, y - 0.14, z0 + zs[i] - 0.13), 0.26, 0.2, c));
      for (const e of [-1, 1]) for (const h of [-0.13, 0.13]) p.fix(g, V(x0 + x, y - 0.14 + h, z0 + (e < 0 ? zs[i - 1] + 0.07 : zs[i] - 0.07)), V(0.23, 0.02, 0.11), col);   // stiffeners inside the column
    }
  }
}
// floor joists between the flanges of two beams that run along x (z0 and z1), bolted to plates on their webs
function joists(p, xs, z0, z1, y, c = SKY) { for (const x of xs) { const e = p.beam(V(x, y - 0.11, z0 + 0.012), V(x, y - 0.11, z1 - 0.012), 0.2, 0.14, c); for (const [z, m] of [[z0, -1], [z1, 1]]) { p.fix(e, V(x + 0.022, y - 0.11, z - m * 0.039), V(0.018, 0.14, 0.242)); for (const k of [-0.035, 0.035]) p.bolt(e, V(x + 0.031, y - 0.11 + k, z - m * 0.1), X, 0.045); } } }
function deck(p, x0, x1, z0, z1, y, n = 5) {                    // gratings with a rim, clipped to the beams
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * w, g = p.box(x, y, (z0 + z1) / 2, w * 0.985, 0.05, z1 - z0, i % 2 ? PALE : WHITE, { f: 'grate' });
    for (const m of [-1, 1]) { p.fix(g, V(x + m * w * 0.475, y, (z0 + z1) / 2), V(0.03, 0.07, z1 - z0), STEEL); p.fix(g, V(x, y, m > 0 ? z1 - 0.015 : z0 + 0.015), V(w * 0.97, 0.07, 0.03), STEEL); p.bolt(g, V(x, y + 0.025, m > 0 ? z1 - 0.055 : z0 + 0.055), Y, 0.05); }
  }
}
// posts on foot plates, a round handrail, two round rails and a kick plate; a and b lie on the steel the posts stand on
function rail(p, a, b, n = 5, slope = Math.abs(a.y - b.y) > 0.1) {
  const way = b.clone().sub(a).normalize(), flat = way.clone().setY(0).normalize(), side = V(-flat.z, 0, flat.x);
  for (let i = 0; i <= n; i++) {
    const q = a.clone().lerp(b, i / n), e = p.bar(q, q.clone().add(V(0, 1.06, 0)), 0.06, STEEL, {}, 0.05);
    if (slope) { for (const k of [-0.06, 0.06]) p.bolt(e, q.clone().addScaledVector(side, 0.035).add(V(0, k, 0)), side, 0.05); continue; }
    p.fix(e, q.clone().add(V(0, 0.012, 0)), V(0.18, 0.024, 0.13), STEEL, new THREE.Quaternion().setFromUnitVectors(X, flat));
    for (const k of [-1, 1]) p.bolt(e, q.clone().addScaledVector(flat, k * 0.065).add(V(0, 0.024, 0)), Y, 0.05);
  }
  const up = (h) => [a.clone().addScaledVector(way, -0.04).add(V(0, h, 0)), b.clone().addScaledVector(way, 0.04).add(V(0, h, 0))];
  p.tube(...up(1.09), 0.075, INK); p.tube(...up(0.72), 0.04, SKY); p.tube(...up(0.4), 0.04, SKY);
  if (!slope) p.bar(...up(0.12).map((v) => v.addScaledVector(side, 0.035)), 0.02, STEEL, {}, 0.14);
}
const flight = (p, x, z, y0, y1, w, run, dir = 1) => p.stair(V(x, y0, z), V(x, y1, z + dir * run), w, Math.round((y1 - y0) / 0.22));   // stairs climbing along z
const lift = (p) => { for (const e of p.items) e.late = Math.min(1, e.p.y / 8 * 0.7 + hash(e.p.x * 3 + e.p.z) * 0.3); return p; };

/* ---------- first screen ---------- */
function tower() {
  const p = new Picture({ yaw: 0.72, pitch: 0.2, mid: V(0.3, 3.7, 0), radius: 5.8, push: 0.9 }), f1 = 2.4, f2 = 4.8;
  rack(p, 0, 0, [-3.4, 0, 3.4], [-2, 2], [f1, f2, 7.2]);
  joists(p, [-2.27, -1.13, 1.13, 2.27], -1.9, 1.9, f1); joists(p, [-2.27, -1.13], -1.9, 1.9, f2);
  for (const y of [f1, f2]) { deck(p, -3.24, -0.16, -1.93, 1.93, y + 0.015, 4); p.box(y > f1 ? -0.08 : 0, y + 0.015, 0, y > f1 ? 0.15 : 0.31, 0.05, 3.72, STEEL); } deck(p, 0.16, 3.24, -1.93, 1.93, f1 + 0.015, 4);
  const g1 = f1 - 0.01, g2 = f2 - 0.01;                          // railings stand on the beams, from column to column
  rail(p, V(-3.1, g1, 2), V(-0.3, g1, 2), 3); rail(p, V(0.3, g1, 2), V(0.92, g1, 2), 1); rail(p, V(2.28, g1, 2), V(3.1, g1, 2), 1); rail(p, V(-3.4, g1, -1.7), V(-3.4, g1, 1.7), 3); rail(p, V(3.1, g1, -2), V(0.3, g1, -2), 3); rail(p, V(-0.3, g1, -2), V(-3.1, g1, -2), 3);
  rail(p, V(-3.1, g2, 2), V(-0.3, g2, 2), 3); rail(p, V(0, g2, 1.7), V(0, g2, -1.7), 3); rail(p, V(-3.4, g2, -1.7), V(-3.4, g2, 1.7), 3); rail(p, V(-0.3, g2, -2), V(-3.1, g2, -2), 3);
  rail(p, V(3.15, f1 + 0.04, 1.75), V(3.15, f1 + 0.04, -1.75), 3);
  for (const [a, b] of [[0.05, f1 - 0.27], [f1 - 0.01, f2 - 0.27]]) p.cross(V(3.4, a, -1.87), V(3.4, b, 1.87), V(3.4, a, 1.87), V(3.4, b, -1.87), 0.09, SKY, X, { du: 0.106 });
  p.cross(V(-3.25, 0.05, -2), V(-0.15, f1 - 0.27, -2), V(-0.15, 0.05, -2), V(-3.25, f1 - 0.27, -2), 0.09, SKY, V(0, 0, -1));
  flight(p, 1.6, 6.2, 0, f1 + 0.03, 1.2, 4.08, -1);
  const r = V(0, f1 + 0.04, 0);
  const a = p.person(-1.6, 0.9, 0.5, BLUE, { y: r.y, hands: [[-0.15, 1.14, 0.36], [0.17, 1.12, 0.36]] }); a.put(0.01, 1.15, 0.36, 0.3, 0.02, 0.4, WHITE);
  p.person(-2.4, 0.6, 0.9, SKY, { y: f2 + 0.04, hands: [[-0.27, 0.8, 0.06], [0.44, 1.5, 0.32]] }); p.person(3.4, 5, -0.7, DEEP); p.person(2.5, -0.6, 1.2, WHITE, { y: r.y, hat: BLUE });
  return lift(p);
}
const scatter = (from) => {                                     // the same parts thrown wide, the picture is built out of them
  const p = new Picture({ yaw: from.yaw + 0.7, pitch: from.pitch + 0.1, mid: from.mid, radius: from.radius, push: 0 });
  from.items.forEach((e, i) => e.solo || p.items.push({ ...e, live: null, p: e.p.clone().add(V((hash(i) - 0.5) * 22, 3 + hash(i + 9) * 9, (hash(i + 5) - 0.5) * 18)), q: turn(V(hash(i + 1) - 0.5, hash(i + 2), hash(i + 3) - 0.5).normalize(), hash(i + 4) * 3) }));
  return p;
};
export function hero(id, make, options) {
  const root = document.getElementById(id); let stage, A, B, m = calm ? 1 : 0;
  loop(root, (t, dt) => { m = Math.min(1, m + dt / 2.4); stage.draw(A, B, m, t, dt, { spread: 0.55, fly: 0 }); }, () => { B = make(); A = scatter(B); stage = new Stage(root.querySelector('canvas'), [A, B], options); });
}

/* ---------- from drawing to assembly: the same members in six places ---------- */
// columns, rafters, purlins and girts in the order in which `portals` makes them, so that each of them stays itself from place to place
const H = 3, EAVE = 3.2, RIDGE = 4.4, BAY = 3, AT = [-4.5, -1.5, 1.5, 4.5], HALL = { w: H * 2, h: EAVE, rise: RIDGE - EAVE, s: 0.34, b: 0.28, lay: [0.09, 0.5, 0.93], girts: [0.3, 1.7, 3.15], plain: true }, LEN = [3.4, 3.1], ROW = 12;
const standing = (p, big, thin) => p.portals({ ...HALL, at: AT, col: big, raf: big, pur: thin });
const roofed = (h, m, f) => { for (let k = 0; k < 3; k++) h.roof(m, -0.12 + k * 0.368, -0.12 + (k + 1) * 0.368 - 0.004, AT[f] + BAY / 2, BAY - 0.04, k === 1 ? SKY : PALE); };
const walled = (h, m, f, k) => h.wall(m, k ? 1.705 : 0.07, k ? 3.36 : 1.695, AT[f] + BAY / 2, BAY - 0.04, k ? BLUE : WHITE);
function lying(p, big, thin, at, from = 0) {                     // stacks: at(i, length) gives both ends
  for (let i = from; i < 16; i++) p.tips(p.beam(...at(i, LEN[i % 2]), 0.34, 0.28, big), [-1, 1], 0.035, 0.012);
  for (let i = 0; i < 36; i++) { const a = at(16 + i, 3, i); p.bar(a[0], a[1], 0.09, thin, {}, 0.15); }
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
  lying(p, STEEL, SKY, (i, l, n) => { const [x, y, z] = i < 16 ? [-2.6 + (i % 4) * 0.42, 0.416 + (i >> 2) * 0.353, l / 2] : [0.1 + (n % ROW) * 0.16, 0.315 + Math.floor(n / ROW) * 0.15, l / 2]; return [V(x, y, -z), V(x, y, z)]; });
  for (const z of [-1.1, 1.1]) { p.box(-1.95, 0.12, z, 2, 0.24, 0.2, INK); p.box(0.98, 0.12, z, 2.1, 0.24, 0.2, INK); }
  for (let i = 0; i < 7; i++) p.box(3.5 + hash(i) * 0.08, 0.275 + i * 0.071, 0, 1.7, 0.07, 3.2, i % 2 ? PALE : STEEL);
  for (const z of [-1, 1]) p.box(3.5, 0.12, z, 1.9, 0.24, 0.2, INK);
  p.person(-0.5, 2.7, 0.3, BLUE, { hands: [[-0.2, 1.1, 0.35], [0.2, 1.1, 0.35]] }).put(0, 1.12, 0.38, 0.4, 0.03, 0.3, WHITE);
  return p;
}
function welding() {                                            // in the shop: one frame lies on trestles, the beams of the others wait on timbers
  const p = new Picture({ ...VIEW, yaw: 0.5, pitch: 0.34, mid: V(0, 0.8, 0), radius: 4.9 }), y = 0.95, front = 3.1;
  p.portals({ ...HALL, at: [0], col: STEEL, raf: STEEL }); p.move([0, 0], turn(X, -Math.PI / 2), V(0, y, front));
  lying(p, STEEL, SKY, (i, l, n) => { const c = i - 4; if (i < 16) { const h = 0.416 + (c >> 2) * 0.353, z = -3.5 - (c % 4) * 0.42; return [V(-l / 2, h, z), V(l / 2, h, z)]; } const x = -5.3 + (n % 6) * 0.16, h = 0.315 + Math.floor(n / 6) * 0.15; return [V(x, h, -1.6), V(x, h, 1.4)]; }, 4);
  for (const x of [-1.1, 1.1]) p.box(x, 0.12, -4.13, 0.2, 0.24, 1.7, INK); for (const z of [-1.1, 0.9]) p.box(-4.9, 0.12, z, 1.1, 0.24, 0.2, INK);
  for (const m of [-1, 1]) { p.trestle(m * 1.4, front - 3.84, y - 0.14, 0.9); for (const z of [2.4, 0.85]) { const mark = p.mark; p.trestle(0, 0, y - 0.14, 0.9); p.move(mark, turn(Y, Math.PI / 2), V(m * H, 0, z)); } }
  const at = [[-3, 3.95, Math.PI, BLUE, V(-3, 1.13, 3.16)], [2.05, 1.35, 2.5, SKY, V(2.55, 1.1, 0.68)], [0.1, -2.15, 0, BLUE, V(0.02, 1.12, -1.42)]];
  at.forEach(([x, z, f, c, s], i) => { p.person(x, z, f, c, { mask: true, hands: [[-0.12, 1.24, 0.5], [0.16, 1.16, 0.46]] }); p.sparks(s, 9, 0.9, i * 3); });
  p.box(0.2, 0.62, 1.7, 0.62, 0.86, 0.9, DEEP); p.box(0.2, 1.08, 1.7, 0.66, 0.06, 0.94, INK); p.box(0.2, 0.85, 2.16, 0.44, 0.24, 0.03, WHITE); for (const x of [0.08, 0.32]) p.tube(V(x, 0.5, 2.15), V(x, 0.5, 2.2), 0.09, INK); for (const a of [-0.28, 0.28]) for (const b of [-0.35, 0.35]) p.wheel(0.2 + a, 0.1, 1.7 + b, 0.1, 0.07);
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
  const p = new Picture({ yaw: 0.5, pitch: 0.24, mid: V(2.4, 1.6, 0), radius: 7.8 }), y0 = 1.06, y1 = y0 + 0.706;   // deck timbers, top of the beams
  lying(p, BLUE, WHITE, (i, l, n) => {
    if (i < 16) { const x = -2.4 + (i >> 3) * 3.7, y = y0 + 0.176 + ((i >> 2) % 2) * 0.353, z = ((i % 4) - 1.5) * 0.46; return [V(x - l / 2, y, z), V(x + l / 2, y, z)]; }
    const y = y1 + 0.125 + Math.floor(n / ROW) * 0.15, z = ((n % ROW) - 5.5) * 0.15; return [V(-1.9, y, z), V(1.1, y, z)];
  });
  p.trailer(0, 0, 9.4);
  for (const x of [-3.6, -1.6, 0.2, 2.2]) p.box(x, 1.03, 0, 0.12, 0.06, 2, INK); for (const x of [-1.6, 0.6]) p.box(x, y1 + 0.025, 0, 0.12, 0.05, 1.8, INK);
  // straps from the lashing rings of the trailer over the load
  for (const x of [-2.5, -1, 0.5, 2]) { const y = Math.abs(x) < 1.5 ? y1 + 0.5 : y1; p.box(x, y + 0.012, 0, 0.12, 0.024, 1.86, INK); for (const m of [-1, 1]) p.bar(V(x, y + 0.02, m * 0.925), V(x, 0.92, m * 1.27), 0.024, INK, {}, 0.12, X); }
  for (const x of [-4.3, 3.4]) for (const z of [-0.7, 0.7]) p.box(x, 1.12, z, 0.24, 0.24, 0.34, WHITE);
  p.person(-2.2, 2.4, 2.9, BLUE, { hands: [[-0.2, 1.4, 0.4], [0.2, 1.4, 0.4]] });
  return p;
}
function ready() {
  const p = new Picture({ ...VIEW, yaw: 0.7, mid: V(2.6, 3, 0), radius: 8 }), h = standing(p, BLUE, STEEL), s = Math.atan2(RIDGE - EAVE, H);
  for (let f = 0; f < 2; f++) for (const m of [-1, 1]) roofed(h, m, f);
  for (let f = 0; f < 2; f++) for (const m of [-1, 1]) for (let k = 0; k < 2; k++) walled(h, m, f, k);
  const eye = p.crane(7.2, 1.5, V(1.4, 7.6, 3), V(1.4, 6.2, 3));
  p.box(1.4, 4.75, 3, 2.9, 0.06, 2.8, PALE, { q: turn(Z, -s), f: 'profile' });
  for (const m of [-1, 1]) for (const n of [-1, 1]) { const c = V(1.4 + m * 1.2, 4.8 - m * 0.48, 3 + n * 1.1); p.tube(eye, c, 0.028, INK); p.add(c, V(0.16, 0.05, 0.1), INK, turn(Z, -s)); }
  p.person(-0.4, 5.6, 0.4, BLUE, { hands: [[-0.3, 0.82, 0.05], [0.5, 1.9, 0.1]] }); p.person(-1.6, 1.2, 2, SKY);
  return p;
}

/* ---------- seven kinds of work ---------- */
function light() {
  const p = new Picture({ yaw: 0.6, pitch: 0.2, mid: V(0, 1.5, 0), radius: 3 });
  const post = {}; for (const m of [-1, 1]) { const e = post[m] = p.bar(V(-1.96, 0.04, -0.05 + m * 0.26), V(-0.86, 3.12, -0.05 + m * 0.26), 0.05, BLUE, {}, 0.1); p.fix(e, V(-1.96, 0.03, -0.05 + m * 0.26), V(0.2, 0.06, 0.1), INK); }   // leans on the edge of the top shelf
  for (let k = 0; k < 10; k++) { const u = (k + 0.7) / 10.4, y = mix(0.04, 3.12, u), x = mix(-1.96, -0.86, u); p.tube(V(x, y, -0.29), V(x, y, 0.19), 0.05, STEEL); for (const m of [-1, 1]) p.bolt(post[m], V(x, y, -0.05 + m * 0.285), V(0, 0, m), 0.045); }
  for (const x of [-1, 0.9]) for (const z of [-0.5, 0.4]) {
    const e = p.bar(V(x, 0.03, z), V(x, 2.5, z), 0.08, BLUE), f = z > 0 ? 1 : -1; p.fix(e, V(x, 0.015, z), V(0.18, 0.03, 0.18)); for (const k of [-1, 1]) p.bolt(e, V(x + k * 0.065, 0.03, z + f * 0.06), Y, 0.04);
    for (let s = 0; s < 4; s++) p.bolt(e, V(x, 0.2 + s * 0.7, z + f * 0.055), V(0, 0, f), 0.05);
  }
  for (let s = 0; s < 4; s++) { p.box(-0.05, 0.27 + s * 0.7, -0.05, 1.98, 0.03, 0.8, s % 2 ? PALE : WHITE); for (const z of [-0.45, 0.35]) p.box(-0.05, 0.2 + s * 0.7, z + 0.0, 1.82, 0.12, 0.04, DEEP); }
  for (let i = 0; i < 9; i++) { const x = -0.6 + (i % 3) * 0.55, y = 0.285 + Math.floor(i / 3) * 0.7, c = [STEEL, DEEP, SKY][(i * 5) % 3]; p.box(x, y + 0.17, -0.05, 0.42, 0.34, 0.5, c); p.box(x, y + 0.345, -0.05, 0.45, 0.03, 0.53, INK); p.box(x, y + 0.2, 0.205, 0.18, 0.1, 0.015, WHITE); }
  rail(p, V(1.6, 0, 0.6), V(3.3, 0, 0.6), 4); p.person(0.3, 1.5, 0.4, BLUE);
  return p;
}
function skeleton() { const p = new Picture({ yaw: 0.7, pitch: 0.24, mid: V(0, 2.6, 0), radius: 4.6 }); rack(p, 0, 0, [-3, 0, 3], [-1.6, 1.6], [2.6, 5.2]); p.cross(V(-2.85, 0.05, 1.6), V(-0.15, 2.33, 1.6), V(-0.15, 0.05, 1.6), V(-2.85, 2.33, 1.6), 0.08, SKY, Z); p.cross(V(0.15, 2.59, 1.6), V(2.85, 4.93, 1.6), V(2.85, 2.59, 1.6), V(0.15, 4.93, 1.6), 0.08, SKY, Z); joists(p, [-2, -1, 1, 2], -1.5, 1.5, 2.6); joists(p, [-2, -1, 1, 2], -1.5, 1.5, 5.2); p.person(4, 2.4, -0.6, DEEP); return lift(p); }
function stairs() {
  const p = new Picture({ yaw: 0.95, pitch: 0.2, mid: V(0, 2.4, 0.9), radius: 4.2 });
  flight(p, 0.78, 3.2, 0, 2.1, 1.1, 3.5, -1); p.landing(0, 2.1, -1.05, 2.8, 1.5, { rails: ['x+', 'x-', 'z-'] });
  flight(p, -0.78, -0.65, 2.1, 4.1, 1.1, 3.2, 1); p.landing(-0.78, 4.1, 3.2, 1.3, 1.3, { rails: ['x+', 'x-', 'z+'] });
  p.person(0.5, -1.05, 0.3, SKY, { y: 2.1, hands: [[-0.27, 0.8, 0.06], [0.42, 1.05, 0.3]] });
  return lift(p);
}
function industrial() {                                         // a tank with a walkway
  const p = new Picture({ yaw: 0.55, pitch: 0.22, mid: V(0.3, 2.4, 0), radius: 4.4 }), n = 20, R = 1.7;
  for (let r = 0; r < 4; r++) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.box(Math.cos(a) * R, 1.55 + r * 0.85, Math.sin(a) * R, 2 * R * Math.PI / n * 1.02, 0.82, 0.08, r === 1 ? BLUE : r % 2 ? PALE : STEEL, { q: turn(Y, Math.PI / 2 - a) }); if (r) p.box(Math.cos(a) * (R + 0.06), 1.125 + r * 0.85, Math.sin(a) * (R + 0.06), 2 * (R + 0.1) * Math.PI / n, 0.07, 0.1, INK, { q: turn(Y, Math.PI / 2 - a) }); if (r) p.bolt(p.items[p.items.length - 1], V(Math.cos(a) * (R + 0.06), 1.16 + r * 0.85, Math.sin(a) * (R + 0.06)), Y, 0.055); }
  p.drum(0, 1.15, 0, R - 0.03, 0.04, STEEL); p.drum(0, 4.54, 0, R + 0.08, 0.06, STEEL); const half = Math.tan(Math.PI / n), edge = (i, r, y) => V(Math.cos((i + 0.5) / n * Math.PI * 2) * r / Math.cos(Math.PI / n), y, Math.sin((i + 0.5) / n * Math.PI * 2) * r / Math.cos(Math.PI / n));
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.quad([[-1.76 * half, 1.76], [-2.62 * half + 0.004, 2.62], [2.62 * half - 0.004, 2.62], [1.76 * half, 1.76]], 0.05, i % 2 ? PALE : WHITE, { at: V(0, 3.35, 0), f: 'grate', q: turn(Y, Math.PI / 2 - a).multiply(turn(X, Math.PI / 2)) }); p.bar(edge(i - 1, 2.52, 3.3), edge(i, 2.52, 3.3), 0.05, BLUE); if (i % 2) { p.box(Math.cos(a) * 2.58, 3.85, Math.sin(a) * 2.58, 0.05, 1, 0.05, STEEL); p.bar(V(Math.cos(a) * 1.76, 2.75, Math.sin(a) * 1.76), V(Math.cos(a) * 2.5, 3.27, Math.sin(a) * 2.5), 0.06, BLUE); p.bar(V(Math.cos(a) * 1.72, 3.29, Math.sin(a) * 1.72), V(Math.cos(a) * 2.6, 3.29, Math.sin(a) * 2.6), 0.07, BLUE); } if (i) { p.bar(edge(i - 1, 2.58, 3.85), edge(i, 2.58, 3.85), 0.04, SKY); p.bar(edge(i - 1, 2.58, 4.35), edge(i, 2.58, 4.35), 0.07, INK); } }
  for (const m of [-1, 1]) { for (const y of [3.85, 4.35]) p.bar(edge(m > 0 ? 0 : -1, 2.58, y), V(2.72, y, m * 0.28), 0.04, y > 4 ? INK : SKY); p.bar(V(2.5, 3.3, m * 0.28), V(2.72, 3.3, m * 0.28), 0.05, BLUE); }   // the railing is open at the ladder and tied to it
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; p.cap(p.foot(p.beam(V(Math.cos(a) * 1.55, 0.05, Math.sin(a) * 1.55), V(Math.cos(a) * 1.55, 1.11, Math.sin(a) * 1.55), 0.22, 0.2, DEEP, {}, X))); }
  p.box(0, 4.72, 0, 1.1, 0.3, 1.1, INK); p.box(0, 5.1, 0, 0.5, 0.6, 0.5, BLUE);
  for (const m of [-1, 1]) { const e = p.bar(V(2.72, 0.03, m * 0.28), V(2.72, 4.4, m * 0.28), 0.03, BLUE, {}, 0.08); p.fix(e, V(2.72, 0.015, m * 0.28), V(0.2, 0.03, 0.14)); p.bolt(e, V(2.79, 0.03, m * 0.28), Y, 0.05); for (const y of [1.2, 2.4]) p.bar(V(1.74, y, m * 0.28), V(2.7, y, m * 0.28), 0.05, INK); for (let k = 0; k < 13; k++) p.bolt(e, V(2.72, 0.3 + k * 0.32, m * 0.295), V(0, 0, m), 0.045); } for (let k = 0; k < 13; k++) p.tube(V(2.72, 0.3 + k * 0.32, -0.28), V(2.72, 0.3 + k * 0.32, 0.28), 0.04, STEEL);
  p.tube(V(-1.4, 1.8, 0.6), V(-3.32, 1.8, 0.6), 0.36, SKY); p.tube(V(-3.6, 1.52, 0.6), V(-3.6, 0.05, 0.6), 0.36, SKY); for (let k = 0; k < 6; k++) { const at = (u) => V(-3.3 - Math.sin(u * Math.PI / 12) * 0.3, 1.5 + Math.cos(u * Math.PI / 12) * 0.3, 0.6); p.tube(at(k - 0.35), at(k + 1.35), 0.36, SKY); } for (const x of [-2.35, -2.45]) p.tube(V(x - 0.045, 1.8, 0.6), V(x + 0.045, 1.8, 0.6), 0.54, INK); for (const y of [1.0, 1.1]) p.tube(V(-3.6, y - 0.045, 0.6), V(-3.6, y + 0.045, 0.6), 0.54, INK); p.tube(V(-3.6, 0, 0.6), V(-3.6, 0.06, 0.6), 0.6, INK); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; p.bolt(p.items[p.items.length - 1], V(-3.6 + Math.cos(a) * 0.225, 1.145, 0.6 + Math.sin(a) * 0.225), Y, 0.05); p.bolt(p.items[p.items.length - 1], V(-2.305, 1.8 + Math.cos(a) * 0.225, 0.6 + Math.sin(a) * 0.225), X, 0.05); } p.person(3.4, 2, -0.8, BLUE);
  return lift(p);
}
function hall() {
  const p = new Picture({ yaw: 0.66, pitch: 0.27, mid: V(0, 2, 0), radius: 5.4 }), h = standing(p, BLUE, STEEL);
  for (let f = 0; f < 3; f++) for (const m of [-1, 1]) { if (f < 2) { roofed(h, m, f); walled(h, m, f, 1); } walled(h, m, f, 0); }
  p.person(0.6, 3.6, 0.4, SKY); p.person(-1, 2, 2, BLUE); return lift(p);
}
function chute() {                                              // hoppers in a frame, like the ones in our projects, over a belt
  const p = new Picture({ yaw: 0.62, pitch: 0.2, mid: V(0, 2, 0), radius: 4.8 });
  rack(p, 0, 0, [-4, -2, 0, 2, 4], [-1.4, 1.4], [3.7]);
  for (let i = 0; i < 4; i++) {
    const c = -3 + i * 2;
    for (const m of [-1, 1]) {
      p.box(c, 3.0325, m * 1.18, 1.66, 1.315, 0.06, i % 2 ? STEEL : PALE); p.box(c, 1.8, m * 0.76, 1.66, 1.42, 0.06, i % 2 ? PALE : STEEL, { q: turn(X, m * 0.62) });
      const rim = p.box(c, 3.705, m * 1.285, 1.66, 0.03, 0.27, INK); for (const x of [-0.66, 0, 0.66]) p.bolt(rim, V(c + x, 3.72, m * 1.36), Y, 0.06);   // the hopper hangs in the frame by its rim
      const x = c + m * 0.805; p.box(x, 3.0325, 0, 0.05, 1.315, 2.3, SKY); p.quad([[-1.13, 0], [1.13, 0], [0.32, -1.14], [-0.32, -1.14]], 0.05, SKY, { at: V(x, 2.375, 0), q: turn(Y, Math.PI / 2) });   // end walls, cut to the slope
    }
    p.box(c, 1.05, 0, 1.68, 0.5, 0.8, BLUE);
  }
  for (const a of [-3.85, 2.15]) p.cross(V(a, 0.05, 1.4), V(a + 1.7, 3.43, 1.4), V(a + 1.7, 0.05, 1.4), V(a, 3.43, 1.4), 0.07, SKY, Z);
  // the belt: plates between two rails on legs
  for (let i = 0; i < 9; i++) p.box(-4 + i, 0.46, 0, 0.985, 0.06, 0.9, i % 2 ? PALE : WHITE);
  for (const m of [-1, 1]) { p.bar(V(-4.49, 0.37, m * 0.4), V(4.49, 0.37, m * 0.4), 0.07, INK, {}, 0.12); for (const x of [-4.4, -3, -1, 1, 3, 4.4]) { const e = p.box(x, 0.165, m * 0.4, 0.07, 0.29, 0.07, INK); p.fix(e, V(x, 0.01, m * 0.4), V(0.2, 0.02, 0.18), INK); } }
  p.person(1.2, 2.8, 0.4, BLUE);
  return lift(p);
}
function bridge() {                                             // lattice footbridge on two supports
  const p = new Picture({ yaw: 0.5, pitch: 0.2, mid: V(0, 2.5, 0), radius: 5.4 }), n = 8, L = 11, y0 = 2.5, y1 = 4.3, low = y0 + 0.15, high = y1 - 0.13, node = (i) => clamp(-L / 2 + i * L / n, -L / 2 + 0.08, L / 2 - 0.08);
  for (const m of [-1, 1]) {
    const z = m * 0.95, out = V(0, 0, m), face = z + m * 0.055, chord = [p.beam(V(-L / 2, y0, z), V(L / 2, y0, z), 0.3, 0.24, BLUE), p.beam(V(-L / 2, y1, z), V(L / 2, y1, z), 0.26, 0.22, BLUE)];
    // posts and diagonals stop short of the chords; plates welded to the chords hold them, two bolts in every member
    for (let i = 0; i <= n; i++) {
      const x = node(i); p.bar(V(x, low + 0.004, z), V(x, high - 0.004, z), 0.11, DEEP);
      for (const u of [0, 1]) {
        const tied = i % 2 === u, w = u ? -1 : 1, edge = u ? high : low, h = tied ? 0.31 : 0.2, wide = tied ? 0.6 : 0.2, g = clamp(x, -L / 2 + wide / 2, L / 2 - wide / 2);
        p.fix(chord[u], V(g, edge + w * (h / 2 - 0.004), z + m * 0.066), V(wide, h, 0.022)); for (const k of [0.06, 0.15]) p.bolt(chord[u], V(x, edge + w * k, face + m * 0.022), out, 0.05);
      }
      if (i < n) {
        const a = V(x, i % 2 ? high + 0.05 : low - 0.05, z), b = V(node(i + 1), i % 2 ? low - 0.05 : high + 0.05, z), way = b.clone().sub(a).normalize(), s = i % 2 ? 1 : 0; p.bar(a.clone().addScaledVector(way, 0.185), b.clone().addScaledVector(way, -0.185), 0.11, SKY, {}, 0.08);
        for (const k of [0.24, 0.34]) { p.bolt(chord[s], a.clone().addScaledVector(way, k).setZ(face + m * 0.022), out, 0.05); p.bolt(chord[1 - s], b.clone().addScaledVector(way, -k).setZ(face + m * 0.022), out, 0.05); }
      }
    }
    for (const y of [y0 + 0.75, y0 + 1.15]) p.tube(V(-L / 2 + 0.03, y, z - m * 0.078), V(L / 2 - 0.03, y, z - m * 0.078), 0.05, INK);
    p.bar(V(-L / 2 + 0.02, y0 + 0.1275, m * 0.42), V(L / 2 - 0.02, y0 + 0.1275, m * 0.42), 0.08, STEEL, {}, 0.055);   // stringers under the gratings
  }
  for (let i = 0; i < 14; i++) p.box(-L / 2 + (i + 0.5) * L / 14, y0 + 0.18, 0, L / 14 * 0.98, 0.05, 1.76, i % 2 ? PALE : WHITE, { f: 'grate' });
  for (let i = 0; i <= n; i++) p.ends(p.beam(V(node(i), y0, -0.926), V(node(i), y0, 0.926), 0.2, 0.15, DEEP), [-1, 1], 0.03, 0.012);          // cross beams between the lower chords
  for (let i = 0; i <= n; i += 2) p.ends(p.beam(V(node(i), y1, -0.93), V(node(i), y1, 0.93), 0.17, 0.13, DEEP), [-1, 1], 0.03, 0.012);
  for (const x of [-4.2, 4.2]) { for (const m of [-1, 1]) { const e = p.beam(V(x, 0.2, m * 0.95), V(x, y0 - 0.18, m * 0.95), 0.34, 0.3, DEEP, {}, X); p.foot(e); p.cap(e); } p.ends(p.beam(V(x, 1.95, -0.8), V(x, 1.95, 0.8), 0.22, 0.18, STEEL)); p.cross(V(x, 0.2, -0.8), V(x, 1.84, 0.8), V(x, 0.2, 0.8), V(x, 1.84, -0.8), 0.07, SKY, X, { du: 0.123 }); p.box(x, 0.075, 0, 1.2, 0.15, 3, STEEL, { f: 'concrete' }); }
  p.person(-1.4, 0.1, 1.2, BLUE, { y: y0 + 0.205 }); p.person(1.5, -0.2, -1.4, SKY, { y: y0 + 0.205 });
  return p;
}

if (document.getElementById('steel-hero')) {
  hero('steel-hero', tower, { wide: { w: 0.3, h: 0.45, x: 0.17, y: -0.01 }, tall: { w: 0.5, h: 0.27, x: 0, y: -0.13 } });
  { const root = document.getElementById('way'), list = [drawing(), stock(), welding(), painted(), transport(), ready()]; let stage;
    story(root, (at, t, dt) => { const i = Math.min(list.length - 2, Math.floor(at)); stage.draw(list[i], list[i + 1], at - i, t, dt, { spread: i === 2 ? 0.6 : 0.45, fly: i === 2 ? 0 : 1 }); }, () => { stage = new Stage(root.querySelector('canvas'), list, { wide: { w: 0.27, h: 0.42, x: -0.22, y: 0 } }); }); }
  picker(document.getElementById('range'), [light(), skeleton(), stairs(), industrial(), hall(), chute(), bridge()], { night: 1, wide: { w: 0.235, h: 0.4, x: 0.245, y: 0 }, tall: { w: 0.46, h: 0.2, x: 0, y: -0.26 } });
}
