// The first scene as a film, 60 frames a second: one stretch between every two stops of flight.js.
// A trip plays the film as any player would, which is what keeps it smooth; the way back is a second, reversed file.
// Only a hand on the scroll bar looks up single frames.
const EDGES = [0, 180, 492, 672, 852], END = 852, FPS = 60, BACK = 1, ASPECT = 1916 / 1080;
const PINS = [[0.29, 0.44], [0.4, 0.33], [0.575, 0.29], [0.745, 0.33]];   // cutting, welding, assembly, bending: shares of the picture

const frameAt = (pos) => { const k = Math.min(3, Math.floor(pos)); return EDGES[k] + (EDGES[k + 1] - EDGES[k]) * (pos - k); };
const posAt = (n) => { let k = 0; while (k < 3 && n >= EDGES[k + 1]) k++; return Math.min(4, k + (n - EDGES[k]) / (EDGES[k + 1] - EDGES[k])); };

export function makeFilm() {
  const reels = [...document.querySelectorAll('.film')].map((el, i) => ({ el, back: i === 1, ready: false, want: -1 }));
  const [ahead, behind] = reels;
  const film = { reels, ready: false, failed: false, frame: -1, run: null };
  let front = ahead, asked = false;
  // the whole file is fetched first: every frame is then at hand, on any server
  const fetchReel = (r) => fetch(r.el.dataset.src).then((a) => { if (!a.ok) throw new Error(a.status); return a.blob(); }).then((b) => new Promise((yes, no) => {
    r.el.addEventListener('loadeddata', yes, { once: true }); r.el.addEventListener('error', no, { once: true });
    r.el.src = URL.createObjectURL(b); r.el.load();
  })).then(() => { r.ready = true; });
  film.load = (done) => {                                      // only screens that show the film ask for it
    if (asked) return;
    asked = true;
    setTimeout(() => { if (!film.ready) { film.failed = true; done(); } }, 20000);
    fetchReel(ahead).then(() => { film.ready = true; }, () => { film.failed = true; }).then(done)
      .then(() => fetchReel(behind)).then(() => { if (!film.run) seek(behind, film.frame); }).catch(() => {});
  };
  const time = (r, n) => ((r.back ? END - n : n) + 0.5) / FPS;
  const read = (r) => { const n = r.el.currentTime * FPS - 0.5; return Math.max(0, Math.min(END, r.back ? END - n : n)); };
  const seek = (r, n) => { if (r.ready && r.want !== n) { r.want = n; r.el.currentTime = time(r, n); } };
  const show = (r) => { front = r; for (const o of reels) o.el.classList.toggle('front', o === r); };

  film.still = (pos) => {                                      // one frame, looked up; the other reel waits on the same one
    if (!film.ready || film.run) return;
    const n = Math.round(frameAt(pos));
    film.frame = n;
    if (!front.el.seeking) seek(front, n);
    const other = front === ahead ? behind : ahead;
    if (Number.isInteger(pos) && !other.el.seeking) seek(other, n);
  };
  film.play = (from, to) => {                                  // false: this way cannot be played yet
    const r = to > from ? ahead : behind, n = Math.round(frameAt(from)), end = frameAt(to);
    film.stop();
    if (!r.ready) return false;
    const run = film.run = { r, end, live: false };
    seek(r, n);
    const start = () => {
      if (film.run !== run) return;
      r.el.playbackRate = r.back ? BACK : 1;
      r.el.play().then(() => { if (film.run === run) { show(r); run.live = true; } }, () => { run.dead = true; });
    };
    if (r.el.seeking) r.el.addEventListener('seeked', start, { once: true }); else start();
    return true;
  };
  film.follow = () => {                                        // where the playing film is; null when it could not start
    const { r, end, dead } = film.run;
    if (dead) return null;
    const n = r.back ? Math.max(end, read(r)) : Math.min(end, read(r));
    film.frame = Math.round(n);
    return { pos: posAt(n), done: Math.abs(n - end) < 0.6 || r.el.ended };
  };
  film.stop = () => { if (film.run) { film.run.r.el.pause(); film.run.r.want = -1; film.run = null; } };
  film.pin = (i, W, H) => {                                    // where a place of the picture is on the screen
    const w = Math.max(W, H * ASPECT), h = w / ASPECT;
    return [(W - w) / 2 + PINS[i][0] * w, (H - h) / 2 + PINS[i][1] * h];
  };
  return film;
}
