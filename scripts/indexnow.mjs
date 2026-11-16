// Notifica a IndexNow (Bing, Yandex, Seznam, Naver…) las páginas cambiadas tras cada despliegue.
// Se ejecuta en Cloudflare Workers Builds después de `wrangler deploy`. Nunca hace fallar el build.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const HOST = 'acupunturalaura.es';
const KEY = '142e210050fd1a3952e14df1dad0d6d6';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const sitemap = readFileSync('public/sitemap.xml', 'utf8');
const all = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());

let urls = all;
let reason = 'todas las URLs del sitemap';
try {
  // Workers Builds clona sin historial: traemos el commit anterior para poder comparar.
  try { execSync('git rev-parse -q --verify HEAD~1', { stdio: 'ignore' }); }
  catch { execSync('git fetch -q --deepen=1', { stdio: 'ignore' }); }
  const changed = execSync('git diff --name-only HEAD~1 HEAD -- public', { encoding: 'utf8' })
    .split('\n').filter(Boolean);
  const global = changed.some((f) => /\.(css|js)$|_headers$|sitemap\.xml$|\/[0-9a-f]{32}\.txt$/.test(f));
  if (!global) {
    urls = changed
      .filter((f) => f.endsWith('.html'))
      .map((f) => `https://${HOST}/` + f.replace(/^public\//, '').replace(/index\.html$/, ''))
      .filter((u) => all.includes(u));
    reason = 'páginas cambiadas en el último commit';
  }
} catch {
  // Historial no disponible (clon superficial): se envía todo el sitemap.
}

if (!urls.length) {
  console.log('IndexNow: no hay páginas cambiadas que notificar.');
  process.exit(0);
}

try {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList: urls }),
  });
  console.log(`IndexNow: ${urls.length} URL(s) enviadas (${reason}) -> HTTP ${res.status}`);
  if (!res.ok) console.log(await res.text());
} catch (err) {
  console.log(`IndexNow: error al enviar ${urls.length} URL(s) (${reason}); el despliegue no se ve afectado:`, err.message);
}
