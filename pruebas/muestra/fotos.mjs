import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs';
const D = 'pruebas/muestra/', T = { html: 'text/html', css: 'text/css', js: 'text/javascript', woff2: 'font/woff2', webp: 'image/webp' };
http.createServer((r, s) => { const f = D + r.url.split('?')[0].slice(1); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[f.split('.').pop()] || '' }); s.end(fs.readFileSync(f)); }).listen(8199);
const O = process.argv[2]; fs.mkdirSync(O, { recursive: true }); const b = await chromium.launch({ channel: 'chrome' }), log = [];
const C = ['mal', 'pro', 'prg', 'lib', 'hor', 'inf', 'car', 'cup:1000005', 'con:CVV', 'cla:2015714', 'aj', 'bus'], P = ['mal', 'pro', 'prg', 'lib', 'hor', 'inf', 'cup', 'bus', 'plan', 'per'];
await Promise.all([[0, 0], [0, 1], [1, 0], [1, 1]].map(async ([pc, n]) => {
  const c = await b.newContext(pc ? { viewport: { width: 1440, height: 900 } } : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, hasTouch: true }), p = await c.newPage(); p.on('pageerror', e => log.push(`${pc}${n} ${e.message}`)); p.on('console', m => m.type() === 'error' && log.push(`${pc}${n} ${m.text()}`));
  await p.goto(`http://localhost:8199/ver.html?${pc ? 'pc&' : ''}${n ? 'n' : ''}`); await p.waitForTimeout(1200);
  p.evaluate(() => app.portada()); for (const t of [300, 500, 700]) { await p.waitForTimeout(t); await p.screenshot({ path: `${O}/${pc ? 'pc' : 'cel'}-${n ? 'n' : 'd'}-0ab${t}.png` }); } await p.waitForTimeout(3500);
  for (const k of pc ? P : C) { await p.evaluate(k => { ira(k); }, k).catch(e => log.push(k + ' ' + e.message)); await p.waitForTimeout(1500); await p.screenshot({ path: `${O}/${pc ? 'pc' : 'cel'}-${n ? 'n' : 'd'}-${k.split(':')[0]}.png` }); }
  if (!pc) for (const k of ['mal', 'inf', 'aj', 'prg']) { await p.evaluate(k => { ira(k); }, k); await p.waitForTimeout(1300); for (const y of [1, 2, 3]) { await p.evaluate(y => { const l = [...document.querySelectorAll('.pt,.cen,.arr_s,main *')].filter(e => e.scrollHeight > e.clientHeight + 60 && e.clientHeight > 300 && /auto|scroll/.test(getComputedStyle(e).overflowY)); const e = l.at(-1); if (e) e.scrollTop = y * 620; }, y); await p.waitForTimeout(500); await p.screenshot({ path: `${O}/cel-${n ? 'n' : 'd'}-${k}${y}.png` }); } }
  if (!pc) { await p.evaluate(() => { ira('mal'); app.menu && 0; }); await p.waitForTimeout(900); await p.evaluate(() => { document.querySelector('.plz [aria-label]:last-child, .plz .bt:last-child')?.click(); }); await p.waitForTimeout(700); await p.screenshot({ path: `${O}/cel-${n ? 'n' : 'd'}-menu.png` }); }
  await c.close();
})); await b.close(); fs.writeFileSync(O + '/log.txt', log.join('\n')); process.exit(0);
