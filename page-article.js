// One article: its drawing on the first screen, a scene that explains the subject, the list of chapters beside the text.
import { Picture, Stage, loop, story, picker, V, hash, turn, clamp, calm, INK, BLUE, DEEP, SKY, PALE, STEEL, WHITE } from './boxes.js?v=59';
import { big, tower, hall, closed, haul, tig, coat, steps, mount } from './articles.js?v=59';
import { weld, bend, paint, measure, erect, repair } from './jobs.js?v=59';

const root = document.querySelector('.top'), name = root.id;
const HERO = { assembly: () => hall(4), fire: () => coat('paint') };
{
  let stage, A, B, m = calm ? 1 : 0;
  loop(root, (t, dt) => { m = Math.min(1, m + dt / 2.6); stage.draw(A, B, m, t, dt, { spread: 0.7, fly: 0 }); }, () => {
    B = (HERO[name] || (() => big(name)))(); A = new Picture({ yaw: B.yaw - 0.5, pitch: 0.42, mid: B.mid, radius: B.radius * 1.15 });
    B.items.forEach((e, i) => A.items.push({ ...e, live: null, p: e.p.clone().add(V((hash(i) - 0.5) * 8, 5 + hash(i + 9) * 6, (hash(i + 5) - 0.5) * 8)), q: turn(V(hash(i + 1) - 0.5, hash(i + 2), 0.3).normalize(), hash(i + 4) * 3), s: e.s.clone().multiplyScalar(e.push === 0 ? 0.001 : 1) }));
    stage = new Stage(root.querySelector('canvas'), [A, B], { wide: { w: 0.32, h: 0.36, x: 0.13, y: -0.14 }, tall: { w: 0.48, h: 0.26, x: 0, y: -0.18 } });
  });
}
const STORY = { structure: () => [bend(), weld(), paint(), measure(), erect()], assembly: () => [hall(1), hall(2), hall(3), hall(4)], dismantling: () => [closed(), big('dismantling', { yaw: 0.5, mid: V(0, 2, 0), radius: 5 }), haul()] };
const PICK = { welding: () => [repair(), weld(), tig()], fire: () => [coat('paint'), coat('spray'), coat('boards')], stairs: () => ['one', 'two', 'winder', 'spiral', 'flights'].map(steps), solar: () => ['driven', 'screwed', 'concrete', 'blocks'].map(mount) };
if (STORY[name]) {
  const box = document.getElementById('stages'); let stage, list;
  story(box, (at, t, dt) => { const i = Math.min(list.length - 2, Math.floor(at)); stage.draw(list[i], list[i + 1], at - i, t, dt, { spread: 0.5 }); }, () => { list = STORY[name](); stage = new Stage(box.querySelector('canvas'), list, { wide: { w: 0.28, h: 0.42, x: -0.225, y: 0.02 }, tall: { w: 0.46, h: 0.2, x: 0, y: -0.23 } }); });
}
if (PICK[name]) picker(document.getElementById('range'), PICK[name](), { night: 1, wide: { w: 0.25, h: 0.42, x: 0.23, y: 0 }, tall: { w: 0.44, h: 0.22, x: 0, y: -0.24 } });
if (name === 'steels') {
  const box = document.getElementById('compare'), input = box.querySelector('input'); let stage, A, B, now = 0.5, own = false; input.addEventListener('input', () => { own = true; });
  loop(box, (t, dt) => { if (!own && !calm) input.value = 50 + Math.sin(t * 0.5) * 32; const goal = input.value / 100; now = calm ? goal : now + (goal - now) * (1 - Math.exp(-6 * dt)); box.style.setProperty('--v', now.toFixed(3)); input.style.setProperty('--v', now.toFixed(3)); stage.draw(A, B, now, own ? 0 : t, dt, { spread: 0.86, fly: 0 }); }, () => {
    A = tower([BLUE, DEEP, INK, STEEL]); B = tower([WHITE, PALE, SKY, WHITE, STEEL]); for (const e of [...A.items, ...B.items]) e.late = 1 - e.late;
    stage = new Stage(box.querySelector('canvas'), [A, B], { wide: { w: 0.36, h: 0.33, x: 0, y: -0.02 }, tall: { w: 0.4, h: 0.2, x: 0, y: -0.06 } });
  });
}
/* ---------- chapters ---------- */
const heads = [...document.querySelectorAll('.prose h2')], lists = [...document.querySelectorAll('.toc')]; let asked = false;
function mark() {
  asked = false; let at = 0; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * 0.45) at = i; });
  for (const l of lists) l.querySelectorAll('a').forEach((a, i) => { a.toggleAttribute('aria-current', i === at); a.classList.toggle('done', i < at); });
}
addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(mark); } }, { passive: true }); mark();
