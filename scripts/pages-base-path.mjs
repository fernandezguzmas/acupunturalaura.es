// Solo para la vista previa en https://<usuario>.github.io/<repo>/ (sin dominio propio).
// Allí la web vive bajo un subdirectorio, así que las rutas absolutas ("/assets/…", "/ca/")
// se reescriben con ese prefijo y se marca todo como noindex para no duplicar contenido.
// Con el dominio propio configurado en Pages, base_path llega vacío y no se toca nada.
// Uso: node scripts/pages-base-path.mjs <directorio> <base_path>
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const [dir, rawBase = ''] = process.argv.slice(2);
const base = rawBase.replace(/\/+$/, '');
if (!dir) { console.error('Uso: node scripts/pages-base-path.mjs <dir> <base_path>'); process.exit(1); }
if (!base) { console.log('Dominio propio: no se reescriben rutas.'); process.exit(0); }

const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

// Prefija una ruta absoluta del sitio ("/x"), pero no "//cdn…" ni URLs completas.
const fix = (url) => (url.startsWith('/') && !url.startsWith('//') ? base + url : url);

let files = 0;
for (const file of walk(dir)) {
  let src = readFileSync(file, 'utf8');
  const before = src;
  if (file.endsWith('.html')) {
    src = src.replace(/\b(href|src|action|poster)="([^"]*)"/g, (_, a, u) => `${a}="${fix(u)}"`);
    src = src.replace(/\bsrcset="([^"]*)"/g, (_, s) =>
      `srcset="${s.split(',').map((part) => part.replace(/^(\s*)(\S+)/, (m, sp, u) => sp + fix(u))).join(',')}"`);
    src = src.replace(/<meta\b[^>]*\bname="robots"[^>]*>/gi, '');
    src = src.replace(/<head(\s[^>]*)?>/i, (m) => `${m}<meta name="robots" content="noindex">`);
  } else if (file.endsWith('.webmanifest')) {
    src = src.replace(/"(start_url|src)":\s*"([^"]*)"/g, (_, k, u) => `"${k}": "${fix(u)}"`);
  } else if (file.endsWith('.css')) {
    src = src.replace(/url\((['"]?)(\/[^'")]*)\1\)/g, (_, q, u) => `url(${q}${fix(u)}${q})`);
  }
  if (src !== before) { writeFileSync(file, src); files++; }
}
console.log(`Vista previa bajo ${base}: ${files} archivo(s) reescritos y marcados noindex.`);
