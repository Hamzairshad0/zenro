// Renders every picture on the site from the 3D models into public/img.
// Run: node studio/render.mjs          (needs: npm i playwright && npx playwright install chromium)
//      node studio/render.mjs --test   (one of each, into studio/test)
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = fileURLToPath(new URL('./', import.meta.url)), test = process.argv.includes('--test'), dest = test ? here + 'test/' : here + '../public/img/';
const srv = createServer((q, r) => { try { const f = q.url.slice(1).split('?')[0]; r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : 'text/html'); r.end(readFileSync(here + f)); } catch { r.statusCode = 404; r.end(); } }).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r));
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); page.on('pageerror', e => console.log('ERR', e.message));
await page.goto(`http://127.0.0.1:${srv.address().port}/render.html`); await page.waitForFunction('window.ok', null, { timeout: 60000 });
console.log(await page.evaluate(() => { const g = document.createElement('canvas').getContext('webgl'); return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL); }));

const IDS = ['sport', 'motorcycle', 'scooter', 'kick'], PAINTS = { red: '#d0111b', white: '#f1f1ef', black: '#17181b', blue: '#1546b8' };
const TAU = Math.PI * 2, F = { w: 900, h: 600 }, jobs = [];
const add = (file, o) => jobs.push([file, { ...F, ...o }]);
for (const id of IDS) {
  for (const [name, paint] of Object.entries(PAINTS)) {
    const P = `${id}/${name}-`;
    for (let i = 0; i < 30; i++) add(P + i, { id, paint, az: .62 + i / 30 * TAU, d: 3.75, q: .72 });
    for (let i = 0; i < 15; i++) add(P + 'n' + i, { id, paint, az: .62 + i / 15 * TAU, d: 3.75, night: 1, q: .66 });
  }
  const paint = PAINTS.red;
  for (let i = 0; i <= 12; i++) add(`${id}/x${i}`, { id, paint, az: .5, el: .16, d: 4.6, ex: i / 12, w: 1000, h: 720, focus: [.04, id === 'kick' ? .5 : .68, 0] });
  add(`${id}/rear`, { id, paint, az: -1.16, d: 3.3, w: 800, h: 760, q: .8, focus: [id === 'kick' ? -.35 : -.5, id === 'kick' ? .5 : .56, 0] });
}
// Close-ups for the model pages and guides
const C = { sport: { light: [.78, .74], wheel: [.7, .34], battery: [.05, .5], seat: [-.42, .78] }, motorcycle: { light: [.6, .88], wheel: [.69, .34], battery: [.1, .5], seat: [-.4, .74] }, scooter: { light: [.5, .72], wheel: [.62, .28], battery: [-.3, .45], seat: [-.36, .66] }, kick: { light: [.36, .98], wheel: [.5, .16], battery: [-.05, .2], seat: [0, .18] } };
const V = { light: { az: .85, el: .06, d: 1.75, night: 1 }, wheel: { az: .5, el: .08, d: 1.75 }, battery: { az: .3, el: .14, d: 2.05 }, seat: { az: -.75, el: .34, d: 2.1 } };
for (const id of IDS) for (const k in V) add(`${id}/d-${k}`, { id, paint: PAINTS.red, ...V[k], focus: [...C[id][k], 0], w: 900, h: 660, q: .78, solid: V[k].night ? '#0d0d10' : '#eceded', ex: k === 'battery' && id === 'scooter' ? .45 : 0 });
const only = process.argv.find(a => a.startsWith('--only='))?.slice(7);
const pick = only ? jobs.filter(([f]) => f.includes(only)) : test ? jobs.filter(([f]) => /\/(red-0|white-3|blue-n0|x12|r0|rear)$/.test(f)) : jobs;
if (!only) rmSync(dest, { recursive: true, force: true });
writeFileSync(here + 'points.json', JSON.stringify(await page.evaluate(([ids, o]) => Object.fromEntries(ids.map(id => { const w = { sport: [.7, .31], motorcycle: [.69, .3], scooter: [.62, .23], kick: [.5, .12] }[id], b = { sport: [.12, .55], motorcycle: [.14, .5], scooter: [-.28, .42], kick: [-.05, .25] }[id], h = { sport: [-.7, .3], motorcycle: [-.68, .3], scooter: [-.62, .22], kick: [-.5, .125] }[id]; return [id, window.where({ ...o, id, focus: [.04, id === 'kick' ? .5 : .68, 0] }, [[b[0], b[1], .13], [h[0], h[1], .06], [w[0], w[1], .06]])]; })), [IDS, { paint: '#d0111b', az: .5, el: .16, d: 4.6, ex: 1, w: 1000, h: 720 }])));
let bytes = 0, t = Date.now();
for (const [f, o] of pick) { const b = Buffer.from(await page.evaluate(o => window.shot(o), o), 'base64'); mkdirSync(dirname(dest + f), { recursive: true }); writeFileSync(dest + f + '.webp', b); bytes += b.length; if (test) console.log(f, (b.length / 1024).toFixed(0) + ' KB'); }
console.log(`${pick.length} of ${jobs.length} pictures, ${(bytes / 1e6).toFixed(1)} MB, ${((Date.now() - t) / 1000).toFixed(0)}s`);
await browser.close(); srv.close();
