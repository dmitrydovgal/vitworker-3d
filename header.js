// Menu, language list (look only for now) and search over this page and the pages of vitworker.com.
const header = document.querySelector('header'), root = document.documentElement;
const burger = header.querySelector('.burger'), menu = header.querySelector('nav');
const finder = header.querySelector('.finder'), lens = header.querySelector('.lens'), field = finder.querySelector('input'), list = finder.querySelector('ul'), form = finder.querySelector('form');
const drops = [...header.querySelectorAll('.drop')];
const wide = matchMedia('(min-width: 1181px)');

/* ---------- drop-down lists ---------- */
function toggle(d, on) {
  d.classList.toggle('open', on);
  d.querySelector('button').setAttribute('aria-expanded', on);
}
const closeDrops = (but) => drops.forEach((d) => { if (d !== but) toggle(d, false); });
for (const d of drops) {
  let out = 0, opened = 0;
  const b = d.querySelector('button');
  d.addEventListener('pointerenter', (e) => { clearTimeout(out); if (e.pointerType === 'mouse' && wide.matches) { closeDrops(d); if (!d.classList.contains('open')) opened = performance.now(); toggle(d, true); } });
  d.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && wide.matches) out = setTimeout(() => toggle(d, false), 180); });
  b.addEventListener('click', () => {
    if (performance.now() - opened < 400) return;              // the hover has just opened it
    const on = !d.classList.contains('open'); closeDrops(d); toggle(d, on);
  });
  d.addEventListener('focusout', (e) => { if (wide.matches && e.relatedTarget && !d.contains(e.relatedTarget)) toggle(d, false); });
}
for (const b of header.querySelectorAll('.lang li button')) b.addEventListener('click', () => closeDrops());   // no other languages yet

/* ---------- phone menu ---------- */
function showMenu(on) {
  if (on) showFinder(false);
  header.classList.toggle('full', on);
  root.classList.toggle('menu', on || !finder.hidden);
  burger.setAttribute('aria-expanded', on);
  burger.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
  if (!on) closeDrops();
}
burger.addEventListener('click', () => showMenu(!header.classList.contains('full')));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) { showMenu(false); closeDrops(); } });
wide.addEventListener('change', () => showMenu(false));

/* ---------- search ---------- */
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
const read = (el) => (el?.querySelector('.sr') || el)?.textContent.trim().replace(/\s+/g, ' ') || '';
let index = null;
function collect() {
  const all = [], add = (title, text, where, href, act) => { if (title && !all.some((x) => x.a === plain(title) && (x.where === where || where === 'Page'))) all.push({ title, where, href, act, a: plain(title), b: plain(text || '') }); };
  document.querySelectorAll('.service').forEach((s) => add(read(s.querySelector('h2')), read(s.querySelector('p')), 'Service', s.querySelector('a').href));
  document.querySelectorAll('.project').forEach((p) => add(read(p.querySelector('h3')), p.textContent + (p.querySelector('template')?.content.textContent || ''), 'Project', '#projects', () => p.querySelector('button').click()));
  document.querySelectorAll('.post, .reads a').forEach((p) => add(read(p.querySelector('h3')), read(p.querySelector('p')), 'Blog', p.href));
  menu.querySelectorAll('a').forEach((a) => add(a.textContent.trim(), a.dataset.words, a.dataset.kind || 'Page', a.getAttribute('href')));
  [['#clients', 'clients logos partners'], ['#dive', 'countries germany france sweden finland norway denmark poland netherlands map'], ['#facts', 'employees tons area halls steel'], ['#order', 'contact form phone address message write']]
    .forEach(([id, words]) => document.querySelector(id) && add(read(document.querySelector(`${id} h2`)), words + ' ' + document.querySelector(id).textContent, 'On this page', id));
  document.querySelectorAll('.svc .story article, .svc .names button, .svc .codes li').forEach((el) => { const h = el.matches('button') ? el : el.querySelector('h3'), note = document.getElementById(el.getAttribute('aria-controls')); add(h.textContent.trim(), `${el.textContent} ${note?.textContent || ''}`, 'On this page', `#${el.closest('.codes') ? 'numbers' : el.matches('article') ? (el.id ||= `${el.closest('section').id}-${[...el.parentNode.children].indexOf(el) + 1}`) : el.closest('section').id}`); });
  document.querySelectorAll('.svc main section[id] h2').forEach((h) => { const s = h.closest('section'); if (s.id !== 'order') add(read(h), s.textContent, 'On this page', `#${s.id}`); });
  document.querySelectorAll('.letters li').forEach((p) => add(read(p.querySelector('h3')), p.textContent, 'Reference', '#references'));
  document.querySelectorAll('.people li').forEach((p) => add(read(p.querySelector('h3')), p.textContent, 'Contact', '#order'));
  return all;
}
let found = [];
function look() {
  index ||= collect();
  const words = plain(field.value).split(/\s+/).filter(Boolean);
  found = words.length ? index.map((x) => ({ x, n: words.reduce((n, w) => { const s = x.a.startsWith(w) ? 4 : x.a.includes(w) ? 3 : x.b.includes(w) ? 1 : -99; return n + s; }, 0) }))
    .filter((r) => r.n > 0).sort((a, b) => b.n - a.n).slice(0, 6).map((r) => r.x) : index.filter((x) => x.where === 'Service');
  list.replaceChildren(...found.map((x) => {
    const li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('small');
    a.href = x.href; a.textContent = x.title; s.textContent = x.where; a.append(s); li.append(a);
    a.addEventListener('click', (e) => { showFinder(false); if (x.act) { e.preventDefault(); x.act(); } });
    return li;
  }));
  finder.querySelector('.none').textContent = found.length ? '' : `Nothing here for “${field.value.trim()}”. Press Enter to search vitworker.com.`;
}
function showFinder(on) {
  if (on === !finder.hidden) return;
  if (on) { showMenu(false); closeDrops(); }
  finder.hidden = !on;
  root.classList.toggle('menu', on);
  lens.setAttribute('aria-expanded', on);
  lens.setAttribute('aria-label', on ? 'Close search' : 'Search');
  if (on) { field.value = ''; look(); field.focus(); }
}
lens.addEventListener('click', () => showFinder(finder.hidden));
field.addEventListener('input', look);
form.addEventListener('submit', (e) => {
  const text = field.value.trim();
  if (!text) { e.preventDefault(); return; }
  if (found.length) { e.preventDefault(); list.querySelector('a').click(); }   // otherwise the form opens the site's own search
});
finder.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  const stops = [field, ...list.querySelectorAll('a')], i = stops.indexOf(document.activeElement);
  e.preventDefault();
  stops[(i + (e.key === 'ArrowDown' ? 1 : -1) + stops.length) % stops.length].focus();
});

addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!finder.hidden) { showFinder(false); lens.focus(); }
  else if (header.classList.contains('full')) { showMenu(false); burger.focus(); }
  else { const d = drops.find((x) => x.classList.contains('open')); if (d) { toggle(d, false); if (d.contains(document.activeElement)) d.querySelector('button').focus(); } }
});
addEventListener('pointerdown', (e) => { if (!header.contains(e.target)) { showFinder(false); showMenu(false); } });
