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
