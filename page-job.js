// One job offer: the giant tool of the trade on the first screen and its tasks further down.
import { Picture, Stage, loop, story, V, hash, turn, calm } from './boxes.js?v=44';
import { TOOLS, WORK } from './jobs.js?v=44';

const job = document.querySelector('.top').id;
{
  const root = document.getElementById(job); let stage, A, B, m = calm ? 1 : 0;
  loop(root, (t, dt) => { m = Math.min(1, m + dt / 2.6); stage.draw(A, B, m, t, dt, { spread: 0.7, fly: 0 }); }, () => {
    B = TOOLS[job](); A = new Picture({ yaw: B.yaw - 0.5, pitch: 0.42, mid: B.mid, radius: B.radius * 1.15 });
    B.items.forEach((e, i) => A.items.push({ ...e, live: null, p: e.p.clone().add(V((hash(i) - 0.5) * 9, 6 + hash(i + 9) * 7, (hash(i + 5) - 0.5) * 9)), q: turn(V(hash(i + 1) - 0.5, hash(i + 2), 0.3).normalize(), hash(i + 4) * 3), s: e.s.clone().multiplyScalar(e.push === 0 ? 0.001 : 1) }));
    stage = new Stage(root.querySelector('canvas'), [A, B], { wide: { w: 0.32, h: 0.38, x: 0.15, y: -0.13 }, tall: { w: 0.5, h: 0.3, x: 0, y: -0.15 } });
  });
}
{
  const root = document.getElementById('tasks'); let stage, list;
  story(root, (at, t, dt) => { const i = Math.min(list.length - 2, Math.floor(at)); stage.draw(list[i], list[i + 1], at - i, t, dt, { spread: 0.5 }); }, () => {
    list = WORK[job](); stage = new Stage(root.querySelector('canvas'), list, { wide: { w: 0.28, h: 0.42, x: -0.225, y: 0.02 }, tall: { w: 0.46, h: 0.2, x: 0, y: -0.23 } });
  });
}
