{
  const c = window.ZENRO || {};
  const $ = (s, r = document) => r.querySelector(s);

  // Sections rise in as they arrive
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(e => io.observe(e));

  // Header turns solid after the opening screen
  const stage = $('.hero');
  if (stage) {
    const f = () => document.body.classList.toggle('past', stage.getBoundingClientRect().bottom < 72);
    addEventListener('scroll', f, { passive: true }); f();
  }

  // Mobile menu
  const btn = $('.menu'), nav = $('#nav');
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    btn.textContent = open ? 'Close' : 'Menu';
  });

  // Contact details from config.js
  const wa = (c.whatsapp || '').replace(/\D/g, '');
  const rows = [
    ['WhatsApp', wa && '+' + wa, 'https://wa.me/' + wa],
    ['Phone', c.phone, 'tel:' + (c.phone || '').replace(/[^\d+]/g, '')],
    ['Email', c.email, 'mailto:' + c.email],
    ['Address', c.address],
    ['Hours', c.hours],
    ['Facebook', c.facebook && 'Zenro on Facebook', c.facebook],
    ['Instagram', c.instagram && 'Zenro on Instagram', c.instagram],
  ].filter(r => r[1]);
  for (const dl of document.querySelectorAll('[data-contact]')) {
    if (!rows.length) continue;
    dl.replaceChildren(...rows.map(([k, v, href]) => {
      const d = document.createElement('div'), t = document.createElement('dt'), x = document.createElement('dd');
      t.textContent = k;
      if (href) { const a = document.createElement('a'); a.href = href; a.textContent = v; x.append(a); } else x.textContent = v;
      d.append(t, x);
      return d;
    }));
  }

  // Enquiry forms open WhatsApp with the message already written
  for (const f of document.querySelectorAll('form[data-enquiry]')) {
    const want = new URLSearchParams(location.search).get('type');
    if (want && f.elements.interest) for (const o of f.elements.interest.options) if (o.dataset.k === want) o.selected = true;
    const say = $('.say', f);
    f.addEventListener('submit', e => {
      e.preventDefault();
      const phone = f.elements.phone;
      const ok = /^(\+?92|0)?3\d{9}$/.test(phone.value.replace(/[\s-]/g, ''));
      phone.setAttribute('aria-invalid', !ok);
      if (!ok) { say.textContent = 'Enter a Pakistani mobile number, for example 0300 1234567.'; phone.focus(); return; }
      if (!wa) { say.textContent = 'Your message was not sent. Enquiries are not open yet, please check back soon.'; return; }
      const lines = [...new FormData(f)].filter(([, v]) => v.trim())
        .map(([k, v]) => $(`label[for="${k}"]`, f).firstChild.textContent.trim() + ': ' + v.trim());
      window.open(`https://wa.me/${wa}?text=${encodeURIComponent([f.dataset.enquiry, ...lines].join('\n'))}`, '_blank', 'noopener');
      say.textContent = 'Your message is ready in WhatsApp. Press send there to finish.';
    });
  }

  // Running-cost calculator
  const calc = $('#calc');
  if (calc) {
    const rs = n => 'Rs ' + Math.round(n).toLocaleString('en-US');
    const v = k => Math.max(0, parseFloat(calc.elements[k].value) || 0);
    const run = () => {
      const km = v('km') * 26;
      const petrol = v('kml') ? km / v('kml') * v('petrol') : 0;
      const power = km / 100 * v('kwh') * v('unit');
      const top = Math.max(petrol, power, 1), d = petrol - power;
      $('#kmout').textContent = v('km') + ' km';
      $('#pcost').textContent = rs(petrol);
      $('#ecost').textContent = rs(power);
      $('#pbar').style.width = petrol / top * 100 + '%';
      $('#ebar').style.width = power / top * 100 + '%';
      $('#save').textContent = rs(Math.abs(d)) + (d >= 0 ? ' less a month on electric, ' + rs(d * 12) + ' a year' : ' more a month on electric');
    };
    calc.addEventListener('submit', e => e.preventDefault());
    calc.addEventListener('input', run);
    run();
  }

  // Range calculator
  const reach = $('#reach');
  if (reach) {
    const run = () => {
      const e = reach.elements, kwh = (+e.volts.value || 0) * (+e.amps.value || 0) / 1000;
      let use = +e.kind.value; for (const x of reach.querySelectorAll('[name=x]:checked')) use *= +x.value;
      const km = kwh * .9 / use * 100;
      $('#far').textContent = 'About ' + (km > 20 ? Math.round(km / 5) * 5 : Math.round(km)) + ' km';
      $('#farnote').textContent = 'from a ' + kwh.toFixed(2) + ' kWh battery.';
    };
    reach.addEventListener('submit', e => e.preventDefault()); reach.addEventListener('input', run); run();
  }

  // Bike finder
  const find = $('#finder');
  if (find) {
    const ids = ['sport', 'motorcycle', 'scooter', 'kick'], qs = [...find.querySelectorAll('fieldset')], end = $('.found', find);
    let score = [0, 0, 0, 0];
    const show = i => { qs.forEach((q, k) => { q.hidden = k !== i; }); end.hidden = i < qs.length; };
    qs.forEach((q, i) => q.addEventListener('click', e => {
      const s = e.target.dataset?.s; if (!s) return;
      s.split(',').forEach((v, k) => { score[k] += +v; });
      show(i + 1);
      if (i + 1 < qs.length) $('button', qs[i + 1]).focus({ preventScroll: true });
      else { const win = ids[score.indexOf(Math.max(...score))]; for (const d of end.querySelectorAll('[data-f]')) d.hidden = d.dataset.f !== win; $(`[data-f=${win}] a`, end).focus({ preventScroll: true }); }
    }));
    $('[data-again]', find).addEventListener('click', () => { score = [0, 0, 0, 0]; show(0); });
  }

  // Opening pictures: change every 7 seconds until somebody picks one
  if (stage) {
    const slides = [...stage.querySelectorAll('.slide')], picks = [...stage.querySelectorAll('.picks button')]; let now = 0, timer = 0;
    const go = i => { now = i; slides.forEach((s, k) => { s.classList.toggle('on', k === i); s.inert = k !== i; }); picks.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
    picks.forEach((b, i) => b.addEventListener('click', () => { clearInterval(timer); stage.classList.remove('auto'); go(i); }));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { stage.classList.add('auto'); timer = setInterval(() => { if (!document.hidden && scrollY < innerHeight && !stage.matches(':focus-within')) go((now + 1) % slides.length); }, 7000); }
  }
}
