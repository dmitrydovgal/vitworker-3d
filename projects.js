// Our projects: photos hang from an overhead crane that runs with the scroll. Each one is lifted
// into view as a white line drawing and a hot front turns the drawing into the photo.
// Under the pointer a round lens shows the other side: the drawing on a photo, the photo on a drawing.
import * as THREE from 'three';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a + (b - a) * k;
const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FOLDER = 'assets/projects/';
const PERSPECTIVE = 1500, SLANT = 0.22;                          // SLANT: how much the hot front leans

const VERTEX = `
uniform vec2 uScreen, uCentre, uSize, uTilt;
uniform float uTurn;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec2 p = position.xy * uSize;
  float w = 1.0 - dot(p, uTilt) / ${PERSPECTIVE}.0;
  p /= w;
  float c = cos(uTurn), s = sin(uTurn);
  vec2 at = uCentre + vec2(p.x * c + p.y * s, p.x * s - p.y * c);
  gl_Position = vec4((at / uScreen * 2.0 - 1.0) * vec2(1.0, -1.0) * w, 0.0, w);
}`;
const FRAGMENT = `
uniform sampler2D uPhoto, uLines;
uniform vec2 uSize, uHand;
uniform float uBuilt, uLens, uReady, uHeat, uLight;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
void main() {
  vec2 px = vUv * uSize, from = abs(px - uSize * 0.5) - uSize * 0.5 + 7.0;
  float edge = length(max(from, 0.0)) + min(max(from.x, from.y), 0.0) - 7.0;
  float alpha = 1.0 - smoothstep(-1.0, 0.3, edge);
  if (alpha <= 0.0) discard;

  float front = vUv.x * ${(1 - SLANT).toFixed(2)} + (1.0 - vUv.y) * ${SLANT} + (hash(floor(px / 3.0)) - 0.5) * 0.012;
  float gap = uBuilt * 1.08 - 0.04 - front;                      // above zero: already a photo
  float photoHere = smoothstep(-0.002, 0.002, gap);
  float d = distance(px, uHand) - uLens;
  float inside = 1.0 - smoothstep(-1.0, 1.0, d);
  float side = mix(photoHere, 1.0 - photoHere, inside);

  vec2 zoom = (vUv - 0.5) * (1.0 - 0.035 * uLight) + 0.5;
  vec3 photo = texture2D(uPhoto, zoom).rgb;
  vec2 cell = abs(fract(px / 32.0) - 0.5) * 32.0;
  float grid = smoothstep(15.0, 16.0, max(cell.x, cell.y));
  float ink = clamp(texture2D(uLines, zoom).r * 1.9, 0.0, 1.0);
  vec3 drawing = mix(vec3(0.025, 0.055, 0.095) + grid * 0.035, vec3(0.9, 0.95, 1.0), ink * uReady);
  vec3 color = mix(drawing, photo, side * uReady);

  float hot = exp(-abs(gap) * 60.0) * uHeat + exp(-max(gap, 0.0) * 14.0) * step(0.0, gap) * uHeat * 0.35;
  color += vec3(1.0, 0.48, 0.16) * hot * (1.0 - inside);
  color = mix(color, vec3(0.49, 0.71, 1.0), (1.0 - smoothstep(0.6, 1.8, abs(d))) * step(2.0, uLens));
  color = mix(color, vec3(0.8, 0.87, 0.94), smoothstep(-2.2, -1.2, edge) * 0.55);
  gl_FragColor = vec4(color, alpha);
}`;

function startProjects() {
  const root = document.getElementById('projects'), stage = root.querySelector('.stage'), [glass, sheet] = stage.querySelectorAll('canvas'), ctx = sheet.getContext('2d');
  const intro = root.querySelector('.intro'), outro = root.querySelector('.outro');
  const cards = [...root.querySelectorAll('.project')].map((el, i) => ({
    el, i, button: el.querySelector('button'), body: el.querySelector('div'), name: el.dataset.photo, ratio: +el.dataset.ratio,
    x: 0, y: 0, w: 1, h: 1, turn: 0, spin: 0, built: 0, heat: 0, lens: 0, tx: 0, ty: 0, light: 0, hand: { x: 0.5, y: 0.5, on: false }, state: null,
  }));
  const hook = { x: 0, w: 1, h: 1, y: 0, turn: 0, spin: 0 };     // the last sling is empty, it waits for the reader's order
  let W = 1, H = 1, ratio = 1, narrow = false, travel = 1, railY = 96, pace = 0.78;
  let place = null, speed = 0, last = 0, seen = false, loop = 0, renderer, scene, camera;
  const sparks = [];

  function layout() {
    W = stage.clientWidth; H = stage.clientHeight; narrow = W <= 820;
    ratio = Math.min(devicePixelRatio, 2);
    sheet.width = Math.round(W * ratio); sheet.height = Math.round(H * ratio);
    renderer?.setPixelRatio(ratio); renderer?.setSize(W, H, false);
    railY = narrow ? 104 : 108;
    const room = narrow ? H * 0.43 : H * 0.52;
    let x = narrow ? W * 0.98 : W * 0.66;
    intro.style.width = `${narrow ? W * 0.86 : W * 0.44}px`;
    for (const c of cards) {
      c.h = Math.min(room * (c.ratio < 1 ? 1 : 0.88), (narrow ? W * 0.82 : W * 0.5) / c.ratio);
      c.w = c.h * c.ratio;
      c.y = railY + (narrow ? Math.max(62, (H - railY - c.h - 110) * 0.45) : 58 + (c.ratio < 1 ? 0 : room * 0.1 * hash(c.i + 3)));
      c.x = x;
      const slot = Math.max(c.w, narrow ? W * 0.74 : 330);
      c.el.style.width = `${slot}px`;
      c.button.style.cssText = `top:${c.y}px;width:${c.w}px;height:${c.h}px`;
      c.body.style.top = `${c.y + c.h + (narrow ? 20 : 26)}px`;
      x += slot + (narrow ? W * 0.12 : Math.max(70, W * 0.075));
    }
    hook.w = narrow ? W * 0.8 : W * 0.4; hook.h = narrow ? H * 0.36 : H * 0.42; hook.y = railY + (narrow ? Math.max(70, (H - railY - hook.h) * 0.4) : 70); hook.x = x;
    outro.style.cssText = `width:${hook.w}px;height:${hook.h}px;top:${hook.y}px`;
    travel = Math.max(1, x + hook.w + (narrow ? W * 0.1 : W * 0.2) - W);
    root.style.height = `${H + travel * pace}px`;
  }

  function build() {
    renderer = new THREE.WebGLRenderer({ canvas: glass, alpha: true, antialias: true });
    scene = new THREE.Scene(); camera = new THREE.Camera();
    const plane = new THREE.PlaneGeometry(1, 1), loader = new THREE.TextureLoader(), screen = new THREE.Vector2();
    for (const c of cards) {
      c.u = { uScreen: { value: screen }, uCentre: { value: new THREE.Vector2() }, uSize: { value: new THREE.Vector2(1, 1) }, uTilt: { value: new THREE.Vector2() }, uTurn: { value: 0 }, uPhoto: { value: null }, uLines: { value: null }, uHand: { value: new THREE.Vector2() }, uBuilt: { value: 0 }, uLens: { value: 0 }, uReady: { value: 0 }, uHeat: { value: 0 }, uLight: { value: 0 } };
      c.mesh = new THREE.Mesh(plane, new THREE.ShaderMaterial({ uniforms: c.u, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthTest: false }));
      c.mesh.frustumCulled = false;
      scene.add(c.mesh);
      c.load = () => {
        c.load = null;
        Promise.all([`${c.name}.webp`, `${c.name}-line.webp`].map((f) => loader.loadAsync(FOLDER + f))).then(([a, b]) => {
          for (const t of [a, b]) { t.anisotropy = 4; renderer.initTexture(t); }
          c.u.uPhoto.value = a; c.u.uLines.value = b; c.ready = true;
        }).catch((e) => console.warn('project photo not loaded', c.name, e));
      };
    }
    layout();
  }

  /* a point of a hanging plate: px, py from its middle, y down */
  function onPlate(c, px, py) {
    const w = 1 - (px * c.tx - py * c.ty) / PERSPECTIVE, x = px / w, y = py / w, cs = Math.cos(c.turn), sn = Math.sin(c.turn);
    return [c.cx + x * cs - y * sn, c.cy + x * sn + y * cs];
  }
  const line = (a, b) => { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); };

  function rail(shift) {
    ctx.strokeStyle = 'rgba(214,228,240,.62)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (const y of [-19, -15, 0, 4]) line([0, railY + y + 0.5], [W, railY + y + 0.5]);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(214,228,240,.28)';
    ctx.beginPath();
    for (let x = -((shift % 128) + 128) % 128; x < W + 128; x += 128) for (const d of [0, 5]) line([x + d + 0.5, railY - 15], [x + d + 0.5, railY]);
    ctx.stroke();
    ctx.fillStyle = 'rgba(214,228,240,.75)'; ctx.font = '600 10px "Geist Mono", monospace';
    for (let k = Math.floor(shift / 768); k * 768 - shift < W; k++) ctx.fillText('16 t', k * 768 - shift + 54, railY - 4);
  }

  function sling(c) {                                            // trolley, two falls of rope, hook block, two chains
    const top = [c.px, railY + 6], left = onPlate(c, -c.w / 2 + 16, -c.h / 2 + 9), right = onPlate(c, c.w / 2 - 16, -c.h / 2 + 9), mid = onPlate(c, 0, -c.h / 2);
    const k = 0.5, block = [mix(top[0], mid[0], k), mix(top[1], mid[1], k)];
    ctx.strokeStyle = 'rgba(214,228,240,.8)'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.rect(c.px - 23, railY - 9, 46, 13);
    line([top[0] - 6, top[1]], [block[0] - 5, block[1]]); line([top[0] + 6, top[1]], [block[0] + 5, block[1]]);
    line(block, left); line(block, right);
    ctx.stroke();
    ctx.fillStyle = '#030404';
    ctx.beginPath(); ctx.arc(c.px - 13, railY + 0, 4.5, 0, 7); ctx.arc(c.px + 13, railY + 0, 4.5, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2f86f0'; ctx.fillRect(block[0] - 7, block[1] - 6, 14, 12);
    ctx.fillStyle = '#e6eef6';
    for (const p of [left, right]) { ctx.beginPath(); ctx.arc(p[0], p[1], 3, 0, 7); ctx.fill(); }
  }

  function swing(c, dt, t, push) {
    const goal = calm ? 0 : clamp(speed / W * 0.17, -0.15, 0.15) + Math.sin(t * 0.8 + c.x) * 0.006 + push;
    c.spin += ((goal - c.turn) * (20 + hash(c.x) * 8) - c.spin * 2.3) * dt;
    c.turn += c.spin * dt;
  }

  function burn(c, moved, dt) {                                  // sparks fall from the hot front while it moves
    if (calm || Math.abs(moved) < 0.0006 || c.built <= 0.01 || c.built >= 0.99) return;
    const n = Math.min(7, 1 + Math.abs(moved) * 260);
    for (let i = 0; i < n && sparks.length < 260; i++) {
      const v = Math.random(), x = (c.built * 1.08 - 0.04 - SLANT * v) / (1 - SLANT);
      if (x < 0 || x > 1) continue;
      const p = onPlate(c, (x - 0.5) * c.w, (v - 0.5) * c.h);
      sparks.push({ x: p[0], y: p[1], vx: (Math.random() - 0.25) * 260, vy: -Math.random() * 190, life: 0.35 + Math.random() * 0.55, age: 0 });
    }
  }
  function drawSparks(dt) {
    ctx.lineWidth = 1.4; ctx.lineCap = 'round';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.age += dt;
      if (s.age > s.life) { sparks.splice(i, 1); continue; }
      s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      const k = 1 - s.age / s.life;
      ctx.strokeStyle = `rgba(255,${Math.round(120 + 120 * k)},${Math.round(40 + 150 * k * k)},${k})`;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 0.022, s.y - s.vy * 0.022); ctx.stroke();
    }
  }

  function frame(dt, t) {
    const shift = place;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, W, H);
    stage.style.setProperty('--slide', `${(-shift * 0.35).toFixed(1)}px`);
    intro.style.transform = `translate3d(${-shift}px,0,0)`;
    rail(shift);
    for (const c of cards) {
      const x = c.x - shift;
      c.px = x + c.w / 2;
      const near = x < W * 1.6 && x + c.w > -W * 0.6;
      if (near && c.load) c.load();
      const on = x < W * 1.25 && x + Math.max(c.w, 330) > -W * 0.25;
      c.mesh.visible = on;
      if (on !== c.state) { c.state = on; c.el.style.visibility = on ? 'visible' : 'hidden'; }
      if (!on) { c.turn = c.spin = 0; continue; }
      const at = c.px / W, up = calm ? 1 : smooth(narrow ? 1.42 : 1.2, narrow ? 0.85 : 0.8, at), built = calm ? 1 : clamp(((narrow ? 1.0 : 0.88) - at) / (narrow ? 0.42 : 0.34));
      swing(c, dt, t, c.hand.on ? (c.hand.x - 0.5) * -0.035 : 0);
      const soft = 1 - Math.exp(-9 * dt), hover = c.hand.on ? 1 : 0;
      c.tx += ((c.hand.x - 0.5) * 0.32 * hover - c.tx) * soft; c.ty += ((c.hand.y - 0.5) * 0.32 * hover - c.ty) * soft;
      c.light += (hover - c.light) * soft; c.lens += (hover * Math.min(c.w, c.h) * 0.25 - c.lens) * soft;
      const reach = c.y - railY + c.h / 2 + (1 - up) * H * 0.42;
      c.cx = c.px - Math.sin(c.turn) * reach; c.cy = railY + Math.cos(c.turn) * reach;
      const moved = built - c.built;
      c.built = built;
      c.heat += ((built > 0.001 && built < 0.999 ? 0.45 + Math.min(0.55, Math.abs(moved) * 60) : 0) - c.heat) * soft;
      c.el.style.transform = `translate3d(${x}px,0,0)`;
      c.body.style.opacity = smooth(0.35, 0.85, built);
      const u = c.u;
      u.uScreen.value.set(W, H); u.uCentre.value.set(c.cx, c.cy); u.uSize.value.set(c.w, c.h); u.uTilt.value.set(c.tx, c.ty * 1);
      u.uTurn.value = c.turn; u.uBuilt.value = built; u.uHeat.value = c.heat; u.uLight.value = c.light; u.uLens.value = c.lens;
      u.uHand.value.set(c.hand.x * c.w, c.hand.y * c.h);
      u.uReady.value += ((c.ready ? 1 : 0) - u.uReady.value) * soft;
      sling(c);
      burn(c, moved, dt);
    }
    // the empty sling
    const x = hook.x - shift;
    if (x < W * 1.2) {
      hook.px = x + hook.w / 2;
      swing(hook, dt, t, 0);
      const reach = hook.y - railY + hook.h / 2;
      hook.tx = hook.ty = 0;
      hook.cx = hook.px - Math.sin(hook.turn) * reach; hook.cy = railY + Math.cos(hook.turn) * reach;
      sling(hook);
      const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => onPlate(hook, a * hook.w / 2, b * hook.h / 2));
      ctx.strokeStyle = 'rgba(125,182,255,.9)'; ctx.setLineDash([9, 7]); ctx.lineWidth = 1.2; ctx.lineDashOffset = calm ? 0 : -t * 14;
      ctx.beginPath(); q.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
      outro.style.transform = `translate3d(${hook.cx - hook.w / 2}px,${hook.cy - hook.h / 2 - hook.y}px,0) rotate(${hook.turn}rad)`;
    }
    outro.style.visibility = x < W * 1.2 ? 'visible' : 'hidden';
    drawSparks(dt);
    renderer.render(scene, camera);
  }

  function tick(ms) {
    loop = seen ? requestAnimationFrame(tick) : 0;
    const dt = Math.min(0.05, (ms - last) / 1000), goal = clamp(-root.getBoundingClientRect().top / pace, 0, travel);
    last = ms;
    if (place === null || Math.abs(goal - place) > W * 3) { place = goal; speed = 0; }
    const w = calm ? 16 : 7, x = place - goal, e = Math.exp(-w * dt), k = (speed + w * x) * dt;
    place = goal + (x + k) * e;
    speed = (speed - w * k) * e;
    const began = performance.now();
    frame(dt, calm ? 0 : ms / 1000);
    window.__projects = { place, goal, travel, paintMs: performance.now() - began };
  }

  /* pointer on a photo, in its own 0..1 frame with y up */
  for (const c of cards) {
    const move = (e) => {
      const r = stage.getBoundingClientRect(), dx = e.clientX - r.left - c.cx, dy = e.clientY - r.top - c.cy, cs = Math.cos(-c.turn), sn = Math.sin(-c.turn);
      c.hand.x = clamp((dx * cs - dy * sn) / c.w + 0.5); c.hand.y = clamp(0.5 - (dx * sn + dy * cs) / c.h);
    };
    c.button.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { move(e); c.hand.on = true; } });
    c.button.addEventListener('pointermove', move);
    c.button.addEventListener('pointerleave', () => { c.hand.on = false; });
    c.button.addEventListener('click', () => open(c));
    c.button.addEventListener('focus', () => {                   // keyboard: drive the crane to the focused photo
      if (c.button.matches(':focus-visible')) scrollTo({ top: root.offsetTop + clamp(c.x + c.w / 2 - W * 0.45, 0, travel) * pace, behavior: 'instant' });
    });
  }
  outro.querySelector('a').addEventListener('focus', (e) => { if (e.target.matches(':focus-visible')) scrollTo({ top: root.offsetTop + travel * pace, behavior: 'instant' }); });

  /* a project in full */
  const view = document.getElementById('project-view'), picture = view.querySelector('figure img'), thumbs = view.querySelector('.thumbs'), words = view.querySelector('.words');
  let shown = null;
  function fill(c) {
    shown = c;
    const files = [c.name, ...(c.el.dataset.more || '').split(' ').filter(Boolean)], title = c.body.querySelector('h3').textContent;
    const show = (f) => { picture.src = `${FOLDER}${f}.webp`; for (const b of thumbs.children) b.setAttribute('aria-pressed', b.dataset.file === f); };
    thumbs.replaceChildren(...(files.length > 1 ? files : []).map((f, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.file = f; b.innerHTML = `<img src="${FOLDER}${f}.webp" alt="">`; b.setAttribute('aria-label', `Photo ${i + 1} of ${files.length}`);
      b.addEventListener('click', () => show(f));
      return b;
    }));
    picture.alt = title;
    words.innerHTML = `<h2>${title}</h2>${c.body.querySelector('template')?.innerHTML || `<p>${c.body.querySelector('p').innerHTML}</p>`}`;
    show(files[0]);
  }
  function open(c) {
    fill(c);
    const x = c.cx - c.w / 2, y = c.cy - c.h / 2;
    view.style.setProperty('--from', `inset(${Math.max(0, y)}px ${Math.max(0, W - x - c.w)}px ${Math.max(0, H - y - c.h)}px ${Math.max(0, x)}px round 7px)`);
    c.hand.on = false;
    view.showModal();
    view.scrollTop = 0;
  }
  view.querySelector('.close').addEventListener('click', () => view.close());
  view.querySelector('.next').addEventListener('click', () => { fill(cards[(shown.i + 1) % cards.length]); view.scrollTop = 0; });

  new ResizeObserver(layout).observe(stage);
  layout();
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (!seen) return;
    if (!renderer) build();
    if (!loop) { last = performance.now(); loop = requestAnimationFrame(tick); }
  }, { rootMargin: '70% 0px' }).observe(root);
}

/* blog cards open like a gate when they come into view */
function startBlog() {
  const watch = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.classList.add('go'); watch.unobserve(e.target); } }, { rootMargin: '0px 0px -18% 0px' });
  document.querySelectorAll('.post').forEach((el) => watch.observe(el));
}

startBlog();
startProjects();
