// Logos, the second fall into the dark, and the globe.
// The dark page starts right under the logos with a notched edge, the camera drops past planes
// of the square pattern, and out of the dark a globe is put together from lines. At the end the
// camera flies back out: the dark becomes a window that shrinks away on the white page (facts.js follows).

import { startHeadings } from './type.js?v=44';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a + (b - a) * k;
const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const RAD = Math.PI / 180;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- logo grid: blinking crosses, lines and cells light up around the pointer ---------- */
function startClients(wall) {
  let made = 0;
  const cells = [...wall.querySelectorAll('li')];
  const build = () => {
    const cols = +getComputedStyle(wall).getPropertyValue('--cols'), rows = cells.length / cols;
    if (cols === made) return;
    made = cols;
    wall.querySelectorAll('.x').forEach((x) => x.remove());
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const x = document.createElement('li'), n = i + j * 9;
      x.className = 'x';
      x.setAttribute('aria-hidden', 'true');
      x.style.cssText = `left:${i / cols * 100}%;top:${j / rows * 100}%;--t:${(5 + hash(n) * 5).toFixed(1)}s;--d:${(-hash(n + 40) * 9).toFixed(1)}s`;
      wall.append(x);
    }
  };
  build();
  new ResizeObserver(build).observe(wall);
  const area = document.getElementById('clients');
  area.addEventListener('pointermove', (e) => {
    const r = wall.getBoundingClientRect(), cw = cells[0].offsetWidth, ch = cells[0].offsetHeight;
    wall.style.setProperty('--mx', `${e.clientX - r.left + cw * 0.6}px`);
    wall.style.setProperty('--my', `${e.clientY - r.top + ch * 0.6}px`);
    wall.style.setProperty('--near', 1);
    for (const c of cells) {
      c.style.setProperty('--x', `${e.clientX - r.left - c.offsetLeft}px`);
      c.style.setProperty('--y', `${e.clientY - r.top - c.offsetTop}px`);
    }
  });
  area.addEventListener('pointerleave', () => wall.style.setProperty('--near', 0));
}

/* ---------- globe ---------- */
const HOME = { lon: 13, lat: 50 };
const CENTRES = { Germany: [10.2, 51], France: [2.4, 46.6], Sweden: [15.5, 62.5], Finland: [26, 64], Norway: [9.2, 61.2], Denmark: [9.3, 56], Poland: [19.3, 52], Netherlands: [5.6, 52.3] };
const onSphere = (lon, lat) => { const c = Math.cos(lat * RAD); return [c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD)]; };

function buildGlobe(world) {
  const lonlat = world.arcs.map((a) => {
    const p = [];
    for (let i = 1, x = 0, y = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; p.push([x / 50, y / 50]); }
    return p;
  });
  // every line is cut into short pieces, each piece flies to its place on its own
  const pieces = [], add = (pts, tone, size) => {
    for (let i = 0; i < pts.length - 1; i += size) {
      const part = pts.slice(i, i + size + 1), n = pieces.length, xyz = new Float32Array(part.length * 3);
      part.forEach((p, k) => xyz.set(onSphere(p[0], p[1]), k * 3));
      const mid = onSphere(...part[part.length >> 1]), out = 0.9 + hash(n) * 2.4, turn = (hash(n + 3) - 0.5) * 2.2;
      pieces.push({ xyz, tone, turn, late: 0.55 * hash(n + 7) + 0.15 * (1 - mid[1]) / 2, off: [mid[0] * out + (hash(n + 1) - 0.5) * 1.6, mid[1] * out + (hash(n + 2) - 0.5) * 1.6, mid[2] * out] });
    }
  };
  for (let lon = -180; lon < 180; lon += 15) add(Array.from({ length: 33 }, (_, i) => [lon, -80 + i * 5]), 0, 4);
  for (let lat = -75; lat <= 75; lat += 15) add(Array.from({ length: 73 }, (_, i) => [-180 + i * 5, lat]), 0, 4);
  lonlat.forEach((p, i) => add(p, world.arcs[i][0] ? 1 : 2, 6));
  const countries = world.countries.map(({ name, polys }) => {
    const rings = polys.flatMap((poly) => poly.map((ring) => ring.flatMap((i) => (i < 0 ? [...lonlat[~i]].reverse() : lonlat[i]))));
    return { name, rings, xyz: rings.map((r) => Float32Array.from(r.flatMap((p) => onSphere(...p)))), centre: onSphere(...CENTRES[name]), glow: 0 };
  });
  return { pieces, countries };
}
function countryAt(globe, lon, lat) {
  return globe.countries.find((c) => {
    let inside = false;
    for (const r of c.rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [x, y] = r[i], [u, v] = r[j];
      if ((y > lat) !== (v > lat) && lon < (u - x) * (lat - y) / (v - y) + x) inside = !inside;
    }
    return inside;
  });
}

/* ---------- pinned screen ---------- */
function startDive() {
  const root = document.getElementById('dive'), clients = document.getElementById('clients'), wall = clients.querySelector('.wall');
  const edges = document.querySelectorAll('.edge'), canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d'), geo = document.getElementById('geo');
  const heading = geo.querySelector('h2'), buttons = [...geo.querySelectorAll('button')], header = document.querySelector('header');
  startClients(wall);

  let W = 1, H = 1, ratio = 1, ball = { x: 0, y: 0, r: 1 }, shot = ball, out = { x: 0, y: 0 }, outside = false;
  let globe = null, u = null, velocity = 0, last = 0, seen = false, loop = 0;
  const view = { lon: HOME.lon, lat: HOME.lat, vlon: 0, vlat: 0, goal: null, held: false, idle: 99 };
  let active = null, chosen = null;                              // country under the pointer / picked in the list

  function measure() {
    W = root.clientWidth; H = canvas.clientHeight;
    ratio = Math.min(devicePixelRatio, 1.75);
    canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
    const narrow = W <= 820;
    // the same notch as on the side of the services panel, laid on its side
    const n = narrow ? 20 : 31, s = narrow ? 28 : 46, r = 14, k = narrow ? 6 : 9, a = W * (narrow ? 0.13 : 0.17), b = W - a;
    const cut = `path("M0 0H${W}V${r}Q${W} 1 ${W - r} 1H${b + k}Q${b} 1 ${b - k * 0.84} ${1 + k * 0.55}L${b - s + k * 0.84} ${n - k * 0.55}Q${b - s} ${n} ${b - s - k} ${n}H${a + s + k}Q${a + s} ${n} ${a + s - k * 0.84} ${n - k * 0.55}L${a + k * 0.84} ${1 + k * 0.55}Q${a} 1 ${a - k} 1H${r}Q0 1 0 ${r}Z")`;
    for (const el of edges) el.style.clipPath = cut;
    out = narrow ? { x: W / 2, y: H * 0.29 } : { x: W * 0.29, y: H * 0.5 };   // where the window vanishes
    ball = narrow ? { x: W / 2, y: H - Math.min(W * 0.46, H * 0.26) - 20, r: Math.min(W * 0.46, H * 0.26) } : { x: W * 0.71, y: H * 0.5, r: Math.min(W * 0.255, H * 0.43) };
  }

  const PLANES = 7;
  function tunnel(depth, light) {                                // planes of open-cornered squares rushing up
    ctx.lineCap = 'butt';
    for (let k = PLANES - 1; k >= 0; k--) {
      const d = 1.2 + k * 0.62 - depth;
      if (d < 0.05 || d > 2.3) continue;
      const a = smooth(2.3, 0.9, d) * smooth(0.05, 0.3, d) * light, cell = 120 / d, gap = cell * 0.14;
      if (a < 0.01) continue;
      const x0 = (W / 2 + (hash(k) - 0.5) * 60 / d) % cell - cell, y0 = (H / 2 + (hash(k + 9) - 0.5) * 60 / d) % cell - cell;
      ctx.strokeStyle = `rgba(214,228,240,${0.5 * a})`;
      ctx.lineWidth = Math.min(2.2, 0.9 / d);
      ctx.beginPath();
      for (let y = y0; y < H + cell; y += cell) for (let x = x0; x < W + cell; x += cell) {
        ctx.moveTo(x + gap, y); ctx.lineTo(x + cell - gap, y);
        ctx.moveTo(x, y + gap); ctx.lineTo(x, y + cell - gap);
      }
      ctx.stroke();
    }
    // streaks past the lens
    ctx.lineWidth = 1.2;
    const stretch = 0.03 + Math.min(0.35, Math.abs(velocity) * 0.12);
    for (let i = 0; i < 130; i++) {
      const d = 0.06 + (((hash(i) * 3 - depth) % 3) + 3) % 3, a = hash(i + 200) * Math.PI * 2, r = (0.18 + hash(i + 400)) * Math.max(W, H) * 0.55;
      ctx.strokeStyle = `rgba(225,236,247,${0.55 * light * smooth(3, 1.6, d)})`;
      ctx.beginPath();
      ctx.moveTo(W / 2 + Math.cos(a) * r / d, H / 2 + Math.sin(a) * r / d);
      ctx.lineTo(W / 2 + Math.cos(a) * r / (d + stretch), H / 2 + Math.sin(a) * r / (d + stretch));
      ctx.stroke();
    }
  }

  const M = new Float64Array(9);
  function turnGlobe() {
    const a = -view.lon * RAD, b = view.lat * RAD, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    M.set([ca, 0, sa, sb * sa, cb, -sb * ca, -cb * sa, sb, cb * ca]);
  }
  const TONES = [['120,150,180', 0.34], ['226,236,246', 0.42], ['240,246,252', 0.95]];
  const lists = Array.from({ length: 9 }, () => []);
  function drawGlobe(build, filled) {
    const { x: X, y: Y, r: R } = shot;
    turnGlobe();
    if (build > 0.5) {
      const k = smooth(0.5, 1, build), g = ctx.createRadialGradient(X - R * 0.35, Y - R * 0.45, R * 0.1, X, Y, R);
      g.addColorStop(0, `rgba(30,52,82,${0.5 * k})`); g.addColorStop(0.75, `rgba(8,15,26,${0.6 * k})`); g.addColorStop(1, `rgba(24,54,96,${0.55 * k})`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(X, Y, R, 0, Math.PI * 2); ctx.fill();
    }
    // countries under the lines
    globe.countries.forEach((c, i) => {
      const on = smooth(i * 0.1, i * 0.1 + 0.3, filled), focus = active || chosen;
      c.glow += ((focus === c.name ? 1 : focus ? -0.55 : 0) - c.glow) * 0.14;
      if (on < 0.01) return;
      ctx.beginPath();
      for (const p of c.xyz) {
        let front = false;
        const pts = [];
        for (let k = 0; k < p.length; k += 3) {
          let x = M[0] * p[k] + M[2] * p[k + 2], y = M[3] * p[k] + M[4] * p[k + 1] + M[5] * p[k + 2];
          const z = M[6] * p[k] + M[7] * p[k + 1] + M[8] * p[k + 2];
          if (z > 0) front = true; else { const l = Math.hypot(x, y) || 1; x /= l; y /= l; }
          pts.push(X + x * R, Y - y * R);
        }
        if (!front) continue;
        ctx.moveTo(pts[0], pts[1]);
        for (let k = 2; k < pts.length; k += 2) ctx.lineTo(pts[k], pts[k + 1]);
        ctx.closePath();
      }
      const g = c.glow, flash = on * (1 - on) * 4;
      ctx.fillStyle = `rgba(${Math.round(mix(31, 96, clamp(g + flash)))},${Math.round(mix(111, 168, clamp(g + flash)))},${Math.round(mix(209, 255, clamp(g + flash)))},${on * (g < 0 ? 1 + g * 0.9 : 1) * 0.92})`;
      ctx.fill('evenodd');
    });
    // lines, sorted by tone and side
    for (const l of lists) l.length = 0;
    for (const p of globe.pieces) {
      const e = smooth(p.late, p.late + 0.3, build);
      if (e <= 0) continue;
      const m = (1 - e) * (1 - e), q = p.xyz, c = Math.cos(p.turn * m), s = Math.sin(p.turn * m);
      let px = 0, py = 0, pz = 0;
      for (let k = 0; k < q.length; k += 3) {
        const a = q[k] + p.off[0] * m, b = q[k + 1] + p.off[1] * m, d = q[k + 2] + p.off[2] * m;
        const gx = M[0] * a + M[2] * d, gy = M[3] * a + M[4] * b + M[5] * d, z = M[6] * a + M[7] * b + M[8] * d;
        const x = X + (gx * c - gy * s) * R, y = Y - (gx * s + gy * c) * R;
        if (k) {
          const side = e < 0.98 ? 2 : (z + pz) > 0 ? 0 : 1;
          if (side !== 1 || p.tone !== 1) lists[p.tone * 3 + side].push(px, py, x, y);
        }
        px = x; py = y; pz = z;
      }
    }
    ctx.lineCap = 'butt'; ctx.lineJoin = 'bevel';               // round ends on thousands of short lines cost a third of the frame rate
    lists.forEach((l, i) => {
      if (!l.length) return;
      const [rgb, light] = TONES[(i / 3) | 0], side = i % 3;
      ctx.strokeStyle = `rgba(${rgb},${light * (side === 1 ? 0.13 : side === 2 ? 0.7 : 1) * smooth(0, 0.12, build)})`;
      ctx.lineWidth = i > 5 ? 1.15 : 0.8;
      ctx.beginPath();
      for (let k = 0; k < l.length; k += 4) {
        if (!k || l[k] !== l[k - 2] || l[k + 1] !== l[k - 1]) ctx.moveTo(l[k], l[k + 1]);
        ctx.lineTo(l[k + 2], l[k + 3]);
      }
      ctx.stroke();
    });
    const rim = smooth(0.7, 1, build);
    if (rim > 0) { ctx.strokeStyle = `rgba(150,190,235,${0.55 * rim})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(X, Y, R, 0, Math.PI * 2); ctx.stroke(); }
    // name of the country in focus
    const c = globe.countries.find((n) => n.name === (active || chosen));
    if (c && filled > 0.6) {
      const p = c.centre, z = M[6] * p[0] + M[7] * p[1] + M[8] * p[2];
      if (z > 0.1) {
        const x = X + (M[0] * p[0] + M[2] * p[2]) * R, y = Y - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) * R, right = x + 190 < W;
        const ex = x + (right ? 46 : -46), ey = y - 46;
        ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.lineTo(ex + (right ? 18 : -18), ey); ctx.stroke();
        ctx.fillRect(x - 2, y - 2, 4, 4);
        ctx.font = '600 13px "Geist Mono", monospace'; ctx.letterSpacing = '1.4px'; ctx.textAlign = right ? 'left' : 'right';
        ctx.fillText(c.name.toUpperCase(), ex + (right ? 26 : -26), ey + 4);
        ctx.textAlign = 'left';
      }
    }
  }

  function spin(dt, t) {
    if (view.held) return;
    view.idle += dt;
    if (view.goal) {
      const k = 1 - Math.exp(-4 * dt), d = ((view.goal[0] - view.lon + 540) % 360) - 180;
      view.lon += d * k; view.lat += (view.goal[1] - view.lat) * k;
      view.vlon = view.vlat = 0;
      return;
    }
    view.lon += view.vlon * dt; view.lat = clamp(view.lat + view.vlat * dt, -75, 75);
    const stop = Math.exp(-2.2 * dt);
    view.vlon *= stop; view.vlat *= stop;
    if (view.idle > 5) {                                         // left alone, it drifts back to Europe and sways there
      const k = (1 - Math.exp(-0.9 * dt)) * smooth(5, 7, view.idle), sway = calm ? 0 : Math.sin(t * 0.25) * 7;
      view.lon += ((((HOME.lon + sway - view.lon + 540) % 360) + 360) % 360 - 180) * k;
      view.lat += (HOME.lat - view.lat) * k;
    }
  }

  /* the way out: a white page with a window into the dark, the window runs away from us */
  function windowPath(cx, cy, s) {
    const w = W * s, h = H * s, x = cx - w / 2, y = cy - h / 2, r = Math.min(26, w * 0.12, h * 0.12), a = w * 0.17, c = Math.min(46, w * 0.05), n = Math.min(31, h * 0.06);
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + a, y); ctx.lineTo(x + a + c, y + n); ctx.lineTo(x + w - a - c, y + n); ctx.lineTo(x + w - a, y); ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + w - a, y + h); ctx.lineTo(x + w - a - c, y + h - n); ctx.lineTo(x + a + c, y + h - n); ctx.lineTo(x + a, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  const leave = (v) => { const p = clamp((v - 3.6) / 1.05), k = smooth(0, 1, p); return { s: 1.16 * (1 - p) ** 1.7, x: mix(W / 2, out.x, k), y: mix(H / 2, out.y, k) }; };
  function page() {
    const { s, x, y } = leave(u);
    if (s < 1.16) {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.rect(0, 0, W, H);
      if (s > 0.004) windowPath(x, y, s);
      ctx.fill('evenodd');
      // frames we have already passed follow the window
      ctx.lineWidth = 1;
      for (let i = 1; i < 7; i++) {
        const q = s * (1 + i * 0.3 + i * i * 0.07);
        if (q < 0.01 || q > 1.7) continue;
        ctx.strokeStyle = `rgba(31,111,209,${0.5 * (1 - i / 7) * smooth(0, 0.12, s)})`;
        ctx.beginPath(); windowPath(x, y, q); ctx.stroke();
      }
    }
    const now = y - H * s / 2 > 30 || x - W * s / 2 > 60;
    if (now !== outside) { outside = now; ink(); }
  }

  let shownText = false, wasInk = null;
  function frame(dt, t) {
    // u is measured in screens scrolled after the dark page got pinned, from -1 to 0 it is coming up
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const light = smooth(-0.95, -0.35, u) * (1 - smooth(1.05, 1.6, u));
    if (light > 0) tunnel(calm ? 0.2 : Math.max(0, u + 1) * 1.45, light);
    const build = smooth(1.1, 2.4, u);
    const back = clamp((u - 3.25) / 1.4), far = 1 / (1 + back * back * 16 + back * 1.2), side = smooth(0, 0.6, back);
    if (back > 0 && back < 1) tunnel(calm ? 0.2 : 3.4 - back * 3.2, smooth(0, 0.25, back));
    shot = back > 0 ? { x: mix(ball.x, leave(u).x, side), y: mix(ball.y, leave(u).y, side), r: ball.r * far } : ball;
    if (globe && build > 0 && back < 1) { spin(dt, t); drawGlobe(build, smooth(2.1, 2.8, u)); }
    page();
    const text = u > 1.6 && u < 3.6;
    geo.style.opacity = 1 - smooth(3.25, 3.55, u);
    geo.style.transform = back > 0 ? `scale(${(1 - 0.5 * smooth(0, 0.3, back)).toFixed(3)})` : '';
    if (text !== shownText) { shownText = text; geo.classList.toggle('on', text); heading.classList.toggle('go', text); }
    canvas.style.pointerEvents = u > 1.9 && u < 3.3 ? 'auto' : 'none';
  }

  function tick(ms) {
    loop = seen ? requestAnimationFrame(tick) : 0;
    const dt = Math.min(0.1, (ms - last) / 1000), goal = Math.max(-1, -root.getBoundingClientRect().top / innerHeight);
    last = ms;
    if (u === null || Math.abs(goal - u) > 2.5) { u = goal; velocity = 0; }
    const w = calm ? 14 : 6, x = u - goal, e = Math.exp(-w * dt), k = (velocity + w * x) * dt;
    u = goal + (x + k) * e;
    velocity = (velocity - w * k) * e;
    const began = performance.now();
    frame(dt, ms / 1000);
    window.__dive = { u, goal, paintMs: performance.now() - began, lon: view.lon, lat: view.lat };
  }

  /* header colour: dark letters over white parts of the page */
  const facts = document.getElementById('facts'), first = document.getElementById('flight'), papers = [...document.querySelectorAll('.paper, #clients')];
  function ink() {
    const at = 47, over = (el) => { const r = el.getBoundingClientRect(); return r.top <= at && r.bottom > at; };
    const now = over(first) ? first.classList.contains('light') : over(facts) ? !facts.classList.contains('blue') : papers.some(over) || (outside && over(root));
    if (now !== wasInk) { wasInk = now; header.classList.toggle('ink', now); }
  }
  addEventListener('scroll', ink, { passive: true });
  addEventListener('tone', ink);                                 // facts.js turned blue or white

  /* turning by hand */
  const local = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - ball.x) / ball.r, (ball.y - e.clientY + r.top) / ball.r]; };
  function under(e) {
    const [x, y] = local(e), d = x * x + y * y;
    if (d > 1 || !globe) return null;
    const z = Math.sqrt(1 - d), a = M[0] * x + M[3] * y + M[6] * z, b = M[4] * y + M[7] * z, c = M[2] * x + M[5] * y + M[8] * z;
    return countryAt(globe, Math.atan2(a, c) / RAD, Math.asin(clamp(b, -1, 1)) / RAD);
  }
  const mark = () => buttons.forEach((b) => b.classList.toggle('on', b.textContent === (active || chosen)));
  let from = null;
  canvas.addEventListener('pointerdown', (e) => {
    const [x, y] = local(e);
    if (x * x + y * y > 1.1) return;
    canvas.setPointerCapture(e.pointerId);
    from = { x: e.clientX, y: e.clientY, t: e.timeStamp, far: 0 };
    view.held = true; view.goal = null; view.vlon = view.vlat = 0;
    if (chosen) { chosen = null; mark(); }
    canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', (e) => {
    if (from) {
      const k = 1 / ball.r / RAD, dx = e.clientX - from.x, dy = e.clientY - from.y, dt = Math.max(0.008, (e.timeStamp - from.t) / 1000);
      const lon = -dx * k / Math.max(0.35, Math.cos(view.lat * RAD)), lat = dy * k;
      view.lon += lon; view.lat = clamp(view.lat + lat, -75, 75);
      view.vlon = mix(view.vlon, clamp(lon / dt, -90, 90), 0.4); view.vlat = mix(view.vlat, clamp(lat / dt, -50, 50), 0.4);
      from = { x: e.clientX, y: e.clientY, t: e.timeStamp, far: from.far + Math.hypot(dx, dy) };
      return;
    }
    const [x, y] = local(e), name = under(e)?.name || null;
    canvas.style.cursor = x * x + y * y < 1 ? 'grab' : '';
    if (name !== active) { active = name; mark(); }
  });
  const release = (e) => {
    if (!from) return;
    if (e.timeStamp - from.t > 90) view.vlon = view.vlat = 0;    // held still before letting go
    if (from.far < 6 && e.type === 'pointerup') { active = under(e)?.name || null; mark(); }   // a tap
    from = null; view.held = false; view.idle = 0;
    canvas.style.cursor = 'grab';
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', () => { if (!from && active) { active = null; mark(); } });
  for (const b of buttons) {
    const name = b.textContent, pick = () => { chosen = name; active = null; view.goal = CENTRES[name]; mark(); };
    const drop = () => { if (chosen === name) { chosen = null; view.goal = null; view.idle = 3; mark(); } };
    b.addEventListener('pointerenter', pick); b.addEventListener('focus', pick); b.addEventListener('click', pick);
    b.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') drop(); }); b.addEventListener('blur', drop);
  }

  new ResizeObserver(measure).observe(canvas);
  document.fonts.ready.then(measure);
  measure();
  ink();
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && !loop) { last = performance.now(); loop = requestAnimationFrame(tick); }
    if (seen && !globe && globe !== false) {
      globe = false;
      fetch('assets/world.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((w) => { globe = buildGlobe(w); }).catch((err) => console.warn('globe not loaded', err));
    }
  }, { rootMargin: '100% 0px' }).observe(root);
}

startHeadings();
startDive();
