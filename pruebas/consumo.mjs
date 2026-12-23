// Mide cuánto gasta la página: lo que baja, lo que tarda en verse, memoria y procesador sin tocarla y al desplazarse.
// Uso: node pruebas/consumo.mjs antes=antes.html despues=index.html   (celular con el procesador 4 veces más lento, y computador)
import { chromium } from 'playwright-core';
import fs from 'fs'; import http from 'http'; import zlib from 'zlib';
const url = 'https://saerling.github.io/Lab-de-pruebas-malla-ingenieria-quimica/';
const AVANCE = { mallas_programa: 'quimica', malla_iq_novedades_visto: '5.0', mallas_recorrido: '1', malla_iq_visual_v7: JSON.stringify({ PQ: 'approved', LTB: 'approved', OHI: 'approved', PAQ: 'approved', AL: 'approved' }) };
const disp = { celular: [{ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, 4], computador: [{ viewport: { width: 1440, height: 900 } }, 1] };
const med = a => [...a].sort((x, y) => x - y)[a.length >> 1], r = {};
const b = await chromium.launch({ channel: 'chrome' });
for (const arg of process.argv.slice(2)) {
  const [n, f] = arg.split('='), cuerpo = fs.readFileSync(f), gz = zlib.gzipSync(cuerpo, { level: 6 }); r[n] = { html_kb: Math.round(cuerpo.length / 1024), html_comprimido_kb: Math.round(gz.length / 1024) };
  const srv = http.createServer((q, s) => { if (/^\/fuentes\/[\w-]+\.woff2$/.test(q.url)) { s.writeHead(200, { 'content-type': 'font/woff2' }); s.end(fs.readFileSync('.' + q.url)); return; } if (q.url !== '/') { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'content-encoding': 'gzip' }); s.end(gz); }); await new Promise(o => srv.listen(0, o)); const local = `http://localhost:${srv.address().port}/`;
  for (const [d, [opt, lento]] of Object.entries(disp)) {
    const v = { bajado_kb: [], peticiones: [], se_ve_ms: [], lista_ms: [], trabajo_al_abrir_ms: [], memoria_mb: [], nodos: [], reposo_ms_por_s: [], reposo_pintadas: [], bajar_ms_por_s: [] };
    for (let i = 0; i < 3; i++) {
      const ctx = await b.newContext({ ...opt, locale: 'es-CO', timezoneId: 'America/Bogota' });
      await ctx.route(/proxy-sia/, q => q.abort());
      const p = await ctx.newPage(); await p.addInitScript(a => { for (const k in a) localStorage.setItem(k, a[k]); }, AVANCE);
      const c = await ctx.newCDPSession(p); await c.send('Network.enable'); await c.send('Performance.enable'); await c.send('HeapProfiler.enable'); await c.send('Emulation.setCPUThrottlingRate', { rate: lento });
      let bytes = 0, pet = 0; c.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; pet++; });
      const m = async () => Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
      await p.goto(local, { waitUntil: 'load' }); await p.waitForTimeout(4000);
      const t = await p.evaluate(() => ({ fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0, dcl: performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd }));
      const m1 = await m(); await c.send('HeapProfiler.collectGarbage'); const mem = await m();
      await p.waitForTimeout(3000); const a = await m(); await p.waitForTimeout(8000); const z = await m();
      if (!i) (r[n].en_bucle ??= {})[d] = await p.evaluate(() => [...new Set(document.getAnimations().filter(x => x.playState === 'running' && x.effect.getTiming().iterations === Infinity).map(x => (x.animationName || '') + ' ' + (x.effect.target.id || x.effect.target.className?.baseVal || x.effect.target.className || x.effect.target.tagName) + (x.effect.pseudoElement || '')))]);
      const s0 = await m(), t0 = Date.now(); for (let k = 0; k < 16; k++) { await p.evaluate(y => scrollBy(0, y), k < 8 ? 160 : -160); await p.waitForTimeout(90); } const s1 = await m();
      v.bajado_kb.push(bytes / 1024); v.peticiones.push(pet); v.se_ve_ms.push(t.fcp); v.lista_ms.push(t.dcl); v.trabajo_al_abrir_ms.push(m1.TaskDuration * 1000); v.memoria_mb.push(mem.JSHeapUsedSize / 1048576); v.nodos.push(mem.Nodes);
      v.reposo_ms_por_s.push((z.TaskDuration - a.TaskDuration) * 1000 / 8); v.reposo_pintadas.push((z.RecalcStyleCount - a.RecalcStyleCount) / 8); v.bajar_ms_por_s.push((s1.TaskDuration - s0.TaskDuration) * 1e6 / (Date.now() - t0));
      await ctx.close();
    }
    r[n][d] = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Math.round(med(x) * 10) / 10]));
  }
  srv.close(); console.log(n, JSON.stringify(r[n]));
}
fs.writeFileSync('consumo.json', JSON.stringify(r, null, 1)); await b.close();
