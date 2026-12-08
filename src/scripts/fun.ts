// All behaviour is progressive enhancement: with JS off, every section is already visible.
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const $$ = <T extends HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
root.classList.add('ready');

// ---- theme toggle
const tbtn = document.getElementById('theme-toggle') as HTMLButtonElement;
const mq = matchMedia('(prefers-color-scheme: dark)');
const theme = () => root.dataset.theme ?? (mq.matches ? 'dark' : 'light');
const paint = () => { const t = theme(); tbtn.dataset.mode = t; const l = t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'; tbtn.setAttribute('aria-label', l); tbtn.title = l; };
tbtn.hidden = false; paint();
tbtn.addEventListener('click', () => {
  const next = theme() === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch {}
  paint();
});

// ---- decode effect: text resolves from machine noise, left to right
const glyphs = '01<>/=+*#%&';
function decode(el: HTMLElement, final = el.dataset.final ?? el.textContent ?? '') {
  el.dataset.final = final;
  if (reduce) { el.textContent = final; return; }
  const t0 = performance.now();
  const tick = (t: number) => {
    const p = Math.min(1, (t - t0) / 700), k = Math.floor(p * final.length);
    el.textContent = final.slice(0, k) + [...final.slice(k)].map((c) => (c === ' ' ? c : glyphs[(Math.random() * glyphs.length) | 0])).join('');
    p < 1 ? requestAnimationFrame(tick) : (el.textContent = final);
  };
  requestAnimationFrame(tick);
}
// click a number to flip decimal <-> hex
$$<HTMLButtonElement>('[data-count]').forEach((b) => {
  let hex = false;
  b.addEventListener('click', () => { hex = !hex; decode(b, hex ? b.dataset.hex! : b.dataset.dec!); });
});

// ---- scroll: sections unlock as they enter the viewport
const sections = $$('[data-section]');
let loaded = 0;
sections.forEach((s) => {
  s.querySelectorAll<HTMLElement>('[data-reveal] > *, [data-reveal]').forEach((c, i) => c.style.setProperty('--i', String(i)));
  const l = s.querySelector('[data-lock]'); if (l) l.textContent = 'locked';
});
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    const s = e.target as HTMLElement;
    io.unobserve(s); s.classList.add('in'); loaded++;
    const l = s.querySelector('[data-lock]'); if (l) l.textContent = 'loaded';
    s.querySelectorAll<HTMLElement>('[data-decode]').forEach((d) => decode(d));
    s.querySelectorAll<HTMLElement>('[data-count]').forEach((d) => decode(d));
    draw();
  }
}, { threshold: 0.2 });
if ('IntersectionObserver' in window) sections.forEach((s) => io.observe(s));
else sections.forEach((s) => s.classList.add('in'));

// ---- training-loss widget: scroll position walks down a noisy curve
const N = 60;
const pts = Array.from({ length: N }, (_, i) => {
  const x = i / (N - 1), n = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1);
  return 2.4 * Math.exp(-3.2 * x) + 0.35 + (n - 0.5) * 0.14 * (1 - 0.6 * x);
});
const [lo, hi] = [Math.min(...pts), Math.max(...pts)];
const xy = (i: number) => [(i / (N - 1)) * 120, 34 - ((pts[i] - lo) / (hi - lo)) * 32] as const;
const box = document.createElement('div');
box.id = 'loss'; box.setAttribute('aria-hidden', 'true');
box.innerHTML = `<span></span><svg viewBox="0 0 120 36"><polyline points="${pts.map((_, i) => xy(i).join(',')).join(' ')}"/><circle r="2.5"/></svg>`;
document.body.append(box);
const label = box.querySelector('span')!, dot = box.querySelector('circle')!;
function draw() {
  const p = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
  const i = Math.round(p * (N - 1)), [x, y] = xy(i);
  dot.setAttribute('cx', String(x)); dot.setAttribute('cy', String(y));
  label.textContent = `ckpt ${Math.max(1, loaded)}/${sections.length} · loss ${pts[i].toFixed(2)}`;
}
addEventListener('scroll', draw, { passive: true }); draw();

// ---- pointer: soft spotlight, lagging ring (momentum), word-level "attention"
if (fine && !reduce) {
  const ring = document.createElement('div');
  ring.id = 'ring'; ring.setAttribute('aria-hidden', 'true'); document.body.append(ring);
  const words: HTMLElement[] = [];
  $$('[data-attn]').forEach((p) => {
    const t = p.textContent ?? ''; p.textContent = '';
    t.split(/(\s+)/).forEach((tok) => {
      if (!tok || /^\s+$/.test(tok)) { p.append(tok); return; }
      const s = document.createElement('span'); s.className = 'w'; s.textContent = tok; p.append(s); words.push(s);
    });
  });
  let x = innerWidth / 2, y = innerHeight / 3, rx = x, ry = y, queued = false;
  const attn = () => {
    queued = false;
    for (const w of words) {
      const r = w.getBoundingClientRect(), dx = r.left + r.width / 2 - x, dy = r.top + r.height / 2 - y;
      w.style.setProperty('--w', Math.exp(-(dx * dx + dy * dy) / (2 * 110 * 110)).toFixed(2));
    }
  };
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    root.style.setProperty('--mx', x + 'px'); root.style.setProperty('--my', y + 'px');
    ring.classList.toggle('big', !!(e.target as Element).closest('a,button,summary'));
    if (!queued) { queued = true; requestAnimationFrame(attn); }
  });
  (function loop() { rx += (x - rx) * 0.15; ry += (y - ry) * 0.15; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); })();
}


// ---- tab bar: scroll-spy, sliding indicator
const tabsNav = document.querySelector<HTMLElement>('.tabs')!;
const links = [...tabsNav.querySelectorAll<HTMLAnchorElement>('a[data-tab]')];
function setTab(id: string) {
  const a = links.find((l) => l.dataset.tab === id); if (!a) return;
  links.forEach((l) => (l === a ? l.setAttribute('aria-current', 'location') : l.removeAttribute('aria-current')));
  tabsNav.style.setProperty('--x', a.offsetLeft + 'px'); tabsNav.style.setProperty('--w', a.offsetWidth + 'px');
  const lo = a.offsetLeft - 16, hi = a.offsetLeft + a.offsetWidth + 16;
  if (lo < tabsNav.scrollLeft || hi > tabsNav.scrollLeft + tabsNav.clientWidth) tabsNav.scrollTo({ left: lo, behavior: reduce ? 'auto' : 'smooth' });
  current = id;
}
let current = 'top';
const spy = new IntersectionObserver((es) => {
  for (const e of es) if (e.isIntersecting) { const el = e.target as HTMLElement; setTab(el.dataset.tab ?? el.id); }
}, { rootMargin: '-35% 0px -60% 0px' });
$$('#top, [data-section]').forEach((s) => spy.observe(s));
setTab('top');
addEventListener('resize', () => setTab(current));
document.fonts?.ready.then(() => setTab(current));

// ---- CV: web view / PDF view
const cvBtns = $$<HTMLButtonElement>('[data-cv]');
cvBtns.forEach((b) => b.addEventListener('click', () => {
  cvBtns.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
  document.getElementById('cv-web')!.hidden = b.dataset.cv !== 'web';
  document.getElementById('cv-pdf')!.hidden = b.dataset.cv !== 'pdf';
  draw();
}));

// ---- hidden: type "cuda" or "gpu" anywhere
const dlg = document.getElementById('egg') as HTMLDialogElement;
const out = document.getElementById('egg-out')!;
let timer = 0;
const CUDA = `$ nvcc -o fertility_tax fertility_tax.cu
// toy kernel, not from the benchmark: 1 thread = 1 token = 1 KV entry.
// the more tokens a language needs, the more cache it pays for.
__global__ void kv_bytes(const int n, const int bytes_per_entry,
                         unsigned long long* total) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i < n) atomicAdd(total, (unsigned long long)bytes_per_entry);
}
$ ./fertility_tax
equal tokens != equal memory
CUDA replication of the Apple Silicon benchmarks: planned.`;
const bar = (v: number) => '█'.repeat(Math.round(v / 5)).padEnd(20, '░');
function smi() {
  out.textContent = ['$ nvidia-smi   (simulated readout)', ...[0, 1].map((g) => {
    const u = 55 + Math.random() * 40, m = 9000 + Math.random() * 5500;
    return `GPU ${g}  Tesla T4  ${bar(u)} ${u.toFixed(0).padStart(3)}%  ${m.toFixed(0).padStart(5)}MiB / 15360MiB`;
  }), '', 'the readout is fake; the 2x T4 were real.'].join('\n');
}
function egg(kind: 'cuda' | 'gpu') {
  clearInterval(timer);
  if (kind === 'cuda') out.textContent = CUDA; else { smi(); timer = window.setInterval(smi, 600); }
  if (!dlg.open) dlg.showModal();
}
dlg.addEventListener('close', () => clearInterval(timer));
let buf = '';
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
  buf = (buf + e.key.toLowerCase()).slice(-6);
  if (buf.endsWith('cuda')) egg('cuda'); else if (buf.endsWith('gpu')) egg('gpu');
});
console.log('%c> you opened the console. some words work on this page.', 'font-family:monospace;color:#8fd400');
