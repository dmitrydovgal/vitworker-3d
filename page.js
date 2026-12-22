// Shared by the pages of the services: headings, header colour, glow under the pointer, pictures that open.
import { startHeadings } from './type.js?v=43';
startHeadings();
document.querySelectorAll('.top h1').forEach((h) => setTimeout(() => h.classList.add('go'), 250));

const clamp = (v) => Math.min(1, Math.max(0, v)), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const header = document.querySelector('header'), blocks = [...document.querySelectorAll('main>section, main>footer')], runs = [...document.querySelectorAll('[data-run]')];
let asked = false;
function look() {
  asked = false;
  const here = blocks.find((b) => { const r = b.getBoundingClientRect(); return r.top <= 47 && r.bottom > 47; });
  header.classList.toggle('ink', !!here?.matches('.white, .paper'));
  for (const el of runs) { const r = el.getBoundingClientRect(), pin = el.dataset.run === 'pin'; el.style.setProperty('--p', (calm ? 1 : pin ? clamp((innerHeight * 0.6 - r.top) / (r.height - innerHeight * 0.4)) : clamp((innerHeight * 0.92 - r.top) / (innerHeight * 0.75))).toFixed(4)); }
}
const ask = () => { if (!asked) { asked = true; requestAnimationFrame(look); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); look();

const seen = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }, { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('[data-in]').forEach((el) => seen.observe(el));

for (const box of document.querySelectorAll('.cells, .shine')) box.addEventListener('pointermove', (e) => { for (const c of box.children) { const r = c.getBoundingClientRect(); c.style.setProperty('--x', `${e.clientX - r.left}px`); c.style.setProperty('--y', `${e.clientY - r.top}px`); } });

// rows, columns and cards where one is open: the pointer opens it, on a phone a tap does
for (const box of document.querySelectorAll('[data-one]')) {
  const all = [...box.children], open = (el) => all.forEach((x) => { x.classList.toggle('on', x === el); x.querySelector('button')?.setAttribute('aria-expanded', x === el); });
  all.forEach((el) => { el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(el); }); el.addEventListener('click', () => open(el)); el.addEventListener('focusin', () => open(el)); });
}
// links to a block of another page that has not been measured yet
if (location.hash) addEventListener('load', () => document.querySelector(location.hash)?.scrollIntoView({ behavior: 'instant' }));
