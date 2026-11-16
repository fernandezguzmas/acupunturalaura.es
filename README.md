# acupunturalaura.es

Web estática de Laura Rodríguez – Centre d'Acupuntura i Quiromassatge (Tossa de Mar).
Se sirve desde un Cloudflare Worker con *static assets*, desplegado automáticamente desde este repositorio.

## Estructura

- `public/` – todo el sitio (HTML en es/ca/en/fr, `assets/`, `sitemap.xml`, `robots.txt`, `404.html`).
- `public/_headers` – cabeceras HTTP (seguridad y caché de `/assets/*`).
- `wrangler.jsonc` – configuración del Worker.

## Desarrollo local

```bash
npx wrangler dev
```

## Despliegue

Cada push a `main` despliega automáticamente vía Cloudflare Workers Builds.
Despliegue manual: `npx wrangler deploy`.

Al cambiar `assets/style.css` o `assets/site.js`, sube el parámetro `?v=` en los HTML para invalidar la caché.

## IndexNow

Tras cada despliegue, Workers Builds ejecuta `node scripts/indexnow.mjs`, que notifica a IndexNow
(Bing, Yandex, Seznam…) las páginas cambiadas en el último commit (o todo el sitemap si cambian
CSS/JS/sitemap). La clave está publicada en `public/142e210050fd1a3952e14df1dad0d6d6.txt`.
