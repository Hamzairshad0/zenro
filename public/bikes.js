// Zenro 3D vehicles, built in code. x = forward, y = up, z = rider's right. Units are metres.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const { PI, sin, cos, sign, abs, max, min } = Math;

/* ---------- Materials ---------- */
const std = o => new THREE.MeshStandardMaterial(o);
const phys = o => new THREE.MeshPhysicalMaterial(o);

function bumpTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#000'; g.lineWidth = 9;
  g.beginPath(); g.moveTo(0, 20); g.lineTo(64, 64); g.lineTo(128, 20); g.moveTo(10, 84); g.lineTo(50, 112); g.moveTo(118, 84); g.lineTo(78, 112); g.stroke();
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

const LETTERS = [
  [0, 'M0 0H44V9L16 31H44V40H0V31L28 9H0Z'], [52, 'M0 0H40V9H10V15.5H36V24.5H10V31H40V40H0Z'], [100, 'M0 0H11L33 25V0H43V40H32L10 15V40H0Z'],
  [151, 'M0 0H34Q43 0 43 9V17Q43 25 35 26L44 40H32L24 26H10V40H0ZM10 9V17.5H33V9Z'], [203, 'M8 0H38Q46 0 46 8V32Q46 40 38 40H8Q0 40 0 32V8Q0 0 8 0ZM10 9V31H36V9Z'],
];
function wordTexture(color) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 170;
  const g = c.getContext('2d'); g.fillStyle = color; g.scale(3.85, 3.85); g.transform(1, 0, -0.21, 1, 11, 2);
  for (const [x, d] of LETTERS) { g.save(); g.translate(x, 0); g.fill(new Path2D(d), 'evenodd'); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function makeMaterials() {
  const bump = bumpTexture(); bump.repeat.set(26, 1);
  return {
    paint: phys({ color: '#d0111b', roughness: 0.32, metalness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 }),
    gloss: phys({ color: '#0c0d0f', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 }),
    dark: std({ color: '#1b1c1f', roughness: 0.62, metalness: 0.2 }),
    seat: std({ color: '#131315', roughness: 0.82 }),
    rubber: std({ color: '#17171a', roughness: 0.88, bumpMap: bump, bumpScale: 2.2 }),
    grip: std({ color: '#111113', roughness: 0.9 }),
    steel: std({ color: '#c3c7cc', roughness: 0.26, metalness: 1 }),
    gun: std({ color: '#5b5b5d', roughness: 0.36, metalness: 0.95 }),
    cell: std({ color: '#3a3a3c', roughness: 0.42, metalness: 0.8 }),
    copper: std({ color: '#c46a34', roughness: 0.3, metalness: 1 }),
    glass: phys({ color: '#0a0b0d', roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.86 }),
    lamp: std({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.55, roughness: 0.2 }),
    tail: std({ color: '#8d0a10', emissive: '#ff1a22', emissiveIntensity: 0.7, roughness: 0.3 }),
    amber: std({ color: '#d97a12', emissive: '#ff8a00', emissiveIntensity: 0.25, roughness: 0.3 }),
    charge: std({ color: '#ff2a33', emissive: '#ff2a33', emissiveIntensity: 0.6 }),
    word: new THREE.MeshStandardMaterial({ map: wordTexture('#ffffff'), transparent: true, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -2 }),
  };
}

/* ---------- Surface tools ---------- */
// A body swept along a side-view path. Stations: [x, y, halfThickness, halfWidth]
function sweep(st, { n = 2.4, taper = 0, z = 0 } = {}) {
  const N = st.length - 1;
  const at = u => {
    const f = min(max(u, 0), 1) * N, i = min(Math.floor(f), N - 1), t = f - i;
    const p0 = st[max(i - 1, 0)], p1 = st[i], p2 = st[i + 1], p3 = st[min(i + 2, N)];
    return [0, 1, 2, 3].map(k => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t));
  };
  const dx = st[N][0] - st[0][0], rev = dx < 0 && -dx > 2 * abs(st[N][1] - st[0][1]) ? -1 : 1;
  const fn = (u, a, off = 0) => {
    const s = at(u), e = 0.004, q = at(min(u + e, 1)), r = at(max(u - e, 0));
    let tx = q[0] - r[0], ty = q[1] - r[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const S = sin(a), C = cos(a), k = 2 / n;
    const sy = sign(S) * abs(S) ** k, sz = sign(C) * abs(C) ** k;
    const h = max(s[2], 0.002) * sy + off * S, w = (max(s[3], 0.002) * (1 - taper * sy)) * sz + off * C;
    return [s[0] - ty * h * rev, s[1] + tx * h * rev, z + w];
  };
  fn.rev = rev < 0; return fn;
}
function skin(f, nu = 44, na = 36) {
  const pos = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j < na; j++) pos.push(...f(i / nu, j / na * PI * 2));
  for (let i = 0; i < nu; i++) for (let j = 0; j < na; j++) {
    const a = i * na + j, b = i * na + (j + 1) % na, c = a + na, d = b + na;
    idx.push(a, c, b, b, c, d);
  }
  for (const end of [0, 1]) { // caps
    const base = pos.length / 3, ring = end * nu, m = [0, 0, 0];
    for (let j = 0; j < na; j++) { const p = f(ring / nu, j / na * PI * 2); pos.push(...p); p.forEach((v, k) => m[k] += v / na); }
    pos.push(...m);
    for (let j = 0; j < na; j++) end ? idx.push(base + j, base + na, base + (j + 1) % na) : idx.push(base + j, base + (j + 1) % na, base + na);
  }
  if (f.rev) turn(idx);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const turn = idx => { for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; };
// A piece that hugs a swept surface: lamps, screens, stripes, lettering. a-ranges may be [start, end] to taper.
function patch(f, u0, u1, a0, a1, off = 0.003, fu = false, fv = false) {
  const nu = 26, na = 12, pos = [], uv = [], idx = [];
  const mix = (v, t) => Array.isArray(v) ? v[0] + (v[1] - v[0]) * t : v;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= na; j++) {
    const t = i / nu, s = j / na;
    pos.push(...f(u0 + (u1 - u0) * t, mix(a0, t) + (mix(a1, t) - mix(a0, t)) * s, off)); uv.push(fu ? 1 - t : t, fv ? 1 - s : s);
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, c = a + na + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  if (f.rev) turn(idx);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const arc = (cx, cy, r, d0, d1, h, w, k = 9) => Array.from({ length: k }, (_, i) => {
  const a = (d0 + (d1 - d0) * i / (k - 1)) * PI / 180, e = sin(PI * (0.12 + 0.76 * i / (k - 1)));
  return [cx + cos(a) * r, cy + sin(a) * r, h, w * (0.45 + 0.55 * e)];
});

/* ---------- Builder ---------- */
function kit(m) {
  const root = new THREE.Group(), wheels = [], parts = [];
  const mesh = (g, mat, to = root) => { const o = new THREE.Mesh(g, m[mat] || mat); o.castShadow = true; o.receiveShadow = mat !== 'word'; to.add(o); return o; };
  const K = {
    root, wheels, parts, mesh,
    group(explode) { const g = new THREE.Group(); root.add(g); if (explode) parts.push({ g, v: new THREE.Vector3(...explode) }); return g; },
    body: (st, mat, to, o) => { const f = sweep(st, o); mesh(skin(f), mat, to); return f; },
    patch: (f, mat, to, ...a) => mesh(patch(f, ...a), mat, to),
    both(f, mat, to, u0, u1, a0, a1, off) { // same patch on both sides
      const mir = v => Array.isArray(v) ? v.map(x => PI - x) : PI - v;
      mesh(patch(f, u0, u1, a0, a1, off), mat, to); mesh(patch(f, u0, u1, mir(a1), mir(a0), off), mat, to);
    },
    word(f, to, u0, u1, a0, a1) {
      mesh(patch(f, u0, u1, a0, a1, 0.004, f.rev), 'word', to);
      mesh(patch(f, u0, u1, PI - a1, PI - a0, 0.004, !f.rev, true), 'word', to);
    },
    rod(a, b, r, mat, to, r2 = r) {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
      const o = mesh(new THREE.CylinderGeometry(r2, r, d.length(), 20), mat, to);
      o.position.copy(A).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o;
    },
    rods(a, b, r, mat, to, r2) { K.rod(a, b, r, mat, to, r2); K.rod([a[0], a[1], -a[2]], [b[0], b[1], -b[2]], r, mat, to, r2); },
    box(x, y, z, sx, sy, sz, mat, to, r = 0.012, rot = 0) { const o = mesh(new RoundedBoxGeometry(sx, sy, sz, 2, min(r, sx / 2.1, sy / 2.1, sz / 2.1)), mat, to); o.position.set(x, y, z); o.rotation.z = rot; return o; },
    ball(x, y, z, sx, sy, sz, mat, to) { const o = mesh(new THREE.SphereGeometry(1, 32, 22), mat, to); o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o; },
    ring(x, y, z, r, t, mat, to) { const o = mesh(new THREE.TorusGeometry(r, t, 14, 56), mat, to); o.position.set(x, y, z); return o; },
    wheel(x, r, w, { hub = 0.05, spokes = 5, disc = 0.55, sides = [1], split = true } = {}) {
      const g = new THREE.Group(); g.position.set(x, r, 0); root.add(g); wheels.push({ g, r });
      const t = w * 0.62, tyre = mesh(new THREE.TorusGeometry(r - t, t, 18, 72), 'rubber', g); tyre.scale.z = w / t / 1.05;
      const R = r - t * 1.75;
      const rim = mesh(new THREE.LatheGeometry([[R - 0.012, -w * .7], [R + .012, -w * .82], [R + .02, -w * .7], [R + .004, -w * .3], [R - .008, 0], [R + .004, w * .3], [R + .02, w * .7], [R + .012, w * .82], [R - .012, w * .7], [R - .02, 0], [R - .012, -w * .7]].map(p => new THREE.Vector2(p[0], p[1])), 80), 'gloss', g); rim.rotation.x = PI / 2;
      for (const s of [1, -1]) { const o = mesh(new THREE.TorusGeometry(R + .012, .0028, 8, 80), 'paint', g); o.position.z = s * w * .84; }
      for (let i = 0; i < spokes; i++) for (const d of split ? [-.13, .13] : [0]) {
        const a = i / spokes * PI * 2, len = R - hub * .6, o = mesh(new RoundedBoxGeometry(len, r * .062, w * .55, 3, .006), 'gloss', g);
        const p = new THREE.Vector2(cos(a) * hub * .5, sin(a) * hub * .5), q = new THREE.Vector2(cos(a + d) * R, sin(a + d) * R);
        o.position.set((p.x + q.x) / 2, (p.y + q.y) / 2, 0); o.rotation.z = Math.atan2(q.y - p.y, q.x - p.x);
      }
      const cyl = (rad, dep, mat, z = 0) => { const o = mesh(new THREE.CylinderGeometry(rad, rad, dep, 48), mat, g); o.rotation.x = PI / 2; o.position.z = z; return o; };
      cyl(hub, w * 1.5, hub > .07 ? 'gun' : 'dark'); cyl(hub * .55, w * 1.75, 'steel'); cyl(hub * .3, w * 2.2, 'dark');
      if (hub > .07) for (const s of [1, -1]) for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, b = cyl(.0055, .006, 'steel', s * w * .76); b.position.x = cos(a) * hub * .8; b.position.y = sin(a) * hub * .8; }
      const D = r * disc;
      for (const s of sides) {
        const sh = new THREE.Shape().absarc(0, 0, D, 0, PI * 2), hole = new THREE.Path().absarc(0, 0, D * .74, 0, PI * 2, true); sh.holes.push(hole);
        for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2, q = D * (i % 2 ? .82 : .92); sh.holes.push(new THREE.Path().absarc(cos(a) * q, sin(a) * q, D * .028, 0, PI * 2, true)); }
        const o = mesh(new THREE.ExtrudeGeometry(sh, { depth: .004, bevelEnabled: false, curveSegments: 40 }), 'steel', g); o.position.z = s * w * 1.12 - .002;
        for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2, b = mesh(new RoundedBoxGeometry(D * .72, .012, .006, 2, .003), 'dark', g); b.position.set(cos(a) * D * .4, sin(a) * D * .4, s * w * 1.12); b.rotation.z = a; }
      }
      return g;
    },
    mirror(x, y, z, bx, by, bz, to) {
      for (const s of [1, -1]) {
        K.rod([bx, by, s * bz], [x, y, s * z], .0065, 'dark', to);
        const o = K.ball(x, y + .012, s * (z + .025), .022, .034, .082, 'gloss', to); o.rotation.x = s * -.16;
        const g = K.ball(x - .009, y + .012, s * (z + .025), .015, .027, .072, 'steel', to); g.rotation.x = s * -.16;
      }
    },
    bar(x, y, half, sweepBack, rise, to, mat = 'dark') {
      K.rods([x, y, 0], [x - sweepBack * .4, y + rise, half * .5], .011, mat, to);
      K.rods([x - sweepBack * .4, y + rise, half * .5], [x - sweepBack, y + rise, half], .011, mat, to);
      K.rods([x - sweepBack * .72, y + rise, half * .72], [x - sweepBack * 1.05, y + rise, half * 1.06], .0165, 'grip', to);
      K.rods([x - sweepBack * .55 + .035, y + rise - .004, half * .62], [x - sweepBack + .055, y + rise - .012, half * .98], .005, 'steel', to);
    },
  };
  return K;
}

/* ---------- Sports bike ---------- */
function sport(m) {
  const K = kit(m), r = .3;
  K.wheel(-.7, r, .088, { hub: .098, sides: [1], disc: .42 });
  K.wheel(.7, r, .06, { sides: [1, -1], disc: .56 });
  // running gear
  K.rods([.7, r, .1], [.56, .66, .1], .024, 'gun'); K.rods([.56, .66, .1], [.44, .98, .1], .019, 'steel');
  K.box(.5, .86, 0, .07, .03, .27, 'dark', undefined, .012, -.35); K.box(.455, .97, 0, .07, .024, .26, 'gun', undefined, .01, -.35);
  K.rods([.7, r, .08], [.7, r, .125], .024, 'dark');
  for (const s of [1, -1]) K.box(.61, .25, s * .083, .05, .1, .035, 'paint', undefined, .012, .5);
  for (const s of [1, -1]) K.body([[-.08, .44, .05, .02], [-.3, .42, .038, .02], [-.52, .34, .028, .018], [-.74, .3, .034, .016]], 'gun', undefined, { z: s * .125, n: 3.4 });
  K.rod([-.1, .43, -.15], [-.1, .43, .15], .03, 'dark');
  K.rod([-.34, .42, .02], [-.2, .68, .02], .021, 'steel'); for (let i = 0; i < 7; i++) { const t = .15 + i * .1, o = K.ring(-.34 + .14 * t, .42 + .26 * t, .02, .035, .006, 'paint'); o.rotation.set(PI / 2, -.49, 0); }
  // battery and frame
  const bat = K.group([0, 0, 0]);
  K.box(.12, .5, 0, .42, .36, .22, 'cell', bat, .02); for (let i = 0; i < 8; i++) K.box(.12, .37 + i * .037, 0, .43, .012, .236, 'gun', bat, .004);
  K.box(.12, .695, 0, .3, .03, .16, 'dark', bat); K.box(.12, .52, 0, .16, .026, .243, 'charge', bat, .004);
  K.rods([.2, .7, .06], [.36, .78, .05], .011, 'copper', bat);
  for (const s of [1, -1]) K.body([[.44, .88, .035, .018], [.28, .74, .042, .02], [.05, .66, .038, .02], [-.14, .5, .05, .022], [-.14, .36, .035, .02]], 'gun', undefined, { z: s * .145, n: 3.2 });
  // front fender
  const ff = K.group([.2, .1, 0]); K.body(arc(.7, r, .325, 158, 28, .008, .076), 'paint', ff, { n: 3 });
  // tank, seat, tail
  const tank = K.group([0, .34, 0]);
  const tk = K.body([[.4, .9, .05, .09], [.31, .915, .085, .135], [.16, .905, .108, .158], [0, .85, .09, .13], [-.12, .79, .05, .09]], 'paint', tank, { n: 2.5, taper: .22 });
  K.word(tk, tank, .3, .72, .02, .42); K.ring(.19, 1.012, 0, .035, .006, 'steel', tank).rotation.x = PI / 2;
  const tail = K.group([-.34, .2, 0]);
  K.body([[-.08, .77, .035, .09], [-.2, .772, .038, .135], [-.34, .79, .03, .13], [-.42, .82, .03, .1]], 'seat', tail, { n: 2.8 });
  const tl = K.body([[-.1, .7, .045, .1], [-.3, .735, .055, .13], [-.52, .83, .055, .115], [-.72, .925, .036, .085], [-.88, .985, .012, .045]], 'paint', tail, { n: 2.6 });
  K.patch(tl, 'seat', tail, .5, .86, PI * .28, PI * .72, .014); K.both(tl, 'gloss', tail, .3, .78, -.55, -.15, .003);
  K.both(tl, 'tail', tail, .9, .985, -.3, .5, .004);
  K.rod([-.74, .88, 0], [-.86, .62, 0], .012, 'dark', tail); K.box(-.875, .6, 0, .008, .1, .14, 'dark', tail, .004, -.35);
  K.rods([-.79, .78, .02], [-.8, .775, .12], .007, 'dark', tail); for (const s of [1, -1]) K.ball(-.8, .775, s * .13, .02, .014, .03, 'amber', tail);
  K.body(arc(-.7, r, .328, 60, 142, .006, .08), 'dark', undefined, { n: 3 });
  // nose, screen, lamps
  const nose = K.group([.3, .16, 0]);
  const ns = K.body([[.36, .84, .1, .19], [.5, .86, .125, .2], [.64, .845, .115, .185], [.77, .8, .08, .14], [.88, .745, .03, .06], [.905, .73, .008, .015]], 'paint', nose, { n: 2.2, taper: .16 });
  K.both(ns, 'gloss', nose, .52, .93, [-.22, .28], [.24, .62], .002);
  K.both(ns, 'lamp', nose, .58, .9, [.02, .4], [.12, .52], .006);
  K.patch(ns, 'gloss', nose, .7, .95, -PI * .66, -PI * .34, .003);
  const sc = K.body([[.36, 1.075, .008, .1], [.47, 1.035, .035, .125], [.6, .965, .05, .13], [.72, .895, .035, .095], [.8, .84, .01, .03]], 'glass', nose, { n: 2.1, taper: .25 });
  K.mirror(.5, 1.06, .27, .6, .95, .15, nose);
  // side fairing
  const fair = K.group([.08, -.02, 0]);
  for (const s of [1, -1]) {
    const g = new THREE.Group(); fair.add(g); g.userData.side = s;
    const f = K.body([[.6, .82, .1, .05], [.47, .7, .165, .062], [.33, .55, .19, .066], [.17, .38, .15, .062], [-.02, .25, .075, .05], [-.2, .2, .03, .03]], 'paint', g, { z: s * .155, n: 2.7 });
    const c = s > 0 ? 0 : PI, A = (a, b) => s > 0 ? [a, b] : [PI - b, PI - a];
    K.patch(f, 'gloss', g, .28, .52, ...A(-.95, -.3), .003); K.patch(f, 'gloss', g, .56, .74, ...A(-.8, -.1), .003);
    K.patch(f, 'gloss', g, .82, .99, ...A(-1.3, 1.3), .002);
    const [a, b] = [.3, .72];
    K.patch(f, 'steel', g, .22, .7, ...A(a + .28, b), .003);
    g.userData.pop = s;
  }
  K.parts.push(...fair.children.map(g => ({ g, v: new THREE.Vector3(.02, -.04, g.userData.side * .42) })));
  // controls
  for (const s of [1, -1]) { K.rod([.43, .985, s * .13], [.35, .965, s * .34], .012, 'dark'); K.rod([.385, .973, s * .25], [.34, .962, s * .365], .018, 'grip'); K.rod([.43, .98, s * .2], [.4, .965, s * .35], .005, 'steel'); }
  K.box(.46, 1.0, 0, .02, .07, .13, 'gloss', undefined, .008, .7);
  K.rods([-.2, .43, .13], [-.21, .42, .24], .011, 'steel');
  K.stand = K.rod([-.02, .3, -.12], [-.1, .02, -.24], .012, 'dark');
  return Object.assign(K, { lampAt: [.86, .78], half: 1.02, look: .58, hub: [-.7, .3], batt: [.12, .55] });
}

/* ---------- Commuter motorcycle ---------- */
function motorcycle(m) {
  const K = kit(m), r = .305;
  K.wheel(-.68, r, .078, { hub: .1, sides: [1], disc: .42 });
  K.wheel(.69, r, .056, { sides: [1], disc: .52 });
  K.rods([.69, r, .09], [.57, .62, .09], .023, 'gloss'); K.rods([.57, .62, .09], [.44, .97, .09], .018, 'steel');
  K.box(.49, .84, 0, .07, .03, .24, 'dark', undefined, .012, -.35); K.box(.44, .97, 0, .07, .024, .23, 'gun', undefined, .01, -.35);
  K.box(.6, .24, .088, .05, .09, .035, 'paint', undefined, .012, .5);
  for (const s of [1, -1]) K.body([[-.06, .42, .04, .018], [-.36, .37, .026, .018], [-.72, .305, .03, .015]], 'dark', undefined, { z: s * .115, n: 3.4 });
  for (const s of [1, -1]) { K.rod([-.6, .34, s * .14], [-.44, .7, s * .13], .013, 'steel'); for (let i = 0; i < 9; i++) { const t = .3 + i * .07, o = K.ring(-.6 + .16 * t, .34 + .36 * t, s * (.14 - .01 * t), .026, .005, 'paint'); o.rotation.set(PI / 2, -.42, 0); } }
  const bat = K.group([0, 0, 0]);
  K.box(.14, .5, 0, .42, .34, .24, 'cell', bat, .025); for (let i = 0; i < 8; i++) K.box(.14, .375 + i * .035, 0, .432, .011, .258, 'gun', bat, .004);
  K.box(.14, .52, 0, .17, .028, .266, 'charge', bat, .004); K.box(.14, .685, 0, .3, .03, .16, 'dark', bat); K.rods([.24, .68, .06], [.38, .76, .05], .011, 'copper', bat);
  K.rods([.42, .88, .04], [.4, .3, .11], .019, 'dark'); K.rods([.4, .3, .11], [-.1, .3, .12], .019, 'dark'); K.rods([.4, .84, .05], [-.12, .72, .12], .02, 'dark'); K.rods([-.12, .72, .12], [-.1, .3, .12], .02, 'dark'); K.rods([-.12, .7, .12], [-.66, .76, .1], .015, 'dark');
  const ff = K.group([.3, .1, 0]); K.body(arc(.69, r, .33, 150, 32, .008, .07), 'paint', ff, { n: 3 });
  const rf = K.group([-.3, .12, 0]); K.body(arc(-.68, r, .36, 70, 168, .008, .078), 'gloss', rf, { n: 3 });
  const tank = K.group([0, .36, 0]);
  const tk = K.body([[.43, .87, .045, .07], [.34, .89, .085, .13], [.18, .885, .1, .15], [.02, .84, .08, .115], [-.08, .79, .045, .08]], 'paint', tank, { n: 2.4, taper: .15 });
  K.word(tk, tank, .28, .74, .02, .42); K.ring(.2, .985, 0, .034, .006, 'steel', tank).rotation.x = PI / 2;
  const sd = K.group([-.26, .3, 0]);
  K.body([[-.03, .805, .035, .08], [-.18, .79, .045, .125], [-.36, .795, .045, .13], [-.55, .82, .045, .115], [-.68, .84, .02, .08]], 'seat', sd, { n: 2.9 });
  const tl = K.body([[-.02, .72, .045, .1], [-.25, .725, .05, .13], [-.5, .75, .045, .12], [-.72, .8, .03, .08], [-.77, .81, .014, .05]], 'paint', sd, { n: 2.7 });
  K.both(tl, 'tail', sd, .93, .99, -.6, .6, .004); K.both(tl, 'gloss', sd, .12, .5, -.45, -.02, .003);
  K.rods([-.44, .84, .13], [-.74, .9, .1], .011, 'steel', sd); K.rod([-.74, .9, -.1], [-.74, .9, .1], .011, 'steel', sd);
  const hd = K.group([.4, .1, 0]);
  const shell = K.mesh(new THREE.SphereGeometry(.098, 40, 24, 0, PI * 2, 0, PI * .62), 'gloss', hd); shell.rotation.z = PI / 2; shell.position.set(.6, .9, 0); shell.scale.set(1, .9, 1);
  const lens = K.mesh(new THREE.CylinderGeometry(.078, .078, .012, 48), 'gloss', hd); lens.rotation.z = PI / 2; lens.position.set(.628, .9, 0);
  for (const [rr, t] of [[.072, .008], [.028, .012]]) { const o = K.ring(.637, .9, 0, rr, t, 'lamp', hd); o.rotation.y = PI / 2; }
  K.ring(.622, .9, 0, .092, .008, 'steel', hd).rotation.y = PI / 2;
  K.rods([.5, .9, .06], [.58, .9, .08], .012, 'dark', hd);
  for (const s of [1, -1]) { K.rod([.52, .84, s * .09], [.53, .84, s * .17], .006, 'dark', hd); K.ball(.535, .84, s * .185, .022, .015, .026, 'amber', hd); }
  K.bar(.42, 1.0, .36, .1, .07); K.mirror(.36, 1.19, .3, .37, 1.07, .22);
  K.box(.47, 1.03, 0, .03, .07, .11, 'gloss', undefined, .012, .6);
  K.rods([-.04, .3, .12], [-.04, .29, .24], .011, 'steel'); K.rods([-.36, .4, .12], [-.38, .39, .21], .01, 'steel');
  K.stand = K.rod([-.02, .3, -.12], [-.1, .02, -.23], .012, 'dark');
  return Object.assign(K, { lampAt: [.64, .9], half: 1.0, look: .6, hub: [-.68, .305], batt: [.14, .55] });
}

/* ---------- Scooter ---------- */
function scooter(m) {
  const K = kit(m), r = .225;
  K.wheel(-.62, r, .066, { hub: .098, sides: [], spokes: 6 });
  K.wheel(.62, r, .056, { sides: [1], disc: .56, spokes: 5 });
  K.rods([.62, r, .078], [.53, .52, .07], .02, 'gun'); K.rod([.53, .5, 0], [.4, .98, 0], .024, 'dark');
  K.box(.535, .52, 0, .06, .04, .19, 'dark', undefined, .014, -.28);
  for (const s of [1, -1]) { K.body([[-.2, .3, .035, .02], [-.42, .26, .03, .02], [-.64, .225, .032, .016]], 'dark', undefined, { z: s * .095, n: 3.2 }); K.rod([-.58, .26, s * .12], [-.48, .58, s * .115], .013, 'steel'); for (let i = 0; i < 8; i++) { const t = .25 + i * .08, o = K.ring(-.58 + .1 * t, .26 + .32 * t, s * .118, .024, .005, 'paint'); o.rotation.set(PI / 2, -.3, 0); } }
  const bat = K.group([0, 0, 0]);
  K.box(-.28, .5, 0, .34, .2, .2, 'cell', bat, .025); for (let i = 0; i < 5; i++) K.box(-.28, .43 + i * .036, 0, .35, .011, .216, 'gun', bat, .004); K.box(-.28, .52, 0, .15, .026, .223, 'charge', bat, .004); K.rod([-.28, .6, -.05], [-.28, .6, .05], .012, 'steel', bat);
  K.rods([.34, .34, .1], [-.2, .28, .12], .02, 'dark'); K.rods([-.2, .28, .12], [-.5, .56, .1], .018, 'dark');
  const floor = K.group([0, -.03, 0]);
  K.body([[.34, .3, .05, .13], [.16, .275, .045, .165], [-.06, .28, .045, .17], [-.2, .3, .05, .15]], 'dark', floor, { n: 4 });
  K.box(.07, .327, 0, .34, .012, .26, 'grip', floor, .005); for (let i = 0; i < 6; i++) K.box(-.05 + i * .048, .336, 0, .014, .006, .24, 'dark', floor, .002);
  const shield = K.group([.36, .06, 0]);
  const sh = K.body([[.4, .985, .04, .075], [.46, .9, .07, .13], [.47, .76, .075, .185], [.43, .58, .065, .2], [.35, .42, .055, .18], [.26, .3, .035, .14]], 'paint', shield, { n: 2.5 });
  // front face of the shield is the +N side (path runs downwards), so a = PI/2 is dead ahead
  K.patch(sh, 'gloss', shield, .2, .5, PI * .5 - .5, PI * .5 + .5, .003);
  K.both(sh, 'lamp', shield, .24, .42, [PI * .5 - .62, PI * .5 - .3], [PI * .5 - .42, PI * .5 - .12], .007);
  K.both(sh, 'amber', shield, .46, .56, [PI * .5 - .95, PI * .5 - .8], [PI * .5 - .85, PI * .5 - .7], .005);
  K.patch(sh, 'dark', shield, .16, .92, PI * 1.12, PI * 1.88, .004);
  const badge = K.mesh(new THREE.PlaneGeometry(.17, .028), 'word', shield); badge.rotation.set(0, PI / 2, 0); badge.position.set(.522, .655, 0); badge.rotateX(-.22); badge.position.x = .524;
  const ff = K.group([.3, 0, 0]); K.body(arc(.62, r, .252, 168, 22, .01, .076), 'paint', ff, { n: 2.8 });
  const rear = K.group([-.26, .16, 0]);
  const rb = K.body([[-.12, .4, .1, .11], [-.17, .52, .12, .15], [-.32, .6, .1, .168], [-.52, .635, .075, .155], [-.7, .67, .045, .11], [-.8, .69, .015, .06]], 'paint', rear, { n: 2.5 });
  K.word(rb, rear, .48, .76, -.02, .36); K.both(rb, 'tail', rear, .88, .97, -.5, .45, .005); K.both(rb, 'gloss', rear, .3, .8, -.62, -.42, .003);
  K.body([[-.08, .7, .03, .09], [-.2, .725, .045, .13], [-.36, .72, .045, .14], [-.52, .745, .05, .135], [-.7, .765, .025, .095]], 'seat', rear, { n: 2.9 });
  K.rods([-.56, .73, .15], [-.82, .8, .1], .011, 'steel', rear); K.rod([-.82, .8, -.1], [-.82, .8, .1], .011, 'steel', rear);
  K.body(arc(-.62, r, .255, 80, 170, .006, .07), 'dark', undefined, { n: 3 });
  const cowl = K.group([.2, .2, 0]);
  const cw = K.body([[.33, 1.02, .03, .09], [.38, 1.035, .045, .12], [.45, 1.02, .04, .1], [.5, .99, .012, .05]], 'paint', cowl, { n: 2.4 });
  K.patch(cw, 'gloss', cowl, .05, .5, PI * .2, PI * .8, .003); K.patch(cw, 'lamp', cowl, .84, .96, PI * .15, PI * .85, .003);
  K.bar(.4, 1.03, .34, .1, .015, cowl); K.mirror(.36, 1.175, .27, .37, 1.045, .2, cowl);
  K.stand = K.rod([-.02, .27, -.12], [-.08, .02, -.22], .011, 'dark');
  return Object.assign(K, { lampAt: [.53, .85], half: .95, look: .58, hub: [-.62, .225], batt: [-.28, .52] });
}

/* ---------- Kick e-scooter ---------- */
function kick(m) {
  const K = kit(m), r = .125;
  K.wheel(-.5, r, .034, { hub: .064, sides: [1], disc: .5, split: false }); K.wheel(.52, r, .034, { hub: .05, sides: [], split: false });
  const top = K.group([0, .2, 0]); K.box(-.03, .21, 0, .66, .014, .165, 'grip', top, .006); for (let i = 0; i < 11; i++) K.box(-.3 + i * .054, .219, 0, .02, .005, .13, 'dark', top, .002);
  const wm = K.mesh(new THREE.PlaneGeometry(.26, .042), 'word', top); wm.rotation.x = -PI / 2; wm.position.set(-.03, .2235, 0);
  const deck = K.group([0, -.03, 0]);
  const dk = K.body([[-.42, .19, .022, .07], [-.34, .175, .032, .085], [0, .17, .034, .09], [.28, .175, .034, .08], [.36, .21, .034, .05], [.43, .29, .032, .035]], 'paint', deck, { n: 4 });
  K.both(dk, 'gloss', deck, .16, .62, -.35, .35, .002);
  const bat = K.group([0, .07, 0]); K.box(-.05, .175, 0, .5, .034, .12, 'cell', bat, .01); for (let i = 0; i < 9; i++) K.box(-.27 + i * .055, .178, 0, .034, .036, .126, 'gun', bat, .008); K.box(-.05, .196, 0, .2, .006, .03, 'charge', bat, .003);
  for (const s of [1, -1]) { K.body([[-.36, .18, .016, .01], [-.5, .125, .018, .009]], 'dark', undefined, { z: s * .05, n: 3.4 }); K.body([[.44, .33, .02, .01], [.5, .2, .02, .01], [.52, .125, .022, .009]], 'dark', undefined, { z: s * .05, n: 3.4 }); }
  K.box(.448, .33, 0, .06, .05, .12, 'gloss', undefined, .015, -.2);
  K.rod([.445, .31, 0], [.42, .44, 0], .034, 'paint'); K.rod([.425, .42, 0], [.27, 1.1, 0], .023, 'gloss'); K.ring(.418, .45, 0, .03, .008, 'steel').rotation.set(PI / 2, -.22, 0);
  K.rods([.27, 1.1, 0], [.25, 1.115, .25], .013, 'dark'); K.rods([.26, 1.11, .13], [.248, 1.117, .27], .018, 'grip'); K.rod([.3, 1.105, .11], [.29, 1.1, .22], .005, 'steel');
  K.box(.265, 1.128, 0, .075, .026, .062, 'gloss', undefined, .012, .3);
  K.box(.315, 1.035, 0, .04, .04, .05, 'gloss', undefined, .012, -.2); K.box(.337, 1.032, 0, .008, .026, .036, 'lamp', undefined, .004, -.2);
  const ff = K.group([.12, .08, 0]); K.body(arc(.52, r, .146, 140, 20, .005, .038), 'paint', ff, { n: 3 });
  const rf = K.group([-.14, .08, 0]); const f = K.body(arc(-.5, r, .146, 38, 168, .005, .038), 'paint', rf, { n: 3 }); K.patch(f, 'tail', rf, .84, .98, PI * .2, PI * .8, .003);
  K.stand = K.rod([.0, .15, -.07], [-.05, .012, -.13], .008, 'dark');
  return Object.assign(K, { lampAt: [.34, 1.03], half: .72, look: .56, hub: [-.5, .125], batt: [-.05, .2] });
}

// Join every mesh that shares a material and moves together: hundreds of draws become a few dozen
function pack(K) {
  K.root.updateMatrixWorld(true);
  const movers = new Set([K.root, K.stand, ...K.parts.map(p => p.g), ...K.wheels.map(w => w.g)]), bins = new Map();
  const own = o => { while (!movers.has(o)) o = o.parent; return o; };
  const all = []; K.root.traverse(o => { if (o.isMesh && o !== K.stand) all.push(o); });
  for (const o of all) {
    const m = own(o), key = m.id + '|' + o.material.uuid;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.morphAttributes = {}; g.applyMatrix4(m.matrixWorld.clone().invert().multiply(o.matrixWorld));
    if (!bins.has(key)) bins.set(key, { m, mat: o.material, list: [] });
    bins.get(key).list.push(g); o.geometry.dispose();
  }
  all.forEach(o => o.removeFromParent());
  for (const { m, mat, list } of bins.values()) { const o = new THREE.Mesh(mergeGeometries(list), mat); o.castShadow = !mat.map; o.receiveShadow = !mat.map; m.add(o); }
  return K;
}
export const BUILD = Object.fromEntries(Object.entries({ sport, motorcycle, scooter, kick }).map(([k, f]) => [k, m => pack(f(m))]));

/* ---------- Studio ---------- */
export function studio(canvas, { shadows = true, preserve = false, shadowSize = 2048 } = {}) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: preserve });
  R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.05;
  R.shadowMap.enabled = shadows; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  // softboxes that show up as highlights in the paint
  const env = new THREE.Scene(), pane = (w, h, x, y, z, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, .4, 0); env.add(p); };
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(.34, .34, .35), side: THREE.BackSide })));
  pane(9, 2.2, 0, 7, 1.5, 9); pane(7, 1, 0, 3.4, 7, 5); pane(7, 1, 0, 3.4, -7, 5); pane(1, 5, 8, 2.5, 3, 6); pane(1, 5, -8, 2.5, -3, 5); pane(14, 14, 0, -4, 0, .5);
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(env, .02).texture; pm.dispose();
  const sun = new THREE.DirectionalLight('#fff', 1.5); sun.position.set(1.2, 4.5, 2); sun.castShadow = shadows;
  sun.shadow.mapSize.set(shadowSize, shadowSize); Object.assign(sun.shadow.camera, { left: -1.8, right: 1.8, top: 1.8, bottom: -1.8, near: .5, far: 9 }); sun.shadow.radius = 7; sun.shadow.bias = -.0004; sun.shadow.normalBias = .012; scene.add(sun);
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: .13 })); catcher.rotation.x = -PI / 2; catcher.receiveShadow = true; scene.add(catcher);
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.62)'); gr.addColorStop(.45, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .85), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); blob.rotation.x = -PI / 2; blob.position.y = .002; scene.add(blob);
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 60);
  return { R, scene, camera, sun, blob, catcher, THREE };
}
