// Contacts and the last page. The contact card arrives folded along its middle, like a sheet in a press
// brake, and the scroll bends it flat; the line under every field is springy steel.
// On the dark page thin routes are drawn by the scroll and light runs along them.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

function startContact() {
  const root = document.getElementById('order'), card = root.querySelector('.card'), form = root.querySelector('form'), note = form.querySelector('.note');

  let queued = false;
  const fold = () => {
    queued = false;
    let top = 0;
    for (let el = card; el; el = el.offsetParent) top += el.offsetTop;   // the layout box, the bend does not move it
    const k = calm ? 1 : clamp((innerHeight - (top - scrollY)) / (innerHeight * 0.95)), left = 1 - k;
    card.style.setProperty('--fold', (left * left * (3 - 2 * left)).toFixed(4));
    card.classList.toggle('flat', k === 1);
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(fold); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  fold();

  /* a steel line under each field: y is how far it is bent at the point x */
  const bent = new Set();
  let last = 0;
  const lines = new Map();
  for (const label of form.querySelectorAll('label:not(.pick)')) {
    const input = label.querySelector('input,textarea');
    input.insertAdjacentHTML('afterend', '<svg aria-hidden="true"><path/><path/></svg>');
    lines.set(input, { paths: label.querySelectorAll('path'), x: 0.2, y: 0, v: 0, fill: 0, goal: 0, input });
  }
  const paint = (l) => {
    const w = l.input.clientWidth, x = clamp(l.x * w, 14, w - 14), reach = Math.min(110, w * 0.4), a = Math.max(0, x - reach), b = Math.min(w, x + reach);
    const d = Math.abs(l.y) < 0.05 ? `M0 14H${w}` : `M0 14H${a}Q${(a + x) / 2} 14 ${x} ${14 + l.y}Q${(b + x) / 2} 14 ${b} 14H${w}`;
    l.paths[0].setAttribute('d', d); l.paths[1].setAttribute('d', d);
    l.paths[1].style.clipPath = `inset(-14px ${(w - x) * (1 - l.fill)}px -14px ${x * (1 - l.fill)}px)`;
    l.paths[1].style.opacity = l.fill > 0.01 ? 1 : 0;
  };
  function spring(ms) {
    const dt = Math.min(0.03, (ms - last) / 1000);
    last = ms;
    for (const l of bent) {
      l.v += (-l.y * 520 - l.v * 13) * dt; l.y += l.v * dt;
      l.fill += (l.goal - l.fill) * (1 - Math.exp(-9 * dt));
      if (Math.abs(l.y) < 0.05 && Math.abs(l.v) < 1 && Math.abs(l.goal - l.fill) < 0.004) { l.y = l.v = 0; l.fill = l.goal; bent.delete(l); }
      paint(l);
    }
    if (bent.size) requestAnimationFrame(spring);
  }
  const push = (l, v) => {
    if (calm) { l.fill = l.goal; paint(l); return; }
    l.v += v;
    if (!bent.size) { last = performance.now(); requestAnimationFrame(spring); }
    bent.add(l);
  };
  for (const l of lines.values()) {
    const at = (e) => { l.x = clamp((e.clientX - l.input.getBoundingClientRect().left) / l.input.clientWidth); };
    l.input.addEventListener('pointerdown', at);
    l.input.addEventListener('pointerenter', (e) => { if (document.activeElement !== l.input) { at(e); push(l, 110); } });
    l.input.addEventListener('focus', () => { l.goal = 1; push(l, 260); });
    l.input.addEventListener('blur', () => { l.goal = 0; push(l, 0); });
    l.input.addEventListener('input', () => {
      if (l.input.tagName === 'INPUT') l.x = clamp((l.input.value.length * 9 + 8) / l.input.clientWidth, 0.04, 0.96);
      l.input.removeAttribute('aria-invalid'); note.textContent = '';
      push(l, 70);
    });
  }
  new ResizeObserver(() => lines.forEach(paint)).observe(form);

  /* "Write about…" next to a person fills in the topic */
  for (const b of root.querySelectorAll('[data-topic]')) b.addEventListener('click', () => {
    form.topic.value = b.dataset.topic;
    form.topic.dispatchEvent(new Event('input'));
    if (innerWidth <= 820) form.scrollIntoView({ behavior: calm ? 'instant' : 'smooth', block: 'center' });
    form.person.focus({ preventScroll: true });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const all = [...form.elements].filter((f) => f.name), wrong = all.filter((f) => !f.checkValidity() || (f.required && !f.value.trim()));
    for (const f of all) f.removeAttribute('aria-invalid');
    for (const f of wrong) { f.setAttribute('aria-invalid', 'true'); if (lines.has(f)) push(lines.get(f), 420); }
    wrong[0]?.focus();
    note.textContent = wrong.length ? { person: 'Please enter your name.', phone: 'Please enter your phone number.', email: 'Please enter a valid e-mail address.', consent: 'Please agree to the processing of your data, we cannot accept an application without it.' }[wrong[0].name]
      : `This is a draft of the site, so the ${form.consent ? 'application' : 'message'} was not sent. Please write to biuro@vitworker.com.`;
  });
}

function startEnd() {
  const root = document.getElementById('end'), canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d'), call = root.querySelector('.call'), button = call.querySelector('a');
  let W = 1, H = 1, ratio = 1, routes = [], drawn = 0, loop = 0, last = 0, clock = 0, rush = 0, hover = false;

  /* a line through the points with soft corners */
  function route(points, r) {
    let d = `M${points[0]}`;
    for (let i = 1; i < points.length - 1; i++) {
      const [a, b, c] = [points[i - 1], points[i], points[i + 1]];
      const toward = (p) => { const l = Math.hypot(p[0] - b[0], p[1] - b[1]), k = Math.min(r, l / 2) / l; return [b[0] + (p[0] - b[0]) * k, b[1] + (p[1] - b[1]) * k]; };
      d += `L${toward(a)}Q${b} ${toward(c)}`;
    }
    d += `L${points[points.length - 1]}`;
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('d', d);
    return { path: new Path2D(d), length: el.getTotalLength() };
  }
  function layout() {
    W = root.clientWidth; H = root.clientHeight; ratio = Math.min(devicePixelRatio, 1.75);
    canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
    const A = call.offsetHeight, narrow = W <= 820, at = (list) => list.map(([x, y]) => [x * W, y * A]);
    routes = (narrow ? [
      [[0.36, 0], [0.36, 0.13], [0.07, 0.13], [0.07, 0.74], [-0.06, 0.82]],
      [[0.64, 0], [0.64, 0.07], [0.93, 0.07], [0.93, 0.34], [1.06, 0.42]],
      [[1.06, 0.8], [0.9, 0.93], [-0.06, 0.93]],
    ] : [
      [[0.4, 0], [0.4, 0.19], [0.1, 0.19], [0.1, 0.72], [0.066, 0.76], [-0.02, 0.56]],
      [[0.6, 0], [0.6, 0.11], [0.9, 0.11], [0.9, 0.5], [1.02, 0.5]],
      [[1.02, 0.66], [0.84, 0.92], [0.3, 0.92], [0.3, 1.04], [-0.02, 1.04]],
      [[0.22, 0], [0.22, 0.09], [-0.02, 0.09]],
    ]).map((p, i) => ({ ...route(at(p), narrow ? 26 : 46), shift: i * 0.37 }));
  }
  function frame(dt) {
    const r = root.getBoundingClientRect(), goal = calm ? 1 : clamp((innerHeight - r.top) / r.height * 1.15 - 0.12);
    drawn += (goal - drawn) * (1 - Math.exp(-5 * dt));
    rush += ((hover ? 1 : 0) - rush) * (1 - Math.exp(-5 * dt));
    clock += dt * (0.17 + rush * 0.4);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'butt';
    for (const l of routes) {
      const shown = l.length * clamp(drawn * 1.25 - l.shift * 0.12);
      if (shown < 1) continue;
      ctx.lineWidth = 1; ctx.strokeStyle = `rgba(125,182,255,${0.2 + rush * 0.18})`;
      ctx.setLineDash([shown, l.length + 9]); ctx.lineDashOffset = 0;
      ctx.stroke(l.path);
      if (calm) continue;
      // the running light: a tail of short strokes, brighter toward the head
      const tail = 170, head = ((clock * (900 / l.length) + l.shift) % 1) * (l.length + tail);
      for (let k = 0; k < 14; k++) {
        const from = head - tail * (1 - k / 14), to = Math.min(shown, from + tail / 14 + 0.5), start = Math.max(0, from);
        if (to <= start) continue;
        const a = ((k + 1) / 14) ** 2;
        ctx.strokeStyle = k > 11 ? `rgba(255,255,255,${a})` : `rgba(90,162,255,${a})`;
        ctx.lineWidth = 1 + a * 0.9;
        ctx.setLineDash([to - start, l.length * 2]); ctx.lineDashOffset = -start;
        ctx.stroke(l.path);
      }
    }
  }
  let seen = false;
  function tick(ms) {
    loop = seen && !calm ? requestAnimationFrame(tick) : 0;
    frame(Math.min(0.05, (ms - last) / 1000));
    last = ms;
  }
  button.addEventListener('pointerenter', () => { hover = true; });
  button.addEventListener('pointerleave', () => { hover = false; });
  new ResizeObserver(() => { layout(); if (calm) { drawn = 1; frame(0); } }).observe(root);
  layout();
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    root.classList.toggle('go', seen);
    if (seen && !loop) { last = performance.now(); loop = requestAnimationFrame(tick); }
  }).observe(root);
}

startContact();
startEnd();
