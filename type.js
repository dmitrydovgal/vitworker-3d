// Headings typed letter by letter; used by the main page and by the pages of the services.
const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- headings are typed letter by letter, each letter flashes in the accent colour ---------- */
function splitLetters(el) {
  const plain = el.textContent;
  let n = 0;
  el.classList.add('type');
  el.innerHTML = `<span class="sr">${plain}</span><span aria-hidden="true">${plain.split(' ').map((w) =>
    `<b>${[...w].map((c) => `<i${n % 2 ? '' : ' class="f"'} style="--i:${n++};--r:${hash(n).toFixed(2)}">${c}</i>`).join('')}</b>`).join(' ')}</span>`;
}
export function startHeadings() {
  const watcher = (margin) => new IntersectionObserver((list) => {
    for (const e of list) {
      if (e.isIntersecting) e.target.classList.add('go');
      else if (e.boundingClientRect.top > 0) e.target.classList.remove('go');   // plays again when met from above
    }
  }, { rootMargin: `0px 0px -${margin}% 0px` });
  const soon = watcher(15), late = watcher(35);                  // long text waits until most of it is on screen
  for (const el of document.querySelectorAll('[data-type]')) {
    splitLetters(el);
    if (el.dataset.type !== 'scroll') (el.dataset.type === 'late' ? late : soon).observe(el);
  }
}

