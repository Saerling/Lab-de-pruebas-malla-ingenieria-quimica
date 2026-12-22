// Casos aparte de la capa nueva: primera visita, recorrido, Nord, Automático, próxima clase y doble titulación.
export default async function ({ b, opt, n, tema, nota, espera, url, dir, AVANCE }) {
  const paso = async (t, f) => { try { await f(); } catch (e) { nota(false, `${n}-${t}: ${String(e.message).split('\n').slice(0, 9).join(' | ').slice(0, 500)}`); } };
  const contexto = async () => { const c = await b.newContext({ ...opt, locale: 'es-CO', timezoneId: 'America/Bogota' }); await c.route(/googletagmanager|google-analytics/, r => r.abort()); await c.route(url + '**', r => r.fulfill({ path: 'index.html', contentType: 'text/html; charset=utf-8' })); return c; };
  const primera = primeraVisita();
  const ctx = await contexto(), p = await ctx.newPage(); p.setDefaultTimeout(6000);
  p.on('pageerror', e => nota(false, `${n}: error: ${e.message}`));
  const foto = async t => { const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 1) nota(false, `${n}-${t}: se sale ${w}px`); await p.screenshot({ path: `${dir}/${n}-${t}.png` }); };
  await p.addInitScript(a => { for (const k in a) if (!localStorage.getItem(k)) localStorage.setItem(k, a[k]); }, { ...AVANCE, theme_iq: tema, malla_iq_fb_tip: '1' });
  await p.goto(url); await espera(p, 2200);
  await paso('nord', async () => {
    await p.evaluate(() => fxPaleta('Nord')); await espera(p, 500); await p.evaluate(() => scrollTo(0, 0)); await foto('20-nord');
    nota(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()) !== '#000', `${n}: Nord cambia el fondo`); await p.evaluate(() => fxPaleta('Blanco y negro'));
  });
  await paso('color', async () => { await p.evaluate(() => fxPaleta('Esmeralda')); await espera(p, 400); await foto('21-esmeralda'); await p.evaluate(() => fxPaleta('Blanco y negro')); });
  await paso('hoja', async () => { // recorrer las conexiones y aprobar desde la tarjeta
    await p.evaluate(() => andenHoja('CD')); await espera(p, 900); await foto('22-hoja-muchas');
    await p.locator('#ad-hoja .ad-mini[data-id="PE"]').click(); await espera(p, 500); nota((await p.locator('#ad-hoja h2').textContent()) === 'Probabilidad y Est.', `${n}: tocar otra materia en la tarjeta la abre`);
    await p.locator('#ad-hoja [data-a="aprobar"]').click(); await espera(p, 900); nota(await p.evaluate(() => getCombinedState('PE')) === 'approved' && !await p.locator('#ad-hoja.on').count(), `${n}: aprobar desde la tarjeta`);
    await p.evaluate(() => quickSet('PE', 'pending')); await p.evaluate(() => andenHoja('TG')); await espera(p, 800); await foto('23-hoja-creditos'); await p.keyboard.press('Escape'); await espera(p, 400);
  });
  await paso('auto', async () => {
    await p.locator('#ad-gear').click(); await espera(p, 600); await p.locator('#ad-modo [data-m="auto"]').click(); await espera(p, 900);
    await p.emulateMedia({ colorScheme: 'dark' }); await espera(p, 900); const a = await p.evaluate(() => document.documentElement.dataset.theme);
    await p.emulateMedia({ colorScheme: 'light' }); await espera(p, 900); const b = await p.evaluate(() => document.documentElement.dataset.theme);
    nota(a === 'dark' && b === 'light', `${n}: Automático sigue al sistema (${a}, ${b})`); await p.keyboard.press('Escape'); await espera(p, 400);
  });
  await paso('ventanas', async () => {
    await p.evaluate(() => openFeedback()); await espera(p, 700); await foto('24-comentarios'); await p.evaluate(() => closeFeedback()); await espera(p, 500);
    await p.evaluate(() => { switchTab('malla'); fxCmd(true); }); await p.evaluate(() => document.getElementById('ad-lupa').click()); await espera(p, 500); await foto('25-buscar'); await p.evaluate(() => fxCmd(false));
    await p.evaluate(() => openCuposModal('2015714')); await espera(p, 5000); await foto('26-cupos'); await p.evaluate(() => closeCuposModal()); await espera(p, 400);
    await p.evaluate(() => MallaPlan.toggle()); await espera(p, 800); await p.evaluate(() => scrollTo(0, 420)); await espera(p, 300); await foto('27-planificar'); await p.evaluate(() => { MallaPlan.toggle(); scrollTo(0, 0); });
  });
  await ctx.close(); await primera;
  // Primera visita, en un navegador limpio
  async function primeraVisita() {
  const c2 = await contexto(), q = await c2.newPage(); q.setDefaultTimeout(6000); q.on('pageerror', e => nota(false, `${n}: primera visita: ${e.message}`));
  await paso('primera', async () => {
    await q.goto(url); await q.evaluate(t => localStorage.setItem('theme_iq', t), tema); await q.reload(); await espera(q, 1500); nota(await q.evaluate(() => document.documentElement.classList.contains('landing')), `${n}: la portada sigue ahí si no eliges carrera`);
    await q.screenshot({ path: `${dir}/${n}-30-portada.png` }); await q.locator('.ld-card[data-k="sistemas"]').click(); await espera(q, 4500);
    nota(await q.evaluate(() => document.documentElement.classList.contains('ad-recorrido')) && !await q.locator('.modal-overlay.active').count(), `${n}: la primera visita abre el recorrido y no las novedades`);
    for (let i = 1; i <= 6; i++) { await espera(q, 650); await q.screenshot({ path: `${dir}/${n}-3${i}-paso${i}.png` }); await q.locator('[data-p="sigue"]').click(); }
    await espera(q, 500); nota(!await q.evaluate(() => document.documentElement.classList.contains('ad-recorrido')), `${n}: el recorrido termina`);
    await q.reload(); await espera(q, 2500); nota(!await q.evaluate(() => document.documentElement.classList.contains('ad-recorrido')), `${n}: el recorrido no se repite`); await q.screenshot({ path: `${dir}/${n}-37-sistemas.png` });
    await q.evaluate(() => { localStorage.setItem('mallas_doble', JSON.stringify({ p: 'quimica', s: 'sistemas' })); localStorage.setItem('mallas_programa', 'quimica'); });
    await q.clock.install({ time: new Date('2027-02-10T06:20:00-05:00') }); await q.goto(url); await q.clock.runFor(1000); await q.evaluate(() => localStorage.setItem('horario_iq_v1', JSON.stringify([{ key: 'b', codigo: '1000017', nombre: 'Fundamentos de electricidad y magnetismo', grupo: '4', slots: [{ d: 'MIE', s: 660, e: 780, salon: '404-105' }] }])));
    await q.goto(url); await q.clock.runFor(3000); await espera(q, 800); nota(await q.locator('#ad-clase.on').count() === 1, `${n}: en semestre muestra la próxima clase`);
    const w = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth); nota(w <= 1, `${n}: doble titulación cabe en el ancho (${w})`); await q.screenshot({ path: `${dir}/${n}-38-doble.png` });
  });
  await c2.close();
  }
}
