// Casos aparte de la capa nueva: primera visita, recorrido, Nord, Automático, próxima clase y doble titulación.
export default async function ({ b, opt, n, tema, nota, espera, url, dir, AVANCE }) {
  const paso = async (t, f) => { enPaso(n + '-' + (t === 'primera' ? 'primera' : 'extra'), t); try { await f(); } catch (e) { nota(false, `${n}-${t}: ${String(e.message).split('\n').slice(0, 9).join(' | ').slice(0, 500)}`); } };
  const contexto = async () => { const c = await b.newContext({ ...opt, locale: 'es-CO', timezoneId: 'America/Bogota' }); await c.route(/googletagmanager|google-analytics/, r => r.abort()); await c.route(url + '**', r => { const x = r.request().url().match(/\/fuentes\/([\w-]+\.woff2)$/); return x ? r.fulfill({ path: 'fuentes/' + x[1], contentType: 'font/woff2' }) : r.fulfill({ path: 'index.html', contentType: 'text/html; charset=utf-8' }); }); return c; };
  const primera = primeraVisita();
  const ctx = await contexto(), p = await ctx.newPage(); p.setDefaultTimeout(6000); await vigila(n + '-extra', p);
  p.on('pageerror', e => nota(false, `${n}: error: ${e.message}`));
  const foto = async t => { const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 1) nota(false, `${n}-${t}: se sale ${w}px`); await p.screenshot({ path: `${dir}/${n}-${t}.png` }); };
  await p.addInitScript(a => { for (const k in a) if (!localStorage.getItem(k)) localStorage.setItem(k, a[k]); }, { ...AVANCE, theme_iq: tema, malla_iq_fb_tip: '1', mallas_portada: JSON.stringify({ p: '1,7%', c: '3 de 180 créditos' }) });
  await p.goto(url); await espera(p, 1500);
  await paso('portada', async () => { // solo al abrir: se ve, se va deslizando y no vuelve al recargar
    nota(await p.locator('#ad-portada').isVisible(), `${n}: la portada sale al abrir`); await foto('00-portada');
    if (opt.isMobile) { const c = await ctx.newCDPSession(p), q = [195, 600]; await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: q[0], y: q[1] }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: q[0], y: q[1] - 20 }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await espera(p, 700);
      nota(await p.locator('#ad-portada').count() === 1, `${n}: un arrastre corto no quita la portada`); }
    const { width: w, height: h } = p.viewportSize(); await p.mouse.move(w / 2, h * .8); await p.mouse.down(); await p.mouse.move(w / 2, h * .55, { steps: 6 }); await foto('00-portada-subiendo'); await p.mouse.move(w / 2, h * .3, { steps: 6 }); await p.mouse.up(); await espera(p, 900); for (let i = 0; i < 12 && await p.locator('#ad-portada').count(); i++) await espera(p, 200);   // el computador de pruebas a veces va atrasado
    nota(!await p.locator('#ad-portada').count() && await p.evaluate(() => getComputedStyle(document.body).overflowY !== 'hidden'), `${n}: deslizando empieza la malla`);
    nota(!await p.evaluate(() => document.querySelectorAll('[inert]').length), `${n}: al entrar, todo vuelve a responder al teclado`);
    await p.reload(); await espera(p, 900); nota(!await p.locator('#ad-portada').count(), `${n}: la portada no se repite al recargar`);
  });
  await p.goto(url); await espera(p, 2200);
  await paso('nord', async () => {
    await p.evaluate(() => fxPaleta('Nord')); await espera(p, 500); await p.evaluate(() => scrollTo(0, 0)); await foto('20-nord');
    nota(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()) !== '#000', `${n}: Nord cambia el fondo`); await p.evaluate(() => fxPaleta('Luz verde'));
  });
  await paso('color', async () => { await p.evaluate(() => fxPaleta('Esmeralda')); await espera(p, 400); await foto('21-esmeralda'); await p.evaluate(() => fxPaleta('Luz verde')); });
  await paso('hoja', async () => { // recorrer las conexiones y aprobar desde la tarjeta
    await p.evaluate(() => andenHoja('CD')); await espera(p, 900); await foto('22-hoja-muchas');
    await p.locator('#ad-hoja .ad-mini[data-id="PE"]').click(); await espera(p, 500); nota((await p.locator('#ad-hoja h2').textContent()) === 'Probabilidad y Est.', `${n}: tocar otra materia en la tarjeta la abre`);
    await p.locator('#ad-hoja [data-a="aprobar"]').click(); await espera(p, 900); nota(await p.evaluate(() => getCombinedState('PE')) === 'approved' && !await p.locator('#ad-hoja.on').count(), `${n}: aprobar desde la tarjeta`);
    await p.evaluate(() => quickSet('PE', 'pending')); await p.evaluate(() => andenHoja('TG')); await espera(p, 800); await foto('23-hoja-creditos'); await p.keyboard.press('Escape'); await espera(p, 400);
  });
  await paso('auto', async () => {
    await p.locator('#ad-gear').click(); await espera(p, 600); await p.locator('#ad-modo [data-m="auto"]').click(); enPaso(n + '-extra', 'auto: espera'); await espera(p, 900);
    enPaso(n + '-extra', 'auto: sistema de noche'); await p.emulateMedia({ colorScheme: 'dark' }); enPaso(n + '-extra', 'auto: leer noche'); await espera(p, 900); const a = await p.evaluate(() => document.documentElement.dataset.modo);
    enPaso(n + '-extra', 'auto: sistema de día'); await p.emulateMedia({ colorScheme: 'light' }); enPaso(n + '-extra', 'auto: leer día'); await espera(p, 900); const b = await p.evaluate(() => document.documentElement.dataset.modo);
    nota(a === 'dark' && b === 'light', `${n}: Automático sigue al sistema (${a}, ${b})`); enPaso(n + '-extra', 'auto: Escape'); await p.keyboard.press('Escape'); await espera(p, 400);
    await p.evaluate(t => { localStorage.removeItem('mallas_tema_auto'); localStorage.setItem('theme_iq', t); applyTheme(t); }, tema);   // de vuelta al modo de este caso
  });
  await paso('ventanas', async () => {
    await p.evaluate(() => openFeedback()); await espera(p, 700); await foto('24-comentarios'); await p.evaluate(() => closeFeedback()); await espera(p, 500);
    await p.evaluate(() => { switchTab('malla'); fxCmd(true); }); await p.evaluate(() => document.getElementById('ad-lupa').click()); await espera(p, 500); await foto('25-buscar'); await p.evaluate(() => fxCmd(false));
    await p.evaluate(() => openCuposModal('2015714')); await espera(p, 5000); await foto('26-cupos'); await p.evaluate(() => closeCuposModal()); await espera(p, 400);
    await p.evaluate(() => MallaPlan.toggle()); await espera(p, 800); await p.evaluate(() => scrollTo(0, 420)); await espera(p, 300); await foto('27-planificar'); await p.evaluate(() => { MallaPlan.toggle(); scrollTo(0, 0); });
  });
  await paso('buscar', async () => {
    await p.evaluate(() => { switchTab('malla'); scrollTo(0, 0); }); await p.locator('#ad-lupa').click(); await espera(p, 250); await p.keyboard.type('termodinamica quimica'); await espera(p, 200); await p.keyboard.press('Enter'); await espera(p, 900); await foto('28-ir-a-materia');
    nota(await p.locator('.materia[data-id="TQ"].find').count() === 1 && !await p.locator('#grid.finding').count(), `${n}: buscar lleva a la materia y no apaga la malla`); await espera(p, 2000);
    nota(!await p.locator('.materia.find').count(), `${n}: el resalte de la búsqueda se quita solo`);
  });
  await paso('escape', async () => {
    await p.evaluate(() => scrollTo(0, 0)); await p.locator('#ad-gear').click(); await espera(p, 600); await p.evaluate(() => document.getElementById('ad-lupa').click()); await espera(p, 200); await p.keyboard.press('Escape'); await espera(p, 200);
    nota(await p.locator('#ad-ajustes.on').count() === 1 && !await p.locator('#fx-cmd.on').count(), `${n}: Escape cierra primero la paleta`); await p.keyboard.press('Escape'); await espera(p, 120); await p.locator('#ad-gear').click({ force: true }); await espera(p, 700);
    nota(await p.evaluate(() => { const r = document.querySelector('.ad-panel').getBoundingClientRect(); return r.right <= innerWidth + 1 && r.left < innerWidth - 200; }), `${n}: reabrir Ajustes enseguida funciona`); await p.keyboard.press('Escape'); await espera(p, 400);
  });
  await paso('contraste', async () => { // letra sobre «aprobada» en los dos modos y todos los colores
    const malos = await p.evaluate(() => { const lum = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(x => { x = c.startsWith('color(') ? +x : x / 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, out = [], t0 = document.documentElement.dataset.modo;
      for (const t of ['dark', 'light']) { document.documentElement.dataset.modo = document.documentElement.dataset.theme = t; for (const x of fxPaletas()) { fxPaleta(x[0]); const c = document.querySelector('.materia.approved'); c.style.transition = 'none'; for (const q of ['.m-name', '.m-cred']) { const A = lum(getComputedStyle(c.querySelector(q)).color), B = lum(getComputedStyle(c).backgroundColor), k = (Math.max(A, B) + .05) / (Math.min(A, B) + .05); if (k < 4.5) out.push(`${t} ${x[0]} ${q} ${k.toFixed(1)}`); } } }
      document.documentElement.dataset.modo = document.documentElement.dataset.theme = t0; fxPaleta('Luz verde'); return out; });
    nota(!malos.length, `${n}: aprobada se lee con todos los colores ${malos.join(', ')}`);
  });
  await paso('personalizar', async () => {
    const x = await p.evaluate(() => { fxOpen(); const m = document.getElementById('fx-modal'); m.querySelector('[data-r="scale"]').value = 125; m.querySelector('[data-r="scale"]').dispatchEvent(new Event('input', { bubbles: true })); const a = parseFloat(getComputedStyle(document.querySelector('.materia .m-name')).fontSize); m.querySelector('[data-r="scale"]').value = 100; m.querySelector('[data-r="scale"]').dispatchEvent(new Event('input', { bubbles: true }));
      m.querySelector('[data-k="font"] [data-v="mono"]').click(); const f = getComputedStyle(document.querySelector('.materia .m-name')).fontFamily; m.querySelector('[data-k="font"] [data-v=""]').click();
      document.getElementById('fx-css').value = '.materia { border-width: 5px; } :root { --bg: #123456; }'; m.querySelector('[data-act="css"]').click(); const b = getComputedStyle(document.querySelector('.materia')).borderTopWidth, g = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); document.getElementById('fx-css').value = ''; m.querySelector('[data-act="css"]').click(); fxClose(); return { a, f, b, g }; });
    nota(x.a > 18 && /Mono/.test(x.f) && x.b === '5px' && x.g === '#123456', `${n}: Personalizar manda (tamaño, fuente y CSS propio) ${JSON.stringify(x)}`);
  });
  await paso('impreso', async () => { // el horario en papel: letra oscura sobre blanco
    await p.evaluate(() => switchTab('horario')); await p.emulateMedia({ media: 'print' }); await espera(p, 300); const sale = await p.evaluate(() => [document.querySelectorAll('.hor-block').length > 0 && [...document.querySelectorAll('.hor-block')].every(e => e.offsetHeight > 0), [...document.querySelectorAll('#horario-view input')].every(e => !e.offsetHeight)].join()); nota(sale === 'true,true', `${n}: al imprimir salen las clases y no el buscador (${sale})`); const m = await p.evaluate(() => [...document.querySelectorAll('.hor-dayhead b, .hor-dayhead em, .hor-times div')].filter(e => e.offsetHeight).map(e => getComputedStyle(e).color).filter(c => { const v = c.match(/[\d.]+/g).map(Number), k = c.startsWith('color(') ? 255 : 1; return (v[0] + v[1] + v[2]) * k / 3 > 110; }).length); await p.screenshot({ path: `${dir}/${n}-29-impreso.png` }); await p.emulateMedia({ media: 'screen' }); await p.evaluate(() => switchTab('malla')); nota(!m, `${n}: el horario impreso se lee (${m} textos claros)`);
  });
  await paso('letra', async () => { // toda la letra a la vista, en cada pestaña, contra su fondo y contra el punto más encendido de la luz
    const malos = await p.evaluate(async () => {
      const num = c => { const v = (c.match(/-?[\d.]+(?:e-?\d+)?/g) || [0, 0, 0, 0]).map(Number), k = c.startsWith('color(') ? 1 : 255; return [v[0] / k, v[1] / k, v[2] / k, v.length > 3 ? v[3] : 1]; }, sobre = (x, y) => [0, 1, 2].map(i => x[i] * x[3] + y[i] * (1 - x[3]));
      const lum = v => { const q = v.map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * q[0] + .7152 * q[1] + .0722 * q[2]; }, hex = h => [1, 3, 5].map(i => parseInt(h.trim().slice(i, i + 2), 16) / 255), mez = (x, y, k) => x.map((v, i) => v + (y[i] - v) * k), peor = {}, D = document.documentElement;
      const pausa = ms => new Promise(r => setTimeout(r, ms)), quieta = document.createElement('style'); quieta.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }'; document.head.appendChild(quieta);
      const modo0 = D.dataset.modo; for (const modo of ['dark', 'light']) for (const pal of fxPaletas().map(x => x[0])) { D.dataset.modo = D.dataset.theme = modo; fxPaleta(pal); for (const tab of pal === 'Luz verde' || pal === 'Nord' ? ['malla', 'calc', 'agrupaciones', 'libre', 'horario', 'info'] : ['malla']) { switchTab(tab); await pausa(60);
        const cs = getComputedStyle(D), A = hex(cs.getPropertyValue('--fa')), B = hex(cs.getPropertyValue('--fb')), C = hex(cs.getPropertyValue('--fc')), f = +cs.getPropertyValue('--fz'), P = mez(A, mez(B, C, .8), f);
        for (const e of document.querySelectorAll('header *, .view-section.active *')) { if (![...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) continue; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || e.closest('[hidden],.ad-solo,.ei,svg,.tab-btn.active,[aria-checked="true"]') || e.disabled) continue;
          const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.fontSize === '0px' || s.color === 'rgba(0, 0, 0, 0)') continue; let capas = [], op = 1; for (let x = e; x && x !== D; x = x.parentElement) { const q = getComputedStyle(x); op *= +q.opacity; if (x !== document.body) capas.push(num(q.backgroundColor)); if (q.backgroundImage.includes('webp')) break; } if (op < .5) continue;
          const min = Math.min(...[A, P].map(base => { let b = base; for (const q of capas.slice().reverse()) b = sobre(q, b); const t = num(s.color); t[3] *= op; const L = lum(sobre(t, b)), M = lum(b); return (Math.max(L, M) + .05) / (Math.min(L, M) + .05); }));
          const grande = parseFloat(s.fontSize) >= 24; if (min < (grande ? 3 : 4.45)) { const k = `${modo === 'dark' ? 'noche' : 'día'}/${pal}/${tab}/${(e.className && e.className.baseVal === undefined ? '.' + String(e.className).split(' ')[0] : e.tagName) || e.tagName}`; if (!peor[k] || peor[k][0] > min) peor[k] = [+min.toFixed(2), e.textContent.trim().slice(0, 24)]; } } } }
      quieta.remove(); D.dataset.modo = D.dataset.theme = modo0; fxPaleta('Luz verde'); switchTab('malla'); return Object.entries(peor).sort((x, y) => x[1][0] - y[1][0]).slice(0, 25).map(([k, v]) => `${k} ${v[0]} «${v[1]}»`); });
    nota(!malos.length, `${n}: toda la letra se lee sobre la luz ${malos.join(' · ')}`);
  });
  await paso('auditor2', async () => {
    const g = await p.evaluate(() => { document.getElementById('fx-css').value = '[data-theme="dark"] { --bg: #123456; } [data-theme="light"] { --bg: #123456; }'; const m = document.getElementById('fx-modal'); m.querySelector('[data-act="css"]').click(); const v = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); document.getElementById('fx-css').value = ''; m.querySelector('[data-act="css"]').click(); fxClose(); return v; });
    nota(g === '#123456', `${n}: el CSS propio por tema manda (${g})`); await espera(p, 500);
    await p.evaluate(() => scrollTo(0, 0)); await p.evaluate(() => { document.activeElement.blur(); document.getElementById('ad-lupa').click(); }); await espera(p, 300); await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Escape'); await espera(p, 300);
    nota(!await p.locator('#fx-cmd.on').count(), `${n}: Escape cierra la búsqueda aunque el foco no esté en el campo`);
    await p.locator('#ad-gear').click(); await espera(p, 600); await p.evaluate(() => fxGoMateria({ id: 'TQ' })); await espera(p, 700); nota(!await p.locator('.ad-velo.on').count(), `${n}: ir a una materia cierra Ajustes`); await espera(p, 1700);
  });
  if (opt.isMobile) await paso('dedo', async () => { // pulsación larga con toques de verdad, y el primer toque después
    await p.evaluate(() => { switchTab('malla'); scrollTo(0, document.querySelector('#grid').getBoundingClientRect().top + scrollY - 100); document.querySelector('#grid').scrollLeft = 0; }); await espera(p, 500);
    const r = await p.locator('.materia[data-id="LTB"] .m-name').boundingBox(), cdp = await ctx.newCDPSession(p), pt = { x: r.x + 40, y: r.y + 8 };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] }); await espera(p, 750); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await espera(p, 700);
    nota(await p.locator('#ad-hoja.on').count() === 1, `${n}: la pulsación larga con el dedo abre la tarjeta`); await p.locator('#ad-hoja [data-a="cerrar"]').tap(); await espera(p, 500); nota(!await p.locator('#ad-hoja.on').count(), `${n}: el primer toque después sí cuenta`);
    await p.locator('.materia[data-id="LTB"] .m-cred').tap(); await espera(p, 700); nota(await p.evaluate(() => getCombinedState('LTB')) !== 'approved' && !await p.locator('#grid.has-focus').count(), `${n}: tocar con el dedo desmarca y no apaga la malla`); await p.evaluate(() => quickSet('LTB', 'approved'));
  });
  await paso('anchos', async () => {
    for (const w of opt.isMobile ? [320, 360] : [768, 1024, 1280]) { await p.setViewportSize({ width: w, height: 800 }); await p.evaluate(() => { switchTab('malla'); scrollTo(0, 0); }); await espera(p, 500); await foto(`40-ancho-${w}`); }
  });
  await ctx.close(); await primera;
  // Primera visita, en un navegador limpio
  async function primeraVisita() {
  const c2 = await contexto(), q = await c2.newPage(); q.setDefaultTimeout(6000); await vigila(n + '-primera', q); q.on('pageerror', e => nota(false, `${n}: primera visita: ${e.message}`));
  await paso('primera', async () => {
    await q.goto(url); await q.evaluate(t => localStorage.setItem('theme_iq', t), tema); await q.reload(); await espera(q, 1500); nota(await q.evaluate(() => document.documentElement.classList.contains('landing')), `${n}: la portada sigue ahí si no eliges carrera`);
    await q.screenshot({ path: `${dir}/${n}-30-portada.png` }); await q.locator('.ld-card[data-k="sistemas"]').click(); await espera(q, 4500);
    nota(await q.evaluate(() => document.documentElement.classList.contains('ad-recorrido')) && !await q.locator('.modal-overlay.active').count(), `${n}: la primera visita abre el recorrido y no las novedades`);
    await espera(q, 900); const aro = await q.evaluate(() => { const f = document.querySelector('.ad-foco').getBoundingClientRect(), m = document.querySelector('#grid .materia').getBoundingClientRect(); return [m.left - f.left, m.top - f.top, f.right - m.right, f.bottom - m.bottom].map(Math.round); });
    nota(aro.every(v => Math.abs(v - 8) <= 2), `${n}: el aro del recorrido rodea la materia (${aro})`);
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
