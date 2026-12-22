// Drawings made of boxes for the pages of the services, in the manner of facts.js.
// A Picture is a list of boxes; a Stage shows one picture or the way from one picture to another.
import * as THREE from 'three';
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
const NONE = new THREE.Quaternion();
export const turn = (axis, a) => new THREE.Quaternion().setFromAxisAngle(axis, a);

export class Picture {
  constructor(view) { Object.assign(this, { yaw: 0.6, pitch: 0.3, mid: V(0, 1.5, 0), radius: 5, push: 0.4 }, view); this.items = []; }
  add(p, s, c, q = NONE, o) { const e = { p, s, c, q, late: hash(this.items.length + 300), ...o }; this.items.push(e); return e; }
  box(x, y, z, w, h, d, c, o) { return this.add(V(x, y, z), V(w, h, d), c, o?.q || NONE, o); }
  // square bar between two points
  bar(a, b, w, c, o, h = w, up = Y) {
    const x = b.clone().sub(a), l = x.length() || 0.001; x.normalize();
    const z = x.clone().cross(Math.abs(x.dot(up)) > 0.98 ? (Math.abs(x.dot(X)) > 0.9 ? Z : X) : up).normalize(), y = z.clone().cross(x);
    return this.add(a.clone().lerp(b, 0.5), V(l, h, w), c, new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)), o);
  }
  // I-beam: web and two flanges
  beam(a, b, h, w, c, o, up = Y) {
    const m = this.bar(a, b, w * 0.18, c, o, h * 0.8, up), y = Y.clone().applyQuaternion(m.q), f = h * 0.12;
    for (const k of [-1, 1]) this.add(m.p.clone().addScaledVector(y, k * (h - f) / 2), V(m.s.x, f, w), c, m.q, { ...o, late: m.late });
    return m;
  }
  wheel(x, y, z, r, w = 0.3) { for (const a of [0, 1, 2, 3].map((k) => k * Math.PI / 4)) this.box(x, y, z, r * 1.86, r * 0.77, w, INK, { q: turn(Z, a) }); this.box(x, y, z, r * 0.7, r * 0.7, w + 0.04, STEEL); }
  // a worker; hands are points in front of the body, z is forward. Returns a function that places tools in the same frame
  person(x, z, face, tone, { y = 0, hands = [[-0.3, 0.82, 0.05], [0.3, 0.82, 0.05]], hat = WHITE, mask = false, o } = {}) {
    const q = turn(Y, face), at = (a, b, c) => V(a, b, c).applyQuaternion(q).add(V(x, y, z)), put = (a, b, c, w, h, d, col, more) => this.add(at(a, b, c), V(w, h, d), col, q, { push: 0, ...o, ...more });
    for (const m of [-1, 1]) { put(m * 0.12, 0.42, 0, 0.19, 0.84, 0.22, INK); put(m * 0.12, 0.05, 0.06, 0.2, 0.1, 0.34, INK); }
    put(0, 1.15, 0, 0.5, 0.64, 0.28, tone);
    hands.forEach((h, i) => { const m = i ? 1 : -1, s = at(m * 0.29, 1.38, 0), e = at(m * 0.36, 1.1, h[2] * 0.35), w = at(...h); this.bar(s, e, 0.14, tone, { push: 0, ...o }); this.bar(e, w, 0.12, tone, { push: 0, ...o }); this.add(w, V(0.13, 0.13, 0.13), WHITE, q, { push: 0, ...o }); });
    put(0, 1.62, 0, 0.25, 0.28, 0.26, WHITE);
    put(0, 1.79, 0, 0.3, 0.12, 0.32, hat); put(0, 1.74, 0.12, 0.3, 0.04, 0.22, hat);
    if (mask) put(0, 1.6, 0.15, 0.29, 0.32, 0.08, INK);
    return { put, at, q };
  }
  // small lights thrown from a point
  sparks(p, n, reach = 0.8, seed = 0) {
    for (let k = 0; k < n; k++) this.add(p.clone(), V(0.06, 0.06, 0.06), k % 3 ? SKY : BLUE, NONE, { push: 0, live: (a, s, t) => {
      const u = (t * 1.6 + k / n) % 1, d = k * 2.4 + Math.floor(t * 1.6 + k / n) + seed;
      a.x += Math.cos(d) * u * reach; a.z += Math.sin(d) * u * reach; a.y += Math.max(-p.y + 0.03, Math.sin(u * 2.7) * reach * 0.8 - u * u * reach); s.multiplyScalar(1 - u * 0.6);
    } });
    this.add(p.clone(), V(0.24, 0.24, 0.24), WHITE, NONE, { push: 0, live: (a, s, t) => s.multiplyScalar(0.5 + 0.8 * hash(Math.floor(t * 24) + seed)) });
  }
  // mobile crane standing along x; the boom ends at tip, the hook hangs at drop
  crane(x, z, tip, drop) {
    this.box(x, 0.85, z, 6, 0.4, 1.9, INK); this.box(x + 2.35, 1.6, z, 1.1, 1.2, 1.8, BLUE); this.box(x + 2.92, 1.75, z, 0.06, 0.6, 1.5, PALE);
    this.box(x - 1, 1.55, z, 2.4, 1, 1.5, BLUE); this.box(x - 2.3, 1.55, z, 0.7, 1.1, 1.7, INK);
    for (const a of [-2.3, -1.1, 1.1, 2.3]) for (const m of [-1, 1]) this.wheel(x + a, 0.5, z + m * 0.95, 0.5);
    for (const a of [-2.8, 0.2]) for (const m of [-1, 1]) { this.box(x + a, 0.7, z + m * 1.6, 0.2, 0.2, 1.6, STEEL); this.box(x + a, 0.35, z + m * 2.3, 0.18, 0.7, 0.18, STEEL); this.box(x + a, 0.05, z + m * 2.3, 0.7, 0.1, 0.7, INK); }
    const root = V(x - 1.2, 2.2, z), on = (u) => root.clone().lerp(tip, u);
    this.bar(root, on(0.42), 0.62, BLUE); this.bar(on(0.36), on(0.72), 0.46, DEEP); this.bar(on(0.68), tip, 0.32, SKY);
    this.bar(V(x + 0.1, 1.7, z), on(0.28), 0.18, STEEL);
    this.bar(tip, drop, 0.05, INK); this.box(drop.x, drop.y, drop.z, 0.3, 0.36, 0.3, INK);
  }
  // low-bed trailer with its tractor, deck top at 1 m
  trailer(x, z, l = 9) {
    this.box(x, 0.85, z, l, 0.3, 2.5, DEEP); this.box(x + l / 2 + 0.7, 1.35, z, 1.8, 0.3, 1.6, DEEP); this.box(x + l / 2, 1.1, z, 0.3, 0.7, 1.8, DEEP);
    for (const a of [0.6, 1.7, 2.8]) for (const m of [-1, 1]) this.wheel(x - l / 2 + a, 0.42, z + m * 1.12, 0.42);
    const c = x + l / 2 + 2.6; this.box(c - 0.3, 0.85, z, 4.2, 0.3, 1.3, INK); this.box(c + 1, 2, z, 1.7, 2.2, 2.3, BLUE); this.box(c + 1.87, 2.4, z, 0.06, 0.8, 2, PALE); this.box(c + 1.87, 1.3, z, 0.08, 0.5, 1.9, INK);
    for (const a of [-1.5, -0.4, 1.3]) for (const m of [-1, 1]) this.wheel(c + a, 0.5, z + m * 0.98, 0.5);
  }
}

/* ---------- renderer ---------- */
const mat = new THREE.Matrix4(), pa = V(0, 0, 0), pb = V(0, 0, 0), sa = V(0, 0, 0), sb = V(0, 0, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), tint = new THREE.Color(), look = V(0, 0, 0), scr = V(0, 0, 0);
export class Stage {
  // wide and tall: how much of the canvas the picture may take (half sizes) and where its middle is
  constructor(canvas, pictures, { wide = { w: 0.27, h: 0.4, x: 0.21, y: 0 }, tall = { w: 0.46, h: 0.22, x: 0, y: -0.22 }, night = 0, fov = 26 } = {}) {
    Object.assign(this, { canvas, wide, tall, hand: { x: 0, y: 0, on: 0, gx: 0, gy: 0, want: 0 }, turnBy: 0 });
    const max = this.max = Math.max(...pictures.map((p) => p.items.length));
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(fov, 1, 1, 260);
    this.shared = { uNight: { value: night }, uDraft: { value: 0 } };
    const material = new THREE.MeshLambertMaterial();
    material.defines = { USE_UV: '' };
    material.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.shared);
      s.fragmentShader = 'uniform float uNight, uDraft;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
        vec2 px = max(fwidth(vUv), vec2(1e-5)), side = min(vUv, 1.0 - vUv) / px;
        float room = clamp((min(1.0 / px.x, 1.0 / px.y) - 3.0) / 9.0, 0.0, 1.0);
        float drawn = (1.0 - smoothstep(0.5, 1.5, min(side.x, side.y))) * room;
        vec3 day = mix(outgoingLight, vec3(0.005, 0.023, 0.058), drawn * 0.5);
        vec3 draft = mix(vec3(0.94, 0.97, 1.0), vec3(0.014, 0.16, 0.64), max(drawn, (1.0 - room) * 0.5));
        vec3 dark = mix(outgoingLight * 0.82, vec3(0.45, 0.7, 1.0), drawn * 0.6);
        outgoingLight = mix(mix(day, dark, uNight), draft, uDraft);
        #include <opaque_fragment>`);
    };
    const mesh = this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, max);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.setColorAt(0, WHITE);
    mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    const sun = this.sun = new THREE.DirectionalLight('#ffffff', 2.1);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0004; sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 80 });
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: night ? '#000000' : '#17324f', opacity: night ? 0.45 : 0.2 }));
    this.floor.position.y = -0.02; this.floor.receiveShadow = true;
    this.scene.add(mesh, this.floor, sun, sun.target, new THREE.HemisphereLight('#ffffff', '#dbe6f2', 2.0));
    this.now = Array.from({ length: max }, () => ({ p: V(0, 0, 0), s: V(0, 0, 0), q: new THREE.Quaternion(), c: new THREE.Color() }));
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
  freeze(view) { return Object.assign(new Picture(), { yaw: view.yaw, pitch: view.pitch, mid: view.mid.clone(), radius: view.radius, push: 0, items: this.now.map((e, i) => ({ p: e.p.clone(), s: e.s.clone(), q: e.q.clone(), c: e.c.clone(), late: hash(i + 300) })) }); }
  draw(A, B, m, t, dt, { spread = 0.5, fly = 1, view } = {}) {
    const h = this.hand, soft = 1 - Math.exp(-7 * dt), { W, H } = this;
    h.x += (h.gx - h.x) * soft; h.y += (h.gy - h.y) * soft; h.on += (h.want - h.on) * soft;
    const e = smooth(0, 1, m), a = A, b = B, mid = look.lerpVectors(a.mid, b.mid, e).clone();
    for (let i = 0; i < this.max; i++) {
      const p = a.items[i], q = b.items[i], n = this.now[i];
      if (!p && !q) { n.s.setScalar(0.0001); this.mesh.setMatrixAt(i, mat.compose(n.p, n.q, n.s)); continue; }
      const late = (q || p).late * spread, z = smooth(late, late + 1 - spread, m), arch = Math.sin(z * Math.PI) * fly;
      if (p) { pa.copy(p.p); sa.copy(p.s); qa.copy(p.q); if (p.live && z < 1) p.live(pa, sa, t, qa); }
      if (q) { pb.copy(q.p); sb.copy(q.s); qb.copy(q.q); if (q.live && z > 0) q.live(pb, sb, t, qb); }
      if (!p) { pa.copy(pb); pa.y += 1.6; qa.copy(qb); sa.setScalar(0.0001); }
      if (!q) { pb.copy(pa); pb.y -= 0.6; qb.copy(qa); sb.setScalar(0.0001); }
      pa.lerp(pb, z); qa.slerp(qb, z); sa.lerp(sb, z);
      if (arch > 0.001 && (p && q ? pa.distanceToSquared(p.p) + pa.distanceToSquared(q.p) > 0.05 : false)) { pa.y += arch * (0.5 + hash(i + 50) * 1.3); pa.x += arch * (hash(i + 70) - 0.5) * 1.4; pa.z += arch * (hash(i + 90) - 0.5) * 1.4; }
      const push = (q || p).push ?? b.push;
      if (h.on > 0.01 && push) {                                 // parts step aside under the pointer
        scr.copy(pa).project(this.camera); const dx = (scr.x + 1) / 2 * W - h.x, dy = (1 - scr.y) / 2 * H - h.y, k = Math.exp(-(dx * dx + dy * dy) / (H * H * 0.014)) * h.on * push;
        if (k > 0.004) { scr.copy(pa).sub(mid); scr.y *= 0.8; pa.addScaledVector(scr.normalize(), k); if (pa.y < 0) pa.y = 0; }
      }
      n.p.copy(pa); n.q.copy(qa); n.s.copy(sa); n.c.copy(tint.lerpColors((p || q).c, (q || p).c, z));
      this.mesh.setMatrixAt(i, mat.compose(pa, qa, sa)); this.mesh.setColorAt(i, n.c);
    }
    this.mesh.instanceMatrix.needsUpdate = this.mesh.instanceColor.needsUpdate = true;
    const f = this.narrow ? this.tall : this.wide, tan = Math.tan(this.camera.fov / 2 * Math.PI / 180), radius = mix(a.radius, b.radius, e);
    const dist = radius * H / 2 / (Math.min(H * f.h, W * f.w) * tan), life = calm ? 0 : 1;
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
