// Drawings made of boxes for the pages of the services, in the manner of facts.js.
// A Picture is a list of parts, most of them boxes; a Stage shows one picture or the way from one picture to another.
// Boxes, tubes and wheels turn into one another. Workers, sparks and hardware do not: they grow where they belong
// (bolts and plates only once the beam they sit on has landed) and go before it leaves.
import * as THREE from 'three';
import { Body, bodyShape, armShape, boneTurn, maskShape, boltShape, sheet, ARM, hatShape, giantMask } from './figures.js?v=59';
export { THREE };

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a, b, k) => a + (b - a) * k;
export const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const C = (h) => new THREE.Color(h);
export const INK = C('#1b3550'), BLUE = C('#1f6fd1'), DEEP = C('#1a5fb8'), SKY = C('#8fbcf0'), PALE = C('#dbe7f4'), STEEL = C('#b9c8d7'), WHITE = C('#f7fafd');
export const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
export const PLATE = C('#17559f'), BOLT = C('#e9eff5');
const NONE = new THREE.Quaternion();
export const turn = (axis, a) => new THREE.Quaternion().setFromAxisAngle(axis, a);

export class Picture {
  constructor(view) { Object.assign(this, { yaw: 0.6, pitch: 0.3, mid: V(0, 1.5, 0), radius: 5, push: 0.4 }, view); this.items = []; this.fine = []; }
  add(p, s, c, q = NONE, o) { const e = { p, s, c, q, late: hash(this.items.length + 300), ...o }; this.items.push(e); return e; }
  box(x, y, z, w, h, d, c, o) { return this.add(V(x, y, z), V(w, h, d), c, o?.q || NONE, o); }
  // square bar between two points
  bar(a, b, w, c, o, h = w, up = Y) {
    const x = b.clone().sub(a), l = x.length() || 0.001; x.normalize();
    const z = x.clone().cross(Math.abs(x.dot(up)) > 0.98 ? (Math.abs(x.dot(X)) > 0.9 ? Z : X) : up).normalize(), y = z.clone().cross(x);
    return this.add(a.clone().lerp(b, 0.5), V(l, h, w), c, new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)), o);
  }
  tube(a, b, d, c, o) { return this.bar(a, b, d, c, { k: 'tube', ...o }); }
  // I-beam: web and two flanges
  beam(a, b, h, w, c, o, up = Y) {
    const m = this.bar(a, b, w * 0.18, c, o, h * 0.8, up), y = Y.clone().applyQuaternion(m.q), f = h * 0.12;
    for (const k of [-1, 1]) this.add(m.p.clone().addScaledVector(y, k * (h - f) / 2), V(m.s.x, f, w), c, m.q, { ...o, late: m.late });
    return Object.assign(m, { h, w });
  }

  // a piece with four corners in its own plane, cut as the joint needs it: corners go A0, B0, B1, A1, where A and B are the ends.
  // `beam` makes an I-section of it, t deep, with its flanges on the two faces (or, when it is 'tall', along the two long edges); `nose` are two more corners before the end B, for a string cut both level and plumb
  quad(cs, t, c, { at = V(0, 0, 0), q = NONE, beam = false, nose, ...o } = {}) {
    const cx = cs.reduce((n, k) => n + k[0], 0) / 4, cy = cs.reduce((n, k) => n + k[1], 0) / 4, own = cs.map(([x, y]) => [x - cx, y - cy]), tip = nose?.map(([x, y]) => [x - cx, y - cy]), kind = `q${beam === 'tall' ? 2 : beam ? 1 : 0}_${t.toFixed(3)}_${[...own, ...(tip || [])].flat().map((n) => n.toFixed(3)).join('_')}`;
    if (!shapes[kind]) shapes[kind] = cutShape(own, t, beam, tip);
    const e = this.add(V(cx, cy, 0).applyQuaternion(q).add(at), V(1, 1, 1), c, q.clone(), { ...o, k: kind }), [a0, b0, b1, a1] = own;
    e.on = (u, v, z = t / 2) => V(mix(mix(a0[0], b0[0], u), mix(a1[0], b1[0], u), v), mix(mix(a0[1], b0[1], u), mix(a1[1], b1[1], u), v), z).applyQuaternion(e.q).add(e.p);
    return e;
  }
  // the same as hardware of the box `of`
  patch(of, cs, t, c, o) { const e = this.quad(cs, t, c || this.plate || PLATE, o); this.items.pop(); Object.assign(e, { of, solo: true }); this.fine.push(e); return e; }
  // sloping stringer from a to b, h deep and t thick: cut level at the floor and plumb at the top
  slope(a, b, h, t, c, { floor = a.y, plumb = false, level = Infinity, ...o } = {}) {
    const d = V(b.x - a.x, 0, b.z - a.z), L = d.length(), R = b.y - a.y, hv = h / 2 * Math.hypot(L, R) / L, f = floor - a.y, T = Math.min(R + hv, level - a.y), n = L - (R + hv - T) * L / R; d.normalize();
    return this.quad([...(plumb ? [[0, hv]] : [[(f - hv) * L / R, f]]), [L, T], [L, R - hv], plumb ? [0, -hv] : [(f + hv) * L / R, f]], t, c, { ...o, nose: n < L - 0.01 ? [[n, T], [n, n * R / L - hv]] : undefined, at: a.clone(), q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(d, Y, d.clone().cross(Y))) });
  }
  // everything made by the function is turned about the vertical axis
  spun(angle, make) {
    const i = this.items.length, j = this.fine.length, q = turn(Y, angle), r = make();
    for (const e of [...this.items.slice(i), ...this.fine.slice(j)]) { e.p.applyQuaternion(q); e.q = q.clone().multiply(e.q); e.way?.applyQuaternion(q); }
    return r;
  }
  // everything added after the marks is made k times bigger and moved by v
  shift([i, j], k, v = V(0, 0, 0)) { for (const e of [...this.items.slice(i), ...this.fine.slice(j)]) { e.p.multiplyScalar(k).add(v); e.s.multiplyScalar(k); } }
  // everything added after the marks is turned about the origin and moved by v
  move([i, j], q, v = V(0, 0, 0)) { for (const e of [...this.items.slice(i), ...this.fine.slice(j)]) { e.p.applyQuaternion(q).add(v); e.q = q.clone().multiply(e.q); e.way?.applyQuaternion(q); } }
  get mark() { return [this.items.length, this.fine.length]; }

  /* hardware: every part belongs to the box `of` and follows it */
  fix(of, p, s, c = this.plate || PLATE, q = NONE, o) { this.fine.push({ p: p.clone(), s, c, q, of, solo: true, ...o }); }
  bolt(of, p, way, d = 0.08) { this.fine.push({ k: 'bolt', p: p.clone(), s: V(d, d * 0.85, d), c: BOLT, q: new THREE.Quaternion().setFromUnitVectors(Y, way), way: way.clone(), of, solo: true }); }
  at(m, x, y, z) { return V(x, y, z).applyQuaternion(m.q).add(m.p); }          // a point in the frame of a beam: along, up, across
  // end plates bolted through, on both ends of a beam or on one (-1, 1)
  ends(m, which = [-1, 1], t = 0.035, more = 0.05) {
    const l = m.s.x / 2, ax = V(1, 0, 0).applyQuaternion(m.q), d = clamp(m.w * 0.3, 0.03, 0.085);
    for (const e of which) {
      this.fix(m, this.at(m, e * (l - t / 2 + 0.003), 0, 0), V(t, m.h + Math.max(more, 0.012), m.w + Math.max(more * 0.8, 0.012)), undefined, m.q);
      for (const a of [-1, 1]) for (const b of [-1, 1]) this.bolt(m, this.at(m, e * (l - t), a * m.h * 0.27, b * m.w * 0.31), ax.clone().multiplyScalar(-e), d);
    }
    return m;
  }
  // end plates of a beam that is not joined to anything: empty bolt holes, or none where nothing will ever be bolted on
  tips(m, which = [-1, 1], t = 0.03, more = 0, holes = true) {
    const l = m.s.x / 2, d = clamp(m.w * 0.2, 0.022, 0.06);
    for (const e of which) {
      const x = e * (l - t / 2 + 0.003); this.fix(m, this.at(m, x, 0, 0), V(t, m.h + Math.max(more, 0.012), m.w + Math.max(more * 0.8, 0.012)), undefined, m.q);
      if (holes) for (const a of [-1, 1]) for (const b of [-1, 1]) this.fix(m, this.at(m, x, a * m.h * 0.27, b * m.w * 0.31), V(t + 0.008, d, d), INK, m.q, { k: 'tube' });
    }
    return m;
  }
  // column foot: base plate, four anchors, two stiffeners. The column itself starts on the plate
  foot(m, wide = 1) {
    const w = (Math.max(m.h, m.w) + 0.24) * wide, l = m.s.x / 2, sgn = V(1, 0, 0).applyQuaternion(m.q).y > 0 ? -1 : 1, base = this.at(m, sgn * l, 0, 0), d = clamp(w * 0.16, 0.05, 0.1);
    this.fix(m, base.clone().setY(base.y - 0.025), V(w, 0.05, w));
    for (const a of [-1, 1]) for (const b of [-1, 1]) this.bolt(m, base.clone().add(V(a * w * 0.38, 0, b * w * 0.38)), Y, d);
    return m;
  }
  cap(m) { const top = Math.max(this.at(m, m.s.x / 2, 0, 0).y, this.at(m, -m.s.x / 2, 0, 0).y); this.fix(m, V(m.p.x, top + 0.015, m.p.z), V(m.h + 0.05, 0.03, m.w + 0.05)); return m; }
  // Braces. The points are the inner corners of the bay: where the face of a column meets what is under or over it.
  // Two crossing braces pass on both sides of the gussets, a packing plate holds them apart where they cross; `out` looks away from the bay,
  // `du` is how far the web of the column lies behind that corner, so that the gusset reaches it between the flanges
  cross(a, b, c, d, w = 0.09, col = SKY, out = X, { du = 0, ...o } = {}) {
    const t = Math.max(0.016, w * 0.24), h = w * 0.7, both = [this.brace(a, b, w, col, out, { du, ...o }), this.brace(c, d, w, col, out.clone().negate(), { du, ...o })], mid = a.clone().lerp(b, 0.5), n = out.clone();
    this.fix(both[0], mid, V(w * 2, w * 2, t), undefined, new THREE.Quaternion().setFromUnitVectors(Z, n)); for (const k of [-1, 1]) this.bolt(both[0], mid.clone().addScaledVector(n, k * (t / 2 + h)), n.clone().multiplyScalar(k), w * 0.6); return both;
  }
  // one brace on gussets; with `one` it lies flat on the faces of two posts and is bolted straight to them at the points a and b
  brace(a, b, w = 0.09, col = SKY, out = Z, { one = false, du = 0, ...o } = {}) {
    const way = b.clone().sub(a).normalize();
    if (one) { const h = w * 0.4, m = this.bar(a.clone().addScaledVector(way, -w * 0.8).addScaledVector(out, h / 2), b.clone().addScaledVector(way, w * 0.8).addScaledVector(out, h / 2), w, col, o, h, out); for (const p of [a, b]) this.bolt(m, p.clone().addScaledVector(out, h), out, w * 0.75); return m; }
    const t = Math.max(0.016, w * 0.24), h = w * 0.7, off = out.clone().multiplyScalar((t + h) / 2), v = V(0, Math.sign(way.y) || 1, 0), u = way.clone().setY(0).normalize(), cos = way.dot(u), sin = Math.abs(way.y), gap = Math.max(0.02, w * 0.25);
    const from = Math.max((gap + w / 2 * sin) / cos, (gap + w / 2 * cos) / sin), lap = w * 2.7, m = this.bar(a.clone().addScaledVector(way, from).add(off), b.clone().addScaledVector(way, -from).add(off), w, col, o, h, out);
    for (const [p, k] of [[a, 1], [b, -1]]) {
      this.gusset(m, p, u.clone().multiplyScalar(k), v.clone().multiplyScalar(k), cos, sin, from + lap, w, t, du);
      for (const g of [0.3, 0.74]) for (const [z, f] of [[t / 2 + h, 1], [-t / 2, -1]]) this.bolt(m, p.clone().addScaledVector(way, k * (from + lap * g)).addScaledVector(out, z), out.clone().multiplyScalar(f), w * 0.6);
    }
    return m;
  }
  // corner plate: one edge on the column, one on the plate or the beam beside it, the end cut square to the brace
  gusset(m, p, u, v, cos, sin, l, w, t, du = 0) {
    const e = w * 0.82, A = [l * cos + e * sin, l * sin - e * cos], B = [l * cos - e * sin, l * sin + e * cos], c = w * 0.22, q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(u, v, u.clone().cross(v)));
    this.patch(m, [[c - du - 0.004, -0.004], A, B, [-du - 0.004, c - 0.004]], t, undefined, { at: p.clone(), q, nose: [[Math.max(A[0] * 0.86, c), -0.004], [-du - 0.004, B[1] * 0.86]] });
  }

  /* whole structures */
  // column on a base plate, under a cap; beam between two faces with end plates; column welded to a plate on top of another beam
  column(x, z, top, h = 0.3, w = 0.26, c = BLUE, { y0 = 0, wide = 1, up = X, o } = {}) { return this.cap(this.foot(this.beam(V(x, y0 + 0.05, z), V(x, top - 0.03, z), h, w, c, o, up), wide)); }
  span(a, b, h, w, c, o, up) { return this.ends(this.beam(a, b, h, w, c, o, up)); }
  seat(m, w, d, t = 0.05) { const b = this.at(m, -m.s.x / 2, 0, 0); this.fix(m, b.clone().add(V(0, -t / 2, 0)), V(w, t, d)); for (const i of [-1, 1]) for (const j of [-1, 1]) this.bolt(m, b.clone().add(V(i * (w / 2 - 0.07), 0, j * (d / 2 - 0.09))), Y, 0.08); return m; }
  // trestle across x, its top at y; a steel table
  trestle(x, z, y, l, c = INK) { this.tips(this.beam(V(x, y - 0.1, z - l / 2), V(x, y - 0.1, z + l / 2), 0.2, 0.2, c), [-1, 1], 0.02, 0, false); for (const m of [-1, 1]) this.foot(this.beam(V(x, 0.05, z + m * (l / 2 - 0.2)), V(x, y - 0.2, z + m * (l / 2 - 0.2)), 0.15, 0.14, c, {}, X), 0.8); }
  table(x, z, w, d, y = 0.9) {
    this.box(x, y - 0.03, z, w, 0.06, d, STEEL); const a = w / 2 - 0.1, b = d / 2 - 0.1;
    for (const m of [-1, 1]) { this.box(x, y - 0.11, z + m * b, 2 * a - 0.08, 0.1, 0.05, INK); this.box(x + m * a, y - 0.11, z, 0.05, 0.1, 2 * b - 0.08, INK); for (const n of [-1, 1]) { this.box(x + m * a, (y - 0.04) / 2, z + n * b, 0.08, y - 0.08, 0.08, INK); this.box(x + m * a, 0.01, z + n * b, 0.15, 0.02, 0.15, INK); } }
    this.box(x, 0.28, z - b, 2 * a - 0.08, 0.05, 0.05, INK);
  }
  // platform with its floor at y, on four columns; `rails` are the sides that are fenced
  landing(x, y, z, w, d, { rails = [], y0 = 0, col = BLUE, beam = DEEP, f = 'grate' } = {}) {
    const a = w / 2 - 0.13, b = d / 2 - 0.12, n = Math.max(1, Math.round(w / 0.6)); this.rack(x, z, [-a, a], [-b, b], [y - 0.07], { y0, color: col, beam, h: 0.2, w: 0.18 });
    for (const m of [-1, 1]) { this.box(x, y - 0.11, z + m * (d / 2 - 0.015), w, 0.22, 0.03, col); this.box(x + m * (w / 2 - 0.015), y - 0.11, z, 0.03, 0.22, d - 0.06, col); }
    for (let i = 0; i < n; i++) { const c = (w - 0.06) / n, e = this.box(x - w / 2 + 0.03 + (i + 0.5) * c, y - 0.025, z, c - 0.012, 0.05, d - 0.07, i % 2 ? STEEL : WHITE, { f }); for (const m of [-1, 1]) this.bolt(e, V(e.p.x, y, z + m * (d / 2 - 0.12)), Y, 0.045); }
    const i = 0.05, X0 = x - w / 2 + i, X1 = x + w / 2 - i, Z0 = z - d / 2 + i, Z1 = z + d / 2 - i, S = { 'x+': [X1, Z0, X1, Z1], 'x-': [X0, Z1, X0, Z0], 'z+': [X1, Z1, X0, Z1], 'z-': [X0, Z0, X1, Z0] };
    for (const r of rails) { const [p, q, u, v] = S[r]; this.railing(V(p, y, q), V(u, y, v), Math.max(2, Math.round(Math.hypot(u - p, v - q) / 0.9)), { kick: false }); }
  }
  // round body, axis along x, y or z
  drum(x, y, z, r, l, c, axis = Y, o = {}) { return this.add(V(x, y, z), V(l, r * 2, r * 2), c, new THREE.Quaternion().setFromUnitVectors(X, axis), { k: 'tube', ...o }); }
  // skeleton of columns and beams: beams stop at the columns and are bolted to them
  rack(x0, z0, xs, zs, ys, { y0 = 0, color = BLUE, beam = DEEP, side = beam, h = 0.3, w = 0.26, wide = 1, o } = {}) {
    const top = ys[ys.length - 1], bh = h * 0.87, bw = w * 0.77;
    for (const x of xs) for (const z of zs) this.cap(this.foot(this.beam(V(x0 + x, y0 + 0.05, z0 + z), V(x0 + x, top + 0.02, z0 + z), h, w, color, o, X), wide));
    for (const y of ys) {
      for (const z of zs) for (let i = 1; i < xs.length; i++) this.ends(this.beam(V(x0 + xs[i - 1] + h / 2, y - bh / 2, z0 + z), V(x0 + xs[i] - h / 2, y - bh / 2, z0 + z), bh, bw, beam, o));
      for (const x of xs) for (let i = 1; i < zs.length; i++) this.ends(this.beam(V(x0 + x, y - bh / 2, z0 + zs[i - 1] + w / 2), V(x0 + x, y - bh / 2, z0 + zs[i] - w / 2), bh, bw, side, o));
    }
  }
  // portal frames of a hall, the ridge runs along z: columns under a cap, rafters between them with a knee, purlins on cleats
  portals({ x = 0, at, w, h, rise, s = 0.3, b = s * 0.82, y0 = 0, col = BLUE, raf = DEEP, pur = STEEL, lay = [0.08, 0.5, 0.94], girts = [], over = 0, plain = false, o2, o3 } = {}) {
    const H = w / 2, D = s / 2, k = s / 0.34, SL = Math.atan2(rise, H), cos = Math.cos(SL), run = (u) => h + rise * (1 - u / H), off = (n) => V(Math.sin(SL) * n, cos * n, 0), ph = 0.15 * k, cols = [];
    for (const z of at) for (const m of [-1, 1]) {
      const c = this.cap(this.foot(this.beam(V(x + m * H, y0 + 0.05, z), V(x + m * H, run(H - D) + D / cos + 0.02 * k, z), s, b, col, o2, X), 0.9)); cols.push(c);
      const v = D / cos, at0 = { at: V(x + m * (H - D), 0, z), q: m > 0 ? turn(Y, Math.PI) : undefined, beam: 'tall', ...o3 }, L = H - D, ds = D * Math.sin(SL), on = (u) => run(L - u);
      const e = plain ? this.beam(V(x + m * (L - ds), on(ds), z), V(x + m * ds, on(L - ds), z), s, b, raf, o3) : this.quad([[0, on(0) - v], [L, on(L) - v], [L, on(L) + v], [0, on(0) + v]], b, raf, at0);
      if (plain) { this.patch(e, [[0, on(0) - v], [2 * ds, on(2 * ds) - v], [0.002, on(0) + v], [0, on(0) + v]], b, raf, at0); this.patch(e, [[L - 2 * ds, on(L - 2 * ds) - v], [L, on(L) - v], [L, on(L) + v], [L - 0.002, on(L) + v]], b, raf, at0); }
      const px = m * (H - D), y = run(H - D), top = y + D / cos, low = y - 0.62 * k, q = turn(Z, -m * SL);
      this.fix(e, V(x + px - m * 0.018 * k, (top + low) / 2, z), V(0.036 * k, top - low, b + 0.02)); this.fix(e, V(x + m * 0.014 * k, run(0) - 0.02 * k, z), V(0.028 * k, 2 * v + 0.08 * k, b + 0.03 * k)); for (const u of [-1, 1]) for (const n of [-1, 1]) this.bolt(e, V(x + m * 0.028 * k, run(0) + u * D * 0.42, z + n * b * 0.3), V(m, 0, 0), 0.06 * k);
      for (const u of [0.185, 0.345, 0.545, 0.695]) for (const n of [-1, 1]) this.bolt(e, V(x + px - m * 0.036 * k, low + u * k, z + n * b * 0.33), V(-m, 0, 0), 0.075 * k);
      const r = Math.min(0.9 * k, H * 0.4), foot = V(px - m * 0.04 * k, low + 0.05 * k, z), tip = V(m * (H - D - r), run(H - D - r) - D / cos - 0.012 * k, z), way = tip.clone().sub(foot), l = way.length();
      this.fix(e, foot.clone().add(tip).multiplyScalar(0.5).add(V(x, 0, 0)), V(l, 0.035 * k, b * 0.84), raf, turn(Z, Math.atan2(way.y, way.x)));
      this.patch(e, [[foot.x, foot.y], [tip.x, tip.y], [tip.x, tip.y + 0.012 * k], [foot.x, run(Math.abs(foot.x)) - D / cos]], 0.045 * k, raf, { at: V(x, 0, z) });
      for (const v of [low + 0.03 * k, y - 0.05 * k]) for (const n of [-1, 1]) this.fix(c, V(x + m * H, v, z + n * b * 0.29), V(s * 0.76, 0.03 * k, b * 0.4), col);
    }
    const line = (p, out, up, i, c) => {                         // a purlin or a girt over one bay and its cleats
      const z0 = at[i - 1] - (i === 1 ? over : 0), z1 = at[i] + (i === at.length - 1 ? over : 0), e = this.bar(p.clone().setZ(z0 + 0.005), p.clone().setZ(z1 - 0.005), 0.09 * k, c, o3, ph, up), flat = up.clone().cross(Z).normalize();
      if (flat.dot(out) < 0) flat.negate();
      for (const z of i === at.length - 1 ? [at[i - 1], at[i]] : [at[i - 1]]) {
        if (up === Y) { const a = p.clone().setZ(z).add(V(0, -ph / 2 - 0.008 * k, 0)); this.fix(e, a, V(0.1 * k, 0.016 * k, b * 0.94), undefined); for (const n of [-1, 1]) this.bolt(e, a.clone().add(V(0, -0.008 * k, n * b * 0.3)), V(0, -1, 0), 0.05 * k); continue; }
        const a = p.clone().setZ(z).addScaledVector(flat, 0.053 * k); this.fix(e, a.clone().addScaledVector(up, -0.006 - 0.02 * ph), V(0.016 * k, ph * 0.96, b * 0.94), undefined, new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(flat, up, flat.clone().cross(up)))); for (const n of [-1, 1]) this.bolt(e, a.clone().add(V(0, 0, n * b * 0.3)).addScaledVector(flat, 0.008 * k), flat, 0.055 * k); }
    };
    for (let i = 1; i < at.length; i++) for (const m of [-1, 1]) {
      for (const u of lay) { const n = off(D + ph / 2 + 0.005), a = Math.min(mix(H, 0, u), H - D - 0.03 - n.x - 0.1 * k); line(V(x + m * (a + n.x), run(a) + n.y, 0), V(m, 0, 0), V(m * Math.sin(SL), cos, 0), i, pur); }
      for (const y of girts) line(V(x + m * (H + D + 0.05 * k), y, 0), V(m, 0, 0), Y, i, pur);
    }
    const deep = D + ph + 0.032 * k;
    return { cols, run, H, D, k,
      // crossed braces in the bay i of one side: from the base plates to the stiffeners under the eaves, welded to the webs of the columns
      cross: (i, m, t = 0.23 * s, c = SKY, o = o3) => { const X0 = x + m * H, z0 = at[i - 1] + b / 2, z1 = at[i] - b / 2, a = y0 + 0.05, e = run(H - D) - 0.065 * k; return this.cross(V(X0, a, z0), V(X0, e, z1), V(X0, a, z1), V(X0, e, z0), t, c, V(m, 0, 0), { du: b * 0.41, ...o }); },
      // sheets of the roof between two shares of the slope (0 eaves, 1 ridge) and of the walls between two heights
      roof: (m, u0, u1, z, l, c, o) => { const n = off(deep), u = (u0 + u1) / 2, q = turn(Z, -m * SL), a = V(x + m * (mix(H, 0, u) + n.x), h + rise * u + n.y, z), e = this.box(a.x, a.y, z, (u1 - u0) * H / cos, 0.05 * k, l, c, { f: 'profile', q, ...o }); for (const u2 of lay) { const o = (Math.min(mix(H, 0, u2), H - D - 0.03 - n.x - 0.1 * k) - mix(H, 0, u)) / cos * m, half = (u1 - u0) * H / cos / 2; if (Math.abs(o) < half - 0.02) for (const d of [-0.36, 0, 0.36]) this.bolt(e, a.clone().add(V(o, 0.025 * k, d * l).applyQuaternion(q)), V(0, 1, 0).applyQuaternion(q), 0.045 * k); } return e; },   // screwed to the purlins under it
      wall: (m, a, b, z, l, c, o) => { const d = x + m * (H + D + (girts.length ? 0.121 : 0.026) * k), e = this.box(d, (a + b) / 2, z, 0.05 * k, b - a, l, c, { f: 'profile', ...o }); for (const n of [-0.36, 0.36]) for (const y of girts.length ? girts.filter((y) => y > a - 0.07 * k && y < b + 0.07 * k).map((y) => clamp(y, a + 0.05 * k, b - 0.05 * k)) : [a + 0.1 * k, b - 0.1 * k]) this.bolt(e, V(d + m * 0.025 * k, y, z + n * l), V(m, 0, 0), 0.05 * k); return e; } };
  }
  // straight stairs from the floor at a to the landing at b: treads between two stringers (or on one), rails on the sides
  stair(a, b, w, n, { sides = [-1, 1], single = false, col = BLUE, floor = a.y, tone = [WHITE, STEEL], f = 'grate', posts = 4, plumb = false, o } = {}) {
    const d = V(b.x - a.x, 0, b.z - a.z), L = d.length(), R = b.y - a.y; d.normalize(); const s = d.clone().cross(Y), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(d, Y, s)), at = (u, m, h = 0) => a.clone().addScaledVector(d, L * u).addScaledVector(s, m).add(V(0, R * u + h, 0)), str = {}, step = R / n;
    for (const m of single ? [0] : [-1, 1]) {
      const x = m * (w / 2 - 0.03), lift = single ? -0.2 : 0.01, e = str[m] = this.slope(at(0, x, lift), at(1, x, lift), single ? 0.26 : 0.28, single ? 0.24 : 0.06, col, { floor: floor + 0.035, plumb, level: b.y, ...o }), hv = (single ? 0.13 : 0.14) * Math.hypot(L, R) / L, u0 = (floor + 0.035 - a.y - lift) / R;
      if (!plumb) this.fix(e, at(u0, x).setY(floor + 0.018), V(2 * hv * L / R + 0.14, 0.036, single ? 0.5 : 0.18), undefined, q);
      if (!plumb) for (const g of [-1, 1]) for (const c of single ? [-1, 1] : [0]) this.bolt(e, at(u0, x + c * 0.19 + m * 0.055).addScaledVector(d, g * (hv * L / R + 0.03)).setY(floor + 0.036), Y, 0.055);
      const cut = Math.min(hv, -lift); this.fix(e, at(1, x, lift + (cut - hv) / 2).addScaledVector(d, -0.012), V(0.024, hv + cut - 0.004, single ? 0.4 : 0.15), undefined, q); for (const g of [-1, 1]) this.bolt(e, at(1, x + (single ? g * 0.16 : m * 0.05), lift + (cut - hv) / 2 + (single ? 0 : g * hv * 0.28)).addScaledVector(d, -0.024), d.clone().negate(), 0.05);
    }
    for (let i = 0; i < n; i++) {
      const c = at((i + 0.5) / n, 0).setY(a.y + step * (i + 1) - 0.03), t = this.box(c.x, c.y, c.z, L / n * 1.08, 0.05, single ? w : w - 0.125, tone[i % 2], { q: q.clone(), f, ...o });
      this.fix(t, c.clone().addScaledVector(d, -L / n * 0.54), V(0.025, 0.066, single ? w : w - 0.125), STEEL, q);
      if (single) { const y = R * (i + 0.5) / n + a.y - 0.2 + 0.13 * Math.hypot(L, R) / L; this.fix(t, V(c.x, (c.y + y) / 2 - 0.02, c.z), V(0.16, Math.max(0.04, c.y - y), 0.16), undefined, q); this.fix(t, c.clone().add(V(0, -0.035, 0)), V(L / n * 0.8, 0.02, w * 0.62), undefined, q); }
      else for (const m of [-1, 1]) for (const g of [-1, 1]) this.bolt(str[m], c.clone().addScaledVector(s, m * w / 2).addScaledVector(d, g * L / n * 0.27), s.clone().multiplyScalar(m), 0.045);
    }
    for (const m of sides) {
      const x = m * (single ? w / 2 - 0.04 : w / 2 + 0.022), y = (u) => (single ? step * 0.5 - 0.01 : 0), u = (i) => (Math.round(mix(0.06, 0.95, i / posts) * n - 0.5) + 0.5) / n;
      for (let i = 0; i <= posts; i++) { const p = at(u(i), x, single ? step * (Math.floor(u(i) * n) + 1) - R * u(i) - 0.005 : -0.08), e = this.bar(p, at(u(i), x, y() + 1.0), 0.045, STEEL, o); if (single) this.fix(e, p.clone().add(V(0, 0.01, 0)), V(0.12, 0.02, 0.08), undefined, q); else for (const h of [0.03, 0.12]) this.bolt(e, p.clone().add(V(0, h, 0)).addScaledVector(s, m * 0.022), s.clone().multiplyScalar(m), 0.045); }
      this.tube(at(u(0) - 0.03, x, y() + 1.02), at(u(posts) + 0.03, x, y() + 1.02), 0.07, INK, o); for (const h of [0.4, 0.7]) this.tube(at(u(0), x, y() + h), at(u(posts), x, y() + h), 0.035, SKY, o);
    }
    return str;
  }
  // level railing on foot plates between two points of the floor
  railing(a, b, n = 4, { kick = true, o } = {}) {
    const way = b.clone().sub(a).normalize(), side = V(-way.z, 0, way.x), q = new THREE.Quaternion().setFromUnitVectors(X, way);
    for (let i = 0; i <= n; i++) { const p = a.clone().lerp(b, i / n), e = this.bar(p, p.clone().add(V(0, 1.03, 0)), 0.05, STEEL, o); this.fix(e, p.clone().add(V(0, 0.01, 0)), V(0.17, 0.02, 0.12), undefined, q); for (const k of [-1, 1]) this.bolt(e, p.clone().addScaledVector(way, k * 0.06).add(V(0, 0.02, 0)), Y, 0.045); }
    const up = (h, g = 0) => [a.clone().addScaledVector(way, -g).add(V(0, h, 0)), b.clone().addScaledVector(way, g).add(V(0, h, 0))];
    this.tube(...up(1.05, 0.04), 0.07, INK, o); for (const h of [0.4, 0.72]) this.tube(...up(h), 0.035, SKY, o); if (kick) this.bar(...up(0.1).map((v) => v.addScaledVector(side, 0.033)), 0.016, STEEL, o, 0.12);
  }

  /* machines */
  wheel(x, y, z, r, w = 0.3) { return this.box(x, y, z, r, r, w, INK, { k: 'wheel' }); }
  // block with a sheave and a hook; its ropes go up to `top`
  hook(top, p, o, ropes = 2) {
    const own = { push: 0, ...o };
    for (let i = 0; i < ropes; i++) { const x = ropes > 1 ? (i - 0.5) * 0.13 : 0; this.tube(V(top.x + x, top.y, top.z), V(p.x + x, p.y + 0.12, p.z), 0.028, INK, own); }
    this.box(p.x, p.y + 0.03, p.z, 0.3, 0.3, 0.16, BLUE, own); this.box(p.x, p.y - 0.13, p.z, 0.16, 0.08, 0.2, INK, own);
    this.add(V(p.x, p.y - 0.17, p.z), V(1, 1, 1), STEEL, NONE, { k: 'hook', solo: true, ...own });
    return V(p.x, p.y - 0.36, p.z);
  }
  // two slings from the hook to a beam lying along x or z, with a shackle on each
  slings(from, m, reach, o) {
    const ax = V(1, 0, 0).applyQuaternion(m.q), own = { push: 0, ...o };
    for (const s of [-1, 1]) { const e = m.p.clone().addScaledVector(ax, s * reach).add(V(0, m.h / 2 + 0.03, 0)); this.tube(from, e, 0.03, INK, own); this.fix(m, e.clone().add(V(0, -0.02 - m.h / 2, 0)), V(0.09, m.h + 0.05, m.w + 0.05), INK, m.q); }
  }
  // a worker; hands are points in front of the body, z is forward. Returns a function that places tools in the same frame
  person(x, z, face, tone, { y = 0, hands = [[-0.27, 0.8, 0.06], [0.27, 0.8, 0.06]], hat = WHITE, mask = false, bare = false, torch = mask && hat !== SKY, o } = {}) {
    const n = Math.round(x * 97 + z * 57 + face * 31), q = turn(Y, face), tall = 1 + (hash(n + 5) - 0.5) * 0.06, late = hash(n), pick = (l, k) => l[Math.floor(hash(n + k) * l.length)];
    const skin = pick(SKINS, 1), legs = pick(LEGS, 2), glove = mask || hash(n + 3) < 0.5 ? GLOVE : skin;
    const at = (a, b, c) => V(a, b, c).applyQuaternion(q).add(V(x, y, z)), own = { solo: true, push: 0, late, skin, legs, hat, ...o };
    const body = this.add(V(x, y, z), V(tall, tall, tall), tone, q, { ...own, k: bare ? 'bare' : hash(n + 4) < 0.5 ? 'body0' : 'body1' }), mine = { ...own, of: body };
    const put = (a, b, c, w, h, d, col, more) => this.add(at(a, b, c), V(w, h, d), col, q, { solo: true, push: 0, late, of: body, ...o, ...more });
    if (mask) this.add(V(x, y, z), V(tall, tall, tall), INK, q, { ...mine, k: 'mask', skin: SKY });
    hands.forEach((h, i) => {                                    // the elbow is where two bones of known length meet
      const m = i ? 1 : -1, s = V(m * 0.176 * tall, 1.372 * tall, 0), goal = V(...h), way = goal.clone().sub(s), full = way.length(); way.normalize();
      const [a, b] = ARM, d = clamp(full - 0.075, 0.2, (a + b) * 1.12), k = Math.max(1, d / (a + b) * 1.002), A = a * k, B = b * k, u = (d * d + A * A - B * B) / 2 / d, v = Math.sqrt(Math.max(0, A * A - u * u));
      const down = V(m * 0.55, -1, -0.25).addScaledVector(way, -V(m * 0.55, -1, -0.25).dot(way)).normalize(), e = s.clone().addScaledVector(way, u).addScaledVector(down, v), w = s.clone().addScaledVector(way, d);
      const holds = mask || h[1] > 1 || h[2] > 0.25, limb = (kind, p, t, l) => { const r = q.clone().multiply(boneTurn(t.clone().sub(p), V(-m, 0, 0.2))); return this.add(at(p.x, p.y, p.z), V(1, l, 1), tone, r, { ...mine, k: kind, skin: glove }); };
      limb('upper', s, e, k); limb('fore', e, w, k); limb((holds ? 'grip' : 'hand') + (i ? 'L' : 'R'), w, goal, 1);
      if (torch && !i) {                                         // a torch: handle, bent neck, nozzle and the cable that hangs from it
        const g = goal.clone().add(V(0.026, 0, 0)), tool = (p, r, d, c) => { const a = at(p.x, p.y, p.z), b = at(r.x, r.y, r.z); this.add(a.clone().lerp(b, 0.5), V(a.distanceTo(b), d, d), c, new THREE.Quaternion().setFromUnitVectors(X, b.clone().sub(a).normalize()), { solo: true, push: 0, late, of: body, ...o, k: 'tube' }); };
        const back = g.clone().add(V(0, 0.02, -0.12)), neck = g.clone().add(V(0, 0.05, 0.13)), tip = neck.clone().add(V(0, -0.1, 0.1)); tool(back, neck, 0.036, BLUE); tool(neck, tip, 0.03, STEEL); tool(tip.clone().lerp(neck, 0.4), tip, 0.042, STEEL);
        let p0 = back; const low = back.y; for (const [x, y, z] of [[-0.02, 0.8, -0.07], [-0.07, 0.5, -0.12], [-0.15, 0.2, -0.13], [-0.27, 0.05, -0.1], [-0.45, 0.012, -0.02], [-0.62, 0.012, 0.12]]) { const p1 = V(back.x + x, y > 0.1 ? low * y : y, back.z + z); tool(p0, p1, 0.022, INK); p0 = p1; }   // the cable hangs and lies on the floor
      }
    });
    return { put, at, q, body };
  }
  // small lights thrown from a point
  sparks(p, n, reach = 0.8, seed = 0) {
    for (let k = 0; k < n; k++) this.add(p.clone(), V(0.05, 0.05, 0.05), k % 3 ? SKY : BLUE, NONE, { push: 0, solo: true, k: 'spot', glow: 1, live: (a, s, t) => {
      const u = (t * 1.6 + k / n) % 1, d = k * 2.4 + Math.floor(t * 1.6 + k / n) + seed;
      a.x += Math.cos(d) * u * reach; a.z += Math.sin(d) * u * reach; a.y += Math.max(-p.y + 0.03, Math.sin(u * 2.7) * reach * 0.8 - u * u * reach); s.multiplyScalar(1 - u * 0.6);
    } });
    this.add(p.clone(), V(0.17, 0.17, 0.17), WHITE, NONE, { push: 0, solo: true, k: 'spot', glow: 1, live: (a, s, t) => s.multiplyScalar(0.5 + 0.8 * hash(Math.floor(t * 24) + seed)) });
  }
  // mobile crane standing along x; the boom ends at tip, the hook hangs at drop
  crane(x, z, tip, drop, o) {
    if (tip.x < x - 1.5) { const back = (v) => V(2 * x - v.x, v.y, 2 * z - v.z), mark = this.mark, eye = this.crane(x, z, back(tip), back(drop), o); this.move(mark, turn(Y, Math.PI), V(2 * x, 0, 2 * z)); return back(eye); }
    this.box(x, 0.86, z, 6, 0.34, 1.5, INK); this.box(x, 1.06, z, 5.9, 0.05, 2.02, STEEL, { f: 'plate' });
    for (const [a, l] of [[-1.7, 2.1], [1.45, 1.9]]) for (const m of [-1, 1]) this.box(x + a, 1.1, z + m * 0.92, l, 0.07, 0.4, INK);                       // mudguards
    for (const a of [-2.25, -1.1, 0.95, 2.05]) for (const m of [-1, 1]) this.wheel(x + a, 0.5, z + m * 0.88, 0.5, 0.34);
    for (const a of [-1.68, 1.5]) this.tube(V(x + a, 0.5, z - 0.8), V(x + a, 0.5, z + 0.8), 0.14, INK);
    // driver's cab
    this.box(x + 2.5, 1.42, z, 1.0, 0.7, 1.9, BLUE); this.box(x + 2.45, 2.05, z, 0.86, 0.56, 1.8, BLUE); this.box(x + 2.89, 2.06, z, 0.03, 0.42, 1.56, PALE, { f: 'glass' }); for (const m of [-1, 1]) this.box(x + 2.5, 2.06, z + m * 0.905, 0.56, 0.4, 0.03, PALE, { f: 'glass' });
    this.box(x + 3.02, 1.05, z, 0.1, 0.26, 1.96, INK); for (const m of [-1, 1]) { this.box(x + 3.02, 1.38, z + m * 0.72, 0.05, 0.16, 0.26, WHITE); this.box(x + 2.98, 1.95, z + m * 1.05, 0.05, 0.34, 0.14, INK); this.bar(V(x + 2.84, 2.05, z + m * 0.88), V(x + 2.98, 2.05, z + m * 1.05), 0.03, INK); } for (let k = 0; k < 3; k++) this.box(x + 3.01, 1.3 + k * 0.1, z, 0.03, 0.04, 0.9, INK);
    // turntable, engine, operator's cab, counterweight
    this.box(x - 0.9, 1.17, z, 1.4, 0.16, 1.4, INK); this.box(x - 1.15, 1.62, z + 0.2, 2.3, 0.74, 1.3, BLUE); for (let k = 0; k < 5; k++) this.box(x - 1.9 + k * 0.16, 1.62, z + 0.86, 0.07, 0.44, 0.03, INK);
    this.box(x - 0.35, 1.95, z - 0.72, 1.1, 1.3, 0.66, WHITE); this.box(x + 0.21, 2.08, z - 0.72, 0.03, 0.86, 0.54, PALE, { f: 'glass' }); this.box(x - 0.35, 2.12, z - 1.06, 0.84, 0.78, 0.03, PALE, { f: 'glass' }); this.box(x - 0.35, 2.63, z - 0.72, 1.2, 0.06, 0.74, INK);
    for (let k = 0; k < 3; k++) this.box(x - 2.55, 1.35 + k * 0.33, z, 0.62, 0.31, 1.8, k % 2 ? STEEL : INK);
    // outriggers
    for (const a of [-2.85, 0.1]) for (const m of [-1, 1]) { this.box(x + a, 0.74, z + m * 1.05, 0.26, 0.24, 1.1, BLUE); this.box(x + a, 0.74, z + m * 1.8, 0.19, 0.17, 1.3, STEEL); this.tube(V(x + a, 0.12, z + m * 2.35), V(x + a, 0.92, z + m * 2.35), 0.15, STEEL); this.box(x + a, 0.09, z + m * 2.35, 0.42, 0.07, 0.42, INK); this.box(x + a, 0.03, z + m * 2.35, 0.72, 0.06, 0.72, WHITE); }
    // boom of three sections with collars, luffing cylinder
    const root = V(x - 1.5, 2.15, z + 0.1), on = (u) => root.clone().lerp(tip, u), way = tip.clone().sub(root).normalize(), side = way.clone().cross(Y).normalize(), over = side.clone().cross(way);
    const collar = (u, w) => this.bar(on(u).addScaledVector(way, -0.09), on(u).addScaledVector(way, 0.09), w, INK);
    for (const m of [-1, 1]) this.box(root.x, 1.98, root.z + m * 0.36, 0.7, 0.8, 0.08, DEEP);
    this.tube(root.clone().addScaledVector(side, 0.46), root.clone().addScaledVector(side, -0.46), 0.2, INK);
    this.bar(on(0), on(0.42), 0.56, BLUE); collar(0.42, 0.62); this.bar(on(0.4), on(0.72), 0.42, DEEP); collar(0.72, 0.48); this.bar(on(0.7), on(0.985), 0.3, SKY);
    const foot = V(x - 0.35, 1.6, z + 0.1), eye = on(0.27).addScaledVector(over, -0.36); this.tube(foot, foot.clone().lerp(eye, 0.58), 0.24, DEEP); this.tube(foot.clone().lerp(eye, 0.52), eye, 0.14, STEEL); this.bar(eye.clone().addScaledVector(side, 0.2), eye.clone().addScaledVector(side, -0.2), 0.16, INK);
    // head with its sheaves; the rope runs along the boom
    for (const m of [-1, 1]) this.bar(on(0.965).addScaledVector(side, m * 0.17), tip.clone().addScaledVector(side, m * 0.17).add(V(0, -0.06, 0)), 0.04, INK, {}, 0.36);
    this.tube(tip.clone().addScaledVector(side, 0.13).add(V(0, -0.02, 0)), tip.clone().addScaledVector(side, -0.13).add(V(0, -0.02, 0)), 0.3, STEEL);
    this.tube(on(0.03).addScaledVector(over, 0.36), tip.clone().addScaledVector(over, 0.15), 0.028, INK);
    return this.hook(tip.clone().add(V(0, -0.02, 0)), drop, o);
  }
  // low-bed trailer with its tractor, deck top at 1 m
  trailer(x, z, l = 9) {
    for (const m of [-1, 1]) { this.bar(V(x - l / 2, 0.82, z + m * 0.5), V(x + l / 2, 0.82, z + m * 0.5), 0.16, DEEP, {}, 0.26); this.box(x, 0.9, z + m * 1.21, l, 0.2, 0.08, BLUE); }
    const n = Math.round(l / 0.55); for (let i = 0; i < n; i++) this.box(x - l / 2 + (i + 0.5) * l / n, 0.97, z, l / n * 0.97, 0.06, 2.34, i % 2 ? STEEL : PALE);
    for (let i = 0; i < Math.round(l / 1.5); i++) for (const m of [-1, 1]) this.box(x - l / 2 + 0.7 + i * 1.5, 0.92, z + m * 1.265, 0.12, 0.12, 0.03, INK);                                   // lashing rings
    this.box(x + l / 2 + 0.7, 1.32, z, 1.9, 0.24, 1.7, DEEP); this.box(x + l / 2 - 0.02, 1.12, z, 0.2, 0.6, 2.3, DEEP); this.box(x - l / 2 - 0.03, 0.8, z, 0.06, 0.24, 2.4, INK); for (const m of [-1, 1]) { this.box(x - l / 2 - 0.07, 0.8, z + m * 0.95, 0.04, 0.12, 0.34, WHITE); this.box(x + l / 2 - 0.7, 0.42, z + m * 0.8, 0.12, 0.76, 0.12, STEEL); this.box(x + l / 2 - 0.7, 0.03, z + m * 0.8, 0.28, 0.06, 0.28, INK); }
    for (const a of [0.7, 1.75, 2.8]) for (const m of [-1, 1]) this.wheel(x - l / 2 + a, 0.42, z + m * 0.98, 0.42, 0.34);
    const c = x + l / 2 + 2.6; for (const m of [-1, 1]) this.box(c - 0.4, 0.85, z + m * 0.42, 4.3, 0.24, 0.12, INK); this.box(c - 1.75, 1.085, z, 0.9, 0.23, 0.9, INK);
    this.box(c + 1.02, 1.42, z, 1.7, 0.9, 2.3, BLUE); this.box(c + 0.96, 2.36, z, 1.56, 0.98, 2.2, BLUE); this.box(c + 0.86, 2.94, z, 1.2, 0.2, 2.0, DEEP);
    this.box(c + 1.76, 2.38, z, 0.03, 0.66, 1.96, PALE, { f: 'glass' }); this.box(c + 1.84, 2.83, z, 0.24, 0.05, 2.1, INK);
    for (const m of [-1, 1]) { this.box(c + 1.12, 2.38, z + m * 1.11, 0.82, 0.6, 0.03, PALE, { f: 'glass' }); this.box(c + 0.72, 1.62, z + m * 1.16, 0.18, 0.04, 0.03, INK); this.box(c + 1.86, 2.3, z + m * 1.3, 0.08, 0.5, 0.2, INK); for (const h of [2.15, 2.45]) this.bar(V(c + 1.68, h, z + m * 1.08), V(c + 1.86, h, z + m * 1.24), 0.03, INK); this.box(c + 1.89, 1.05, z + m * 0.86, 0.04, 0.18, 0.38, WHITE); this.box(c + 1.0, 0.86, z + m * 1.05, 0.3, 0.05, 0.26, STEEL); this.tube(V(c - 0.75, 0.72, z + m * 0.86), V(c + 0.15, 0.72, z + m * 0.86), 0.5, STEEL); this.box(c - 1.75, 1.03, z + m * 0.92, 1.9, 0.05, 0.4, INK); }
    for (let k = 0; k < 4; k++) this.box(c + 1.885, 1.28 + k * 0.14, z, 0.03, 0.06, 1.3, INK); this.box(c + 1.92, 0.82, z, 0.12, 0.28, 2.3, INK);
    for (const a of [-2.25, -1.2, 1.3]) for (const m of [-1, 1]) this.wheel(c + a, 0.5, z + m * 0.94, 0.5, 0.36);
  }
}
const SKINS = ['#e8bd9c', '#dba982', '#c68c62', '#f0cbb0', '#9a6846', '#e3b592'].map(C), LEGS = ['#1b3550', '#1b3550', '#24405e', '#152a42', '#44607c'].map(C), GLOVE = C('#5b7088');

/* ---------- shapes other than a box ---------- */
// colours painted on a shape itself: rgb and how much it covers the colour of the part
function tones(g, of) {
  const n = g.attributes.position.count, a = new Float32Array(n * 4), part = g.attributes.part;
  for (let i = 0; i < n; i++) { const c = of(part ? part.getX(i) : 0, i); if (c) a.set([c.r, c.g, c.b, 1], i * 4); }
  g.setAttribute('tone', new THREE.Float32BufferAttribute(a, 4)); return g;
}
function wheelShape() {                                          // radius 1, width 1, axle along z
  const b = new Body(), ring = (z, r, part) => [0, 0, z, r, part], out = (rs, part, seg = 26) => b.tube(rs.map(([, , z, r]) => [0, 0, z, r]), part, false, seg);
  out([ring(-0.5, 0.62), ring(-0.49, 0.9), ring(-0.36, 1), ring(0.36, 1), ring(0.49, 0.9), ring(0.5, 0.62)], 4);
  for (const m of [-1, 1]) {
    const f = (z) => m * z, flip = (rs) => (m > 0 ? rs : rs.reverse());
    out(flip([ring(f(0.3), 0.6), ring(f(0.51), 0.62), ring(f(0.52), 0.54)]), 5); out(flip([ring(f(0.4), 0.3), ring(f(0.6), 0.27), ring(f(0.61), 0.12)]), 1, 14);
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; b.tube(flip([[Math.cos(a) * 0.42, Math.sin(a) * 0.42, f(0.45), 0.045], [Math.cos(a) * 0.42, Math.sin(a) * 0.42, f(0.6), 0.045]]), 4, false, 6); }
  }
  return tones(b.build(), (p) => (p === 5 ? STEEL : p === 1 ? WHITE : INK));
}
// a flat piece or an I-section with cut ends, made of boxes whose corners are moved, so the edges are drawn as on a box
function cutShape([a0, b0, b1, a1], t, beam, nose) {
  const area = [a0, b0, b1, a1].reduce((n, p, i, l) => { const r = l[(i + 1) % 4]; return n + p[0] * r[1] - r[0] * p[1]; }, 0); if (area < 0) { [a0, b0, b1, a1] = [a1, b1, b0, a0]; nose?.reverse(); }
  const at = [], uv = [], idx = [], f = t * 0.12;
  for (const [v0, v1, z0, z1] of beam === 'tall' ? [[0, 0.12, -t / 2, t / 2], [0.12, 0.88, -t * 0.09, t * 0.09], [0.88, 1, -t / 2, t / 2]] : beam ? [[0, 1, t / 2 - f, t / 2], [0.41, 0.59, -t / 2 + f, t / 2 - f], [0, 1, -t / 2, -t / 2 + f]] : [[0, 1, -t / 2, t / 2]]) for (const [A0, B0, B1, A1, from, len] of nose ? [[a0, nose[0], nose[1], a1, 0, 0.5], [nose[0], b0, b1, nose[1], 0.5, 0.5]] : [[a0, b0, b1, a1, 0, 1]]) {
    const g = new THREE.BoxGeometry(1, 1, 1), p = g.attributes.position, n = at.length / 3;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) > 0 ? v1 : v0, k = (j) => mix(mix(A0[j], B0[j], u), mix(A1[j], B1[j], u), v); at.push(k(0), k(1), p.getZ(i) > 0 ? z1 : z0); }
    for (let i = 0; i < p.count; i++) uv.push(i < 8 ? g.attributes.uv.getX(i) : from + (p.getX(i) + 0.5) * len, g.attributes.uv.getY(i)); idx.push(...[...g.index.array].map((i) => i + n));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.lined = true; return g;
}
function hookShape() {
  const b = new Body(), pts = [[0, 0.06, 0, 0.035], [0, -0.04, 0, 0.035]];
  for (let k = 0; k <= 12; k++) { const a = Math.PI / 2 - k / 12 * Math.PI * 1.45; pts.push([Math.cos(a) * 0.1 * (k ? 1 : 0.2), -0.17 + Math.sin(a) * 0.11, 0, 0.034 - k * 0.0014]); }
  b.tube(pts, 0, false, 8); return b.build();
}
const PEOPLE = ['giant', 'body0', 'body1', 'bare', 'upper', 'fore', 'handL', 'handR', 'gripL', 'gripR', 'mask'];
const shapes = {};
export const addShape = (kind, g) => { shapes[kind] = g; };
function shapeOf(kind) {
  if (shapes[kind]) return shapes[kind];
  if (/^(upper|fore|hand.|grip.)$/.test(kind)) shapes[kind] = armShape(kind);
  else shapes[kind] = { box: () => new THREE.BoxGeometry(1, 1, 1), tube: () => new THREE.CylinderGeometry(0.5, 0.5, 1, 28, 1).rotateZ(-Math.PI / 2), wheel: wheelShape, hex: () => { const g = new THREE.CylinderGeometry(0.57735, 0.57735, 1, 6).toNonIndexed(); g.computeVertexNormals(); return g; }, flame: () => { const g = new THREE.LatheGeometry([[0, -0.5], [0.3, -0.46], [0.42, -0.3], [0.4, -0.1], [0.27, 0.12], [0.19, 0.34], [0.09, 0.56], [0, 0.78]].map(([x, y]) => new THREE.Vector2(x, y)), 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getY(i) + 0.5; p.setX(i, p.getX(i) + Math.sin(u * 4.6) * 0.17 * u); p.setZ(i, p.getZ(i) * 0.75); } g.computeVertexNormals(); return g; }, disc: () => new THREE.CylinderGeometry(0.5, 0.5, 1, 24).rotateX(Math.PI / 2), hat: hatShape, giant: giantMask, hook: hookShape, spot: () => new THREE.IcosahedronGeometry(0.5, 1), bolt: boltShape, body0: () => bodyShape(0), body1: () => bodyShape(1), bare: () => bodyShape(1, true), mask: maskShape }[kind]();
  return shapes[kind];
}

/* ---------- surfaces ---------- */
// what a colour is made of: metal, gloss, pattern. 1 zinc, 2 grating, 3 profiled sheet, 4 glass, 5 chequered plate, 6 concrete
const FINISH = { paint: [0.12, 0.55, 0], zinc: [0.7, 0.6, 1], matt: [0, 0.12, 0], sheet: [0.1, 0.45, 0], grate: [0.6, 0.5, 2], profile: [0.15, 0.5, 3], glass: [0.2, 1, 4], plate: [0.55, 0.5, 5], concrete: [0, 0.05, 6] };
const byColour = new Map([[STEEL, 'zinc'], [BOLT, 'zinc'], [INK, 'matt'], [WHITE, 'sheet'], [PALE, 'sheet']]);
const finish = (e) => FINISH[e.f] || FINISH[byColour.get(e.c) || 'paint'];
const SURFACE = `
  vec3 N = normalize(vNormal), E = normalize(vViewPosition), R = (vec4(reflect(-E, N), 0.0) * viewMatrix).xyz;
  float metal = vFin.x, gloss = vFin.y, kind = floor(vFin.z + 0.5);
  // a bright room above, a horizon, a pale floor: enough for steel and paint to look like steel and paint
  float room3 = smoothstep(-0.15, 0.1, R.y) * 0.55 + smoothstep(0.3, 0.42, R.y) * (1.0 - smoothstep(0.62, 0.8, R.y)) * 0.75 + smoothstep(-0.2, -0.9, R.y) * 0.45;
  float edge3 = pow(1.0 - clamp(dot(N, E), 0.0, 1.0), 4.0), sun3 = pow(max(dot(R, normalize(vec3(-0.32, 0.86, 0.4))), 0.0), mix(12.0, 60.0, gloss));
  vec3 solid = outgoingLight;
  if (kind > 0.5) {
    vec2 f = vFace; float px = max(max(fwidth(f.x), fwidth(f.y)), 1e-5);
    if (kind < 1.5) { vec2 g = f * 9.0, c = floor(g + 0.35 * sin(g.yx * 2.3)); solid *= 1.0 + (fract(sin(dot(c, vec2(12.99, 78.2))) * 43758.5) - 0.5) * 0.1 * clamp(0.05 / px, 0.0, 1.0); }
    else if (kind < 2.5) { if (vUpward > 0.5) { vec2 g = abs(fract(f / vec2(0.115, 0.075)) - 0.5); float hole = step(g.x, 0.4) * step(g.y, 0.36), near = clamp(0.03 / px - 0.6, 0.0, 1.0); if (hole * near > 0.5) discard; solid *= 1.0 - hole * 0.22 * (1.0 - near); } }
    else if (kind < 3.5) { float u = fract((vUpward > 0.5 ? f.y : f.x) / 0.2), near = clamp(0.06 / px - 0.4, 0.0, 1.0); solid *= 1.0 + near * (0.1 * smoothstep(0.1, 0.16, u) * (1.0 - smoothstep(0.26, 0.32, u)) - 0.17 * smoothstep(0.58, 0.64, u) * (1.0 - smoothstep(0.74, 0.8, u))); }
    else if (kind < 4.5) { solid = mix(vec3(0.05, 0.13, 0.24), vec3(0.62, 0.8, 0.98), clamp(room3 * 0.75 + 0.2 * step(0.72, fract((f.x + f.y * 0.7) * 0.9)), 0.0, 1.0)); }
    else if (kind < 5.5) { vec2 g = f / 0.09, h = fract(g) - 0.5; float s = mod(floor(g.x) + floor(g.y), 2.0) * 2.0 - 1.0; solid *= 1.0 + 0.16 * smoothstep(0.12, 0.06, abs(h.x + s * h.y)) * smoothstep(0.42, 0.3, length(h)) * clamp(0.03 / px - 0.4, 0.0, 1.0); }
    else solid *= 0.97 + 0.06 * fract(sin(dot(floor(f * 40.0), vec2(12.99, 78.2))) * 43758.5);
  }
  solid = mix(solid, solid * (0.62 + 0.62 * room3), metal);
  solid += (sun3 * 0.42 + edge3 * 0.16 * smoothstep(-0.2, 0.4, R.y)) * gloss * mix(vec3(1.0), diffuseColor.rgb * 1.6, metal * 0.5);
  outgoingLight = mix(solid, diffuseColor.rgb * 1.25, vGlow);
`;
function dress(material, shared, { box = false, people = false } = {}) {
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared);
    s.vertexShader = `attribute vec4 fin;${people ? 'attribute float part; attribute vec3 skin, hat, legs;' : box ? '' : 'attribute vec4 tone;'}
      varying vec4 vTone; varying vec3 vFin; varying float vGlow, vUpward; varying vec2 vFace;\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vFin = fin.xyz; vGlow = fin.w; vTone = ${people ? 'vec4(part < 1.5 ? skin : part < 2.5 ? hat : part < 3.5 ? legs : part < 4.5 ? vec3(0.012, 0.022, 0.04) : vec3(0.86, 0.92, 0.97), part < 0.5 ? 0.0 : 1.0)' : box ? 'vec4(0.0)' : 'tone'};
      { vec3 n = abs(normal), l = position * vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vUpward = step(0.5, n.y); vFace = n.y > 0.5 ? l.xz : n.x > 0.5 ? l.zy : l.xy; }`);
    s.fragmentShader = `uniform float uNight, uDraft; varying vec4 vTone; varying vec3 vFin; varying float vGlow, vUpward; varying vec2 vFace;\n` + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vTone.rgb, vTone.a);')
      .replace('#include <opaque_fragment>', SURFACE + (box ? `
        vec2 px = max(fwidth(vUv), vec2(1e-5)), side = min(vUv, 1.0 - vUv) / px;
        float room = clamp((min(1.0 / px.x, 1.0 / px.y) - 3.0) / 9.0, 0.0, 1.0), near = min(side.x, side.y);
        float drawn = (1.0 - smoothstep(0.5, 1.5, near)) * room, lit = smoothstep(1.3, 2.0, near) * (1.0 - smoothstep(2.4, 3.6, near)) * room;
        outgoingLight *= 1.0 + lit * 0.16;` : `
        float drawn = smoothstep(0.7, 0.97, 1.0 - abs(dot(N, E))), room = 1.0;`) + `
        vec3 day = mix(outgoingLight, vec3(0.005, 0.023, 0.058), drawn * 0.5 * (1.0 - vGlow));
        vec3 draft = mix(vec3(0.94, 0.97, 1.0), vec3(0.014, 0.16, 0.64), max(drawn, (1.0 - room) * 0.5));
        vec3 dark = mix(outgoingLight * 0.82, vec3(0.45, 0.7, 1.0), drawn * ${box ? '0.6' : '0.35'});
        outgoingLight = mix(mix(day, dark, uNight), draft, uDraft);
        #include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => `dress${box}${people}`;
  return material;
}

/* ---------- renderer ---------- */
const mat = new THREE.Matrix4(), pa = V(0, 0, 0), pb = V(0, 0, 0), sa = V(0, 0, 0), sb = V(0, 0, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), tint = new THREE.Color(), look = V(0, 0, 0), scr = V(0, 0, 0);
// parts sorted by what they are; made once, when a picture is first needed
function sort(p) {
  if (p.sets) return p.sets;
  const sets = { box: [], tube: [], wheel: [], solo: [] }, here = new Set(p.items), who = [];
  for (const e of p.items) { if (!e) sets.box.push(null); else if (e.solo) { sets.solo.push(e); if (PEOPLE.includes(e.k) && !e.of) who.push(e); } else (sets[e.k || 'box'] ||= []).push(e); }
  for (const e of p.fine || []) if (!e.of || here.has(e.of)) sets.solo.push(e);
  sets.kinds = Object.keys(sets).filter((k) => k !== 'solo'); sets.solo.sort((a, b) => !!a.of - !!b.of);                     // a body is placed before its arms
  sets.who = who; sets.count = {};
  for (const e of sets.solo) { const k = e.k || 'box'; sets.count[k] = (sets.count[k] || 0) + 1; }
  return (p.sets = sets);
}
export class Stage {
  // wide and tall: how much of the canvas the picture may take (half sizes) and where its middle is
  constructor(canvas, pictures, { wide = { w: 0.27, h: 0.4, x: 0.21, y: 0 }, tall = { w: 0.46, h: 0.22, x: 0, y: -0.22 }, night = 0, fov = 26 } = {}) {
    Object.assign(this, { canvas, wide, tall, hand: { x: 0, y: 0, on: 0, gx: 0, gy: 0, want: 0 }, turnBy: 0 });
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(fov, 1, 1, 260);
    this.shared = { uNight: { value: night }, uDraft: { value: 0 } };
    const lined = new THREE.MeshLambertMaterial(); lined.defines = { USE_UV: '' };
    const wear = { box: dress(lined, this.shared, { box: true }), people: dress(new THREE.MeshLambertMaterial(), this.shared, { people: true }), other: dress(new THREE.MeshLambertMaterial(), this.shared) };
    // one mesh per shape and use: `pair` parts turn into one another, `solo` parts come and go
    const all = pictures.map(sort), most = (f) => Math.max(0, ...all.map(f)), make = (kind, n) => {
      const g = shapeOf(kind).clone(), man = PEOPLE.includes(kind);
      if (!man && kind !== 'box' && !g.userData.lined && !g.attributes.tone) tones(g, () => null);
      const mesh = new THREE.InstancedMesh(g, man ? wear.people : kind === 'box' || g.userData.lined ? wear.box : wear.other, n), more = { fin: 4, ...(man ? { skin: 3, hat: 3, legs: 3 } : {}) };
      for (const k in more) { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * more[k]), more[k]); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.setColorAt(0, WHITE); mesh.castShadow = kind !== 'bolt'; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.count = 0;
      this.scene.add(mesh); return mesh;
    };
    this.pair = {}; this.solo = {}; this.now = {}; this.lone = {};
    for (const k of new Set(all.flatMap((s) => s.kinds))) { const n = most((s) => s[k]?.length || 0); if (n) { this.pair[k] = make(k, n); this.now[k] = Array.from({ length: n }, () => ({ p: V(0, 0, 0), s: V(0, 0, 0), q: new THREE.Quaternion(), c: new THREE.Color(), f: [0, 0, 0] })); } }
    for (const k of new Set(all.flatMap((s) => Object.keys(s.count)))) { const n = most((s) => s.count[k] || 0) * 2 + 8; this.solo[k] = make(k, n); this.lone[k] = Array.from({ length: n }, () => ({ p: V(0, 0, 0), s: V(0, 0, 0), q: new THREE.Quaternion(), c: new THREE.Color(), e: null })); }
    this.mesh = this.pair.box;
    const sun = this.sun = new THREE.DirectionalLight('#ffffff', 2.1);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0004; sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 80 });
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: night ? '#000000' : '#17324f', opacity: night ? 0.45 : 0.2 }));
    this.floor.position.y = -0.02; this.floor.receiveShadow = true;
    this.scene.add(this.floor, sun, sun.target, new THREE.HemisphereLight('#ffffff', '#dbe6f2', 2.0));
    new ResizeObserver(() => this.resize()).observe(canvas); this.resize();
    if (!calm && matchMedia('(pointer: fine)').matches) {
      addEventListener('pointermove', (e) => { const b = canvas.getBoundingClientRect(); this.hand.gx = e.clientX - b.left; this.hand.gy = e.clientY - b.top; this.hand.want = this.hand.gy > 0 && this.hand.gy < b.height ? 1 : 0; }, { passive: true });
      document.documentElement.addEventListener('pointerleave', () => { this.hand.want = 0; });
    }
  }
  resize() {
    const W = this.W = this.canvas.clientWidth || 1, H = this.H = this.canvas.clientHeight || 1; this.narrow = W <= 820;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.narrow ? 2 : 1.6)); this.renderer.setSize(W, H, false); this.camera.aspect = W / H;
  }
  // what is on the screen now becomes a picture, so a new change can start in the middle of the old one
  freeze(view) {
    const p = Object.assign(new Picture(), { yaw: view.yaw, pitch: view.pitch, mid: view.mid.clone(), radius: view.radius, push: 0 }), copy = (e, o) => ({ p: e.p.clone(), s: e.s.clone(), q: e.q.clone(), c: e.c.clone(), ...o }), bodies = new Map();
    for (const k in this.now) this.now[k].forEach((e, i) => p.items.push(copy(e, { k: k === 'box' ? undefined : k, late: hash(i + 300), own: [...e.f] })));
    for (const pass of [0, 1]) for (const k in this.solo) for (let i = 0; i < this.solo[k].count; i++) {
      const l = this.lone[k][i], e = l.e; if (!e || l.s.x < 0.002 || !!e.of !== !!pass) continue;
      const n = copy(l, { k: e.k, solo: true, late: 0, push: 0, skin: e.skin, hat: e.hat, legs: e.legs, own: finish(e), glow: e.glow, of: bodies.get(e.of) }); if (!e.of) bodies.set(e, n); p.items.push(n);
    }
    return p;
  }
  put(kind, e, p, s, q) {                                        // one more lone part on the screen
    const mesh = this.solo[kind], i = mesh?.count; if (!mesh || i >= this.lone[kind].length) return;
    mesh.count++; const n = this.lone[kind][i]; n.p.copy(p); n.s.copy(s); n.q.copy(q); n.c.copy(e.c); mesh.setMatrixAt(i, mat.compose(p, q, s));
    if (n.e === e && !e.live) return;                             // its colours are there from the last time
    n.e = e; mesh.setColorAt(i, e.c); mesh.instanceColor.needsUpdate = true; const f = e.own || finish(e), a = mesh.geometry.attributes; a.fin.setXYZW(i, f[0], f[1], f[2], e.glow || 0); a.fin.needsUpdate = true;
    if (a.skin) for (const k of ['skin', 'hat', 'legs']) { const c = e[k] || WHITE; a[k].setXYZ(i, c.r, c.g, c.b); a[k].needsUpdate = true; }
  }
  // lone parts of one picture; `shown` tells how big each is now
  strew(list, t, shown) {
    for (const e of list) {
      const v = shown(e), body = e.of?.solo ? e.of : null, live = e.live || (e.of && !body ? e.of.live : null); if (e.k && !e.of) (e._w ||= V(0, 0, 0)).copy(e.p);
      if (v < 0.002) { if (e._w && live) { pb.copy(e.p); sb.copy(e.s); qb.copy(e.q); live(pb, sb, t, qb); e._w.copy(pb); } continue; }
      pb.copy(e.p); sb.copy(e.s); qb.copy(e.q); if (live) live(pb, e.live ? sb : sa.copy(sb), t, qb); if (e._w) e._w.copy(pb);
      if (v < 1) { sb.multiplyScalar(v); if (body?._w) pb.sub(body._w).multiplyScalar(v).add(body._w); else if (e.way) { pb.addScaledVector(e.way, (1 - v) * 0.3); qb.multiply(qa.setFromAxisAngle(Y, (1 - v) * -9)); } }   // bolts are screwed in
      if (e.of?._o && !body) pb.add(e.of._o);
      this.put(e.k || 'box', e, pb, sb, qb);
    }
  }
  draw(A, B, m, t, dt, { spread = 0.5, fly = 1, view } = {}) {
    const h = this.hand, soft = 1 - Math.exp(-7 * dt), { W, H } = this;
    h.x += (h.gx - h.x) * soft; h.y += (h.gy - h.y) * soft; h.on += (h.want - h.on) * soft;
    const e = smooth(0, 1, m), a = A, b = B, mid = look.lerpVectors(a.mid, b.mid, e).clone(), from = sort(a), to = sort(b);
    const rest = this.last && this.last[0] === A && this.last[1] === B && this.last[2] === m && h.on < 0.01 && this.quiet; this.quiet = h.on < 0.01; this.last = [A, B, m];
    for (const kind in this.pair) {
      const mesh = this.pair[kind], P = from[kind] || [], Q = to[kind] || [], n0 = this.now[kind], fin = mesh.geometry.attributes.fin; mesh.count = Math.min(n0.length, Math.max(P.length, Q.length));
      for (let i = mesh.count; i < n0.length; i++) n0[i].s.setScalar(0.0001);
      for (let i = 0; i < mesh.count; i++) {
        const p = P[i], q = Q[i], n = n0[i];
        if (rest && !p?.live && !q?.live) continue;
        if (!p && !q) { n.s.setScalar(0.0001); mesh.setMatrixAt(i, mat.compose(n.p, n.q, n.s)); continue; }
        const late = (q || p).late * spread, z = smooth(late, late + 1 - spread, m), arch = Math.sin(z * Math.PI) * fly;
        if (p) { pa.copy(p.p); sa.copy(p.s); qa.copy(p.q); if (p.live && z < 1) p.live(pa, sa, t, qa); }
        if (q) { pb.copy(q.p); sb.copy(q.s); qb.copy(q.q); if (q.live && z > 0) q.live(pb, sb, t, qb); }
        if (!p) { pa.copy(pb); pa.y += 1.6; qa.copy(qb); sa.setScalar(0.0001); }
        if (!q) { pb.copy(pa); pb.y -= 0.6; qb.copy(qa); sb.setScalar(0.0001); }
        const same = p && q && p.p.distanceToSquared(q.p) < 0.0025 && p.s.distanceToSquared(q.s) < 0.01;   // it stays where it is, and so do its bolts
        if (p) { p._z = z; p._s = same; } if (q) { q._z = z; q._s = same; }
        pa.lerp(pb, z); qa.slerp(qb, z); sa.lerp(sb, z);
        if (arch > 0.001 && (p && q ? pa.distanceToSquared(p.p) + pa.distanceToSquared(q.p) > 0.05 : false)) { pa.y += arch * (0.5 + hash(i + 50) * 1.3); pa.x += arch * (hash(i + 70) - 0.5) * 1.4; pa.z += arch * (hash(i + 90) - 0.5) * 1.4; }
        const push = (q || p).push ?? b.push; let off = null;
        if (h.on > 0.01 && push) {                                 // parts step aside under the pointer
          scr.copy(pa).project(this.camera); const dx = (scr.x + 1) / 2 * W - h.x, dy = (1 - scr.y) / 2 * H - h.y, k = Math.exp(-(dx * dx + dy * dy) / (H * H * 0.014)) * h.on * push;
          if (k > 0.004) { scr.copy(pa).sub(mid); scr.y *= 0.8; sb.copy(pa); pa.addScaledVector(scr.normalize(), k); if (pa.y < 0) pa.y = 0; off = pa.clone().sub(sb); }
        }
        if (p) p._o = off; if (q) q._o = off;
        n.p.copy(pa); n.q.copy(qa); n.s.copy(sa); n.c.copy(tint.lerpColors((p || q).c, (q || p).c, z));
        const fa = (p || q).own || finish(p || q), fb = (q || p).own || finish(q || p); n.f[0] = mix(fa[0], fb[0], z); n.f[1] = mix(fa[1], fb[1], z); n.f[2] = z > 0.5 ? fb[2] : fa[2];
        fin.setXYZW(i, n.f[0], n.f[1], n.f[2], 0); mesh.setMatrixAt(i, mat.compose(pa, qa, sa)); mesh.setColorAt(i, n.c);
      }
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = fin.needsUpdate = true;
    }
    if (this.met?.[0] !== A || this.met[1] !== B) {               // workers who stand in both pictures do not blink
      const both = new Set(); if (A !== B) for (const x of from.who) for (const y of to.who) if (x.p.distanceToSquared(y.p) < 0.01 && Math.abs(x.q.dot(y.q)) > 0.99) { both.add(x); both.add(y); }
      this.met = [A, B, both];
    }
    const both = this.met[2], done = m >= 1 || A === B;
    const part = (gone) => (e) => {
      if (e.of && !e.of.solo) return e.of._s ? (e.of._z < 0.5 === gone ? 1 : 0) : gone ? 1 - smooth(0, 0.1, e.of._z) : smooth(0.9, 1, e.of._z);
      const w = e.of || e; if (both.has(w)) return gone ? 1 : 0;
      const late = w.late * spread, z = smooth(late, late + 1 - spread, m); return gone ? 1 - smooth(0, 0.35, z) : smooth(0.55, 1, z);
    };
    for (const k in this.solo) this.solo[k].count = 0;
    if (!done && A !== B) this.strew(from.solo, t, part(true));
    this.strew(to.solo, t, done ? () => 1 : part(false));
    for (const k in this.solo) this.solo[k].instanceMatrix.needsUpdate = true;
    const f = this.narrow ? this.tall : this.wide, tan = Math.tan(this.camera.fov / 2 * Math.PI / 180), radius = mix(a.radius, b.radius, e);
    const dist = radius * H / 2 / (Math.min(H * f.h, W * f.w) * tan), life = calm || this.still ? 0 : 1;
    const yaw = mix(a.yaw, b.yaw, e) + (Math.sin(e * Math.PI) * 0.3 + Math.sin(t * 0.21) * 0.12 + (h.on ? (h.x / W - 0.5) * 0.3 * h.on : 0)) * life + this.turnBy, pitch = Math.max(0.04, mix(a.pitch, b.pitch, e) + (h.y / H - 0.5) * 0.1 * h.on * life);
    if (view) view(mid);
    this.camera.position.set(mid.x + Math.sin(yaw) * Math.cos(pitch) * dist, mid.y + Math.sin(pitch) * dist, mid.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    this.camera.lookAt(mid); this.camera.far = dist + 160; this.camera.setViewOffset(W, H, -W * f.x, -H * f.y, W, H); this.camera.updateMatrixWorld();
    this.sun.target.position.copy(mid).setY(0); this.sun.position.set(mid.x - 9, 26, mid.z + 13);
    this.shared.uDraft.value = mix(a.draft || 0, b.draft || 0, smooth(0.25, 0.75, m));
    this.renderer.render(this.scene, this.camera);
    this.eye = { yaw: mix(a.yaw, b.yaw, e), pitch: mix(a.pitch, b.pitch, e), mid, radius };
  }
}

/* ---------- helpers for pinned and visible blocks ---------- */
// scenes further down are prepared one by one while the page is idle, so that scrolling does not stumble over them
const queue = [], idle = window.requestIdleCallback || ((f) => setTimeout(f, 200)), warm = () => { const f = queue.shift(); if (f) { f(); setTimeout(() => idle(warm), 250); } };
addEventListener('load', () => setTimeout(() => idle(warm), 1200));
export function loop(root, frame, start) {
  let seen = false, id = 0, last = 0, ready = false;
  queue.push(() => { if (!ready) { ready = true; start?.(); frame(calm ? 1.2 : performance.now() / 1000, 0); } });
  const tick = (ms) => { id = seen ? requestAnimationFrame(tick) : 0; const dt = Math.min(0.1, Math.max(0, ms - last) / 1000); last = ms; frame(calm ? 1.2 : ms / 1000, dt); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) return; if (!ready) { ready = true; start?.(); } if (!id) { last = performance.now(); id = requestAnimationFrame(tick); } }, { rootMargin: '30% 0px' }).observe(root);
}
// text scrolls, the drawing stays: gives the number of the article being read as a smooth value
export function story(root, frame, start) {
  const items = [...root.querySelectorAll('article')], marks = items.map((el) => [...el.querySelectorAll('h3')]);
  let place = null, speed = 0;
  loop(root, (t, dt) => {
    const vh = innerHeight, narrow = innerWidth <= 820; let goal = 0;
    marks.forEach((list, i) => { if (i && (list.find((h) => h.offsetHeight) || list[0]).getBoundingClientRect().top < vh * (narrow ? 0.93 : 0.74)) goal = i; });
    if (place === null) place = goal;
    const w = calm ? 14 : 3.4, x = place - goal, e = Math.exp(-w * dt), k = (speed + w * x) * dt;
    place = goal + (x + k) * e; speed = (speed - w * k) * e;
    if (Math.abs(place - goal) < 0.0008 && Math.abs(speed) < 0.002) { place = goal; speed = 0; }
    if (narrow) for (const el of items) el.style.setProperty('--cut', `${(vh * 0.5 - el.getBoundingClientRect().top).toFixed(0)}px`);
    root.style.setProperty('--at', place.toFixed(4)); root.dataset.at = goal;
    frame(place, t, dt, goal);
  }, start);
}
// a list of names next to one drawing: the drawing turns into what is being pointed at
export function picker(root, pictures, options) {
  const names = [...root.querySelectorAll('[role=tab]')], notes = [...root.querySelectorAll('[role=tabpanel]')], fine = matchMedia('(hover: hover)').matches;
  let stage, A, B = pictures[0], m = 1, at = 0, idle = 0, touched = false;
  const show = (i, byHand) => {
    if (byHand) touched = true;
    if (i === at) return;
    at = i; idle = 0;
    names.forEach((n, k) => { n.setAttribute('aria-selected', k === i); n.tabIndex = k === i ? 0 : -1; }); notes.forEach((n, k) => n.classList.toggle('on', k === i));
    if (stage) { A = stage.freeze(stage.eye); B = pictures[i]; m = 0; } else B = pictures[i];
  };
  names.forEach((n, i) => {
    n.addEventListener('click', () => show(i, true)); if (fine) n.addEventListener('pointerenter', () => show(i, true));
    n.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const k = (i + d + names.length) % names.length; show(k, true); names[k].focus(); });
  });
  loop(root, (t, dt) => {
    m = Math.min(1, m + dt / (calm ? 0.01 : 1.25)); idle += dt;
    if (!touched && !calm && idle > 3.6) show((at + 1) % pictures.length);
    stage.draw(A || B, B, m, t, dt, { spread: 0.45 });
  }, () => { stage = new Stage(root.querySelector('canvas'), pictures, options); });
}
