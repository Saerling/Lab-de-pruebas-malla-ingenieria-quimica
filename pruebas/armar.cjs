// Arma index.html (lo que se publica) a partir de fuente/index.html (lo que se edita): mismo código, sin espacios ni comentarios de más.
// Uso: npm i --no-save esbuild && node pruebas/armar.cjs
const fs = require('fs'), path = require('path'), es = require(process.env.ESBUILD || 'esbuild'), raiz = path.join(__dirname, '..');
let h = fs.readFileSync(path.join(raiz, 'fuente/index.html'), 'utf8');
const js = c => es.transformSync(c, { loader: 'js', minify: true, charset: 'utf8', legalComments: 'inline' }).code.trim(), css = c => es.transformSync(c, { loader: 'css', minify: true, charset: 'utf8' }).code.trim();
// Cada pedazo por aparte: los comentarios se van, el código se comprime y el HTML solo pierde la sangría
h = h.split(/(<!--[\s\S]*?-->|<script[^>]*>[\s\S]*?<\/script>|<style[^>]*>[\s\S]*?<\/style>)/).map(x => {
  if (x.startsWith('<!--')) return '';
  const m = x.match(/^<(script|style)([^>]*)>([\s\S]*)<\/\1>$/);
  if (m) return !m[3].trim() || /\b(src|type)=/.test(m[2]) ? x : `<${m[1]}${m[2]}>${(m[1] === 'script' ? js : css)(m[3])}</${m[1]}>`;
  return x.replace(/^[ \t]+/gm, '').replace(/\n{2,}/g, '\n');
}).join('');
h = h.replace('<head>', '<head>\n<!-- Esto es lo publicado. Para cambiar algo, edita fuente/index.html y corre node pruebas/armar.cjs -->');
fs.writeFileSync(path.join(raiz, 'index.html'), h); console.log('index.html', Math.round(Buffer.byteLength(h) / 1024) + ' KB');
