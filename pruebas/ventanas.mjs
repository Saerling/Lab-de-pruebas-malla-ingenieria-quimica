// Lo que se abre y lo que avisa (v23): pantallas completas que nacen de lo que tocas, preguntas en un menú y píldora con Deshacer.
// Uso: node pruebas/ventanas.mjs <carpeta>
import { chromium } from 'playwright-core';
import fs from 'fs';
const dir = process.argv[2], url = 'https://saerling.github.io/Lab-de-pruebas-malla-ingenieria-quimica/', log = [], fallas = [], src = fs.readFileSync('pruebas/capturas.mjs', 'utf8');
fs.mkdirSync(dir, { recursive: true });
const nota = (ok, t) => { log.push((ok ? 'ok    ' : 'FALLA ') + t); if (!ok) fallas.push(t); };
const AVANCE = { mallas_recorrido: '1', ...eval('(' + src.match(/const AVANCE = (\{[\s\S]*?\n\});/)[1] + ')') };
const b = await chromium.launch({ channel: 'chrome' }), disp = { pc: { viewport: { width: 1440, height: 900 } }, cel: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
await Promise.all(Object.entries(disp).flatMap(([d, opt]) => ['dark', 'light'].map(async tema => {
  const n = `${d}-${tema === 'dark' ? 'noche' : 'dia'}`, cel = d === 'cel', ctx = await b.newContext({ ...opt, locale: 'es-CO', timezoneId: 'America/Bogota' });
  await ctx.route(/googletagmanager|google-analytics/, r => r.abort()); await ctx.route(/proxy-sia/, r => /resenas/.test(r.request().url()) ? r.fulfill({ json: { resumen: { n: 0 }, resenas: [] }, headers: { 'access-control-allow-origin': '*' } }) : r.abort());
  await ctx.route(url + '**', r => { const x = r.request().url().match(/\/fuentes\/([\w-]+\.woff2)$/); return x ? r.fulfill({ path: 'fuentes/' + x[1], contentType: 'font/woff2' }) : r.fulfill({ path: 'index.html', contentType: 'text/html; charset=utf-8' }); });
  const p = await ctx.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => nota(false, `${n}: error de la página: ${e.message}`)); p.on('dialog', x => { nota(false, `${n}: salió una ventana del navegador: ${x.message()}`); x.dismiss(); });
  const w = ms => p.waitForTimeout(ms), foto = async t => { const x = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (x > 1) nota(false, `${n}-${t}: se sale ${x}px`); await p.screenshot({ path: `${dir}/${n}-${t}.png` }); };
  const paso = async (t, f) => { try { await f(); } catch (e) { nota(false, `${n}-${t}: ${String(e.message).split('\n')[0]}`); await p.screenshot({ path: `${dir}/${n}-v-error-${t}.png` }); } };
  await p.addInitScript(([t, a]) => { if (sessionStorage.getItem('pr')) return; sessionStorage.setItem('pr', '1'); localStorage.setItem('theme_iq', t); sessionStorage.setItem('mallas_abierta', '1'); for (const k in a) localStorage.setItem(k, a[k]); }, [tema, AVANCE]); await p.goto(url); await w(2200);
  const activa = id => p.evaluate(i => document.getElementById(i).classList.contains('active'), id);
  const V = { 'coffee-modal': ['cafe', () => openCoffeeModal()], 'nv-modal': ['novedades', () => openNovedades()], 'fb-modal': ['comentarios', () => openFeedback()], 'cmp-modal': ['comparar', () => { switchTab('horario'); horToggleComparar(); }], 'grado-modal': ['grado', () => openGrado()], 'resenas-modal': ['resenas', () => openResenas('Profe De Ejemplo', '1000005')], 'libre-pick-modal': ['librepick', () => libPickAbrir('L1')] };
  for (const [id, [t, f]] of Object.entries(V)) await paso(t, async () => {
    await p.mouse.move(cel ? 195 : 700, 500); await p.evaluate(f); if (t === 'librepick' && !await activa(id)) { log.push(`      ${n}: librepick se prueba desde el menú`); return; }
    await w(140); if (t === 'cafe') await foto('v-cafe-140'); await w(1000); await foto('v-' + t);
    const r = await p.evaluate(i => { const m = document.getElementById(i), c = m.querySelector('.modal-content, .nv-card').getBoundingClientRect(), s = getComputedStyle(m); return { on: m.classList.contains('active'), pag: m.classList.contains('pag'), x: c.left, w: c.width, h: c.height, lado: m.classList.contains('al-lado'), clip: s.clipPath, op: s.opacity }; }, id);
    nota(r.on && (cel ? r.pag && r.w >= 389 && r.h >= 843 && /inset\(0/.test(r.clip) && r.op === '1' : r.lado && !r.pag && r.x > 900), `${n}: ${t} ${cel ? 'llena la pantalla' : 'se abre al lado'} ${JSON.stringify(r)}`);
    if (cel) await p.locator(`#${id} .pag-cab button`).click(); else await p.keyboard.press('Escape'); await w(650); nota(!await activa(id) && await p.evaluate(i => getComputedStyle(document.getElementById(i)).display, id) === 'none', `${n}: ${t} se cierra`);
    if (t === 'comentarios' || t === 'grado') { await p.evaluate(f); await w(700); await p.evaluate(i => { const e = [...document.querySelectorAll('#' + i + ' *'), document.querySelector('#' + i + ' .modal-content')].find(e => e && e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)); if (e) e.scrollTop = 600; }, id); await w(400); await foto(`v-${t}2`); await p.keyboard.press('Escape'); await w(600); nota(!await activa(id), `${n}: Escape cierra ${t}`); }
  });
  const pil = () => p.evaluate(() => { const e = document.getElementById('ad-pil'); return e ? e.textContent : ''; });
  await paso('vaciar', async () => {
    await p.evaluate(() => { switchTab('horario'); scrollTo(0, 0); }); await w(800); const antes = await p.evaluate(() => localStorage.getItem('horario_iq_v1')); const q = p.locator('#horario-view button', { hasText: 'Vaciar' }).first(); await q.scrollIntoViewIfNeeded(); await q.click(); await w(450); await foto('v-pregunta');
    nota(/¿Vaciar el plan A\?/.test(await p.locator('#materia-menu').textContent()), `${n}: pregunta en un menú`); await p.locator('#materia-menu .mal').click(); await w(300); await foto('v-pil-haz'); await w(600); await foto('v-pil'); nota(/Plan A vacío.*Deshacer/.test(await pil()) && await p.evaluate(() => horario.length) === 0, `${n}: se vacía y avisa: ${await pil()}`);
    await p.locator('#ad-pil button').click(); await w(300); nota(await p.evaluate(() => localStorage.getItem('horario_iq_v1')) === antes, `${n}: Deshacer devuelve el horario`);
    await q.click(); await w(300); await p.keyboard.press('Escape'); await w(300); nota(!await p.locator('#materia-menu').count() && await p.evaluate(() => horario.length) === 2, `${n}: Escape no vacía nada`);
  });
  await paso('notas', async () => {
    await p.evaluate(() => { switchTab('calc'); }); await w(800); const s = await p.evaluate(() => JSON.stringify(semestres)); await p.locator('#semestres-container .sem-title button').first().click(); await w(400); await p.locator('#materia-menu .mal').click(); await w(900); nota(await p.evaluate(() => semestres.length) === 1, `${n}: quita el semestre`); await p.locator('#ad-pil button').click(); await w(300); nota(await p.evaluate(() => JSON.stringify(semestres)) === s, `${n}: Deshacer devuelve el semestre`);
    await p.evaluate(() => deleteMateria(semestres[0].id, 0)); await w(800); nota(/quitada/.test(await pil()), `${n}: quitar una fila avisa: ${await pil()}`); await p.evaluate(() => mallasDeshacer()); await w(200); nota(await p.evaluate(() => JSON.stringify(semestres)) === s, `${n}: Deshacer devuelve la fila`);
  });
  await paso('malla', async () => {
    await p.evaluate(() => { switchTab('malla'); scrollTo(0, 0); }); await w(900); const v = await p.evaluate(() => JSON.stringify(visualState)); await p.evaluate(() => quickSet('CVV', 'approved')); await w(700); await foto('v-aprobada'); nota(/Aprobada/.test(await pil()), `${n}: aprobar avisa: ${await pil()}`); await p.evaluate(() => quickSet('CVV', 'pending')); await w(200);
    const bl = await p.evaluate(() => document.querySelector('.materia.status-locked-partial, .materia.status-locked-total').dataset.id); await p.evaluate(i => handleCardClick(null, i, '', ''), bl); await w(160); nota(await p.locator('.sacude').count() === 1 && /Te falta/.test(await pil()), `${n}: la bloqueada se sacude y dice qué falta: ${await pil()}`); await foto('v-falta');
    await p.evaluate(() => handleCardClick(null, 'CD', '', 'approved')); await w(200); nota(/nota, 4,1/.test(await pil()), `${n}: la que tiene nota lo dice: ${await pil()}`);
    await p.evaluate(() => resetMalla()); await w(400); await p.locator('#materia-menu .mal').click(); await w(300); nota(await p.evaluate(() => JSON.stringify(visualState)) === '{}', `${n}: reinicia la malla`); await p.evaluate(() => mallasDeshacer()); await w(300); nota(await p.evaluate(() => JSON.stringify(visualState)) === v, `${n}: Deshacer devuelve las marcas`);
  });
  await ctx.close();
}))); await b.close(); fs.appendFileSync(`${dir}/registro.txt`, log.join('\n') + '\n'); console.log(log.join('\n')); console.log(fallas.length ? `\n${fallas.length} fallas` : '\nTodo bien'); process.exit(fallas.length ? 1 : 0);
