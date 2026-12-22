// Blog: a book whose pages turn and whose articles stand up from them; carbon and stainless steel in one structure.
import { draw, tower } from './articles.js?v=44';
import { Picture, Stage, loop, V, Y, Z, clamp, smooth, turn, calm, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=44';

/* ---------- the book ---------- */
const W = 4.7, D = 6.6, TOP = 0.66, LEAF = 8, leaf = { m: 1 };
function book(p) {
  for (const m of [-1, 1]) p.box(m * (W / 2 + 0.1), 0.05, 0, W + 0.2, 0.1, D + 0.4, BLUE, { push: 0 });
  p.box(0, 0.05, 0, 0.5, 0.12, D + 0.4, DEEP, { push: 0 });
  for (let k = 0; k < 6; k++) for (const m of [-1, 1]) p.box(m * (W / 2 - k * 0.02), 0.14 + k * 0.088, 0, W - k * 0.04, 0.08, D - 0.02 * k, k % 2 ? PALE : WHITE, { push: 0 });
  for (const m of [-1, 1]) for (let k = 0; k < 4; k++) { const l = [3.7, 3.4, 3.8, 2.2][k]; p.box(m * W / 2 - 1.9 + l / 2, TOP, 1.75 + k * 0.34, l, 0.014, 0.1, k ? STEEL : BLUE, { push: 0 }); }
  // the leaf being turned: strips that follow one another, so the paper bends
  const w = (W - 0.12) / LEAF, up = V(0, 0, 0), z = V(0, 0, 0);
  for (let i = 0; i < LEAF; i++) p.box(w * (i + 0.5), TOP, 0, w * 1.04, 0.02, D - 0.14, WHITE, { push: 0, live: (a, s, t, q) => {
    let x = 0, y = 0, ang = 0;
    for (let k = 0; k <= i; k++) { ang = Math.PI * clamp(smooth(0, 1, leaf.m) * 1.35 - 0.35 * (1 - k / LEAF) * Math.sin(leaf.m * Math.PI) - 0.35 * smooth(0, 1, leaf.m)); const h = k === i ? 0.5 : 1; x += Math.cos(ang) * w * h; y += Math.sin(ang) * w * h; }
    a.set(x, TOP + 0.012 + y, 0); q.setFromAxisAngle(Z, ang); if (leaf.m <= 0 || leaf.m >= 1) s.setScalar(0.0001);
  } });
}
const make = (draw, k = 1, dx = 0, dz = -0.9) => {
  const p = new Picture({ yaw: -0.42, pitch: 0.42, mid: V(0, 1.75, 0), radius: 4.9, push: 0.45 }); book(p); const from = p.items.length; draw(p);
  for (const e of p.items.slice(from)) { e.p.multiplyScalar(k).add(V(dx, TOP + 0.02, dz)); e.s.multiplyScalar(k); }
  p.from = from; return p;
};
// the same page with everything still inside it
const shut = (p) => { const f = new Picture({ yaw: p.yaw, pitch: p.pitch, mid: p.mid, radius: p.radius, push: 0 }); f.items = p.items.map((e, i) => i < p.from ? e : { ...e, live: null, p: V(e.p.x * 0.92, TOP - 0.1, e.p.z), s: e.s.clone().multiplyScalar(0.001) }); return f; };

const structure = () => make(...draw.structure);
const stairs = () => make(...draw.stairs);
const solar = () => make(...draw.solar);
const welding = () => make(...draw.welding);
const dismantling = () => make(...draw.dismantling);
const steels = () => make(...draw.steels);
{
  const root = document.getElementById('blog-hero'), box = root.querySelector('.leaf'), link = box.querySelector('a'), topics = JSON.parse(box.dataset.topics), TIME = 2.6;
  const makers = { structure, stairs, solar, welding, dismantling, steels };
  let stage, open, closed, at = 0, to = 0, m = 0, rest = 0, first = true;
  const show = () => { link.textContent = topics[to][1]; link.href = topics[to][2]; if (topics[to][3]) { link.lang = 'en'; link.hreflang = 'pl'; } else link.removeAttribute('hreflang'); link.classList.remove('new'); void link.offsetWidth; link.classList.add('new'); };
  const next = () => { if (m < 1 || !stage) return; at = to; to = (to + 1) % topics.length; m = 0; rest = 0; first = false; show(); };
  box.querySelector('button').addEventListener('click', next);
  loop(root, (t, dt) => {
    m = Math.min(1, m + dt / (calm ? 0.01 : TIME)); if (m >= 1 && !calm && !box.matches(':hover,:focus-within') && (rest += dt) > 4.2) next();
    leaf.m = first ? 1 : clamp((m - 0.3) / 0.46);
    if (!first && m < 0.42) stage.draw(open[at], closed[at], m / 0.42, t, dt, { spread: 0.55, fly: 0 }); else stage.draw(closed[to], open[to], first ? m : clamp((m - 0.6) / 0.4), t, dt, { spread: 0.6, fly: 0 });
  }, () => { open = topics.map((x) => makers[x[0]]()); closed = open.map(shut); if (calm) m = 1; stage = new Stage(root.querySelector('canvas'), open, { wide: { w: 0.3, h: 0.36, x: 0.03, y: -0.135 }, tall: { w: 0.42, h: 0.27, x: 0, y: -0.17 } }); });
}

/* ---------- photographs open when they come into view ---------- */
const watch = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.classList.add('go'); watch.unobserve(e.target); } }, { rootMargin: '0px 0px -18% 0px' });
document.querySelectorAll('.post').forEach((el) => watch.observe(el));

/* ---------- one structure in two steels ---------- */
{
  const root = document.getElementById('compare'), input = root.querySelector('input'), canvas = root.querySelector('canvas'); let stage, A, B, now = 0, goal = 0.5, own = false;
  const put = (v) => { goal = clamp(v); input.value = Math.round(goal * 100); };
  input.addEventListener('input', () => { own = true; goal = input.value / 100; });
  if (matchMedia('(hover: hover)').matches) canvas.addEventListener('pointermove', (e) => { own = true; const b = canvas.getBoundingClientRect(); put(1 - ((e.clientX - b.left) / b.width - 0.18) / 0.64); });
  loop(root, (t, dt) => {
    if (!own && !calm) put(0.5 + Math.sin(t * 0.5) * 0.32);
    now = calm ? goal : now + (goal - now) * (1 - Math.exp(-6 * dt)); root.style.setProperty('--v', now.toFixed(3)); input.style.setProperty('--v', now.toFixed(3));
    stage.draw(A, B, now, own ? 0 : t, dt, { spread: 0.86, fly: 0 });
  }, () => {
    A = tower([BLUE, DEEP, INK, STEEL]); B = tower([WHITE, PALE, SKY, WHITE]); for (const e of [...A.items, ...B.items]) e.late = 1 - e.late;
    stage = new Stage(canvas, [A, B], { wide: { w: 0.36, h: 0.33, x: 0, y: -0.02 }, tall: { w: 0.4, h: 0.2, x: 0, y: -0.06 } });
  });
}
