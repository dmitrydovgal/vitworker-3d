// First scene: the hall from outside, taken apart, put together as the inside with four zones, then the bare steel
// and a flight through it into the dark. One gesture plays the way to the next stop, where a heading is typed.
import * as THREE from 'three';
import { buildHall, ZONES, V, mix, hash, HALF, EAVE } from './hall.js?v=45';
import { makeFilm } from './film.js?v=48';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const LAST = 4, TIMES = [2.6, 3.4, 2.6, 3.2];                  // seconds from stop to stop
const DARK = 0.62, TAIL = 0.3;                                 // part of the last way until the grid, and its share of the scroll
const flight = document.getElementById('flight'), canvas = document.getElementById('gl'), pins = document.getElementById('zones');
const grid = document.getElementById('grid'), bar = document.querySelector('#bar i'), box = document.getElementById('captions');
const caps = [...box.querySelectorAll('.cap')], tags = [...pins.children];
flight.style.height = `${LAST * 100}vh`;

let pos = 0, trip = null, shown = -1, mine = -99, loop = 0, last = 0, arrived = 0, light = null;
// wide screens play the film; the drawing below serves upright phones and is the spare if the film cannot be loaded
const film = makeFilm(), filmed = () => !tall && !film.failed;
const unit = () => flight.offsetHeight / LAST, bound = () => flight.offsetHeight;
const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

/* ---------- drawing ---------- */
const pieces = buildHall(), N = pieces.length;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.3, 400);
const shared = { uNight: { value: 0 }, uFar: { value: 60 } };
const PAPER = new THREE.Color('#ffffff'), NIGHT = new THREE.Color('#030404'), DUSK = new THREE.Color('#1a5fb8');
scene.background = PAPER.clone();
const material = new THREE.MeshLambertMaterial();
material.defines = { USE_UV: '' };
material.onBeforeCompile = (s) => {                            // drawn edges; at night only the edges are left
  Object.assign(s.uniforms, shared);
  s.fragmentShader = 'uniform float uNight, uFar;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
    vec2 px = max(fwidth(vUv), vec2(1e-5)), side = min(vUv, 1.0 - vUv) / px;
    float room = clamp((min(1.0 / px.x, 1.0 / px.y) - 3.0) / 9.0, 0.0, 1.0);
    float drawn = (1.0 - smoothstep(0.5, 1.5, min(side.x, side.y))) * room;
    float fade = exp(-vViewPosition.z / uFar);
    vec3 day = mix(outgoingLight, vec3(0.005, 0.023, 0.058), drawn * 0.5);
    vec3 dark = mix(vec3(0.001, 0.0012, 0.0012), vec3(0.35, 0.63, 1.0), max(drawn, (1.0 - room) * 0.55) * fade);
    outgoingLight = mix(day, dark, uNight);
    #include <opaque_fragment>`);
};
const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, N);
mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
mesh.setColorAt(0, PAPER);
mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
const sun = new THREE.DirectionalLight('#ffffff', 2.1);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.05; sun.shadow.bias = -0.0004; sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 130 });
sun.position.set(22, 52, 6); sun.target.position.set(0, 0, -16);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#17324f', opacity: 0.2 }));
ground.receiveShadow = true;
// drawn floor around the hall: 3 m cells in line with its bays, a small cross on every joint, lost in the distance
const net = new THREE.Mesh(new THREE.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { uShow: { value: 1 }, uReach: { value: 120 } },
  vertexShader: 'varying vec3 vAt; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vAt = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `
    varying vec3 vAt; uniform float uShow, uReach;
    void main() {
      vec2 c = vAt.xz / 3.0, px = max(fwidth(c), vec2(1e-5)), d = abs(fract(c - 0.5) - 0.5);
      vec2 thin = clamp(0.95 - d / px, 0.0, 1.0) * (1.0 - smoothstep(0.1, 0.4, px));
      vec2 bold = clamp(1.3 - d / px, 0.0, 1.0);
      float cross = max(bold.x * step(d.y, 0.085), bold.y * step(d.x, 0.085)) * (1.0 - smoothstep(0.03, 0.1, max(px.x, px.y)));
      float far = 1.0 - smoothstep(0.3, 1.0, distance(vAt.xz, vec2(0.0, -16.0)) / uReach);
      float a = max(max(thin.x, thin.y) * 0.72, cross) * far * uShow;
      gl_FragColor = vec4(0.012, 0.11, 0.42, a);
      #include <colorspace_fragment>
    }` }));
net.renderOrder = -1; net.frustumCulled = false;
scene.add(mesh, net, ground, sun, sun.target, new THREE.HemisphereLight('#ffffff', '#dbe6f2', 2.0));

let W = 1, H = 1, tall = false;
function resize() {
  tall = innerWidth / innerHeight < 0.85; document.documentElement.classList.toggle('filmed', filmed());
  if (filmed()) film.load(() => { resize(); wake(); });
  W = innerWidth; H = canvas.clientHeight || innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, W < 820 ? 2 : 1.5));
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
}

// camera per stop: where from, where to, lens, shift of the picture to the right and up (shares of the screen)
const SHOTS = {
  wide: [[[25, 7, 36], [0, 4, -13], 27.5, 0.13, 0.1], [[44, 28, 50], [0, 3.8, -16], 30, 0.12, 0.05], [[0, 6.1, 5.2], [0, 2.1, -14], 60, 0, 0.09], [[-6.3, 1.7, 3], [1.6, 7.6, -15], 52, 0.06, 0.04], [[0, 5.9, -46], [0, 5.9, -80], 70, 0, 0]],
  tall: [[[21, 11, 74], [-1.2, 4, -11], 38, 0, 0.08], [[46, 38, 70], [0, 3, -16], 42, 0, 0.08], [[0, 34, 21], [0, 0, -16.5], 47, 0, 0.09], [[-5, 1.7, 5], [1.4, 7.4, -13], 66, 0, 0.08], [[0, 5.9, -46], [0, 5.9, -80], 82, 0, 0]],
};
const pa = V(0, 0, 0), pb = V(0, 0, 0), s1 = V(0, 0, 0), s2 = V(0, 0, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), mat = new THREE.Matrix4(), tint = new THREE.Color(), eye = V(0, 0, 0), look = V(0, 0, 0), spot = V(0, 0, 0), away = V(0, 0, 0);

function tone(day) { if (day !== light) { light = day; flight.classList.toggle('light', day); dispatchEvent(new Event('tone')); } }
function draw(t) {
  if (filmed()) {
    film.still(pos); tone(pos < 3.36);
    if (shown === 2) tags.forEach((el, i) => { const [x, y] = film.pin(i, W, H); el.style.transform = `translate(-50%,-100%) translate(${clamp(x, el.offsetWidth / 2 + 8, W - el.offsetWidth / 2 - 8).toFixed(1)}px,${(y - 30).toFixed(1)}px)`; });
    return;
  }
  const k = Math.min(3, Math.floor(pos)), f = pos - k;
  for (let i = 0; i < N; i++) {
    const e = pieces[i], step = Math.min(k, 2), late = e.late[step] * 0.5, z = k > 2 ? 1 : smooth(late, late + 0.5, f), arch = Math.sin(z * Math.PI);
    const A = step === 2 ? e.c : e.a, B = step === 0 ? e.a : step === 1 ? e.c : e.d;
    pa.copy(A.p); pb.copy(B.p); s1.copy(A.s); s2.copy(B.s); qa.copy(A.q); qb.copy(B.q);
    if (step < 2) {                                            // taken apart: parts hang in the air and breathe a little
      const open = step === 0 ? z : 1 - z; away.copy(e.out);
      if (step === 1) { pa.add(away); pa.y += Math.sin(t * 0.8 + e.r[1] * 6) * 0.12 * open; } else { pb.add(away); pb.y += Math.sin(t * 0.8 + e.r[1] * 6) * 0.12 * open; }
    }
    if (e.live) { if (step === 1) e.live(pb, s2, t, i, qb); else if (step === 2 && z < 1) e.live(pa, s1, t, i, qa); }
    if (tall && e.top) { if (step === 1) { s2.set(0.001, 0.001, 0.001); pb.y += 14; } else if (step === 2) { s1.set(0.001, 0.001, 0.001); pa.y += 14; } }
    pa.lerp(pb, z); qa.slerp(qb, z); s1.lerp(s2, z);
    if (e.kind === 'skin' && step === 1) {                     // sheets swing over on their way to the machines
      pa.y += arch * (1 + e.r[1] * 3); pa.x += arch * e.r[0] * 5; pa.z += arch * e.r[2] * 4;
      qa.multiply(qb.setFromAxisAngle(away.set(e.r[0], 0.3, e.r[2]).normalize(), arch * (e.r[1] - 0.5) * 3));
    }
    mesh.setMatrixAt(i, mat.compose(pa, qa, s1));
    mesh.setColorAt(i, tint.lerpColors(A.c, B.c, z));
  }
  mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;

  const S = SHOTS[tall ? 'tall' : 'wide'], a = S[k], b = S[k + 1], m = k === 3 ? f * f * (1.6 - 0.6 * f) : smooth(0.02, 0.98, f), turn = k === 3 ? smooth(0, 0.42, f) : m;
  eye.set(...a[0]).lerp(spot.set(...b[0]), m); look.set(...a[1]).lerp(spot.set(...b[1]), k === 3 ? m : turn);
  if (k === 3) { eye.x = mix(a[0][0], 0, smooth(0, 0.4, f)); eye.y = mix(a[0][1], 5.2, smooth(0, 0.45, f)); look.set(mix(a[1][0], 0, turn), mix(a[1][1], 5.2, turn), eye.z - mix(18, 34, turn)); }
  if (k === 1) { eye.y += Math.sin(m * Math.PI) * -3; }
  const life = calm ? 0 : 1 - smooth(3, 3.4, pos), far = eye.distanceTo(look);
  away.subVectors(look, eye).cross(camera.up).normalize();
  const sway = (pointer.sx * 0.1 + Math.sin(t * 0.25) * 0.025) * life * (pos > 1.4 ? 0.5 : 1);
  eye.addScaledVector(away, far * sway); eye.y = Math.max(0.8, eye.y + far * pointer.sy * 0.05 * life);
  camera.position.copy(eye); camera.up.set(0, 1, 0); camera.lookAt(look);
  camera.fov = mix(a[2], b[2], turn);
  camera.setViewOffset(W, H, -W * mix(a[3], b[3], turn), H * mix(a[4], b[4], turn), W, H);

  const night = smooth(3.04, 3.36, pos);
  shared.uNight.value = night;
  if (night < 0.5) scene.background.lerpColors(PAPER, DUSK, night * 2); else scene.background.lerpColors(DUSK, NIGHT, night * 2 - 1);
  ground.position.y = pos < 1 ? -0.13 - 2.4 * smooth(0.3, 1, pos) : -0.13 - 2.4 * (1 - smooth(1, 1.6, pos));
  ground.material.opacity = 0.2 * (1 - smooth(2.2, 2.8, pos)); ground.visible = ground.material.opacity > 0.004;
  net.position.y = ground.position.y - 0.02; net.material.uniforms.uShow.value = 1 - smooth(1.1, 1.6, pos); net.visible = pos < 1.6;
  renderer.render(scene, camera);
  if (shown === 2) tags.forEach((el, i) => {
    spot.copy(ZONES[i][1]).project(camera);
    el.style.transform = `translate(-50%,-100%) translate(${clamp((spot.x + 1) / 2 * W, el.offsetWidth / 2 + 8, W - el.offsetWidth / 2 - 8).toFixed(1)}px,${((1 - spot.y) / 2 * H - 30).toFixed(1)}px)`;
  });
  tone(pos < 3.1);
}

/* ---------- way <-> scroll ---------- */
function place() {
  if (pos <= LAST - 1) return pos;
  const f = pos - LAST + 1;
  return LAST - 1 + (f < DARK ? f / DARK * TAIL : TAIL + (1 - TAIL) * smooth(DARK, 1, f));
}
function setPlace(p) {
  const f = p - LAST + 1;
  pos = f <= 0 ? p : f >= 0.999 ? LAST : LAST - 1 + (f < TAIL ? f / TAIL * DARK : DARK + (1 - DARK) * (f - TAIL) / (1 - TAIL));
}

/* ---------- captions ---------- */
function say(i) {
  if (i === shown) return;
  shown = i;
  caps.forEach((c, n) => { c.classList.toggle('on', n === i); c.querySelector('[data-type]').classList.toggle('go', n === i); c.inert = n !== i; });
  pins.classList.toggle('on', i === 2);
  box.classList.toggle('low', i === 2);
  box.classList.toggle('on', i >= 0 && i < caps.length);
}
function paint() {
  const g = smooth(LAST - 1 + DARK, LAST - 0.14, pos);
  grid.style.opacity = g;
  grid.style.transform = g < 1 ? `scale(${(1 + 1.6 * (1 - g) ** 2).toFixed(4)})` : 'none';
  canvas.style.visibility = g === 1 ? 'hidden' : 'visible';
  for (const r of film.reels) r.el.style.visibility = canvas.style.visibility;
  bar.parentNode.style.opacity = pos === LAST ? 0 : 1;
  bar.style.transform = `scaleX(${pos / LAST})`;
}
function scrollToPlace() {
  mine = Math.round(place() * unit());
  if (Math.abs(scrollY - mine) > 0.5) scrollTo({ top: mine, behavior: 'instant' });
}

/* ---------- a trip to another stop ---------- */
function go(to) {
  to = clamp(to, 0, LAST);
  if (trip ? trip.to === to : Math.abs(pos - to) < 0.002) return;
  const k = Math.min(LAST - 1, Math.floor(Math.min(pos, to) + 0.001)), far = Math.abs(to - pos);
  trip = { to, dir: to > pos ? 1 : -1, from: pos, run: 0, time: Math.max(0.7, TIMES[k] * Math.min(1.4, far) * (to < pos ? 0.8 : 1)) };
  film.stop();
  say(-1);
  if (calm) { pos = to; arrive(); }
  wake();
}
function arrive() {
  const { to } = trip;
  film.stop();
  trip = null; arrived = performance.now(); pos = to;
  scrollToPlace(); paint(); say(to);
}
function wake() { if (!loop && !document.hidden) { last = performance.now(); loop = requestAnimationFrame(tick); } }
function tick(ms) {
  loop = 0;
  const dt = clamp((ms - last) / 1000, 0, 0.1), soft = 1 - Math.exp(-4 * dt);
  last = ms;
  if (trip) {
    let u = 0;
    if (filmed() && film.ready && !trip.byHand) {               // the film leads, the page follows
      if (!film.run && !film.play(pos, trip.to)) trip.byHand = true;
      const at = film.run && film.follow();
      if (film.run && !at) { film.stop(); trip.byHand = true; trip.from = pos; }
      if (at) {
        pos = at.pos; u = at.done ? 1 : clamp((pos - trip.from) / (trip.to - trip.from));
        trip.still = trip.at === pos ? (trip.still || 0) + dt : 0; trip.at = pos;
        if (trip.still > 2.5) u = 1;                            // a film that hangs does not hold the page
      }
    } else if (!filmed() || film.ready) {                       // the first trip waits for the film
      trip.run += dt;
      u = clamp(trip.run / trip.time);
      const e = u * u * u * (u * (u * 6 - 15) + 10);
      pos = trip.from + (trip.to - trip.from) * mix(e, u * u * (3 - 2 * u), 0.6);
    }
    if (u === 1) arrive();
    else { if (trip.to < LAST && u > 0.72) say(trip.to); scrollToPlace(); paint(); }
  }
  pointer.sx += (pointer.x - pointer.sx) * soft; pointer.sy += (pointer.y - pointer.sy) * soft;
  if (pos < LAST || trip) { draw(calm ? 0.8 : ms / 1000); wake(); loop = loop || requestAnimationFrame(tick); }
}

/* ---------- gestures ---------- */
const busy = () => document.documentElement.classList.contains('menu') || document.querySelector('dialog[open]');
// where a step in this direction leads from here, or null when the page should scroll by itself
function target(dir) {
  if (trip) return trip.dir === dir ? undefined : (dir > 0 ? Math.floor(pos + 1) : Math.ceil(pos - 1));
  if (scrollY > bound() + 2 || (dir > 0 && scrollY > bound() - 2)) return null;
  const n = Math.round(pos) + dir;
  return n < 0 ? null : n;
}
let lastWheel = 0, lastDelta = 0;
addEventListener('wheel', (e) => {
  if (e.ctrlKey || !e.deltaY || busy() || e.target.closest?.('header')) return;
  const now = performance.now(), d = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1);
  // the fading tail of the last swipe is not a new gesture
  const fresh = now - lastWheel > 150 || d > lastDelta * 1.3 + 4 || (now - arrived > 600 && d >= lastDelta && d > 40);
  lastWheel = now; lastDelta = d;
  const to = target(Math.sign(e.deltaY));
  if (to === null && (fresh || now - arrived > 900)) return;
  if (to === null && scrollY > bound() + 2) return;
  e.preventDefault();
  if (to != null && fresh) go(to);
}, { passive: false });

let touch = null;
addEventListener('touchstart', (e) => { touch = e.touches.length === 1 && !busy() && !e.target.closest?.('header') ? { y: e.touches[0].clientY, x: e.touches[0].clientX, used: false } : null; }, { passive: true });
addEventListener('touchmove', (e) => {
  if (!touch) return;
  if (touch.used) { if (e.cancelable) e.preventDefault(); return; }
  const dy = touch.y - e.touches[0].clientY;
  if (Math.abs(dy) < 2) return;
  const to = target(Math.sign(dy));
  if (to === null) return void (touch = null);
  if (e.cancelable) e.preventDefault();
  if (Math.abs(dy) > 28) { touch.used = true; if (to !== undefined) go(to); }
}, { passive: false });

addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || busy() || e.target.closest?.('input,textarea,select,button,header')) return;
  const dir = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key];
  if (!dir) return;
  const to = target(dir);
  if (to === null) return;
  e.preventDefault();
  if (to !== undefined && !e.repeat) go(to);
});

/* scrollbar, links and the way back from the page below */
let settle = 0;
addEventListener('scroll', () => {
  if (Math.abs(scrollY - mine) < 2) return;
  const y = scrollY, end = bound();
  if (trip) { if (y < end + innerHeight) return; trip = null; film.stop(); }  // a link took us away
  mine = -99;
  if (y >= end - 2) { if (pos < LAST) { pos = LAST; paint(); } say(LAST); return; }
  if (pos === LAST && y > end - unit() * 0.9) return go(LAST - 1);  // coming up from the page: back to the steel
  setPlace(y / unit()); say(-1); paint(); wake();
  clearTimeout(settle);
  settle = setTimeout(() => { if (trip || scrollY >= bound() - 2) return; const to = Math.round(pos); if (Math.abs(pos - to) < 0.01) { pos = to; say(to); } else go(to); }, 160);
}, { passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden && pos < LAST) wake(); });
let wide = 0;
addEventListener('resize', () => { const w = innerWidth; resize(); if (w !== wide) { wide = w; if (!trip && pos < LAST) scrollToPlace(); } wake(); });
if (!calm && matchMedia('(pointer: fine)').matches) addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; });

/* ---------- start ---------- */
resize(); wide = innerWidth;
// a link from another page to a block of this one
const aim = performance.getEntriesByType('navigation')[0]?.type !== 'reload' && /^#\w+$/.test(location.hash) && document.querySelector(location.hash);
let own = false; for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, () => { own = true; }, { once: true, passive: true });
const reach = () => { if (aim && aim !== flight && !own) aim.scrollIntoView({ behavior: 'instant' }); };
if (aim) addEventListener('load', () => setTimeout(reach, 60));
document.fonts.ready.then(() => {
  reach();
  setPlace(scrollY > bound() - 2 ? LAST : Math.round(scrollY / unit()));
  paint(); if (pos < LAST) { scrollToPlace(); draw(0); }
  document.getElementById('cover').classList.add('off');
  wake();
  setTimeout(() => { if (!trip && shown < 0) say(Math.round(pos)); }, calm ? 0 : 500);
});
Object.defineProperty(window, '__flight', { get: () => ({ t: pos, place: place(), trip: trip && { to: trip.to }, shown, film: film.ready, frame: film.frame, pieces: N, calls: renderer.info.render.triangles }) });
