// Recorre la página en computador y celular, en Noche y Día, guarda una captura de cada pantalla
// y revisa errores, desbordes de ancho y que el avance guardado no se pierda.
// Uso: node pruebas/capturas.mjs <carpeta>
// Sirve el index.html local con la dirección publicada del lab, para que el servidor del SIA responda igual que en la real.
import { chromium } from 'playwright-core';
import fs from 'fs';
import extra from './extra.mjs';
const dir = process.argv[2], html = process.argv[3] || 'index.html', url = 'https://saerling.github.io/Lab-de-pruebas-malla-ingenieria-quimica/';
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
const log = [], fallas = [];
// Guardián: si algo se queda pegado, dice en qué paso y qué estaba corriendo la página, y termina.
const vivos = new Map(); globalThis.vigila = async (n, p) => { const c = await p.context().newCDPSession(p); await c.send('Debugger.enable'); vivos.set(n, { c, t: '' }); }; globalThis.enPaso = (n, t) => { if (vivos.has(n)) vivos.get(n).t = t; };
const guardian = setTimeout(async () => {
  console.log(log.join('\n'));
  for (const [n, v] of vivos) { const pila = new Promise(r => { v.c.once('Debugger.paused', e => r(e.callFrames.map(f => `${f.functionName || '(anónima)'}:${f.location.lineNumber + 1}`).join(' < '))); setTimeout(() => r('(nada corriendo)'), 3000); }); v.c.send('Debugger.pause').catch(() => {}); console.log(`PEGADO ${n} en ${v.t}: ${await pila}`); console.log('   ', JSON.stringify(await Promise.race([v.c.send('Runtime.evaluate', { expression: "[document.visibilityState, document.documentElement.dataset.theme, !!document.querySelector(':active-view-transition'), document.getAnimations().length].join()", returnByValue: true }).then(r => r.result.value, e => String(e).slice(0, 90)), new Promise(r => setTimeout(() => r('no responde'), 2000))]))); }
  fs.writeFileSync(`${dir}/registro.txt`, log.join('\n') + '\nFALLA la prueba se quedó pegada\n'); process.exit(1);
}, 95000);
const nota = (ok, t) => { log.push((ok ? 'ok    ' : 'FALLA ') + t); if (!ok) fallas.push(t); };
// Avance de prueba: el mismo formato que ya tiene guardado quien usa la página
const AVANCE = {
  mallas_programa: 'quimica', malla_iq_novedades_visto: '5.0',
  malla_iq_visual_v7: JSON.stringify({ PQ: 'approved', LTB: 'approved', OHI: 'approved', PAQ: 'approved', AL: 'approved', CI: 'approved', FM: 'failed', LPAQ: 'approved', BIO: 'approved', L1: 'approved' }),
  calc_iq_history_v7: JSON.stringify([{ id: 1, materias: [{ materiaId: 'CD', nombre: 'Cálculo Diferencial', nota: 4.1, creds: 4 }, { materiaId: 'IIQ', nombre: 'Intro. Ing. Química', nota: 4.6, creds: 3 }] }, { id: 2, materias: [{ materiaId: 'ED', nombre: 'Ecuaciones Diferenciales', nota: 3.8, creds: 4 }] }]),
  horario_iq_v1: JSON.stringify([
    { key: 'a', codigo: '2015714', nombre: 'Fluidos', grupo: '1', slots: [{ d: 'MAR', s: 420, e: 540, salon: '453-201' }, { d: 'JUE', s: 420, e: 540, salon: '453-201' }] },
    { key: 'b', codigo: '1000017', nombre: 'Fundamentos de electricidad y magnetismo', grupo: '4', slots: [{ d: 'LUN', s: 660, e: 780, salon: '404-105' }, { d: 'MIE', s: 660, e: 780, salon: '404-105' }] }])
};
const disp = { pc: { viewport: { width: 1440, height: 900 } }, cel: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
const espera = (p, ms) => p.waitForTimeout(ms);
await Promise.all(Object.entries(disp).flatMap(([d, opt]) => ['dark', 'light'].map(async tema => {   // las cuatro combinaciones a la vez
  const n = `${d}-${tema === 'dark' ? 'noche' : 'dia'}`;
  const ctx = await b.newContext({ ...opt, locale: 'es-CO', timezoneId: 'America/Bogota' });
  await ctx.route(/googletagmanager|google-analytics/, r => r.abort());
  await ctx.route(url + '**', r => { const x = r.request().url().match(/\/fuentes\/([\w-]+\.woff2)$/); return x ? r.fulfill({ path: 'fuentes/' + x[1], contentType: 'font/woff2' }) : r.fulfill({ path: html, contentType: 'text/html; charset=utf-8' }); });
  const p = await ctx.newPage(); p.setDefaultTimeout(6000); await vigila(n, p);
  p.on('pageerror', e => nota(false, `${n}: error de la página: ${e.message} ${(e.stack || '').split('\n')[1] || ''}`));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text())) nota(false, `${n}: consola: ${m.text().slice(0, 200)}`); });
  const foto = async t => { enPaso(n, t); const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 1) nota(false, `${n}-${t}: se sale ${w}px de ancho`); await p.screenshot({ path: `${dir}/${n}-${t}.png` }); };
  const paso = async (t, f) => { enPaso(n, t); try { await f(); } catch (e) { nota(false, `${n}-${t}: ${String(e.message).split('\n')[0]}`); } };
  await p.addInitScript(t => { if (!localStorage.getItem('theme_iq')) localStorage.setItem('theme_iq', t); sessionStorage.setItem('mallas_abierta', '1'); }, tema); await p.goto(url); await espera(p, 1800);
  await foto('01-portada');
  await p.evaluate(a => { for (const k in a) localStorage.setItem(k, a[k]); }, AVANCE);
  await p.goto(url); await espera(p, 2600);
  await foto('02-malla');
  await p.evaluate(() => scrollTo(0, document.querySelector('#grid').getBoundingClientRect().top + scrollY - 90)); await espera(p, 700); await foto('03-malla-abajo');
  await paso('04-conexiones', async () => { // mantener presionado / ver requisitos
    const c = p.locator('.materia[data-id="ED"]'); await c.scrollIntoViewIfNeeded(); await espera(p, 400);
    if (await p.evaluate(() => typeof window.andenHoja === 'function')) {
      const r = await c.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await espera(p, 700); await p.mouse.up();
      await espera(p, 1500); nota(await p.locator('#ad-hoja.on').count() === 1, `${n}: mantener presionado abre la tarjeta`);
      nota(await p.evaluate(() => getCombinedState('ED')) === 'approved' && !await p.locator('#status-modal.active').count(), `${n}: mantener presionado no cambia la materia`);
    } else { await p.evaluate(() => pinFocus('ED')); await espera(p, 1200); }
    await foto('04-conexiones'); await p.keyboard.press('Escape'); await espera(p, 500);
  });
  await paso('05-menu', async () => { await p.evaluate(() => scrollTo(0, 0)); await p.locator('.materia[data-id="ED"] .dots-btn').click(); await espera(p, 500); await foto('05-menu'); await p.keyboard.press('Escape'); await espera(p, 300); });
  let i = 6; for (const t of ['calc', 'agrupaciones', 'libre', 'horario', 'info']) { await p.evaluate(x => { scrollTo(0, 0); switchTab(x); }, t); await espera(p, t === 'libre' ? 6000 : 1000); await foto(`${String(i++).padStart(2, '0')}-${t}`); }
  await p.evaluate(() => scrollTo(0, 900)); await espera(p, 600); await foto('11-info-abajo');
  await p.evaluate(() => { scrollTo(0, 0); switchTab('malla'); fxOpen(); }); await espera(p, 900); await foto('12-personalizar'); await p.evaluate(() => fxClose()); await espera(p, 400);
  await paso('13-ajustes', async () => { if (await p.locator('#ad-gear').count()) { await p.locator('#ad-gear').click(); await espera(p, 900); await foto('13-ajustes'); await p.keyboard.press('Escape'); await espera(p, 500); nota(!await p.locator('#ad-ajustes.on').count(), `${n}: Ajustes se cierra con Escape`); } });
  await paso('aprobar', async () => { // tocar = aprobar, tocar otra vez = quitar
    await p.evaluate(() => scrollTo(0, 0)); const c = p.locator('.materia[data-id="CVV"]'); await c.scrollIntoViewIfNeeded(); await espera(p, 300);
    await c.click({ position: { x: 60, y: 24 } }); await espera(p, 220); await foto('14-aprobar'); await espera(p, 900);
    nota(await p.evaluate(() => getCombinedState('CVV')) === 'approved', `${n}: tocar aprueba`);
    await p.locator('.materia[data-id="CVV"]').click({ position: { x: 60, y: 24 } }); await espera(p, 900); nota(!await p.evaluate(() => getCombinedState('CVV')), `${n}: tocar otra vez desmarca`);
  });
  const malo = await p.evaluate(a => Object.keys(a).filter(k => { const x = localStorage.getItem(k); if (x === a[k]) return false; try { return JSON.stringify(JSON.parse(x)) !== JSON.stringify(JSON.parse(a[k])); } catch (e) { return true; } }), AVANCE);
  nota(!malo.length, `${n}: el avance guardado sigue igual ${malo.join(', ')}`);
  await ctx.close();
})).concat(html !== 'index.html' ? [] : Object.entries(disp).flatMap(([d, opt]) => ['dark', 'light'].map(tema => extra({ b, opt, n: `${d}-${tema === 'dark' ? 'noche' : 'dia'}`, tema, nota, espera, url, dir, AVANCE })))));
clearTimeout(guardian); await b.close();
fs.writeFileSync(`${dir}/registro.txt`, log.join('\n') + '\n');
console.log(log.join('\n')); console.log(fallas.length ? `\n${fallas.length} fallas` : '\nTodo bien');
