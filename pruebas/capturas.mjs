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
    await foto('04-conexiones'); if (d === 'cel') nota(await p.evaluate(() => { const r = document.querySelector('.ad-hoja-in').getBoundingClientRect(); return Math.abs(innerHeight - r.bottom) < 2 && r.width === innerWidth; }), `${n}: las conexiones son una hoja pegada abajo`); await p.keyboard.press('Escape'); await espera(p, 500);
  });
  await paso('mapi', async () => { // la carrera en pequeño, la leyenda que filtra y «···»
    await p.evaluate(() => scrollTo(0, 0)); nota(await p.locator('.ad-mapi button').count() === 10 && await p.locator('.ad-mapi i.ap').count() === 12, `${n}: el mapa trae los 10 semestres y las 12 aprobadas`);
    await p.locator('.ad-mapi button').nth(7).click(); await espera(p, 1200); nota(await p.evaluate(() => { const c = document.querySelector('.semestre-col[data-sem="8"]').getBoundingClientRect(), g = document.getElementById('grid'); return c.left < innerWidth - 40 && g.scrollLeft > 0 || g.scrollWidth <= g.clientWidth; }), `${n}: tocar un semestre lleva a él`); await p.evaluate(() => { document.getElementById('grid').scrollLeft = 0; scrollTo(0, 0); }); await espera(p, 500);
    const it = p.locator('#malla-view .leyenda-item').nth(1); await it.click(); await espera(p, 500); await foto('05-filtro'); nota(await p.evaluate(() => +getComputedStyle(document.querySelector('.materia[data-id="AL"]')).opacity < .5 && +getComputedStyle(document.querySelector('.materia.status-locked-partial')).opacity === 1), `${n}: la leyenda filtra por estado`); await it.click(); nota(await p.waitForFunction(() => !document.getElementById('grid').dataset.f && +getComputedStyle(document.querySelector('.materia[data-id="AL"]')).opacity === 1, null, { timeout: 3000 }).then(() => true, () => false), `${n}: otro toque quita el filtro`);
    await p.locator('.ad-mas').click(); await espera(p, 400); await foto('05-mas'); nota(await p.locator('#materia-menu [data-m]').count() === 3, `${n}: «···» trae reiniciar, conexiones y recorrido`); await p.keyboard.press('Escape'); await espera(p, 300);
  });
  await paso('05-menu', async () => { await p.evaluate(() => scrollTo(0, 0)); await p.locator('.materia[data-id="ED"] .dots-btn').click(); await espera(p, 500); await foto('05-menu'); await p.keyboard.press('Escape'); await espera(p, 300); });
  let i = 6; for (const t of ['calc', 'agrupaciones', 'libre', 'horario', 'info']) { await p.evaluate(x => { scrollTo(0, 0); switchTab(x); }, t); await espera(p, t === 'libre' ? 6000 : 1000); await foto(`${String(i++).padStart(2, '0')}-${t}`); }
  nota(await p.evaluate(() => { const r = document.querySelector('#agrupaciones-container .ad-av span'); return r && /^16 \/ 23 CR$/.test(r.textContent) && document.querySelectorAll('#agrupaciones-container tr.ya').length >= 8; }), `${n}: Programa dice cuánto llevas y marca lo aprobado`);
  await paso('15-cupos', async () => { // en celular, los cupos salen en una hoja que sube y se baja con el dedo; en computador, en su ventana
    await p.evaluate(() => { switchTab('libre'); scrollTo(0, 0); }); await espera(p, 500); await foto('08-libre-cupos');
    nota(await p.locator('#libre-body .lib-cup').count() > 0 || await p.locator('#libre-body tr').count() === 0, `${n}: la lista de Libre trae la columna de cupos`);
    // Con grupos de ejemplo, para no depender de que el SIA conteste
    await p.evaluate(() => { siaCache['1000005'] = { ts: Date.now(), data: { asignatura: { creditos: 4 }, tiposClase: [{ nombre: 'TEÓRICA', grupos: Array.from({ length: 9 }, (_, i) => ({ grupo: String(i + 1), jornada: 'Diurno', cuposDisponibles: i, profesores: ['Profe De Ejemplo'], horarios: [{ dia: 'LUNES', inicio: '07:00', fin: '09:00', ubicaciones: [{ codigo: '401-304' }] }] })) }], resumen: { grupos: 9, gruposConCupo: 8, cuposDisponibles: 36 } } }; switchTab('agrupaciones'); openCuposModal('1000005'); });
    await espera(p, 120); await foto('15-cupos-subiendo'); await espera(p, 900); await foto('15-cupos');
    const h = () => p.evaluate(() => { const m = document.getElementById('cupos-modal'), r = m.querySelector('.modal-content').getBoundingClientRect(); return { on: m.classList.contains('active'), hoja: m.classList.contains('hoja'), pie: Math.round(innerHeight - r.bottom), ancho: r.width / innerWidth, y: r.top }; });
    const q = await h(); nota(q.on && (d === 'cel' ? q.hoja && Math.abs(q.pie) < 2 && q.ancho > .99 && q.y > 20 : !q.hoja && q.y > 20), `${n}: cupos ${d === 'cel' ? 'pegados abajo, de borde a borde' : 'en su ventana'} ${JSON.stringify(q)}`);
    if (d === 'cel') {
      const t = await ctx.newCDPSession(p), dedo = async (y0, y1, k) => { await t.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 190, y: y0 }] }); for (let i = 1; i <= k; i++) { await t.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 190, y: y0 + (y1 - y0) * i / k }] }); await espera(p, 25); } await espera(p, 120); };
      const suelta = () => t.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await dedo(q.y + 40, q.y + 110, 6); await foto('15-cupos-arrastre'); await suelta(); await espera(p, 600); nota((await h()).on, `${n}: un tirón corto no cierra los cupos`);
      await dedo(500, 250, 6); await suelta(); await espera(p, 500); nota(await p.evaluate(() => document.querySelector('#cupos-modal .modal-content').scrollTop) > 60, `${n}: la hoja se desplaza por dentro`);
      await dedo(q.y + 40, q.y + 420, 8); await suelta(); await espera(p, 600); nota(!(await h()).on, `${n}: bajando la hoja se cierra`);
    } else {   // van al lado: la página se angosta, no se tapa y sigue viva
      const l = await p.evaluate(() => { const r = document.querySelector('#cupos-modal .modal-content').getBoundingClientRect(), v = document.querySelector('.view-section.active').getBoundingClientRect(); return { tapa: Math.round(v.right - r.left), pie: innerHeight - r.bottom, alto: r.height }; }); nota(l.tapa <= 0 && l.alto > 700, `${n}: los cupos van al lado sin tapar ${JSON.stringify(l)}`);
      await p.locator('#agrupaciones-container tr').nth(2).hover(); await p.evaluate(() => switchTab('malla')); await espera(p, 600); nota(!(await h()).on && !await p.evaluate(() => document.documentElement.classList.contains('lado')), `${n}: al cambiar de pestaña se cierra lo de al lado`);
      await p.evaluate(() => { scrollTo(0, 0); openCuposModal('1000005'); }); await espera(p, 900); await foto('16-malla-cupos'); const w0 = await p.evaluate(() => document.querySelector('#cupos-modal .modal-content').offsetWidth); await p.mouse.move(1440 - w0 - 21, 450); await p.mouse.down(); await p.mouse.move(1440 - w0 - 121, 450, { steps: 5 }); await p.mouse.up(); await espera(p, 400);
      nota(await p.evaluate(() => document.querySelector('#cupos-modal .modal-content').offsetWidth) > w0 + 80, `${n}: el borde se arrastra`); await p.locator('#ad-div').dblclick(); await espera(p, 300); nota(await p.evaluate(() => document.querySelector('#cupos-modal .modal-content').offsetWidth) === w0, `${n}: doble clic lo devuelve`);
      await p.locator('.materia[data-id="CVV"]').click({ position: { x: 60, y: 60 } }); await espera(p, 900); nota((await h()).on && await p.evaluate(() => getCombinedState('CVV')) === 'approved', `${n}: con los cupos al lado la malla sigue viva`); await p.evaluate(() => quickSet('CVV', 'pending')); await p.keyboard.press('Escape'); await espera(p, 500); nota(!(await h()).on, `${n}: Escape cierra lo de al lado`); }
  });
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
