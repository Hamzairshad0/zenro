{
  const c = window.ZENRO || {};
  const $ = (s, r = document) => r.querySelector(s);

  // Sections rise in as they arrive
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(e => io.observe(e));

  // Header turns solid after the showroom
  const stage = $('#stage');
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
      $('#save').textContent = rs(Math.abs(d)) + (d >= 0 ? ' less a month on electric' : ' more a month on electric');
    };
    calc.addEventListener('submit', e => e.preventDefault());
    calc.addEventListener('input', run);
    run();
  }
}
