// The Vitworker hall made of boxes, in the same drawing style as the blocks below (facts.js).
// Every piece knows three places: a = the closed hall, c = the inside with machines, d = the bare steel.
// The roof and the front wall do not vanish: their sheets fly over and become the machines.
import * as THREE from 'three';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const mix = (a, b, k) => a + (b - a) * k;
export const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const C = (h) => new THREE.Color(h);
const INK = C('#1b3550'), BLUE = C('#1f6fd1'), DEEP = C('#1a5fb8'), SKY = C('#8fbcf0'), PALE = C('#dbe7f4'), STEEL = C('#b9c8d7'), WHITE = C('#f7fafd'), BLACK = C('#0b1622'), ARC = C('#ffffff');
const UP = V(0, 1, 0), X = V(1, 0, 0), Z = V(0, 0, 1), NONE = new THREE.Quaternion();
export const HALF = 9, LONG = 36, EAVE = 7, RIDGE = 9.8, BAY = 6;
const FRAMES = LONG / BAY + 1, SLOPE = Math.atan2(RIDGE - EAVE, HALF);
const roofAt = (x) => mix(RIDGE, EAVE, Math.abs(x) / HALF);

const place = (p, s, c, q = NONE) => ({ p, s, c, q });
// square bar between two points
function bar(a, b, w, c, h = w, up = UP) {
  const x = b.clone().sub(a), l = x.length(); x.normalize();
  const z = x.clone().cross(Math.abs(x.dot(up)) > 0.98 ? X : up).normalize(), y = z.clone().cross(x);
  return place(a.clone().lerp(b, 0.5), V(l, h, w), c, new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)));
}
// I-beam: flange, web, flange
function ibeam(a, b, h, w, c, up = UP) {
  const m = bar(a, b, w * 0.18, c, h * 0.8, up), y = UP.clone().applyQuaternion(m.q), f = h * 0.12;
  return [m, ...[-1, 1].map((k) => place(m.p.clone().addScaledVector(y, k * (h - f) / 2), V(m.s.x, f, w), c, m.q))];
}

export function buildHall() {
  const all = [];
  const add = (a, o = {}) => { const e = { a, c: a, d: a, out: V(0, 0, 0), kind: '', ...o }; all.push(e); return e; };
  const many = (list, o) => list.map((a) => add(a, typeof o === 'function' ? o(a) : o));

  /* ---------- steel that stays through the whole scene ---------- */
  for (let f = 0; f < FRAMES; f++) {
    const z = -f * BAY, o = { kind: 'steel', out: V(0, 0, (3 - f) * 1.5) };
    for (const m of [-1, 1]) {
      many(ibeam(V(m * (HALF - 0.3), 0, z), V(m * (HALF - 0.3), EAVE, z), 0.5, 0.36, BLUE, X), o);
      many(ibeam(V(m * (HALF - 0.05), EAVE - 0.176, z), V(0, RIDGE - 0.25, z), 0.42, 0.3, BLUE), o);           // the rafter covers the head of the column
      const front = f ? 0.36 : 0.08, rear = f < FRAMES - 1 ? 0.36 : 0.06;                                   // base plates stop at the end walls
      add(place(V(m * (HALF - 0.3), 0.03, z + (front - rear) / 2), V(0.7, 0.06, front + rear), DEEP), o);
      for (const a of [-1, 1]) for (const b of [-1, 1]) if ((b > 0 ? front : rear) > 0.3) add(place(V(m * (HALF - 0.3) + a * 0.3, 0.1, z + b * 0.27), V(0.08, 0.09, 0.08), STEEL), o);
      many(ibeam(V(m * (HALF - 0.55), 5.02, z), V(m * (HALF - 1.26), 5.02, z), 0.3, 0.26, DEEP), { ...o, top: true });
      for (let k = 0; k < 3; k++) {                              // lattice of the truss
        const x0 = m * k * 2, x1 = m * (k * 2 + 1), x2 = m * (k * 2 + 2);
        many([bar(V(x0, EAVE - 0.07, z), V(x1, roofAt(x1) - 0.41, z), 0.13, SKY), bar(V(x1, roofAt(x1) - 0.41, z), V(x2, EAVE - 0.07, z), 0.13, SKY)], o);
      }
    }
    add(place(V(0, RIDGE - 0.25, z), V(0.16, 0.58, 0.34), DEEP), o);                                             // ridge plate
    many(ibeam(V(-HALF + 0.4, EAVE - 0.25, z), V(HALF - 0.4, EAVE - 0.25, z), 0.34, 0.28, DEEP), o);
  }
  for (let f = 0; f < FRAMES - 1; f++) {
    const z = -f * BAY, dz = (2.5 - f) * 1.5;
    for (const m of [-1, 1]) {
      for (let k = 0; k < 5; k++) { const x = m * mix(0.5, HALF - 0.5, k / 4), y = roofAt(x) + 0.115; add(bar(V(x, y, z), V(x, y, z - BAY), 0.14, STEEL, 0.27), { kind: 'rib', out: V(m * k * 0.25, 2.6, dz) }); }
      for (const y of [2.5, 4.9]) add(bar(V(m * (HALF - 0.02), y, z), V(m * (HALF - 0.02), y, z - BAY), 0.16, STEEL, 0.2), { kind: 'rib', out: V(m * 2.2, 0, dz) });
      if (f % 5 === 0) {
        const x = m * (HALF - 0.3), low = 0.4, high = EAVE - 0.8;
        many([bar(V(x - 0.07, low, z - 0.3), V(x - 0.07, high, z - BAY + 0.3), 0.1, SKY), bar(V(x + 0.07, high, z - 0.3), V(x + 0.07, low, z - BAY + 0.3), 0.1, SKY), ...[[low, 0.35], [low, BAY - 0.35], [high, 0.35], [high, BAY - 0.35]].map(([y, d]) => place(V(x, y, z - d), V(0.04, 0.6, 0.46), DEEP))], { kind: 'rib', out: V(m * 2.2, 0, dz), top: false });
      }
      many(ibeam(V(m * (HALF - 1.1), 5.35, z), V(m * (HALF - 1.1), 5.35, z - BAY), 0.36, 0.26, DEEP), { kind: 'steel', out: V(0, 0, dz) });   // crane rail
    }
  }

  /* ---------- floor ---------- */
  const gone = (a, y = -9) => ({ ...a, p: a.p.clone().add(V(0, y, 0)), s: V(0.001, 0.001, 0.001) });
  for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) {
    const e = i === 0 ? -1 : i === 5 ? 1 : 0, f = j === 0 ? 1 : j === 11 ? -1 : 0;                              // the outer tiles reach the walls
    const a = place(V((i - 2.5) * 3 + e * 0.035, -0.06, -(j + 0.5) * 3 + f * 0.035), V(2.985 + Math.abs(e) * 0.07, 0.12, 2.985 + Math.abs(f) * 0.07), (i + j) % 2 ? BLUE : DEEP);
    add(a, { kind: 'floor', out: V((i - 2.5) * 0.35, -2.4, (5.5 - j) * 0.75), d: gone(a, -5) });
  }

  /* ---------- cladding of the long sides and of the back: walls of the room, dropped for the last view ---------- */
  for (const m of [-1, 1]) for (let j = 0; j < 12; j++) for (let r = 0; r < 3; r++) {
    const y0 = [0, 2.5, 4.75][r], y1 = [2.49, 4.74, EAVE + 0.2][r], a = place(V(m * (HALF + 0.12), (y0 + y1) / 2, -(j + 0.5) * 3), V(0.12, y1 - y0, 2.985), r ? BLUE : WHITE);
    const lit = r === 2 && j % 2 === 0;                          // strip windows, seen from inside
    add(a, { kind: 'wall', out: V(m * (4.6 + r * 0.5), (r - 1) * 0.5, (5.5 - j) * 0.95), c: { ...a, c: r === 0 ? STEEL : lit ? WHITE : PALE }, d: gone(a) });
  }
  const cols = 18, cw = 2 * HALF / cols;
  for (let i = 0; i < cols; i++) {
    const x = -HALF + (i + 0.5) * cw;
    [[0, 2.49], [2.5, 4.93], [4.94, roofAt(x) + 0.1]].forEach(([y0, y1], r) => {
      const a = place(V(x, (y0 + y1) / 2, -LONG - 0.12), V(cw * 0.995, y1 - y0, 0.12), r ? BLUE : WHITE);
      const door = Math.abs(x) < 2 && r < 2;                     // black doorway in the far wall
      add(a, { kind: 'wall', out: V(x * 0.12, (r - 1) * 0.5, -9), c: { ...a, c: door ? BLACK : r ? PALE : STEEL }, d: gone(a) });
    });
  }

  // boards along both slopes close the wall against the roof
  const verge = (m, z) => bar(V(-m * 0.1, RIDGE + 0.05 + 0.1 * Math.tan(SLOPE), z), V(m * (HALF + 0.35), roofAt(HALF + 0.35) + 0.05, z), 0.12, WHITE, 0.62);
  const corner = (m, z) => place(V(m * (HALF + 0.1), (EAVE + 0.1) / 2, z), V(0.22, EAVE + 0.1, 0.22), WHITE);                 // corner trim between the walls
  for (const m of [-1, 1]) { const a = verge(m, -LONG - 0.24 + m * 0.003); add(a, { kind: 'wall', out: V(m * 0.6, 0.8, -9.4), d: gone(a) }); const b = corner(m, -LONG - 0.1); add(b, { kind: 'wall', out: V(m * 1.6, 0, -9), d: gone(b) }); }

  /* ---------- sheets that will turn into machines: front wall, gate, sign, roof ---------- */
  const skin = [], cover = (a, out) => skin.push({ a, out });
  for (const m of [-1, 1]) { cover(verge(m, 0.26 + m * 0.003), V(m * 0.8, 1.4, 9.2)); cover(corner(m, 0.1), V(m * 1.9, 0, 8.8)); }
  for (let i = 0; i < cols; i++) {
    const x = -HALF + (i + 0.5) * cw, gate = Math.abs(x) < 3;
    [[0, 2.49], [2.5, 4.93], [4.94, roofAt(x) + 0.1]].forEach(([y0, y1], r) => {
      if (gate && r < 2) return;
      const window = !r && i > 0 && i < 4, door = !r && i === 14;
      if (window) { cover(place(V(x, 0.45, 0.14), V(cw * 0.995, 0.9, 0.12), WHITE), V(x * 0.16, -0.5, 8.5)); cover(place(V(x, 1.695, 0.12), V(cw * 0.995, 1.59, 0.1), INK), V(x * 0.16, -0.5, 9.4)); return; }
      cover(place(V(x, (y0 + y1) / 2, 0.14), V(cw * 0.995, y1 - y0, 0.12), r ? BLUE : WHITE), V(x * 0.16, (r - 1) * 0.7, 8.5));
      if (door) cover(place(V(x, 1.05, 0.22), V(0.86, 2.1, 0.1), INK), V(x * 0.16, -0.5, 9.4));
    });
  }
  for (let k = 0; k < 7; k++) cover(place(V(0, 4.72 - k * 0.3, 0.1), V(5.9, 0.296, 0.1), k % 2 ? DEEP : BLUE), V(0, 0.2 - k * 0.12, 7));   // shutter, half open
  cover(place(V(-3.06, 2.45, 0.24), V(0.22, 4.9, 0.3), WHITE), V(-0.5, 0, 9.6)); cover(place(V(3.06, 2.45, 0.24), V(0.22, 4.9, 0.3), WHITE), V(0.5, 0, 9.6)); cover(place(V(0, 4.95, 0.24), V(6.34, 0.22, 0.3), WHITE), V(0, 0.5, 9.6));
  cover(place(V(0, 6.55, 0.3), V(7.1, 1.3, 0.14), WHITE), V(0, 1.2, 10.4));
  const word = { V: [[0, 1, 0.5, 0], [0.5, 0, 1, 1]], I: [[0.5, 0, 0.5, 1]], T: [[0, 1, 1, 1], [0.5, 0, 0.5, 1]], W: [[0, 1, 0.25, 0], [0.25, 0, 0.5, 0.8], [0.5, 0.8, 0.75, 0], [0.75, 0, 1, 1]], O: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0, 1, 0], [0, 1, 1, 1]], R: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0.5], [0, 0.5, 1, 0.5], [0.4, 0.5, 1, 0]], K: [[0, 0, 0, 1], [0, 0.45, 1, 1], [0.3, 0.6, 1, 0]], E: [[0, 0, 0, 1], [0, 0, 1, 0], [0, 0.5, 0.8, 0.5], [0, 1, 1, 1]] };
  const wide = { V: 0.5, I: 0.16, T: 0.46, W: 0.7, O: 0.44, R: 0.42, K: 0.44, E: 0.38 };
  let at = 0; const letters = [...'VITWORKER'].map((l) => { const x = at; at += wide[l] + 0.27; return [l, x]; });
  for (const [l, x] of letters) for (const [x0, y0, x1, y1] of word[l]) {
    const w = 0.115, b = bar(V(x - (at - 0.27) / 2 + x0 * wide[l], 6.21 + y0 * 0.68, 0.4), V(x - (at - 0.27) / 2 + x1 * wide[l], 6.21 + y1 * 0.68, 0.4), 0.08, INK, w, Z.clone().cross(X));
    b.s.x += w * (x0 === x1 || y0 === y1 ? 1 : 0.3); cover(b, V(0, 1.2, 11.2));
  }
  const bay = (j) => -(j + 0.5) * 3 + (j === 0 ? 0.14 : j === 11 ? -0.14 : 0), long = (j) => (j % 11 ? 2.985 : 3.27);      // the roof reaches over both end walls
  for (let j = 0; j < 12; j++) cover(place(V(0, RIDGE + 0.31, bay(j)), V(0.62, 0.1, long(j)), PALE), V(0, 8.2, (5.5 - j) * 0.95));                      // ridge cap
  for (const m of [-1, 1]) for (let j = 0; j < 12; j++) for (let k = 0; k < 4; k++) {
    const x = m * mix(0.1, HALF + 0.35, (k + 0.5) / 4), q = new THREE.Quaternion().setFromAxisAngle(Z, -m * SLOPE);
    cover(place(V(x, roofAt(x) + 0.3, bay(j)), V((HALF + 0.25) / Math.cos(SLOPE) / 4 * 0.995, 0.1, long(j)), (j % 3 === 1 && k === 1) ? SKY : PALE, q), V(m * (0.8 + k * 0.7), 6 + (3 - k) * 0.35, (5.5 - j) * 0.95));
  }

  /* ---------- machines, people and stock ---------- */
  const goods = [], put = (a, live) => { goods.push({ c: a, live }); return a; };
  const box = (x, y, z, w, h, d, c, live) => put(place(V(x, y, z), V(w, h, d), c), live);
  const person = (x, z, face, tone, live) => {
    const q = new THREE.Quaternion().setFromAxisAngle(UP, face), mask = V(0, 0, 0.14).applyQuaternion(q);
    put(place(V(x, 0.45, z), V(0.4, 0.9, 0.28), INK, q)); put(place(V(x, 1.25, z), V(0.58, 0.72, 0.34), tone, q), live); put(place(V(x, 1.78, z), V(0.3, 0.32, 0.3), WHITE, q)); put(place(V(x + mask.x, 1.78, z + mask.z), V(0.26, 0.16, 0.08), INK, q));
  };
  const swing = (t) => Math.sin(t * 0.55), arc = (p, s, t, i) => { const on = Math.sin(t * 0.9 + i * 2.1) > -0.6 ? 0.6 + 0.7 * hash(Math.floor(t * 24) + i) : 0.001; s.multiplyScalar(on); };

  { // 01 cutting: table with a travelling gantry
    const x = -4.9, z = -8.5, w = 4.6, l = 8;
    for (const m of [-1, 1]) { box(x + m * w / 2, 0.5, z, 0.3, 1, l, DEEP); box(x, 0.5, z + m * l / 2, w, 1, 0.3, DEEP); box(x + m * (w / 2 + 0.05), 1.06, z, 0.16, 0.12, l + 0.4, WHITE); }
    for (let k = 0; k < 15; k++) box(x, 0.86, z - l / 2 + 0.55 + k * 0.49, w - 0.3, 0.16, 0.08, INK);
    box(x, 0.98, z + 0.5, 3.5, 0.06, 5, STEEL);
    for (let k = 0; k < 6; k++) box(x - 0.9 + (k % 3) * 0.9, 1.02, z + 2 - (k > 2 ? 0.95 : 0), 0.55, 0.02, 0.6, INK);
    const ride = (p, s, t) => { p.z += swing(t) * 2.4; }, head = (p, s, t) => { p.z += swing(t) * 2.4; p.x += Math.sin(t * 1.3) * 1.3; };
    for (const m of [-1, 1]) box(x + m * (w / 2 + 0.05), 1.6, z, 0.4, 1.05, 0.7, BLUE, ride);
    box(x, 2.1, z, w + 0.5, 0.42, 0.46, BLUE, ride); box(x, 1.95, z + 0.36, 0.55, 0.8, 0.34, WHITE, head); box(x, 1.4, z + 0.36, 0.13, 0.5, 0.13, INK, head);
    box(x, 1.08, z + 0.36, 0.3, 0.12, 0.3, ARC, (p, s, t) => { head(p, s, t); s.multiplyScalar(0.5 + hash(Math.floor(t * 24))); });
    for (let k = 0; k < 7; k++) box(x, 1.05, z + 0.36, 0.07, 0.07, 0.07, SKY, (p, s, t) => { head(p, s, t); const u = (t * 1.7 + k / 7) % 1, a = k * 2.4 + Math.floor(t * 1.7 + k / 7); p.x += Math.cos(a) * u * 0.8; p.z += Math.sin(a) * u * 0.8; p.y += Math.sin(u * Math.PI) * 0.5; s.multiplyScalar(1 - u * 0.7); });
    box(x + 3.1, 0.7, z + 2.9, 0.6, 1.4, 0.6, INK); box(x + 3.1, 1.6, z + 2.9, 0.7, 0.5, 0.1, SKY); person(x + 3.1, z + 3.9, Math.PI, BLUE);
  }
  { // 02 bending: press brake facing the aisle
    const x = 5.9, z = -8.5, l = 6;
    for (const m of [-1, 1]) { box(x + 0.5, 1.9, z + m * l / 2, 1.5, 3.8, 0.34, BLUE); box(x - 0.55, 3.2, z + m * l / 2, 1, 1.2, 0.34, BLUE); box(x - 0.55, 0.6, z + m * l / 2, 1, 1.2, 0.34, BLUE); box(x + 0.2, 0.08, z + m * l / 2, 2.4, 0.16, 0.7, INK); }
    const ram = (p, s, t) => { p.y -= 0.5 * Math.max(0, Math.sin(t * 1.3)) ** 2; };
    box(x - 0.62, 0.75, z, 0.5, 1.2, l - 0.4, DEEP); box(x - 0.62, 1.42, z, 0.2, 0.16, l - 0.5, WHITE);
    box(x - 0.62, 3.1, z, 0.6, 1.5, l - 0.4, WHITE, ram); box(x - 0.62, 2.2, z, 0.16, 0.36, l - 0.5, INK, ram);
    for (let k = 0; k < 5; k++) box(x - 0.95, 3.2, z - 2.2 + k * 1.1, 0.06, 0.7, 0.7, k === 2 ? SKY : BLUE, ram);
    box(x + 0.7, 4.04, z, 1, 0.5, l + 0.34, INK);
    const bend = (p, s, t, i, q) => { const k = Math.max(0, Math.sin(t * 1.3)) ** 2; p.y += 0.25 * k; q.setFromAxisAngle(Z, -0.35 * k); };
    box(x - 1, 1.54, z, 1.4, 0.06, 4, STEEL, bend); person(x - 2.5, z + 0.9, Math.PI / 2, SKY); person(x - 2.5, z - 1.2, Math.PI / 2, BLUE);
    for (const a of [-0.8, 0.8]) box(x + 0.2 + a, 0.075, z + 5.1, 0.16, 0.15, 1.8, INK); for (let k = 0; k < 5; k++) box(x + 0.2, 0.2 + k * 0.1, z + 5.1, 2.6, 0.1, 1.7, k % 2 ? PALE : STEEL);
  }
  { // drill press behind the brake
    const x = 5.6, z = -14.6, dip = (p, s, t) => { p.y -= 0.22 * Math.abs(Math.sin(t * 0.9)); };
    box(x + 0.4, 0.15, z, 2.4, 0.3, 1.5, INK); box(x + 1.2, 1.8, z, 0.5, 3.2, 0.5, BLUE); box(x + 0.4, 3, z, 2.2, 0.5, 0.6, BLUE); box(x + 0.1, 0.65, z, 1.3, 0.7, 1.1, DEEP);
    box(x + 0.1, 1.06, z, 1.5, 0.12, 1.2, WHITE); box(x - 0.2, 2.65, z, 0.55, 0.9, 0.6, WHITE, dip); box(x - 0.2, 1.8, z, 0.12, 0.9, 0.12, INK, dip); person(x - 1.5, z, Math.PI / 2, SKY);
  }
  // 03 welding: two booths
  [-19, -27].forEach((z, n) => {
    const x = -5.2;
    for (let k = 0; k < 7; k++) box(x - 2.4 + k * 0.72, 1.45, z - 2.6 + (k % 2 ? 0.04 : -0.04), 0.74, 2.3, 0.08, k % 2 ? SKY : BLUE);
    box(x - 0.24, 2.66, z - 2.6, 5.2, 0.12, 0.12, INK); for (const a of [-2.86, 2.38]) { box(x + a, 1.36, z - 2.6, 0.12, 2.72, 0.12, INK); box(x + a, 0.03, z - 2.6, 0.44, 0.06, 0.5, INK); }     // the curtain hangs on a rail between two posts
    box(x, 1, z, 3, 0.16, 1.7, INK); for (const a of [-1, 1]) for (const b of [-1, 1]) box(x + a * 1.3, 0.46, z + b * 0.7, 0.16, 0.92, 0.16, STEEL);
    for (const p of ibeam(V(x - 1.3, 1.3, z), V(x + 1.3, 1.3, z), 0.42, 0.34, STEEL)) put(p);
    box(x + 1, 1.75, z, 0.16, 0.6, 0.9, PALE);
    box(x + 0.5, 1.6, z + 0.2, 0.34, 0.34, 0.34, ARC, (p, s, t) => arc(p, s, t, n));
    for (let k = 0; k < 6; k++) box(x + 0.5, 1.55, z + 0.25, 0.06, 0.06, 0.06, SKY, (p, s, t) => { const u = (t * 1.5 + k / 6) % 1, a = k * 2.4 + Math.floor(t * 1.5 + k / 6); p.x += Math.cos(a) * u * 0.7; p.z += Math.abs(Math.sin(a)) * u; p.y += Math.sin(u * 2.6) * 0.6 - u * 0.4; s.multiplyScalar(1 - u * 0.6); });
    person(x - 0.2, z + 1.35, Math.PI, n ? SKY : BLUE); box(x + 2.4, 0.55, z + 0.5, 0.6, 1.1, 0.9, DEEP); box(x + 2.4, 1.18, z + 0.5, 0.5, 0.1, 0.7, WHITE);
  });
  { // 04 assembly: a two-level frame under the crane
    const x = 5.1, z = -23.5, w = 4.4, l = 10;
    for (const a of [-1, 1]) for (const b of [-1, 0, 1]) for (const p of ibeam(V(x + a * w / 2, 0, z + b * l / 2), V(x + a * w / 2, 4.12, z + b * l / 2), 0.36, 0.3, BLUE, X)) put(p);
    for (const a of [-1, 1]) for (const b of [-1, 0, 1]) box(x + a * w / 2, 0.03, z + b * l / 2, 0.62, 0.06, 0.56, INK);
    for (const y of [2.4, 4]) { for (const a of [-1, 1]) put(bar(V(x + a * w / 2, y, z - l / 2), V(x + a * w / 2, y, z + l / 2), 0.24, DEEP, 0.3)); for (const b of [-1, 0, 1]) put(bar(V(x - w / 2, y, z + b * l / 2), V(x + w / 2, y, z + b * l / 2), 0.24, DEEP, 0.3)); }
    for (let k = 0; k < 10; k++) box(x, 2.59, z - l / 2 + 0.55 + k * 0.8, w, 0.08, 0.795, k % 2 ? PALE : WHITE); put(bar(V(x - w / 2, 2.4, z + 3), V(x + w / 2, 2.4, z + 3), 0.16, DEEP, 0.3));
    for (let k = 0; k < 11; k++) box(x - w / 2, 3.1, z - l / 2 + 0.1 + k * 0.8, 0.07, 0.95, 0.07, STEEL); box(x - w / 2, 3.6, z - 0.9, 0.1, 0.1, 8.1, INK);
    const step = (k) => V(x - 0.8, 0.292 * (k + 1), z + 6.26 - k * 0.42);                                                                               // stairs up to the platform: treads between two stringers
    for (let k = 0; k < 8; k++) { const s = step(k); box(s.x, s.y, s.z, 1.2, 0.08, 0.36, INK); } for (const m of [-1, 1]) put(bar(step(-0.6).add(V(m * 0.63, 0, 0)), step(7.57).add(V(m * 0.63, 0, 0)), 0.07, BLUE, 0.26));
    person(x - 3.2, z + 3, 0.6, BLUE); person(x + 0.9, z + 3.4, 2.4, SKY);
    for (const p of ibeam(V(x - 2.6, 4.5, z + 2.4), V(x + 2, 4.5, z + 2.4), 0.4, 0.34, WHITE)) { put(p); goods[goods.length - 1].top = true; }                     // the load of the crane goes when the crane does
  }
  for (let k = 0; k < 9; k++) for (const p of ibeam(V(-8 + (k % 3) * 0.42, 0.3 + Math.floor(k / 3) * 0.4, -33.8), V(-8 + (k % 3) * 0.42, 0.3 + Math.floor(k / 3) * 0.4, -30.4), 0.38, 0.34, k % 2 ? STEEL : BLUE)) put(p);
  for (const z of [-33.2, -31]) box(-7.58, 0.055, z, 1.5, 0.11, 0.2, INK);
  for (let k = 0; k < 4; k++) { const h = 1.1 + hash(k) * 0.8; box(7.6, h / 2, -31.4 - k * 1.1, 1.3, h, 0.9, k % 2 ? STEEL : INK); }

  // sheets take over the jobs: a sheet goes to the goods lying nearest along the hall, some are shared by two parts
  const byZ = (f) => (p, q) => f(q) - f(p);
  skin.sort(byZ((s) => s.a.p.z + s.a.p.y * 0.01)); goods.sort(byZ((g) => g.c.p.z));
  const count = Math.max(skin.length, goods.length);
  for (let i = 0; i < count; i++) {
    const s = skin[Math.floor(i * skin.length / count)], g = goods[Math.floor(i * goods.length / count)];
    add(s.a, { kind: 'skin', out: s.out, c: g.c, d: gone(g.c), live: g.live, top: g.top, seed: i });
  }
  // bridge crane
  const z = -21.1, o = { kind: 'steel', out: V(0, 1.2, 0) };
  many(ibeam(V(-HALF + 1.25, 5.95, z), V(HALF - 1.25, 5.95, z), 0.7, 0.5, WHITE), o); for (const m of [-1, 1]) add(place(V(m * (HALF - 1.1), 5.7, z), V(0.3, 0.34, 2.4), INK), o);
  add(place(V(4.8, 6.45, z), V(1.3, 0.4, 1), INK), o);
  for (const m of [-1, 1]) add(bar(V(4.8, 6.3, z + m * 0.36), V(4.8, 5.4, z + m * 0.36), 0.05, INK), o); add(place(V(4.8, 5.3, z), V(0.34, 0.26, 0.84), INK), o);
  for (const m of [-1, 1]) { const b = bar(V(4.8, 5.2, z), V(4.8 + m * 0.9, 4.69, z), 0.05, INK), none = { ...b, s: V(0.001, 0.001, 0.001) }; add(none, { kind: 'steel', c: b, d: none, out: o.out, top: true }); }

  // roof steel: on a phone it is lifted away while the four zones are shown from above
  for (const e of all) e.top ??= (e.kind === 'steel' || e.kind === 'rib') && e.a.p.y > 5;

  // who moves first: 0..1 for taking apart, putting together, undressing
  all.forEach((e, i) => {
    const r = hash(i + 300), y = clamp01(e.a.p.y / RIDGE), z = clamp01(-e.a.p.z / LONG);
    e.late = [(e.kind === 'skin' ? 0.1 : e.kind === 'wall' ? 0.45 : 0.65) * 0.8 + (1 - y) * 0.12 + r * 0.08, e.kind === 'skin' ? 0.25 + clamp01(-e.c.p.z / LONG) * 0.55 + r * 0.2 : r * 0.2, e.kind === 'skin' ? 0.1 + r * 0.4 : (1 - y) * 0.3 + z * 0.4 + r * 0.3];
    e.r = [hash(i + 11) - 0.5, hash(i + 23), hash(i + 37) - 0.5];
  });
  return all;
}
const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const ZONES = [['Cutting', V(-4.9, 2.6, -8.5)], ['Welding', V(-5.2, 2.7, -21.6)], ['Assembly', V(5.1, 4.7, -23.5)], ['Bending and drilling', V(5.9, 4.3, -8.5)]];
