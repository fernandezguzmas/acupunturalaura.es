#!/usr/bin/env node
// Comprobación SEO de todo public/ sin dependencias: node scripts/check-seo.mjs
// Sale con código 1 si encuentra errores. Pensado para ejecutarse antes de cada push.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const BASE = 'https://acupunturalaura.es';
const errors = [];
const warnings = [];
const err = (f, m) => errors.push(`${f}: ${m}`);
const warn = (f, m) => warnings.push(`${f}: ${m}`);

const walk = d => readdirSync(d).flatMap(n => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
});
const files = walk(root);
const urlOf = f => '/' + relative(root, f).replace(/\\/g, '/').replace(/index\.html$/, '');
const fileOfPath = p => {
  const clean = decodeURIComponent(p.split('#')[0].split('?')[0]);
  const target = join(root, clean);
  if (clean.endsWith('/')) return join(target, 'index.html');
  return existsSync(target) ? target : join(target, 'index.html');
};

const pages = new Map();
const titles = new Map();
const descs = new Map();
const versions = { css: new Set(), js: new Set() };

for (const f of files) {
  const h = readFileSync(f, 'utf8');
  const rel = relative(root, f);
  const url = urlOf(f);
  const is404 = rel === '404.html';
  const title = (h.match(/<title>([^<]*)<\/title>/) || [])[1];
  const descTag = (h.match(/<meta\b[^>]*name="description"[^>]*>/) || [''])[0];
  const desc = (descTag.match(/content="([^"]*)"/) || [])[1];
  const canonical = (h.match(/<link[^>]*rel="canonical"[^>]*>/) || [''])[0].match(/href="([^"]+)"/);
  const h1s = h.match(/<h1[\s>]/g) || [];
  const alts = [...h.matchAll(/<link\b[^>]*hreflang="[^"]+"[^>]*>/g)].map(m => [m[0].match(/hreflang="([^"]+)"/)[1], m[0].match(/href="([^"]+)"/)[1]]);
  pages.set(url, { rel, alts, is404 });

  if (!title) err(rel, 'sin <title>');
  else {
    if (title.length > 65) warn(rel, `title largo (${title.length})`);
    if (titles.has(title)) err(rel, `title duplicado con ${titles.get(title)}`);
    titles.set(title, rel);
  }
  if (!is404) {
    if (!desc) err(rel, 'sin meta description');
    else {
      if (desc.length > 160) warn(rel, `description larga (${desc.length})`);
      if (descs.has(desc)) err(rel, `description duplicada con ${descs.get(desc)}`);
      descs.set(desc, rel);
    }
    if (!canonical) err(rel, 'sin canonical');
    else if (canonical[1] !== BASE + url) err(rel, `canonical ${canonical[1]} no apunta a sí misma`);
    if (alts.length && alts.length !== 5) err(rel, `hreflang: ${alts.length} enlaces (se esperan 5)`);
  } else if (canonical) err(rel, 'la 404 no debe tener canonical');
  if (h1s.length !== 1) err(rel, `${h1s.length} H1`);

  // JSON-LD válido y sin bloques repetidos
  const lds = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => m[1]);
  if (new Set(lds).size !== lds.length) err(rel, 'bloques JSON-LD duplicados');
  for (const ld of lds) { try { JSON.parse(ld); } catch (e) { err(rel, `JSON-LD inválido: ${e.message}`); } }

  // Imágenes con alt y dimensiones
  for (const img of h.match(/<img\b[^>]*>/g) || []) {
    if (!/\salt="/.test(img)) err(rel, `imagen sin alt: ${img.slice(0, 80)}`);
    if (!/\swidth="/.test(img) || !/\sheight="/.test(img)) warn(rel, `imagen sin width/height: ${img.slice(0, 80)}`);
  }

  // Enlaces y recursos internos que existen
  for (const m of h.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const v = m[1];
    if (/^(https?:|mailto:|tel:|#|data:)/.test(v)) continue;
    const abs = v.startsWith('/') ? v : new URL(v, BASE + url).pathname;
    if (!existsSync(fileOfPath(abs))) err(rel, `enlace roto: ${v}`);
  }
  for (const m of h.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) {
      const v = part.trim().split(/\s+/)[0];
      const abs = v.startsWith('/') ? v : new URL(v, BASE + url).pathname;
      if (!existsSync(fileOfPath(abs))) err(rel, `srcset roto: ${v}`);
    }
  }

  const css = h.match(/style\.css\?v=([\w]+)/); if (css) versions.css.add(css[1]);
  const js = h.match(/site\.js\?v=([\w]+)/); if (js) versions.js.add(js[1]);
}

// hreflang recíproco
for (const [url, p] of pages) {
  for (const [lang, href] of p.alts) {
    if (lang === 'x-default') continue;
    const other = pages.get(href.replace(BASE, ''));
    if (!other) { err(p.rel, `hreflang ${lang} apunta a una página inexistente: ${href}`); continue; }
    if (!other.alts.some(([, h]) => h === BASE + url)) err(p.rel, `hreflang ${lang} no es recíproco (${other.rel})`);
  }
}

// sitemap
const sm = readFileSync(join(root, 'sitemap.xml'), 'utf8');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(BASE, ''));
for (const l of locs) if (!pages.has(l)) err('sitemap.xml', `URL sin archivo: ${l}`);
for (const [url, p] of pages) if (!p.is404 && !locs.includes(url)) warn('sitemap.xml', `página fuera del sitemap: ${url}`);

if (versions.css.size > 1) err('*', `versiones de style.css distintas: ${[...versions.css].join(', ')}`);
if (versions.js.size > 1) err('*', `versiones de site.js distintas: ${[...versions.js].join(', ')}`);

for (const w of warnings) console.warn('AVISO  ' + w);
for (const e of errors) console.error('ERROR  ' + e);
console.log(`\n${files.length} páginas revisadas · ${errors.length} errores · ${warnings.length} avisos`);
process.exit(errors.length ? 1 : 0);
