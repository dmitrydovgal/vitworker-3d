// Four services in one pinned screen: text on the left, a drawing in light steel on the right.
// Every drawing is a list of solid parts put down anew each frame (solids.js). Between two services
// the bars of one drawing fly into the places of the bars of the next one.
// Units are close to metres, y is up, each drawing sits around the origin.
import { TAU, clamp, smooth, mix, mix3, add, sub, cross, len, norm, mod, hash, X, Y, Z, NONE, spin, qrot, STEEL, PALE, PLATE, BOLT, BLUE, DEEP, INK, STONE, WOOD, GLASS, COPPER, Pen, Solids, addShape, cutBeam, flat, person, along } from './solids.js?v=8';

const HALF_TURN = spin(Y, Math.PI), ONE = [1, 1, 1];

/* ---------- 01 a hall that keeps growing: members fly in, lock, and travel away ---------- */
const HALL = { half: 2.6, base: -1.7, slope: 0.38, top: 1.9, deep: 0.3, out: 2.75, face: 2.45, plate: 0.03, step: 1.75 };
const roof = (x) => HALL.top - HALL.slope * x;                 // upper side of the rafter, x from the ridge
{
  const { base, deep, out, face, plate, slope } = HALL, a = 0.025, b = face - plate, low = roof(b) - deep;
  addShape('column', cutBeam([out, base], [out, roof(out)], [face, roof(face)], [face, base], 0.03, 0.26), true);
  addShape('rafter', cutBeam([a, roof(a) - deep], [b, low], [b, roof(b)], [a, roof(a)], 0.028, 0.22), true);
  addShape('haunch', flat([[b - 0.72, low + slope * 0.72], [b, low - 0.25], [b, low]], 0.024), true);
  addShape('rib', flat([[0, 0], [0.13, 0], [0.03, 0.24], [0, 0.24]], 0.02), true);
}
function structures(pen, t) {
  const { half, base, deep, out, face, plate, slope, step } = HALL, COUNT = 8, SPEED = 0.28, run = t * SPEED, tilt = Math.atan(slope), down = [Math.cos(tilt), -Math.sin(tilt), 0], up = [Math.sin(tilt), Math.cos(tilt), 0];
  const b = face - plate, low = roof(b) - deep, on = (x, h) => add([x, roof(x), 0], up, h);                       // h above the rafter
  for (let k = 0; k < COUNT; k++) {
    const s = mod(k + run, COUNT), z = 4.6 - s * step, fade = 1 - smooth(COUNT - 1.5, COUNT - 0.15, s);          // s: age of the frame, in bays
    const no = Math.floor((k + run) / COUNT) * COUNT + COUNT - k;
    for (const m of [-1, 1]) pen.group([0, 0, z], m < 0 ? HALF_TURN : NONE, 1, fade, () => {
      const c = 1 - smooth(m < 0 ? 0.1 : 0.28, m < 0 ? 0.95 : 1.13, s), r = 1 - smooth(m < 0 ? 0.85 : 1.05, m < 0 ? 1.7 : 1.9, s), way = -m;      // the frame of the left side is turned round
      const ground = smooth(0, 0.35, s); pen.box([half + 0.12, base - 0.12, 0], [1.75, 0.14, step - 0.02], STONE, ground);
      for (const a of [-1, 1]) for (const d of [-1, 1]) pen.tube([half + a * 0.24, base - 0.05, d * 0.2], [half + a * 0.24, base + 0.05, d * 0.2], 0.035, PALE, ground);   // anchors wait in the ground
      pen.group([c * 2.0, c * 0.5, -way * c * 1.4], NONE, 1, 1 - c, () => {
        pen.put('column', [0, 0, 0], NONE, ONE, STEEL); pen.box([half, base - 0.025, 0], [0.64, 0.05, 0.54], PLATE);
        for (const a of [-1, 1]) pen.put('rib', [half + a * 0.15, base, 0], a > 0 ? NONE : HALF_TURN, ONE, PLATE);
        pen.put('box', add([half, roof(half), 0], up, 0.013), along(down), [0.345, 0.026, 0.3], PLATE);
        for (const d of [-1, 1]) for (const y of [low - 0.24, low]) pen.box([half, y, d * 0.072], [0.24, 0.024, 0.115], PLATE);      // stiffeners behind the knee
      });
      for (const a of [-1, 1]) for (const d of [-1, 1]) pen.bolt([half + a * 0.24, base, d * 0.2], Y, 0.075, smooth(1.0 + (a + d) * 0.05, 1.4 + (a + d) * 0.05, s));
      pen.group([-r * 0.4, r * 2.0, -way * r * 0.7], NONE, 1, 1 - r, () => {
        pen.put('rafter', [0, 0, 0], NONE, ONE, STEEL); pen.put('haunch', [0, 0, 0], NONE, ONE, STEEL);
        pen.bar([b, low - 0.2385, 0], [b - 0.72, low + slope * 0.72 - 0.0115, 0], 0.024, 0.2, STEEL, 1);
        pen.box([b + plate / 2, roof(b) - (deep + 0.3) / 2 - 0.004, 0], [plate, deep + 0.3, 0.26], PLATE); pen.box([0.0125, roof(0) - deep / 2 - 0.02, 0], [0.025, deep + 0.06, 0.26], PLATE);
      });
      [0.075, 0.2, 0.37, 0.49].forEach((d, i) => { for (const w of [-1, 1]) pen.bolt([b, roof(b) - d, w * 0.075], [-1, 0, 0], 0.052, smooth(1.9 + i * 0.05, 2.25 + i * 0.05, s)); });
      [0.08, 0.17, 0.26].forEach((d, i) => { for (const w of [-1, 1]) pen.bolt([0.025, roof(0) - d, w * 0.07], X, 0.05, smooth(2.0 + i * 0.05, 2.35 + i * 0.05, s)); });
      // purlins, wall rails and bracing run to the younger frame once it stands
      const reach = (g) => [0, way * -step * g];
      [0.17, 0.93, 1.69, 2.44].forEach((x, i) => {
        const g = smooth(2.95 + i * 0.09, 3.5 + i * 0.09, s), p = on(x, 0.065); if (g < 0.01) return;
        pen.put('box', [p[0], p[1], -way * step * g / 2], along(down), [0.065, 0.13, step * g], PALE, g); pen.put('box', add(on(x, 0.055), down, 0.041), along(down), [0.016, 0.11, 0.14], PLATE, g);
        for (const w of [-1, 1]) pen.bolt(add(add(on(x, 0.06), down, 0.049), Z, w * 0.04), down, 0.036, g);
      });
      [-1.05, -0.35, 0.35].forEach((y, i) => {
        const g = smooth(2.1 + i * 0.1, 2.7 + i * 0.1, s); if (g < 0.01) return;
        pen.box([out + 0.04, y, -way * step * g / 2], [0.08, 0.12, step * g], PALE, g); pen.box([out + 0.01, y - 0.07, 0], [0.08, 0.02, 0.2], PLATE, g); for (const w of [-1, 1]) pen.bolt([out + 0.08, y, w * 0.05], X, 0.038, g);
      });
      { const g = smooth(1.95, 2.6, s), y = 0.52, l = step - 0.03; if (g > 0.01) pen.box([half, y, -way * (0.015 + l * g / 2)], [0.11, 0.13, l * g], STEEL, g); }     // strut between the column webs
      if (k % 4 === 1) for (const d of [-1, 1]) {
        const g = smooth(2.5, 3.2, s), a = [half + d * 0.03, d > 0 ? base + 0.3 : 0.36, -way * 0.14], e = [half + d * 0.03, d > 0 ? 0.36 : base + 0.3, -way * (step - 0.14)]; if (g < 0.01) continue;
        const end = mix3(a, e, g), dir = norm(sub(e, a)); pen.tube(a, end, 0.045, PALE, g); if (g > 0.6) pen.tube(mix3(a, e, 0.56), mix3(a, e, 0.66), 0.075, PLATE, smooth(0.6, 1, g));
        for (const [q, h, w] of [[a, g, 1], [e, smooth(0.9, 1, g), -1]]) { pen.put('box', [half + d * 0.0, q[1], q[2]], NONE, [0.022, 0.24, 0.24], PLATE, h); for (const i of [0.0, 0.07]) pen.bolt(add([half + d * 0.052, q[1], q[2]], dir, w * i), [d, 0, 0], 0.035, h); }
      }
      for (const h of [0, 1]) {                                   // profiled sheets, two to a bay
        const g = smooth(4.05 + h * 0.3, 4.7 + h * 0.3, s), a = on(0.05, 0.133), e = on(out + 0.22, 0.133), l = len(sub(e, a)), mid = add(mix3(a, e, 0.5), up, (1 - g) * 0.8);
        pen.put('sheet', add(mid, Z, -way * step * (0.25 + h * 0.5)), along(down), [l, 1, step / 2], BLUE, g);
        const v = smooth(4.75 + h * 0.25, 5.35 + h * 0.25, s), y0 = base - 0.03, y1 = roof(out) - 0.03;
        pen.put('sheet', [out + 0.082 + (1 - v) * 0.7, (y0 + y1) / 2, -way * step * (0.25 + h * 0.5)], along([0, -1, 0], X), [y1 - y0, 1, step / 2], PALE, v);
      }
      { const g = smooth(4.7, 5.2, s); pen.put('box', add(on(0.075, 0.182), Z, -way * step / 2), along(down), [0.3, 0.014, step], PALE, g); }
      // a fitter at every second frame tightens the anchors, another one watches the rafter land
      if (m > 0 && k % 2 === 0) person(pen, { p: [out + 0.42, base - 0.05, 0.05], yaw: -Math.PI / 2, s: 0.5, light: smooth(0.5, 0.9, s), skin: k, jacket: k % 4 ? BLUE : DEEP, hat: k % 4 ? PALE : BLUE, hands: [[-0.12, 1.2, 0.42], [0.1, 1.16 + Math.sin(t * 5 + k) * 0.03, 0.42]], hold: [(p) => pen.tube(add(p, [-0.02, 0, 0.02]), add(p, [0.3, 0.02, 0.1]), 0.035, PALE)] });
      if (m < 0 && k % 2 === 1) person(pen, { p: [half - 0.62, base - 0.05, 0.25], yaw: 2.4, s: 0.5, light: smooth(0.5, 0.9, s), skin: k + 1, jacket: BLUE, hat: PALE, look: 0.3, hands: [[-0.3, 1.62 + Math.sin(t * 2 + k) * 0.05, 0.22], null] });
    });
    pen.group([0, 0, z], NONE, 1, fade, () => {
      pen.label([out + 0.3, roof(out) + 0.2, 0], `Frame ${String(mod(no, 1000)).padStart(3, '0')}`, smooth(1.9, 2.2, s) * (1 - smooth(3.0, 3.5, s)), 'warm');
      pen.label([-half - 0.5, base - 0.32, 0.2], 'Base plate', smooth(0.95, 1.2, s) * (1 - smooth(1.8, 2.2, s)));
    });
  }
}

/* ---------- 02 a beam slides under the torch, the seam grows behind it ---------- */
function welding(pen, t) {
  const SPEED = 0.42, P = 0.7, H = 0.95, W = 0.85, F = 0.12, T = 0.05, L = 4.6, run = t * SPEED, joint = [P, -H + F, T];
  for (const m of [-1, 1]) pen.box([0, m * (H - F / 2), 0], [L * 2, F, W * 2], STEEL);
  pen.box([0, 0, 0], [L * 2, 2 * (H - F), 2 * T], STEEL);
  pen.box([0, H - F - 0.03, T + 0.03], [L * 2, 0.045, 0.045], PALE, 1, spin(X, Math.PI / 4));                   // the upper seam is done already
  // stiffeners behind the web, bolt holes in the flange and tack welds show the travel
  for (let k = 0; k < 6; k++) {
    const x = L - mod(k * 1.533 + run, 9.2);
    pen.box([x, 0, -(T + W - 0.05) / 2], [0.08, 2 * (H - F), W - 0.05 - T], STEEL);
    for (const z of [0.55, -0.55]) for (const d of [0.6, 0.93]) { pen.tube([x + d, H - 0.002, z], [x + d, H + 0.004, z], 0.2, PALE); pen.tube([x + d, H, z], [x + d, H + 0.007, z], 0.16, [0.03, 0.04, 0.05]); }
  }
  for (let k = 0; k < 14; k++) { const x = P + 4.2 - mod(k * 0.7 + run, 9.8); if (x > P + 0.1) for (const d of [-0.05, 0, 0.05]) pen.put('ball', [x + d, -H + F + 0.02, T + 0.02], NONE, [0.09, 0.09, 0.09], PALE); }
  // seam: scales behind the arc
  const GAP = 0.052, SCALES = 84, shift = mod(run, GAP), lean = spin(X, Math.PI / 4);
  for (let k = 0; k < SCALES; k++) {
    const x = P - shift - k * GAP, hot = 1 - clamp((P - x) / 1.15);
    pen.put('ball', [x, -H + F + 0.028, T + 0.028], lean, [0.105, 0.19, 0.11], PALE, smooth(-0.02, 0.05, P - x + 0.03), hot * hot);
  }
  // rollers carry the beam and turn with it, their stands are anchored to the floor
  pen.box([0, -H - 1.46, 0], [L * 2, 0.1, 3.4], STONE);
  for (const x of [-2.5, 0.05, 2.6]) {
    const y = -H - 0.17, a = -run / 0.17;
    pen.tube([x, y, -1.02], [x, y, 1.02], 0.34, PLATE); for (const m of [-1, 1]) {
      pen.tube([x, y, m * 1.02], [x, y, m * 1.2], 0.12, PALE); for (let i = 0; i < 5; i++) { const u = a + i / 5 * TAU; pen.bolt([x + Math.cos(u) * 0.105, y + Math.sin(u) * 0.105, m * 1.02], [0, 0, m], 0.05); }
      pen.box([x, y - 0.03, m * 1.16], [0.3, 0.34, 0.1], DEEP); pen.box([x, y - 0.72, m * 1.16], [0.16, 1.04, 0.1], DEEP); for (const d of [-0.1, 0.1]) pen.bolt([x + d, y - 0.13, m * 1.21], [0, 0, m], 0.045);
    }
    pen.box([x, y - 0.6, 0], [0.12, 0.16, 2.22], DEEP);
    for (const m of [-1, 1]) { pen.box([x, y - 1.225, m * 1.16], [0.44, 0.03, 0.36], PLATE); for (const a of [-1, 1]) for (const d of [-1, 1]) pen.bolt([x + a * 0.16, y - 1.21, m * 1.16 + d * 0.12], Y, 0.05); }
  }
  // torch: nozzle, swan neck, grip with its trigger, cable
  const weave = Math.sin(t * 7) * 0.025, dir = norm([0.72, 0.85, 0.5]), tip = add(add(joint, dir, 0.2), [0, weave, -weave]), at = (d) => add(tip, dir, d);
  pen.tube(joint, at(0.08), 0.022, PALE, 1, 1); pen.tube(at(0.06), at(0.44), 0.235, COPPER, 1, 0, 'cone'); pen.tube(at(0.0), at(0.1), 0.06, COPPER); pen.tube(at(0.43), at(0.47), 0.26, INK); pen.tube(at(0.46), at(0.6), 0.2, PLATE);
  const n0 = at(0.58), n1 = at(1.0), n3 = add(at(1.05), [0.36, -0.02, 0.1]), grip = add(n3, [0.8, 0.12, 0.22]), axis = norm(sub(grip, n3)), neck = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12; neck.push(mix3(mix3(n0, n1, u), mix3(n1, n3, u), u)); }
  pen.hose(neck, 0.12, COPPER); pen.tube(add(n3, axis, -0.06), add(n3, axis, 0.05), 0.2, PLATE); pen.tube(add(n3, axis, 0.04), grip, 0.22, INK); pen.tube(add(grip, axis, -0.02), add(grip, axis, 0.1), 0.17, PLATE);
  for (let i = 0; i < 3; i++) pen.tube(add(n3, axis, 0.1 + i * 0.05), add(n3, axis, 0.125 + i * 0.05), 0.245, PLATE);
  const under = norm(sub([0, -1, 0], axis.map((v) => -v * axis[1]))), on = (u, d) => add(add(n3, axis, u), under, d);                                  // trigger in its guard, end cap of the grip
  pen.hose([on(0.27, 0.09), on(0.29, 0.2), on(0.36, 0.23), on(0.45, 0.2), on(0.48, 0.09)], 0.028, PLATE); pen.bar(on(0.33, 0.1), on(0.38, 0.17), 0.05, 0.05, COPPER);
  const cable = []; for (let i = 0; i <= 20; i++) { const u = i / 20; cable.push(add(add(grip, axis, 0.06 + u * 0.5), [u * 2.1, u * u * 2.6 + Math.sin(u * 5 + t * 0.8) * 0.06 * u, u * 0.3])); }
  pen.hose(cable, 0.13, INK);
  // arc light, sparks in ballistic arcs, smoke
  const flick = 0.65 + 0.35 * hash(Math.floor(t * 24)); pen.arc = flick; pen.glows.push({ p: joint, r: 0.95 * flick, k: 0.9 });
  for (let i = 0; i < 90; i++) {
    const life = 0.55 + hash(i) * 0.6, turn = t / life + hash(i + 50), age = (turn % 1) * life, id = i + Math.floor(turn) * 97, a = hash(id) * TAU, v = 0.7 + hash(id + 1) * 1.9;
    const pos = (q) => [joint[0] + Math.cos(a) * v * q, Math.max(-H + F + 0.01, joint[1] + (0.8 + hash(id + 2) * 2.1) * q - 3.2 * q * q), joint[2] + (0.25 + Math.abs(Math.sin(a))) * v * q];
    pen.sparks.push([pos(age), pos(Math.max(0, age - 0.05)), 1 - age / life]);
  }
  for (let i = 0; i < 22; i++) { const u = mod(i / 22 + t * 0.16, 1); pen.puffs.push({ p: [P - u * 0.55 + Math.sin(u * 7 - t * 0.7 + i) * 0.16 * u, joint[1] + 0.25 + u * 2.5, T + 0.12 + Math.cos(u * 5 + i * 2.1) * 0.16 * u], r: 0.09 + u * 0.42, k: 0.13 * Math.sin(Math.min(1, u * 1.06) * Math.PI) }); }
  pen.label(add(grip, [0.05, 0.42, 0]), 'MAG 135', 1, 'warm');
  pen.label([-0.95, -H - 0.36, W + 0.25], 'Weld seam', 1);
}

/* ---------- 03 a conveyor carries people through the gate, they come out as a crew ---------- */
const TRADES = ['Welder', 'Fitter', 'Locksmith', 'Painter', 'CNC operator'];
const PLAIN = [[0.42, 0.40, 0.38], [0.34, 0.38, 0.36], [0.46, 0.43, 0.40], [0.36, 0.36, 0.42], [0.44, 0.40, 0.42]], WORK = [DEEP, BLUE, [0.13, 0.32, 0.62], [0.74, 0.79, 0.84], BLUE], HATS = [[0.92, 0.70, 0.30], PALE, BLUE, PALE, PALE];
const TOOLS = [                                                // what the left or right hand carries after the gate
  (pen, k) => [(p) => pen.group(p, NONE, 1, k, () => { pen.put('ball', [0, -0.13, 0], NONE, [0.2, 0.28, 0.12], INK); pen.box([0, -0.11, 0.055], [0.12, 0.07, 0.02], GLASS); pen.tube([-0.07, 0.0, 0], [0.07, 0.0, 0], 0.022, PALE); }), null],
  (pen, k) => [(p) => pen.group(p, NONE, 1, k, () => { pen.box([0, -0.2, 0], [0.15, 0.2, 0.38], BLUE); pen.box([0, -0.13, 0], [0.156, 0.016, 0.386], INK); for (const z of [-0.09, 0.09]) { pen.box([0, -0.052, z], [0.02, 0.112, 0.02], INK); pen.box([0.08, -0.13, z], [0.012, 0.05, 0.035], PALE); } pen.tube([0, 0, -0.1], [0, 0, 0.1], 0.024, INK); }), null],
  (pen, k) => [(p) => pen.group(p, NONE, 1, k, () => { pen.box([0, -0.02, 0.08], [0.018, 0.035, 0.34], PALE); for (const y of [-0.036, 0.036]) pen.box([0, -0.02 + y, 0.275], [0.02, 0.028, 0.075], PALE); pen.box([0, -0.02, 0.232], [0.02, 0.09, 0.03], PALE); }), null],
  (pen, k) => [(p) => pen.group(p, NONE, 1, k, () => { pen.tube([0, -0.34, 0], [0, -0.12, 0], 0.2, PALE); pen.tube([0, -0.122, 0], [0, -0.112, 0], 0.215, PLATE); for (const x of [-1, 1]) pen.bar([x * 0.1, -0.13, 0], [0, -0.005, 0], 0.012, 0.012, PLATE); pen.tube([0, -0.27, 0], [0, -0.19, 0], 0.204, BLUE); }), null],
  (pen, k) => [(p) => pen.group(p, spin(X, -0.5), 1, k, () => { pen.box([-0.02, -0.02, 0.1], [0.02, 0.18, 0.26], INK); pen.box([-0.032, -0.02, 0.1], [0.006, 0.15, 0.23], GLASS); }), null],
];
// where the wrists are once a person has the tool: [right, left]; null hangs down
const POSES = [[[-0.27, 0.93, 0.1], null], [null, [0.2, 0.98, 0.06]], [[-0.24, 1.08, 0.24], null], [null, null], [[-0.1, 1.12, 0.3], [0.13, 1.09, 0.29]]];
const REST = [[-0.262, 0.9, 0.05], [0.262, 0.9, 0.05]];
function outsourcing(pen, t) {
  const COUNT = 5, GAP = 1.55, SPAN = COUNT * GAP, SPEED = 0.42, gate = -0.35, FLOOR = -0.46;
  pen.group([0, -0.95, 0], NONE, 1, 1, () => {
    for (let k = 0; k < COUNT; k++) {
      const way = k * GAP + t * SPEED, x = mod(way, SPAN) - SPAN / 2, light = smooth(-SPAN / 2, -SPAN / 2 + 0.6, x) * (1 - smooth(SPAN / 2 - 0.6, SPAN / 2, x)), ready = smooth(gate - 0.05, gate + 0.5, x), tool = smooth(gate + 0.15, gate + 0.6, x);
      person(pen, { p: [x, 0, 0], yaw: Math.PI / 2 - 0.3 + Math.sin(t * 0.5 + k * 2) * 0.05, light, look: Math.sin(t * 0.45 + k * 1.7) * 0.32, hands: POSES[k].map((h, i) => add(mix3(REST[i], h || REST[i], tool), Z, Math.sin(t * 0.9 + k + i) * 0.008)), ready, jacket: mix3(PLAIN[k], WORK[k], ready), legs: mix3([0.20, 0.23, 0.30], INK, ready), hat: HATS[k], skin: [0, 2, 3, 1, 4][k], hold: TOOLS[k](pen, tool), grip: tool });
      // corner marks close around a person who has passed the gate
      const o = 1 + (1 - ready) * 0.5, w = 0.46 * o, y0 = 0.95 - 1.0 * o, y1 = 0.95 + 1.02 * o, c = 0.13, on = light * smooth(gate + 0.3, gate + 0.75, x);
      for (const [sx, y, sy] of [[-1, y0 + 0.08, 1], [1, y0 + 0.08, 1], [-1, y1, -1], [1, y1, -1]]) { pen.box([x + sx * (w - c / 2), y, 0.36], [c, 0.012, 0.012], PALE, on, NONE, 0.12); pen.box([x + sx * w, y + sy * c / 2, 0.36], [0.012, c, 0.012], PALE, on, NONE, 0.12); }
      pen.label([x - w, y1 + 0.13, 0.36], TRADES[k], on, 'warm');
    }
    // the gate stands on the floor on both sides of the conveyor: posts on base plates, a header bolted to them, lamps on the inside
    const top = 2.36, z = 0.9;
    pen.box([0, FLOOR - 0.05, 0], [9.6, 0.1, 2.6], STONE);
    for (const m of [-1, 1]) {
      pen.box([gate, (FLOOR + top) / 2, m * z], [0.26, top - FLOOR - 0.048, 0.14], STEEL); pen.box([gate, FLOOR + 0.012, m * z], [0.5, 0.024, 0.36], PLATE); pen.box([gate, top - 0.012, m * z], [0.34, 0.024, 0.2], PLATE);
      for (const a of [-1, 1]) for (const d of [-1, 1]) pen.bolt([gate + a * 0.19, FLOOR + 0.024, m * z + d * 0.12], Y, 0.05);
      for (const a of [-1, 1]) { pen.bolt([gate + a * 0.148, top - 0.024, m * z], [0, -1, 0], 0.036); pen.box([gate + a * 0.131, 1.2, m * z], [0.006, 1.9, 0.05], INK); }
      pen.box([gate, 1.19, m * (z - 0.078)], [0.03, 2.2, 0.016], PALE, 1, NONE, 0.9); for (const y of [0.4, 1.17, 1.94]) pen.box([gate, y, m * (z - 0.078)], [0.09, 0.05, 0.022], INK);
    }
    pen.box([gate, top + 0.09, 0], [0.26, 0.18, 2 * z + 0.14], STEEL); pen.box([gate, top - 0.008, 0], [0.03, 0.016, 2 * z - 0.2], PALE, 1, NONE, 0.9); for (const m of [-1, 1]) pen.box([gate + m * 0.132, top + 0.09, 0], [0.006, 0.09, 1.3], BLUE);
    for (let i = 0; i < 9; i++) { const y = 0.1 + mod(i * 0.25 + t * 0.35, 2.22); pen.box([gate, y, 0], [0.006, 0.006, 2 * (z - 0.09)], PALE, 0.38 * smooth(0.08, 0.3, y) * (1 - smooth(2.1, 2.32, y)), NONE, 0.3); }
    // the conveyor: slats run between two side channels at the speed of the people, rollers turn under them
    const PITCH = 0.2, N = 48, half = 0.6, turn = spin(Z, -t * SPEED / 0.06);
    for (let i = 0; i < N; i++) { const x = mod(i * PITCH + t * SPEED, N * PITCH) - N * PITCH / 2; pen.box([x, -0.02, 0], [PITCH - 0.012, 0.04, 2 * half - 0.02], i % 8 ? INK : PLATE); }
    pen.box([0, -0.055, 0], [9.6, 0.02, 2 * half - 0.02], [0.05, 0.06, 0.08]);
    for (const m of [-1, 1]) {
      pen.box([0, -0.095, m * (half + 0.025)], [9.6, 0.21, 0.05], DEEP); pen.box([0, 0.016, m * (half + 0.03)], [9.6, 0.012, 0.075], PALE);
      for (let i = 0; i < 24; i++) { const x = (i - 11.5) * 0.4; pen.tube([x, -0.1, m * (half + 0.05)], [x, -0.1, m * (half + 0.062)], 0.1, STEEL); pen.box([x, -0.1, m * (half + 0.066)], [0.07, 0.018, 0.008], INK, 1, turn); }
      for (let i = 0; i < 7; i++) {                             // legs on feet, clear of the gate
        const x = (i - 3) * 1.5 + 0.35, h = -0.2 - FLOOR; pen.box([x, FLOOR + h / 2, m * (half - 0.02)], [0.1, h, 0.08], DEEP); pen.box([x, FLOOR + 0.01, m * (half - 0.02)], [0.22, 0.02, 0.18], PLATE); for (const d of [-1, 1]) pen.bolt([x + d * 0.08, FLOOR + 0.02, m * (half - 0.02)], Y, 0.032);
        if (m > 0) pen.box([x, FLOOR + 0.13, 0], [0.06, 0.06, 2 * half - 0.12], DEEP);
      }
    }
  });
}

/* ---------- 04 a crane sets two beams, then takes them off again ---------- */
const TOP = 1.05, SLING = 0.62, GROUND = -1.75;
const LIFT = [                                                 // hook position over the working cycle
  [0.00, [0.3, 0.6, 2.7]], [0.06, [0.3, GROUND + 0.25 + SLING, 2.7]], [0.17, [0.3, 1.95 + SLING, 2.3]], [0.30, [0, 1.95 + SLING, -1.1]],
  [0.38, [0, TOP + SLING, -1.1]], [0.45, [0, TOP + SLING, -1.1]], [0.50, [0, 2.4, -0.6]], [0.58, [0.3, 0.6, 3.3]],
  [0.62, [0.3, GROUND + 0.25 + SLING, 3.3]], [0.73, [0.3, 1.95 + SLING, 2.8]], [0.82, [0, 1.95 + SLING, 1.1]], [0.89, [0, TOP + SLING, 1.1]],
  [0.95, [0, TOP + SLING, 1.1]], [1.00, [0.1, 2.5, 1.5]],
];
function hookAt(w) {
  let i = 0;
  while (i < LIFT.length - 2 && w > LIFT[i + 1][0]) i++;
  return mix3(LIFT[i][1], LIFT[i + 1][1], smooth(LIFT[i][0], LIFT[i + 1][0], w));
}
function crane(pen, place, tip) {                              // in metres, stands along x; the upper part turns after the load
  const S = 0.42;
  pen.group(add(place, [0.9 * S, 0, 0]), NONE, S, 1, () => {
    const box = (x, y, z, w, h, d, c) => pen.box([x, y, z], [w, h, d], c);
    box(0, 0.86, 0, 6, 0.34, 1.5, INK); box(0, 1.055, 0, 5.9, 0.05, 2.02, PLATE); for (const [a, l] of [[-1.7, 2.1], [1.45, 1.9]]) for (const m of [-1, 1]) box(a, 1.115, m * 0.92, l, 0.07, 0.4, INK);
    for (const a of [-2.25, -1.1, 0.95, 2.05]) { for (const m of [-1, 1]) pen.put('wheel', [a, 0.5, m * 0.88], NONE, [0.5, 0.5, 0.34], STEEL); pen.tube([a, 0.5, -0.74], [a, 0.5, 0.74], 0.14, PLATE); }
    box(2.5, 1.43, 0, 1.0, 0.7, 1.9, BLUE); box(2.45, 2.06, 0, 0.86, 0.56, 1.8, BLUE); box(2.885, 2.06, 0, 0.02, 0.42, 1.56, GLASS); for (const m of [-1, 1]) box(2.5, 2.06, m * 0.905, 0.56, 0.4, 0.02, GLASS);
    box(3.02, 1.05, 0, 0.1, 0.26, 1.96, INK); for (const m of [-1, 1]) { box(3.01, 1.38, m * 0.72, 0.04, 0.16, 0.26, PALE); box(2.98, 1.95, m * 1.05, 0.05, 0.34, 0.14, INK); box(2.94, 1.95, m * 0.97, 0.03, 0.03, 0.1, INK); } for (let k = 0; k < 3; k++) box(3.01, 1.3 + k * 0.1, 0, 0.03, 0.04, 0.9, INK);
    for (const a of [-2.85, 0.1]) for (const m of [-1, 1]) { box(a, 0.74, m * 1.05, 0.26, 0.24, 1.1, BLUE); box(a, 0.74, m * 1.88, 0.19, 0.17, 0.8, STEEL); pen.tube([a, 0.12, m * 2.35], [a, 0.92, m * 2.35], 0.17, PALE); box(a, 0.095, m * 2.35, 0.42, 0.07, 0.42, INK); box(a, 0.03, m * 2.35, 0.72, 0.06, 0.72, WOOD); }
  });
  const d = sub(tip, place), turn = Math.atan2(-d[2], d[0]);
  pen.group(place, spin(Y, turn), S, 1, () => {
    const box = (x, y, z, w, h, dd, c) => pen.box([x, y, z], [w, h, dd], c);
    pen.tube([0, 1.08, 0], [0, 1.25, 0], 1.4, INK); box(-0.25, 1.62, 0.2, 2.3, 0.74, 1.3, BLUE); for (let k = 0; k < 5; k++) box(-1 + k * 0.16, 1.62, 0.855, 0.07, 0.44, 0.02, INK);
    box(0.55, 1.95, -0.79, 1.1, 1.3, 0.66, PALE); box(1.105, 2.08, -0.79, 0.02, 0.86, 0.54, GLASS); box(0.55, 2.12, -1.125, 0.84, 0.78, 0.02, GLASS); box(0.55, 2.63, -0.79, 1.2, 0.06, 0.74, INK);
    for (let k = 0; k < 3; k++) box(-1.65, 1.42 + k * 0.32, 0, 0.5, 0.31, 1.8, k % 2 ? STEEL : INK);
    // boom of three sections, each slides in the one before; collars, luffing cylinder, head with sheaves
    const root = [-0.6, 2.3, 0.1], end = [Math.hypot(d[0], d[2]) / S, d[1] / S, 0.1], L = len(sub(end, root)), way = norm(sub(end, root)), over = [-way[1], way[0], 0], on = (l, h = 0, z = 0) => add(add(add(root, way, l), over, h), Z, z);
    const one = 4.6, two = mix(one, L, 0.5); for (const m of [-1, 1]) box(-0.6, 2.13, 0.1 + m * 0.33, 0.6, 0.62, 0.08, DEEP); pen.tube(on(0, 0, -0.42), on(0, 0, 0.42), 0.2, PALE);
    const part = (a, b, w, c) => pen.bar(on(a), on(b), w * 1.15, w, c, 1, Y); part(-0.3, one, 0.54, BLUE); part(one - 0.12, one + 0.06, 0.6, INK); part(one, two, 0.42, STEEL); part(two - 0.12, two + 0.05, 0.47, INK); part(two, L - 0.1, 0.31, PALE);
    const foot = [0.62, 1.95, 0.1], eye = on(2.5, -0.36); pen.tube(foot, mix3(foot, eye, 0.6), 0.24, DEEP); pen.tube(mix3(foot, eye, 0.58), eye, 0.13, PALE); pen.tube(add(eye, Z, -0.2), add(eye, Z, 0.2), 0.17, INK); pen.tube(add(foot, Z, -0.22), add(foot, Z, 0.22), 0.2, INK);
    for (const m of [-1, 1]) pen.bar(on(L - 0.36, 0, m * 0.18), on(L + 0.14, 0, m * 0.18), 0.36, 0.04, INK); pen.tube(on(L, 0, -0.15), on(L, 0, 0.15), 0.3, PALE); pen.tube(on(0.1, 0.36), on(L, 0.17), 0.03, PALE);
  });
}
function assembly(pen, t) {
  const CYCLE = 30, c = mod(t / CYCLE + 0.04, 1), up = c < 0.5, w = clamp((up ? c * 2 : 2 - c * 2) * 1.08 - 0.04), half = 1.75, deep = 1.1, hook = hookAt(w), web = 0.0143;
  pen.box([0, GROUND - 0.14, 0], [4.9, 0.16, 3.4], STONE);
  for (const x of [-half, half]) for (const z of [-deep, deep]) {
    pen.beam([x, GROUND, z], [x, TOP - 0.18, z], 0.28, 0.26, STEEL, 1, X); pen.box([x, GROUND - 0.03, z], [0.54, 0.06, 0.48], PLATE); pen.box([x, TOP - 0.16, z], [0.38, 0.04, 0.32], PLATE);
    for (const a of [-1, 1]) { for (const d of [-1, 1]) pen.bolt([x + a * 0.205, GROUND, z + d * 0.17], Y, 0.06); pen.put('rib', [x + a * 0.14, GROUND, z], a > 0 ? NONE : HALF_TURN, [0.9, 0.8, 1], PLATE); }
  }
  // beams of the first floor, bolted through end plates
  for (const z of [-deep, deep]) {
    const e = half - 0.14, y = -0.35; pen.beam([-e + 0.024, y, z], [e - 0.024, y, z], 0.24, 0.2, STEEL);
    for (const m of [-1, 1]) { pen.box([m * (e - 0.012), y, z], [0.024, 0.3, 0.24], PLATE); for (const a of [-1, 1]) for (const d of [-1, 1]) pen.bolt([m * (e - 0.024), y + a * 0.075, z + d * 0.07], [-m, 0, 0], 0.045); }
  }
  for (const x of [-half, half]) {
    const e = deep - web, y = -0.35; pen.beam([x, y, -e + 0.02], [x, y, e - 0.02], 0.24, 0.2, STEEL);
    for (const m of [-1, 1]) { pen.box([x, y, m * (e - 0.01)], [0.21, 0.28, 0.02], PLATE); for (const a of [-1, 1]) for (const d of [-1, 1]) pen.bolt([x + d * 0.06, y + a * 0.07, m * (e - 0.02)], [0, 0, -m], 0.04); }
  }
  for (const m of [-1, 1]) {                                     // bracing of the back bay: two rods side by side, gussets on the column flanges
    const o = -deep + m * 0.024, e = half - 0.14, a = [-m * (e - 0.12), GROUND + 0.22, o], b = [m * (e - 0.12), -0.62, o], d = norm(sub(b, a)); pen.tube(a, b, 0.045, PALE); pen.tube(mix3(a, b, 0.6), mix3(a, b, 0.69), 0.07, PLATE);
    for (const [q, k, s] of [[a, 1, -m], [b, -1, m]]) { pen.box([s * (e - 0.12), q[1], -deep], [0.24, 0.26, 0.022], PLATE); for (const i of [0.0, 0.06]) pen.bolt([q[0] + d[0] * k * i, q[1] + d[1] * k * i, -deep + m * 0.046], [0, 0, m], 0.034); }
  }
  // the two travelling beams: on the ground, on the hook, in place
  const beams = [[0.06, 0.45, -deep, 2.7], [0.62, 0.95, deep, 3.3]]; let carry = 0;
  beams.forEach(([a, b, z, gz], i) => {
    const p = w < a ? [0.3, GROUND + 0.25, gz] : w > b ? [0, TOP, z] : add(hook, [0, -SLING, 0]), on = w >= a - 0.012 && w <= b + 0.004 ? 1 : 0;
    const swing = on * Math.sin(t * 1.1) * 0.05 * smooth(a, a + 0.1, w) * (1 - smooth(b - 0.15, b - 0.08, w)), l = half + 0.2; carry = Math.max(carry, on);
    pen.group(p, spin(Y, -swing * 1.4), 1, 1, () => {
      pen.beam([-l, 0, 0], [l, 0, 0], 0.28, 0.24, PALE); for (const x of [-half, half]) for (const m of [-1, 1]) pen.box([x, 0, m * 0.066], [0.024, 0.226, 0.1], PLATE);
      for (const x of [-0.95, 0.95]) { pen.box([x, 0.18, 0], [0.12, 0.09, 0.022], PLATE); pen.tube([x, 0.19, -0.035], [x, 0.19, 0.035], 0.04, PALE); if (on) for (const d of [-0.03, 0.03]) pen.tube([x, 0.2, d], [x * 0.03, SLING - 0.07, d * 0.4], 0.02, PALE, 1); }
    });
    const tight = smooth(b - 0.07, b - 0.005, w);                // bolts turn in from below the seat, nuts sit on the flange
    for (const s of [-1, 1]) for (const d of [-0.09, 0.09]) for (const q of [-0.075, 0.075]) { pen.bolt([s * half + d, TOP - 0.18, z + q], [0, -1, 0], 0.05, tight); pen.bolt([s * half + d, TOP - 0.113, z + q], Y, 0.04, tight); }
    pen.label([half + 0.35, TOP + 0.1, z], 'Bolted', smooth(b - 0.02, b, w) * (1 - smooth(b + 0.06, b + 0.1, w)), 'warm');
  });
  // hook block on two falls of rope
  const tip = [hook[0], 3.15, hook[2]]; pen.box(add(hook, [0, 0.13, 0]), [0.13, 0.16, 0.1], BLUE); pen.tube(add(hook, [0, 0.15, -0.062]), add(hook, [0, 0.15, 0.062]), 0.1, PALE); pen.put('hook', add(hook, [0, 0.04, 0]), NONE, [0.62, 0.62, 0.62], PALE);
  for (const x of [-0.035, 0.035]) pen.tube(add(hook, [x, 0.19, 0]), add(tip, [x, -0.02, 0]), 0.014, PALE);
  crane(pen, [4.1, GROUND - 0.06, 4.6], tip);
  // timber under the waiting beams, ground marks, the crew
  for (const x of [-0.8, 1.4]) pen.box([x, GROUND + 0.025, 3], [0.14, 0.17, 1.2], WOOD);
  for (let i = 0; i < 10; i++) pen.box([i * 0.9 - 2.5, GROUND - 0.066, 3.95], [0.008, 0.008, 4.5], STONE); for (let i = 0; i < 6; i++) pen.box([1.55, GROUND - 0.066, 1.7 + i * 0.9], [8.1, 0.008, 0.008], STONE);
  const arm = up ? 1 : -1, wave = Math.sin(t * 2.4); 
  person(pen, { p: [-1.75, GROUND - 0.06, 2.75], yaw: 1.5, s: 0.47, skin: 0, hat: BLUE, jacket: BLUE, look: 0.1, hands: [[-0.46, 1.66 + wave * 0.05, 0.1 + wave * 0.05], [0.42, 1.25, 0.12]] });
  person(pen, { p: [-2.15, GROUND - 0.06, 1.0], yaw: 1.9, s: 0.47, skin: 2, jacket: DEEP, hands: [[-0.1, 1.12, 0.33], [0.13, 1.1, 0.33]], hold: [(p) => { pen.box(add(p, [0.12, 0.05, 0.02]), [0.3, 0.012, 0.22], PALE, 1, spin(X, 0.4)); }] });
  person(pen, { p: [0.35, GROUND - 0.06, 4.15], yaw: 2.7, s: 0.47, skin: 3, jacket: BLUE, look: 0.2 });
  pen.label(add(hook, [0.2, 0.3, 0]), up ? 'Assembly' : 'Disassembly', smooth(0, 0.03, Math.min(c, Math.abs(c - 0.5), 1 - c)), 'warm');
}

/* yaw, pitch, distance, middle of the picture, how much of the panel the drawing may fill; ends: middle, start and end of the fade along x */
const FAR = [0, 60, 90];
const SCENES = [
  { draw: structures, yaw: 0.62, pitch: 0.30, dist: 15, mid: [0.1, -0.25, 0], size: 2.95, ends: FAR },
  { draw: welding, yaw: 0.34, pitch: 0.42, dist: 9, mid: [0.55, -0.2, 0], size: 1.42, ends: [0.55, 2.5, 3.9] },
  { draw: outsourcing, yaw: 0.5, pitch: 0.16, dist: 9, mid: [0.1, 0.05, 0], size: 2.0, ends: [0, 2.7, 3.8] },
  { draw: assembly, yaw: 0.5, pitch: 0.34, dist: 13, mid: [1.65, -0.05, 2.1], size: 3.15, ends: FAR },
];

/* ---------- pinned section ---------- */
function startServices() {
  const root = document.getElementById('services');
  const panel = root.querySelector('.panel');
  // three layers: stars behind, the solid parts, light and names in front
  const [sky, body, front] = panel.querySelectorAll('canvas'), back = sky.getContext('2d'), ctx = front.getContext('2d');
  let solids = null;
  const items = [...root.querySelectorAll('.service')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pens = [new Pen(), new Pen()];
  const count = root.querySelector('.count');
  // letters light up as the text climbs the screen; readers get the plain sentence
  const letters = items.map((el) => {
    for (const t of el.querySelectorAll('h2,p')) {
      const plain = t.textContent;
      t.innerHTML = `<span class="sr">${plain}</span><span aria-hidden="true">${plain.split(' ').map((w) => `<b>${[...w].map((c) => `<i>${c}</i>`).join('')}</b>`).join(' ')}</span>`;
    }
    return { all: [...el.querySelectorAll('b i')], lit: 0 };
  });
  let W = 1, H = 1, ratio = 1, shown = -1, place = 0, speed = 0, last = 0, seen = false, loop = 0;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

  function shape() {                                           // rounded panel with a notch on the text side
    W = panel.clientWidth; H = panel.clientHeight;
    ratio = Math.min(devicePixelRatio, 2);
    for (const c of [sky, front]) { c.width = Math.round(W * ratio); c.height = Math.round(H * ratio); }
    solids?.size(W, H, Math.min(ratio, W > 520 ? 1.75 : 2));
    const wide = W > 520, n = wide ? 30 : 0, a = H * 0.09, b = H * 0.62, s = 46, r = 14, k = 9;
    panel.style.clipPath = wide
      ? `path("M${r} 0H${W - r}Q${W} 0 ${W} ${r}V${H - r}Q${W} ${H} ${W - r} ${H}H${r}Q0 ${H} 0 ${H - r}V${b + s + k}Q0 ${b + s} ${k * 0.55} ${b + s - k * 0.84}L${n - k * 0.55} ${b + k * 0.84}Q${n} ${b} ${n} ${b - k}V${a + s + k}Q${n} ${a + s} ${n - k * 0.55} ${a + s - k * 0.84}L${k * 0.55} ${a + k * 0.84}Q0 ${a} 0 ${a - k}V${r}Q0 0 ${r} 0Z")`
      : `inset(0 round ${r}px)`;
  }

  const eye = { yaw: 0, pitch: 0, dist: 0, size: 0, mid: [0, 0, 0], zoom: 1, ox: 0, oy: 0 };
  const out = new Float64Array(3);
  let cy, sy, cp, sp, zoom, ox, oy;
  function aim() {
    cy = Math.cos(eye.yaw); sy = Math.sin(eye.yaw); cp = Math.cos(eye.pitch); sp = Math.sin(eye.pitch);
    zoom = Math.min(W, H * 1.15) / 2 / eye.size * 0.62 * eye.dist; ox = W * 0.52; oy = H * 0.5;
    Object.assign(eye, { zoom, ox, oy });
  }
  function project(x, y, z) {
    x -= eye.mid[0]; y -= eye.mid[1]; z -= eye.mid[2];
    const u = x * cy - z * sy, q = x * sy + z * cy, d = eye.dist - (q * cp + y * sp), v = y * cp - q * sp;
    out[0] = ox + u / d * zoom; out[1] = oy - v / d * zoom; out[2] = d;
    return d > 0.4;
  }

  function dots() {                                            // sparse points of a square lattice
    const cell = 24, drift = -place * cell * 3;
    back.setTransform(ratio, 0, 0, ratio, 0, 0); back.clearRect(0, 0, W, H);
    back.fillStyle = 'rgba(255,255,255,.72)';
    const top = Math.floor(-drift / cell);
    for (let j = top; j <= top + H / cell + 1; j++) for (let i = 0; i < W / cell; i++) {
      const h = hash(i * 13.7 + j * 71.3);
      if (h > 0.915) { const s = h > 0.97 ? 1.7 : 1.1; back.fillRect(i * cell + 12, j * cell + drift, s, s); }
    }
  }

  function text(list, k) {
    if (k <= 0.01) return;
    for (const l of list) {
      if (!project(...l.p)) continue;
      const room = W - 14 - out[0] - 10 - ctx.measureText(l.text.toUpperCase()).width;   // fade before the panel edge
      if (room <= 0) continue;
      ctx.globalAlpha = l.light * k * clamp(room / 30); ctx.fillStyle = 'rgba(6,9,13,.72)'; ctx.beginPath(); ctx.roundRect(out[0] - 7, out[1] - 14, ctx.measureText(l.text.toUpperCase()).width + 23, 21, 4); ctx.fill();
      ctx.fillStyle = l.tone === 'warm' ? '#ff9a62' : '#cfd9e2';
      ctx.fillRect(out[0], out[1] - 5, 3, 3);
      ctx.fillText(l.text.toUpperCase(), out[0] + 10, out[1]);
    }
    ctx.globalAlpha = 1;
  }

  function light(pen, k) {                                     // smoke, the arc and sparks lie over the solid parts
    if (k <= 0.01 || !pen.glows.length) return;
    const blob = (l, stops, k) => { if (!project(...l.p)) return; const r = l.r / out[2] * zoom, g = ctx.createRadialGradient(out[0], out[1], 0, out[0], out[1], r); for (const [at, c] of stops) g.addColorStop(at, c); ctx.globalAlpha = l.k * k; ctx.fillStyle = g; ctx.fillRect(out[0] - r, out[1] - r, r * 2, r * 2); };
    for (const l of pen.puffs) blob(l, [[0, 'rgba(205,218,232,1)'], [0.5, 'rgba(205,218,232,.42)'], [1, 'rgba(205,218,232,0)']], k);
    ctx.globalCompositeOperation = 'lighter';
    for (const l of pen.glows) blob(l, [[0, 'rgba(255,252,244,1)'], [0.1, 'rgba(255,236,206,.85)'], [0.3, 'rgba(255,170,96,.28)'], [1, 'rgba(255,140,60,0)']], k);
    ctx.lineCap = 'round'; ctx.strokeStyle = '#ffc89a'; ctx.lineWidth = W > 520 ? 1.5 : 1.1;
    for (const [a, b, v] of pen.sparks) { if (!project(...a)) continue; const x = out[0], y = out[1]; if (!project(...b)) continue; ctx.globalAlpha = v * k; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(out[0], out[1]); ctx.stroke(); }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }

  function paint(t) {
    if (!solids) { solids = new Solids(body); shape(); }
    const i = Math.min(SCENES.length - 2, Math.floor(clamp(place, 0, SCENES.length - 1))), m = clamp(place - i);
    const [A, B] = pens, a = SCENES[i], b = SCENES[i + 1];
    A.start(); B.start();
    if (m < 0.999) a.draw(A, t);
    if (m > 0.001) b.draw(B, t);
    const e = smooth(0, 1, m);
    eye.yaw = mix(a.yaw, b.yaw, e) + Math.sin(e * Math.PI) * 0.5 + (calm ? 0 : Math.sin(t * 0.17) * 0.09) + pointer.sx * 0.22;
    eye.pitch = mix(a.pitch, b.pitch, e) + (calm ? 0 : Math.sin(t * 0.13 + 1) * 0.03) + pointer.sy * 0.12;
    eye.dist = mix(a.dist, b.dist, e); eye.size = mix(a.size, b.size, e); eye.mid = mix3(a.mid, b.mid, e);
    aim();

    dots();
    const arc = [0.7, -0.7, 0.12, (m < 0.999 ? A.arc * (1 - smooth(0, 0.3, m)) : 0) + (m > 0.001 ? B.arc * smooth(0.75, 1, m) : 0)];
    const ends = m < 0.5 ? a.ends.map((v, c) => (c ? v + smooth(0, 0.5, m) * 12 : v)) : b.ends.map((v, c) => (c ? v + smooth(1, 0.5, m) * 12 : v));
    solids.draw(A, B, m, eye, arc, ends);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, W, H);
    light(A, m > 0.001 ? 1 - smooth(0, 0.25, m) : 1); light(B, smooth(0.8, 1, m));
    ctx.font = `500 ${W > 520 ? 12 : 10}px "Geist Mono", monospace`;
    ctx.letterSpacing = '1.4px';
    text(A.labels, m > 0.001 ? 1 - m * 5 : 1);
    text(B.labels, m * 5 - 4);
  }

  function tick(ms) {
    loop = seen ? requestAnimationFrame(tick) : 0;
    const dt = Math.min(0.1, (ms - last) / 1000);
    last = ms;
    // the part of the screen where the text is read: all of it, or what is left under the drawing
    const from = matchMedia('(max-width: 820px)').matches ? panel.getBoundingClientRect().bottom : 0, line = from + (innerHeight - from) * 0.8;
    let goal = 0;
    items.forEach((el, i) => {
      const top = el.querySelector('h2').getBoundingClientRect().top, end = el.querySelector('p').getBoundingClientRect().bottom;
      const { all } = letters[i], lit = calm ? all.length : Math.round(clamp((line - top) / (end - top)) * all.length);
      if (top < line - (innerHeight - from) * 0.12) goal = i;
      for (let k = Math.min(lit, letters[i].lit); k < Math.max(lit, letters[i].lit); k++) all[k].classList.toggle('on', k < lit);
      letters[i].lit = lit;
    });
    if (goal !== shown) { shown = goal; count.style.setProperty('--n', goal); }
    // the drawing always finishes the change, however far the page was scrolled
    const w = calm ? 12 : 3.4, x = place - goal, e = Math.exp(-w * dt), k = (speed + w * x) * dt;
    place = goal + (x + k) * e;
    speed = (speed - w * k) * e;
    if (Math.abs(place - goal) < 0.0008 && Math.abs(speed) < 0.002) { place = goal; speed = 0; }
    pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-4 * dt));
    pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-4 * dt));
    const began = performance.now();
    paint(calm ? 8.5 : ms / 1000);
    window.__services = { place, goal, paintMs: performance.now() - began };
  }

  if (!calm && matchMedia('(pointer: fine)').matches) addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; });
  new ResizeObserver(shape).observe(panel);
  shape();
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && !loop) { last = performance.now(); loop = requestAnimationFrame(tick); }
  }, { rootMargin: '15%' }).observe(root);
}

startServices();
