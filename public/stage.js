// The scroll-driven showroom on the home page, and the turntables used elsewhere.
import * as THREE from 'three';
import { BUILD, makeMaterials, studio } from './bikes.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Showroom ---------- */
function showroom(stage) {
  const canvas = $('canvas', stage), pin = $('.pin', stage), caps = $$('.cap', stage);
  const S = studio(canvas), { R, scene, camera, sun, blob } = S, M = makeMaterials();
  const names = Object.keys(BUILD), bikes = {};
  const get = id => bikes[id] ||= (b => { b.root.visible = false; scene.add(b.root); return b; })(BUILD[id](M));

  // Night-time floor, headlight and rim lights
  const c = document.createElement('canvas'); c.width = c.height = 256;
  { const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 10, 128, 128, 128); r.addColorStop(0, '#fff'); r.addColorStop(.5, '#999'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshStandardMaterial({ color: '#2a2a2d', roughness: .42, metalness: .1, transparent: true, opacity: 0, alphaMap: new THREE.CanvasTexture(c), depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = .001; floor.receiveShadow = true; scene.add(floor);
  const beam = new THREE.SpotLight('#fff4e4', 0, 9, .42, .75, 1.4); scene.add(beam, beam.target);
  const rimL = new THREE.SpotLight('#ff2630', 0, 9, .7, 1, 1.2), rimR = new THREE.SpotLight('#ffffff', 0, 9, .6, 1, 1.2);
  rimL.position.set(-2.6, 2.4, -2.4); rimR.position.set(1.6, 3, -2.6); scene.add(rimL, rimR, rimL.target, rimR.target); rimL.target.position.y = rimR.target.position.y = .5;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.75, 3, 48, 1, true).translate(0, -1.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: 0 } },
    vertexShader: 'varying vec3 n,v;varying float t;void main(){t=-position.y/3.;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform float k;varying vec3 n,v;varying float t;void main(){float e=pow(abs(dot(normalize(n),normalize(v))),2.6);gl_FragColor=vec4(vec3(1.,.96,.9),k*e*pow(1.-t,2.2));}' }));
  cone.rotation.z = Math.PI / 2 - .1; scene.add(cone);

  // Light trails for the ride
  const N = 130, trails = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .012, .012), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), N);
  const T = Array.from({ length: N }, (_, i) => ({ x: Math.random() * 18 - 9, y: i % 3 ? Math.random() ** 2 * 2.6 + .02 : .01, z: (i % 2 ? -1 : 1) * (.8 + Math.random() * 3.2), s: .6 + Math.random() }));
  T.forEach((t, i) => { if (t.y > .02) t.z = -Math.abs(t.z) - .2; trails.setColorAt(i, new THREE.Color(i % 3 === 1 ? '#ff1c26' : i % 3 ? '#ffffff' : '#ffb27a')); });
  trails.frustumCulled = false; scene.add(trails);
  const dummy = new THREE.Object3D();

  // az, el, distance, focus, horizontal shift (share of width), vertical shift
  const shots = [
    { az: .62, el: .1, d: 4.75, f: b => [0, b.look, 0], sx: 0, sy: .055, ex: 0, night: 0 },
    { az: .5, el: .17, d: 5.5, f: b => [b.batt[0], b.batt[1] + .12, 0], sx: .2, sy: 0, ex: 1, night: 0 },
    { az: -1.16, el: .1, d: 3.3, f: b => [b.hub[0], b.look - .06, 0], sx: -.2, sy: 0, ex: 0, night: 0 },
    { az: 1.02, el: .06, d: 4.3, f: b => [.15, b.look, 0], sx: .15, sy: 0, ex: 0, night: 1 },
    { az: .12, el: .05, d: 4.4, f: b => [0, b.look, 0], sx: 0, sy: .02, ex: 0, night: 1 },
  ];

  const s = { id: 'sport', x: 0, v: 0, swap: null, t: 0, az: 0, azT: 0, px: 0, pxT: 0, ex: 0, night: 0, lights: false, gas: 0, hold: false, dist: 0, spin: 0, ch: -1, color: new THREE.Color('#d0111b') };
  let W = 0, H = 0, cp = 0, quality = 1, slow = 0, count = 0;

  function size() {
    W = pin.clientWidth; H = pin.clientHeight;
    R.setPixelRatio(Math.max(.75, Math.min(devicePixelRatio, W < 700 ? 1.75 : 1.5) * quality)); R.setSize(W, H, false);
  }
  new ResizeObserver(size).observe(pin); size();

  const label = $('[data-batt]', stage);
  const batt = { sport: 'The battery sits where the engine was', motorcycle: 'The battery sits where the engine was', scooter: 'The battery sits under the seat', kick: 'The battery lies flat inside the deck' };
  function choose(id, instant) {
    if (!BUILD[id]) id = 'sport';
    $$('[data-m]', stage).forEach(b => b.setAttribute('aria-pressed', b.dataset.m === id));
    label.textContent = batt[id];
    $$('[data-ask]', stage).forEach(a => a.href = 'contact.html?type=' + id);
    if (instant || calm) { if (bikes[s.id]) bikes[s.id].root.visible = false; s.id = id; get(id).root.visible = true; s.x = 0; s.swap = null; return; }
    if (id !== s.id || s.swap) { s.swap = id; s.t = 0; get(id); }
  }
  $$('[data-m]', stage).forEach(b => b.addEventListener('click', () => choose(b.dataset.m)));
  $$('[data-paint]', stage).forEach(b => b.addEventListener('click', () => {
    $$('[data-paint]', stage).forEach(o => o.setAttribute('aria-pressed', o === b)); s.color.set(b.dataset.paint);
  }));
  const lightBtn = $('[data-light]', stage);
  lightBtn.addEventListener('click', () => { s.lights = !s.lights; lightBtn.setAttribute('aria-pressed', s.lights); lightBtn.textContent = s.lights ? 'Studio lights on' : 'Studio lights off'; });

  // Drag to walk around the bike
  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); canvas.classList.add('grab'); $('.hint', stage)?.classList.add('gone'); });
  canvas.addEventListener('pointermove', e => { if (drag != null) { s.azT -= (e.clientX - drag) * .0085; drag = e.clientX; } });
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { drag = null; canvas.classList.remove('grab'); });
  pin.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') s.pxT = (e.clientX / W - .5) * -.16; });
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') s.azT += .3; if (e.key === 'ArrowRight') s.azT -= .3; });

  // Hold to ride
  const gas = $('.gas', stage), gauge = $('.gas circle.v', stage), odo = $('#odo');
  let snd = null, sound = false;
  const press = on => { s.hold = on; gas.classList.toggle('on', on); if (on && sound) motor(); };
  gas.addEventListener('pointerdown', e => { gas.setPointerCapture(e.pointerId); press(true); });
  for (const t of ['pointerup', 'pointercancel', 'blur']) gas.addEventListener(t, () => press(false));
  gas.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) press(true); } });
  gas.addEventListener('keyup', () => press(false)); gas.addEventListener('contextmenu', e => e.preventDefault());
  const sb = $('[data-sound]', stage);
  sb.addEventListener('click', () => { sound = !sound; sb.setAttribute('aria-pressed', sound); sb.textContent = sound ? 'Sound on' : 'Sound off'; if (sound) motor(); });
  function motor() {
    if (snd) return snd.ctx.resume();
    const ctx = new AudioContext(), out = ctx.createGain(), lp = ctx.createBiquadFilter(), a = ctx.createOscillator(), b = ctx.createOscillator();
    a.type = 'sawtooth'; b.type = 'triangle'; lp.type = 'lowpass'; out.gain.value = 0; a.connect(lp); b.connect(lp); lp.connect(out); out.connect(ctx.destination); a.start(); b.start(); snd = { ctx, out, lp, a, b };
  }

  function progress() { const r = stage.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)) * (shots.length - 1); }
  const goto = i => { const top = stage.offsetTop + (stage.offsetHeight - innerHeight) * i / (shots.length - 1); scrollTo({ top, behavior: calm ? 'auto' : 'smooth' }); };
  $$('[data-go]', stage).forEach(b => b.addEventListener('click', () => goto(+b.dataset.go)));

  let seen = true, last = 0;
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (!seen) document.body.classList.remove('night'); }).observe(stage);

  function frame(now) {
    requestAnimationFrame(frame);
    if (!seen || document.hidden) { last = now; if (snd) snd.out.gain.value = 0; return; }
    const gap = now - last, dt = Math.min(gap / 1000 || .016, .05); last = now;
    // Slower devices get fewer pixels instead of fewer frames
    if (gap < 200) { slow += gap; if (++count === 45) { if (slow / 45 > 21 && quality > .55) { quality *= .82; size(); } slow = count = 0; } }
    step(dt); R.render(scene, camera);
  }

  function step(dt) {
    const p = progress(); cp = calm ? Math.round(p) : damp(cp, p, 9, dt);
    const i = Math.min(Math.floor(cp), shots.length - 2), t = ease(clamp((cp - i - .22) / .56)), A = shots[i], B = shots[i + 1];
    const near = Math.round(p);
    if (near !== s.ch) {
      s.ch = near; s.azT = Math.round((s.azT) / (Math.PI * 2)) * Math.PI * 2; press(false);
      caps.forEach((el, k) => { el.classList.toggle('on', k === near); el.inert = k !== near; });
      $$('[data-go]', stage).forEach(b => b.setAttribute('aria-current', +b.dataset.go === near));
    }

    // Changing bikes: one rides out, the next rides in
    let bike = get(s.id);
    if (s.swap) {
      s.t += dt;
      if (s.t < .5 && s.id !== s.swap) { const k = s.t / .5; s.v = k * 18; s.x += s.v * dt; }
      else { if (s.id !== s.swap) { bike.root.visible = false; s.id = s.swap; bike = get(s.id); s.x = -5.5; } s.v = -s.x * 5; s.x += s.v * dt; if (Math.abs(s.x) < .003) { s.x = 0; s.v = 0; s.swap = null; } }
    } else s.v = 0;
    bike.root.visible = true;

    // Throttle
    const riding = near === 4;
    s.gas = damp(s.gas, s.hold && riding ? 1 : 0, s.hold ? 1.5 : 2.4, dt);
    const speed = s.gas * 22 + (riding && !calm ? 1.2 : 0);
    s.dist += speed * dt * (s.gas > .02 ? 1 : 0);
    if (riding) { gauge.style.strokeDashoffset = 1 - s.gas; odo.textContent = Math.round(s.dist).toLocaleString('en-US') + ' m'; }
    if (snd) { const n = snd.ctx.currentTime, f = 60 + s.gas * 330; snd.a.frequency.setTargetAtTime(f, n, .05); snd.b.frequency.setTargetAtTime(f * 2.02, n, .05); snd.lp.frequency.setTargetAtTime(280 + s.gas * 1500, n, .05); snd.out.gain.setTargetAtTime(sound ? s.gas * .05 : 0, n, .06); }

    const moved = (s.v + speed) * dt;
    bike.wheels.forEach(w => w.g.rotation.z -= moved / w.r);
    const shake = s.gas * (calm ? 0 : 1) * .0022;
    bike.root.position.set(s.x, (Math.random() - .5) * shake, 0);
    bike.root.rotation.z = s.gas * .018 * (s.hold ? 1 : .3) - (s.swap && s.x < 0 ? clamp(-s.x * .02, 0, .02) : 0);

    if (bike.stand) bike.stand.visible = Math.abs(s.v) < .4 && !(riding && s.gas > .03);

    // Bodywork opens for the battery chapter
    s.ex = lerp(A.ex, B.ex, t);
    bike.parts.forEach((q, k) => { const e = ease(clamp(s.ex * 1.35 - k * .05)); q.g.position.copy(q.v).multiplyScalar(e); });

    // Light
    const night = Math.max(lerp(A.night, B.night, t), s.lights ? 1 : 0);
    s.night = damp(s.night, night, 5, dt); const n = s.night;
    document.body.classList.toggle('night', night > .5);
    scene.environmentIntensity = lerp(1, .3, n); sun.intensity = lerp(1.5, .08, n);
    M.lamp.emissiveIntensity = lerp(.55, 5, n); M.tail.emissiveIntensity = lerp(.7, 4 , n); M.charge.emissiveIntensity = lerp(.6, 2, n) + s.ex * (1.2 + Math.sin(performance.now() / 260) * .8);
    floor.material.opacity = n * .9; blob.material.opacity = 1 - n * .5;
    const L = bike.lampAt; beam.position.set(L[0] + s.x + .05, L[1], 0); beam.target.position.set(L[0] + s.x + 3, -.1, 0); beam.intensity = n * 26;
    cone.position.set(L[0] + s.x + .02, L[1], 0); cone.material.uniforms.k.value = n * .42; rimL.intensity = n * 15; rimR.intensity = n * 17;
    M.paint.color.lerp(s.color, 1 - Math.exp(-7 * dt));

    // Trails
    const show = riding ? clamp((cp - 3.4) / .5) : clamp((cp - 3.6) / .4);
    trails.visible = show > .01; trails.material.opacity = show * (.25 + s.gas * .75);
    if (trails.visible) { T.forEach((q, k) => { q.x -= (speed * 1.5 * q.s + .3) * dt; if (q.x < -9) q.x += 18; dummy.position.set(q.x, q.y, q.z); dummy.scale.set(.05 + s.gas * 2.6 * q.s, 1, 1); dummy.updateMatrix(); trails.setMatrixAt(k, dummy.matrix); }); trails.instanceMatrix.needsUpdate = true; }

    // Camera
    s.az = damp(s.az, s.azT, 7, dt); s.px = damp(s.px, calm ? 0 : s.pxT, 4, dt);
    const asp = W / H, tall = asp < 1, fit = clamp(1.5 / asp, 1, tall ? 2.05 : 1.5);
    const fa = A.f(bike), fb = B.f(bike), az = lerp(A.az, B.az, t) + s.az + s.px, el = lerp(A.el, B.el, t);
    const d = lerp(A.d, B.d, t) * fit * (bike.half < .8 ? .86 : 1) - s.gas * .35;
    const fx = lerp(fa[0], fb[0], t), fy = lerp(fa[1], fb[1], t);
    camera.position.set(fx + Math.sin(az) * Math.cos(el) * d, fy + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d); camera.lookAt(fx, fy, 0);
    camera.fov = 30 + s.gas * 9; camera.aspect = asp;
    const sx = tall ? 0 : lerp(A.sx, B.sx, t), sy = tall ? .13 : lerp(A.sy, B.sy, t);
    camera.setViewOffset(W, H, -sx * W, sy * H, W, H); camera.updateProjectionMatrix();
  }

  choose(new URLSearchParams(location.search).get('m') || 'sport', true);
  if (!calm) { s.x = -5.5; s.swap = s.id; s.t = 1; }
  cp = progress(); stage.classList.add('ready'); requestAnimationFrame(frame);
  // build the other bikes while the visitor looks at the first one
  names.reduce((q, id) => q.then(() => new Promise(r => setTimeout(() => { get(id); r(); }, 350))), Promise.resolve());
  window.__zenro = { s, R, q: () => quality };
}

/* ---------- Turntables (one renderer shared by every canvas) ---------- */
function turntables(list) {
  const S = studio(document.createElement('canvas'), { shadowSize: 1024 }), bikes = {}, mats = {};
  S.R.setClearColor(0, 0);
  const items = list.map((cv, k) => {
    const it = { cv, id: cv.dataset.spin, paint: cv.dataset.paint || '#d0111b', az: +cv.dataset.az || .5, to: +cv.dataset.az || .5, seen: false, dirty: true, ctx: cv.getContext('2d'), drag: null };
    new IntersectionObserver(e => { it.seen = e[0].isIntersecting; }, { rootMargin: '150px' }).observe(cv);
    new ResizeObserver(() => { const q = Math.min(devicePixelRatio, 1.5); cv.width = cv.clientWidth * q; cv.height = cv.clientHeight * q; it.dirty = true; }).observe(cv);
    const host = cv.closest('a') || cv;
    host.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && cv.closest('a')) it.to = it.az + 2 * Math.PI - ((it.az - .5) % (2 * Math.PI)); });
    if (!cv.closest('a')) {
      cv.addEventListener('pointerdown', e => { it.drag = e.clientX; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener('pointermove', e => { if (it.drag != null) { it.to -= (e.clientX - it.drag) * .01; it.drag = e.clientX; } });
      for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => it.drag = null);
    }
    return it;
  });
  let last = 0, sy = scrollY;
  function draw(now) {
    requestAnimationFrame(draw);
    const dt = Math.min((now - last) / 1000 || .016, .05), ds = scrollY - sy; last = now; sy = scrollY;
    let built = false;
    for (const it of items) {
      if (!it.seen || document.hidden || !it.cv.width) continue;
      if (!calm && !it.cv.closest('a')) it.to += ds * .0011;
      const az = damp(it.az, it.to, 5, dt); if (Math.abs(az - it.az) < .0004 && !it.dirty) continue;
      if (built && it.dirty) continue; // first draws are spread over several frames
      if (it.dirty) built = true;
      it.az = az; it.dirty = false;
      const m = mats[it.paint] ||= (x => { x.paint.color.set(it.paint); return x; })(makeMaterials());
      const key = it.id + it.paint, b = bikes[key] ||= BUILD[it.id](m), w = it.cv.width, h = it.cv.height;
      S.scene.add(b.root); S.R.setPixelRatio(1); S.R.setSize(w, h, false);
      const d = 3.6 * Math.max(1, 1.42 / (w / h)), c = S.camera; c.aspect = w / h; c.position.set(Math.sin(az) * d, .58 + .13 * d, Math.cos(az) * d); c.lookAt(0, .56, 0); c.updateProjectionMatrix();
      S.R.render(S.scene, c); it.ctx.clearRect(0, 0, w, h); it.ctx.drawImage(S.R.domElement, 0, 0); it.cv.classList.add('ready'); S.scene.remove(b.root);
    }
  }
  requestAnimationFrame(draw);
}

try {
  const st = $('#stage'); if (st) showroom(st);
  const sp = $$('canvas[data-spin]'); if (sp.length) {
    const start = () => { io.disconnect(); turntables(sp); }, io = new IntersectionObserver(e => e.some(x => x.isIntersecting) && start(), { rootMargin: '900px' });
    sp.forEach(c => io.observe(c));
  }
} catch (e) { console.error(e); document.documentElement.classList.add('flat'); }
