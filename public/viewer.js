// Bike pictures you can turn. Every angle is a ready-made image, so nothing is drawn until you move something.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mod = (a, n) => ((a % n) + n) % n;
const cache = {};
const load = src => cache[src] ||= (() => { const i = new Image(); i.src = src; const o = { i, ok: false }; o.done = i.decode().then(() => { o.ok = true; }, () => { delete cache[src]; }); return o; })();
const near = (el, f, margin = '500px') => { const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); f(); } }, { rootMargin: margin }); io.observe(el); };

const N = 30;
class Viewer {
  constructor(box) {
    this.box = box; this.img = $('img', box); this.id = box.dataset.id; this.paint = box.dataset.paint; this.pos = +box.dataset.frame || 0; this.extra = 0; this.night = false; this.ready = '';
    if (!('drag' in box.dataset)) return;
    box.tabIndex = 0;
    let x = null, from = 0;
    box.addEventListener('pointerenter', () => this.warm()); box.addEventListener('focus', () => this.warm());
    box.addEventListener('pointerdown', e => { if (e.button) return; this.warm(); x = e.clientX; from = this.pos; box.setPointerCapture(e.pointerId); box.classList.add('grab'); });
    box.addEventListener('pointermove', e => { if (x != null) this.turn(from - (e.clientX - x) / 22); });
    for (const t of ['pointerup', 'pointercancel']) box.addEventListener(t, () => { x = null; box.classList.remove('grab'); });
    box.addEventListener('keydown', e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { e.preventDefault(); this.warm(); this.turn(this.pos + d); } });
  }
  src(p = this.pos + this.extra) { const f = mod(Math.round(p), N); return `img/${this.id}/${this.paint}-${this.night ? 'n' + mod(Math.round(f / 2), N / 2) : f}.webp`; }
  // Fetch every angle of the current bike, once somebody shows interest in turning it
  warm() {
    const key = this.id + this.paint + this.night; if (this.ready === key) return; this.ready = key;
    const start = Math.round(this.pos); for (let k = 0; k < N; k++) load(this.src(start + (k % 2 ? -1 : 1) * Math.ceil(k / 2)));
  }
  turn(p) { this.pos = p; this.draw(); }
  draw() {
    const s = this.src(); if (s === this.want) return; this.want = s; const c = load(s);
    const put = () => { if (this.want === s) this.img.src = s; };
    c.ok ? put() : c.done.then(put);
    return c.done;
  }
}
const viewers = new Map($$('.spin').map(b => [b, new Viewer(b)]));

/* ---------- Showroom controls: vehicle, paint, lights ---------- */
for (const room of $$('[data-room]')) {
  const v = viewers.get($('.spin', room));
  const press = (sel, on) => $$(sel, room).forEach(b => b.setAttribute('aria-pressed', b === on));
  const choose = async (id, quick) => {
    const tab = $(`[data-m="${id}"]`, room); if (!tab) return;
    press('[data-m]', tab); $$('[data-ask]', room).forEach(a => a.href = 'contact.html?type=' + id); $$('[data-more]', room).forEach(a => { a.href = id + '.html'; });
    if (id === v.id) return;
    if (quick || calm) { v.id = id; v.pos = 0; v.draw(); return; }
    const mine = v.move = {}; v.box.classList.remove('in'); v.box.classList.add('out');
    const next = load(`img/${id}/${v.paint}-${v.night ? 'n0' : '0'}.webp`);
    await Promise.all([next.done, new Promise(r => setTimeout(r, 330))]); if (v.move !== mine) return;
    v.id = id; v.pos = 0; await v.draw(); v.box.classList.remove('out'); v.box.classList.add('in');
  };
  $$('[data-m]', room).forEach(b => b.addEventListener('click', () => choose(b.dataset.m)));
  $$('[data-paint-to]', room).forEach(b => b.addEventListener('click', () => { press('[data-paint-to]', b); v.paint = b.dataset.paintTo; v.draw(); }));
  $('[data-light]', room)?.addEventListener('click', e => { v.night = !v.night; e.target.setAttribute('aria-pressed', v.night); e.target.textContent = v.night ? 'Lights on' : 'Lights off'; Promise.resolve(v.draw()).then(() => { room.classList.toggle('night', v.night); }); });
}

/* ---------- Taking a bike apart ---------- */
for (const sec of $$('.apart')) near(sec, () => {
  const img = $('img', sec), id = sec.dataset.id, L = 13, frames = Array.from({ length: L }, (_, i) => load(`img/${id}/x${i}.webp`));
  const parts = $$('li', sec); let now = -1, tick = false;
  const run = () => {
    tick = false; const r = sec.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height - innerHeight)), f = Math.round(clamp((p - .06) / .42) * (L - 1));
    if (f !== now && frames[f].ok) { now = f; img.src = frames[f].i.src; }
    sec.classList.toggle('open', f > 9);
    const k = f > 9 ? Math.min(parts.length - 1, Math.floor(clamp((p - .42) / .5) * parts.length)) : -1;
    parts.forEach((el, i) => el.classList.toggle('on', i === k)); $$('.pin-no', sec).forEach((el, i) => el.classList.toggle('on', i === k));
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
  Promise.all(frames.map(f => f.done)).then(run);
});
