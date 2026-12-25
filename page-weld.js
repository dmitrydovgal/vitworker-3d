// Welding services: the pointer is a torch on the first screen; five processes drawn in section.
import { THREE, Picture, Stage, addShape, V, Z, loop, story, clamp, smooth, mix, hash, calm, INK as DARK, BLUE as PAINT, DEEP as DEEPER, STEEL as METAL } from './boxes.js?v=59';
import { sheet } from './figures.js?v=59';
const TAU = Math.PI * 2;

/* ---------- the part: an I-beam let into a bolted end plate ---------- */
const OUTLINE = (() => { const w = 1.96, h = 2.2, f = 0.36, b = 0.17, r = 0.17; return [[-w / 2, h / 2], [w / 2, h / 2], [w / 2, h / 2 - f], [b + r, h / 2 - f], [b, h / 2 - f - r], [b, -h / 2 + f + r], [b + r, -h / 2 + f], [w / 2, -h / 2 + f], [w / 2, -h / 2], [-w / 2, -h / 2], [-w / 2, -h / 2 + f], [-b - r, -h / 2 + f], [-b, -h / 2 + f + r], [-b, h / 2 - f - r], [-b - r, h / 2 - f], [-w / 2, h / 2 - f]]; })();
function joint() {
  const p = new Picture({ yaw: -0.42, pitch: 0.16, mid: V(0, 0, 0), radius: 2.45, push: 0 });
  addShape('section', sheet([...OUTLINE].reverse(), 3.4)); p.add(V(0, 0, -1.69), V(1, 1, 1), METAL, undefined, { k: 'section', solo: true });
  const plate = p.box(0, 0, -0.08, 3.1, 3.2, 0.16, PAINT), back = p.box(0, 0, -0.24, 3.1, 3.2, 0.16, DEEPER);
  for (const m of [-1, 1]) for (const y of [-1.38, -0.46, 0.46, 1.38]) { p.fix(plate, V(m * 1.31, y, 0.008), V(0.27, 0.27, 0.016), METAL); p.bolt(plate, V(m * 1.31, y, 0.014), Z, 0.2); p.bolt(back, V(m * 1.31, y, -0.32), V(0, 0, -1), 0.2); }
  // ribs of the column behind the plate
  for (const m of [-1, 1]) { p.box(m * 1.25, 0, -1.07, 0.09, 3.2, 1.5, DEEPER); for (const y of [-1.45, 1.45]) p.box(0, y, -1.07, 2.41, 0.08, 1.5, DEEPER); }
  return p;
}

/* ---------- the torch ---------- */
{
  const root = document.getElementById('weld-hero'), [under, canvas] = root.querySelectorAll('canvas'), ctx = canvas.getContext('2d'), cold = document.createElement('canvas'), old = cold.getContext('2d');
  let W = 1, H = 1, R = 1, seam = [], sparks = [], n = 0, head = null, path = [], length = 0, run = 0, hand = 0, mouse = null, flash = 0;
  const part = joint(), stage = new Stage(under, [part], { night: 1, wide: { w: 0.3, h: 0.4, x: 0.225, y: -0.07 }, tall: { w: 0.45, h: 0.25, x: 0, y: -0.13 } }), light = new THREE.PointLight('#8ec5ff', 0, 9, 1.6), ray = V(0, 0, 0);
  stage.still = true; stage.sun.intensity = 0.55; stage.scene.traverse((o) => { if (o.isHemisphereLight) o.intensity = 0.5; }); stage.floor.visible = false; stage.scene.add(light);
  function size() {
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; R = Math.min(devicePixelRatio, 1.75);
    for (const c of [canvas, cold]) { c.width = Math.round(W * R); c.height = Math.round(H * R); } seam = []; head = null; run = 0;
    // the outline of the beam as the camera sees it, waiting to be welded
    stage.resize(); stage.draw(part, part, 1, 0, 0); stage.camera.updateMatrixWorld();
    path = OUTLINE.map(([a, b]) => { const p = V(a, b, 0.012).project(stage.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }); path.push(path[0]);
    length = path.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - path[i][0], p[1] - path[i][1]), 0);
    if (calm) { ctx.setTransform(R, 0, 0, R, 0, 0); let a = null; for (let d = 0; d <= length; d += 5) { const p = along(d); if (a) scale(ctx, p[0], p[1], Math.atan2(p[1] - a[1], p[0] - a[0]), 9); a = p; } }
  }
  function along(d) { for (let i = 1; i < path.length; i++) { const [a, b] = [path[i - 1], path[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) return [mix(a[0], b[0], d / l), mix(a[1], b[1], d / l)]; d -= l; } return path[path.length - 1]; }
  // one scale of the seam: age 0 is white hot, 1 is cold steel
  function scale(c, x, y, a, age) {
    const hot = clamp(1 - age / 2.6), r = W <= 820 ? 6 : 8.5; c.save(); c.translate(x, y); c.rotate(a);
    const col = hot > 0.75 ? [mix(190, 255, (hot - 0.75) * 4), mix(222, 255, (hot - 0.75) * 4), 255] : hot > 0 ? [mix(70, 190, hot / 0.75), mix(112, 222, hot / 0.75), mix(165, 255, hot / 0.75)] : [70, 112, 165];
    c.fillStyle = `rgb(${col.map(Math.round)})`; c.beginPath(); c.ellipse(0, 0, r * 0.62, r, 0, 0, TAU); c.fill();
    c.strokeStyle = hot > 0.4 ? 'rgba(255,255,255,.75)' : 'rgba(3,8,16,.65)'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(-0.6, 0, r * 0.62, r, 0, -1.25, 1.25); c.stroke(); c.restore();
  }
  function weld(x, y) {
    if (!head) { head = [x, y]; return; }
    let d = Math.hypot(x - head[0], y - head[1]); if (d > 260) { head = [x, y]; return; }
    const a = Math.atan2(y - head[1], x - head[0]), step = 5;
    while (d >= step) { head[0] += Math.cos(a) * step; head[1] += Math.sin(a) * step; d -= step; seam.push({ x: head[0], y: head[1], a, age: 0 }); if (n++ % 2 === 0) spark(head[0], head[1], a); }
  }
  function spark(x, y, a) { const d = a + Math.PI + (Math.random() - 0.5) * 2.6, v = 90 + Math.random() * 330; sparks.push({ x, y, u: Math.cos(d) * v, v: Math.sin(d) * v - 120, age: 0, life: 0.45 + Math.random() * 0.9 }); if (sparks.length > 420) sparks.shift(); }
  root.addEventListener('pointermove', (e) => { if (calm) return; const b = canvas.getBoundingClientRect(); mouse = [e.clientX - b.left, e.clientY - b.top]; if (hand <= 0) head = null; hand = 1.6; });
  root.addEventListener('pointerleave', () => { hand = 0; head = null; });
  loop(root, (t, dt) => {
    if (calm) return;
    const was = hand > 0; hand -= dt;
    if (hand > 0 && mouse) { weld(...mouse); } else { if (was) head = null; run += dt * length / 6.5; if (run > length + 500) run = 0; if (run <= length) weld(...along(run)); else head = null; }
    // the arc lights the steel around it
    if (head) { const c = stage.camera.position; ray.set(head[0] / W * 2 - 1, 1 - head[1] / H * 2, 0.5).unproject(stage.camera).sub(c); light.position.copy(c).addScaledVector(ray, (0.32 - c.z) / ray.z); }
    light.intensity = head ? 5 * (0.7 + 0.3 * hash(Math.floor(t * 40))) : light.intensity * 0.9; stage.hand.on = stage.hand.want = 0; stage.draw(part, part, 1, t, dt);
    if (head) for (let k = 0; k < 2; k++) spark(head[0], head[1], hash(Math.floor(t * 60) + k) * TAU);
    old.setTransform(R, 0, 0, R, 0, 0);
    old.globalCompositeOperation = 'destination-out'; old.fillStyle = 'rgba(0,0,0,.012)'; if (Math.floor(t * 12) !== flash) { flash = Math.floor(t * 12); old.fillRect(0, 0, W, H); } old.globalCompositeOperation = 'source-over';
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(cold, 0, 0); ctx.setTransform(R, 0, 0, R, 0, 0);
    ctx.strokeStyle = 'rgba(125,182,255,.28)'; ctx.lineWidth = 1; ctx.setLineDash([5, 7]); ctx.beginPath(); path.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.stroke(); ctx.setLineDash([]);
    for (const s of seam) { s.age += dt; if (s.age > 2.6) scale(old, s.x, s.y, s.a, 9); } seam = seam.filter((s) => s.age <= 2.6);
    ctx.globalCompositeOperation = 'lighter'; for (let i = seam.length - 1; i >= 0; i -= 7) { const s = seam[i], h = 1 - s.age / 2.6; if (h < 0.3) break; const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 34); g.addColorStop(0, `rgba(47,134,240,${0.24 * h})`); g.addColorStop(1, 'rgba(47,134,240,0)'); ctx.fillStyle = g; ctx.fillRect(s.x - 34, s.y - 34, 68, 68); } ctx.globalCompositeOperation = 'source-over';
    for (const s of seam) scale(ctx, s.x, s.y, s.a, s.age);
    ctx.lineCap = 'round';
    for (const s of sparks) { s.age += dt; s.v += 620 * dt; s.x += s.u * dt; s.y += s.v * dt; if (s.y > H - 4 && s.v > 0) { s.y = H - 4; s.v *= -0.35; s.u *= 0.6; } const k = 1 - s.age / s.life; if (k <= 0) continue; ctx.strokeStyle = k > 0.6 ? `rgba(255,255,255,${k})` : `rgba(125,182,255,${k * 1.3})`; ctx.lineWidth = 0.8 + k * 1.4; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.u * 0.024, s.y - s.v * 0.024); ctx.stroke(); }
    sparks = sparks.filter((s) => s.age < s.life);
    if (head) { const f = 0.75 + 0.25 * hash(Math.floor(t * 40)), r = 190 * f; ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(head[0], head[1], 0, head[0], head[1], r); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.05, 'rgba(190,220,255,.85)'); g.addColorStop(0.2, 'rgba(47,134,240,.28)'); g.addColorStop(1, 'rgba(47,134,240,0)'); ctx.fillStyle = g; ctx.fillRect(head[0] - r, head[1] - r, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over'; }
    window.__weld = { seam: seam.length, sparks: sparks.length };
  });
  new ResizeObserver(size).observe(canvas); size();
}

/* ---------- five processes in section ---------- */
// one set of numbers per process, everything between them is a smooth change
const KIND = [
  { cup: 1, wire: 0.1, coat: 0, core: 0, point: 0, gas: 1, slag: 0, flux: 0, rod: 0, smoke: 0, tilt: 0.24, arc: 0.42, feed: 1, labels: [['Wire, fed all the time', 0.1, 1.9, 1.5, 2.9], ['Active gas', -0.75, 0.55, -2.9, 1.5], ['Arc', 0.05, 0.3, 1.9, 0.95], ['Weld seam', -1.7, 0.16, -2.7, -1.5]] },
  { cup: 0.85, wire: 0.12, coat: 0, core: 0, point: 1, gas: 1, slag: 0, flux: 0, rod: 1, smoke: 0, tilt: -0.12, arc: 0.36, feed: 0, labels: [['Tungsten, does not melt', 0.02, 1.2, 1.2, 2.9], ['Argon or helium', -0.65, 0.5, -3.1, 1.5], ['Filler rod', 1.5, 0.75, 2, 1.55], ['Clean seam', -1.7, 0.16, -2.7, -1.5]] },
  { cup: 0, wire: 0.15, coat: 1, core: 0, point: 0, gas: 0.35, slag: 1, flux: 0, rod: 0, smoke: 1, tilt: 0.3, arc: 0.36, feed: 0.35, labels: [['Electrode core', 0.42, 1.55, 1.7, 2.7], ['Coating makes gas and slag', 0.0, 0.95, -3.2, 1.9], ['Slag', -1.5, 0.34, -2.7, 0.95], ['Weld seam', -1.7, 0.1, -2.7, -1.5]] },
  { cup: 0.95, wire: 0.14, coat: 0, core: 1, point: 0, gas: 0.6, slag: 0.75, flux: 0, rod: 0, smoke: 0.5, tilt: 0.24, arc: 0.4, feed: 1, labels: [['Wire filled with flux', 0.1, 1.9, 1.5, 2.9], ['Gas, if the wire needs it', -0.7, 0.5, -3.1, 1.6], ['Thin slag', -1.5, 0.3, -2.7, 0.9], ['Weld seam', -1.7, 0.1, -2.7, -1.5]] },
  { cup: 0.35, wire: 0.17, coat: 0, core: 0, point: 0, gas: 0, slag: 1, flux: 1, rod: 0, smoke: 0, tilt: 0, arc: 0.3, feed: 1, labels: [['Wire', 0.08, 1.7, 1.4, 2.8], ['Granular flux', 1.2, 0.75, 2, 1.7], ['Arc under the flux', 0, 0.25, 1.7, -1.55], ['Slag', -2, 0.36, -3, 1.4], ['Weld seam', -1.7, 0.1, -2.7, -1.5]] },
];
{
  const root = document.getElementById('methods'), canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d'); let W = 1, H = 1, R = 1;
  const size = () => { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; R = Math.min(devicePixelRatio, 2); canvas.width = Math.round(W * R); canvas.height = Math.round(H * R); };
  new ResizeObserver(size).observe(canvas); size();
  const INK = '#1b3550', BLUE = '#1f6fd1', PALE = '#dbe7f4', STEEL = '#b9c8d7', SKY = '#8fbcf0';
  story(root, (at, t) => {
    const i = Math.min(KIND.length - 2, Math.floor(at)), m = smooth(0, 1, at - i), P = {}; for (const k in KIND[0]) if (k !== 'labels') P[k] = mix(KIND[i][k], KIND[i + 1][k], m);
    const narrow = W <= 820, S = narrow ? Math.min(W / 7.6, H * 0.4 / 6) : Math.min(W * 0.47 / 6.6, H * 0.8 / 6.4), ox = narrow ? W * 0.5 : W * 0.27, oy = narrow ? H * 0.345 : H * 0.6, L = 3.1, T = 0.95;
    ctx.setTransform(R, 0, 0, R, 0, 0); ctx.clearRect(0, 0, W, H); ctx.setTransform(R * S, 0, 0, -R * S, R * ox, R * oy); ctx.lineJoin = 'round'; const px = 1 / S, flick = 0.8 + 0.2 * hash(Math.floor(t * 30));
    const shape = (fill, stroke = INK, w = 1.3) => { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w * px; ctx.stroke(); } };
    const poly = (pts) => { ctx.beginPath(); pts.forEach((p, k) => (k ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); };
    // plate, its hatching runs to the left: the torch travels to the right
    ctx.save(); ctx.beginPath(); ctx.rect(-L, -T, L * 2, T); shape(PALE); ctx.clip(); ctx.strokeStyle = '#a9bfd6'; ctx.lineWidth = px; ctx.beginPath(); for (let k = 0; k < 26; k++) { const x = -L - 1 + ((k * 0.32 - t * 0.22) % 8.32 + 8.32) % 8.32; ctx.moveTo(x, -T); ctx.lineTo(x + T, 0); } ctx.stroke();
    // solid seam behind, melt around the arc
    ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(-L, -0.52); ctx.lineTo(-0.7, -0.52); ctx.quadraticCurveTo(0.3, -0.62, 0.52, 0); ctx.closePath(); shape(STEEL, null); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(-L, 0.17); ctx.lineTo(-0.75, 0.17); ctx.quadraticCurveTo(-0.3, 0.12, -0.1, 0); ctx.closePath(); shape(STEEL); ctx.strokeStyle = INK; ctx.lineWidth = 0.8 * px; ctx.beginPath(); for (let k = 0; k < 20; k++) { const x = -0.75 - ((k * 0.13 + t * 0.22) % 2.4); ctx.moveTo(x, 0.16); ctx.quadraticCurveTo(x - 0.1, -0.2, x - 0.02, -0.5); } ctx.globalAlpha = 0.35; ctx.stroke(); ctx.globalAlpha = 1;
    { const wob = Math.sin(t * 9) * 0.02, g = ctx.createRadialGradient(0.02, 0, 0, 0, -0.1, 0.95); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#9fd0ff'); g.addColorStop(1, '#2f86f0'); ctx.beginPath(); ctx.moveTo(-0.78, 0.15); ctx.quadraticCurveTo(-0.4, 0.17 + wob, -0.18, -0.02); ctx.quadraticCurveTo(0, -0.13 + wob, 0.52, 0); ctx.quadraticCurveTo(0.34, -0.5, -0.1, -0.52); ctx.quadraticCurveTo(-0.62, -0.5, -0.78, 0.15); shape(g, BLUE, 1.4); }
    if (P.slag > 0.02) { ctx.globalAlpha = clamp(P.slag * 1.4); const h = 0.2 * P.slag; ctx.beginPath(); ctx.moveTo(-L, 0.17); ctx.lineTo(-L, 0.17 + h); ctx.lineTo(-0.9, 0.17 + h); ctx.quadraticCurveTo(-0.55, 0.16 + h * 0.8, -0.42, 0.1); ctx.lineTo(-0.75, 0.17); ctx.closePath(); shape('#41637f'); ctx.globalAlpha = 1; }
    // shielding gas
    const lean = Math.tan(P.tilt), tip = P.arc, cupW = 0.62 * Math.max(0.001, P.cup), at0 = (h, x = 0) => { const c = Math.cos(P.tilt), s = Math.sin(P.tilt); return [x * c + h * s, tip + h * c - x * s]; };
    if (P.gas > 0.02) { const g = ctx.createLinearGradient(0, 1.2, 0, 0); g.addColorStop(0, `rgba(47,134,240,${0.3 * P.gas})`); g.addColorStop(1, `rgba(47,134,240,${0.07 * P.gas})`); const a = at0(0.45, -Math.max(0.22, cupW)), b = at0(0.45, Math.max(0.22, cupW)); ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(a[0] - 0.15, 0.4, -1.35, 0.02); ctx.lineTo(1.35, 0.02); ctx.quadraticCurveTo(b[0] + 0.15, 0.4, ...b); ctx.closePath(); shape(g, null);
      ctx.strokeStyle = `rgba(31,111,209,${0.55 * P.gas})`; ctx.lineWidth = 1.2 * px; ctx.setLineDash([0.13, 0.17]); ctx.lineDashOffset = -t * 0.55; for (const u of [-0.85, -0.45, 0.45, 0.85]) { const q = at0(0.5, u * Math.max(0.24, cupW)); ctx.beginPath(); ctx.moveTo(...q); ctx.quadraticCurveTo(q[0] + u * 0.12, 0.35, u * 1.5, 0.09); ctx.stroke(); } ctx.setLineDash([]); }
    // arc
    const spot = at0(0.02); ctx.beginPath(); ctx.moveTo(spot[0] - P.wire * 0.7, spot[1]); ctx.lineTo(spot[0] + P.wire * 0.7, spot[1]); ctx.lineTo(0.3 * flick, -0.04); ctx.lineTo(-0.3 * flick, -0.04); ctx.closePath(); { const g = ctx.createLinearGradient(0, tip, 0, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#66acff'); shape(g, BLUE, 1); }
    { const g = ctx.createRadialGradient(0, 0.18, 0, 0, 0.18, 1.1 * flick); g.addColorStop(0, 'rgba(120,184,255,.75)'); g.addColorStop(1, 'rgba(120,184,255,0)'); ctx.fillStyle = g; ctx.fillRect(-1.2, -0.9, 2.4, 2.2); }
    // drops crossing the arc
    if (P.feed > 0.1 && P.point < 0.5) for (let k = 0; k < 2; k++) { const u = (t * 1.7 + k / 2) % 1; ctx.beginPath(); ctx.arc(spot[0] * (1 - u), mix(tip, 0, u * u), 0.055, 0, TAU); shape('#ffffff', BLUE, 1); }
    // electrode or wire
    const up = 3.1; if (P.coat > 0.02) { const c = P.wire + 0.13 * P.coat; ctx.globalAlpha = clamp(P.coat * 1.5); poly([at0(-0.05, -c), at0(up * 0.93, -c), at0(up * 0.93, c), at0(-0.05, c)]); shape('#7f9cba'); ctx.globalAlpha = 1; }
    const cone = P.point * 0.42; poly([at0(0, -P.wire * (1 - P.point * 0.85)), at0(cone, -P.wire), at0(up, -P.wire), at0(up, P.wire), at0(cone, P.wire), at0(0, P.wire * (1 - P.point * 0.85))]); shape(P.point > 0.5 ? INK : '#f7fafd');
    if (P.core > 0.02) { ctx.globalAlpha = P.core; poly([at0(0, -P.wire * 0.45), at0(up, -P.wire * 0.45), at0(up, P.wire * 0.45), at0(0, P.wire * 0.45)]); shape(BLUE, INK, 0.8); ctx.globalAlpha = 1; }
    if (P.feed > 0.02 && P.point < 0.5) { ctx.globalAlpha = P.feed; ctx.strokeStyle = P.core > 0.5 ? '#ffffff' : INK; ctx.lineWidth = px; ctx.beginPath(); for (let k = 0; k < 9; k++) { const h = up - ((k * 0.35 + t * 0.6) % up); const a = at0(h, -P.wire * 0.9), b = at0(h + 0.1, P.wire * 0.9); ctx.moveTo(...a); ctx.lineTo(...b); } ctx.stroke(); ctx.globalAlpha = 1; }
    if (P.cup > 0.03) { ctx.globalAlpha = clamp(P.cup * 1.6); for (const s of [-1, 1]) { poly([at0(0.45, s * cupW), at0(0.45, s * (cupW - 0.1)), at0(2.1, s * (P.wire + 0.2)), at0(2.55, s * (P.wire + 0.2)), at0(2.55, s * (cupW * 0.95 + 0.12)), at0(1.35, s * (cupW + 0.1))]); shape(BLUE); } for (const s of [-1, 1]) { poly([at0(0.95, s * P.wire), at0(2.4, s * P.wire), at0(2.4, s * (P.wire + 0.14)), at0(1.05, s * (P.wire + 0.12))]); shape(SKY); } ctx.globalAlpha = 1; }
    if (P.rod > 0.02) { ctx.globalAlpha = P.rod; const d = (1 - P.rod) * 1.5 + Math.max(0, Math.sin(t * 2.6)) * 0.16, a = [0.42 + d, 0.05 + d * 0.42]; poly([[a[0], a[1]], [a[0] + 2.2, a[1] + 0.92], [a[0] + 2.15, a[1] + 1.05], [a[0] - 0.05, a[1] + 0.12]]); shape('#f7fafd'); ctx.globalAlpha = 1; }
    if (P.smoke > 0.03) { ctx.strokeStyle = `rgba(27,53,80,${0.28 * P.smoke})`; ctx.lineWidth = 1.3 * px; for (let j = 0; j < 4; j++) { ctx.beginPath(); for (let k = 0; k <= 12; k++) { const u = k / 12, x = -0.35 - j * 0.16 - u * 0.5 + Math.sin(u * 6 - t * 1.8 + j) * 0.14 * u, y = 0.45 + u * 2.1; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } }
    if (P.flux > 0.02) { ctx.globalAlpha = P.flux * 0.94; const h = 0.86 * P.flux; ctx.beginPath(); ctx.moveTo(-2.1, 0.37); ctx.quadraticCurveTo(-1.5, h, -0.6, h); ctx.lineTo(0.9, h); ctx.quadraticCurveTo(1.7, h, 2.5, 0.01); ctx.lineTo(0.52, 0.01); ctx.quadraticCurveTo(0.45, 0.45, 0, 0.45); ctx.quadraticCurveTo(-0.5, 0.45, -0.7, 0.37); ctx.closePath(); shape('#cfdeee'); ctx.save(); ctx.clip(); ctx.fillStyle = '#5f86ad'; for (let k = 0; k < 230; k++) { const x = -2.2 + ((hash(k) * 4.8 - t * 0.12) % 4.8 + 4.8) % 4.8, y = hash(k + 400) * 0.9; ctx.beginPath(); ctx.arc(x, y, 0.018 + hash(k + 9) * 0.022, 0, TAU); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1; }
    ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(-L, -T); ctx.lineTo(L, -T); ctx.lineTo(L, 0); ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * px; ctx.stroke();
    // names
    ctx.setTransform(R, 0, 0, R, 0, 0); ctx.font = `500 ${narrow ? 13 : clamp(W * 0.0112, 14, 21)}px "Inter Tight", sans-serif`; const near = Math.round(at), show = smooth(0.38, 0.08, Math.abs(at - near)) || (1 - smooth(0.08, 0.38, Math.abs(at - near)));
    ctx.globalAlpha = 1 - smooth(0.06, 0.34, Math.abs(at - near));
    if (ctx.globalAlpha > 0.02 && show !== undefined) for (const [text, x, y, lx, ly] of KIND[near].labels) { const w = ctx.measureText(text).width, X = ox + x * S, Y = oy - y * S, A = clamp(ox + lx * S, 14, W - w - 14), B = oy - ly * S; const end = clamp(X, A, A + w); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(end, B > Y ? B - 14 : B + 8); ctx.stroke(); ctx.fillStyle = BLUE; ctx.fillRect(X - 3, Y - 3, 6, 6); ctx.fillStyle = '#0c1f22'; ctx.fillText(text, A, B); }
    ctx.globalAlpha = 1;
  });
}
