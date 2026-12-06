# acupunturalaura.es

Web estática de Laura Rodríguez – Centre d'Acupuntura i Quiromassatge (Tossa de Mar).
Se publica en **GitHub Pages** desde este repositorio (workflow `.github/workflows/pages.yml`).
Hasta completar el cambio de DNS sigue activo también el Cloudflare Worker anterior (`wrangler.jsonc`).

## Estructura

- `public/` – todo el sitio (HTML en es/ca/en/fr, `assets/`, `sitemap.xml`, `robots.txt`, `404.html`).
- `public/_headers` – cabeceras HTTP para Cloudflare (GitHub Pages no las admite y no lo publica).
- `wrangler.jsonc` – configuración del Worker de Cloudflare (se puede borrar tras la migración).
- `scripts/pages-base-path.mjs` – solo para la vista previa en `*.github.io/acupunturalaura.es/`: añade el
  prefijo a las rutas absolutas y marca las páginas como `noindex`. Con el dominio propio no hace nada.

## Desarrollo local

```bash
npx serve public   # o: python3 -m http.server -d public
```

## Despliegue

Cada push a `main` ejecuta `.github/workflows/pages.yml`: pasa `scripts/check-seo.mjs` (si falla, no se
publica), sube `public/` a GitHub Pages y, cuando la web ya se sirve desde `acupunturalaura.es`, avisa a IndexNow.
Despliegue manual: pestaña *Actions* → *Publicar en GitHub Pages* → *Run workflow*.

Pages sirve `/carpeta/` desde `carpeta/index.html`, redirige `/carpeta` → `/carpeta/` y usa `404.html`,
igual que hacía el Worker, así que todas las URLs se conservan.

Al cambiar `assets/style.css` o `assets/site.js`, sube el parámetro `?v=` en los HTML para invalidar la caché.

## IndexNow

Tras cada despliegue, el workflow de Pages ejecuta `node scripts/indexnow.mjs`, que notifica a IndexNow
(Bing, Yandex, Seznam…) las páginas cambiadas en el último commit (o todo el sitemap si cambian
CSS/JS/sitemap). La clave está publicada en `public/142e210050fd1a3952e14df1dad0d6d6.txt`.

## Comprobación SEO

Antes de cada push, ejecuta:

```bash
node scripts/check-seo.mjs
```

Revisa las 81 páginas: title y description únicos, canonical, hreflang recíproco, un solo H1,
JSON-LD válido y sin duplicados, imágenes con alt, enlaces internos, sitemap y que todas las
páginas usen la misma versión `?v=` de CSS y JS. Sale con error si algo falla.

Como cada idioma es un HTML independiente, cualquier cambio en un bloque común (cabecera, pie,
barra de contacto móvil, aviso de analítica) hay que repetirlo en los 4 idiomas; este script
ayuda a detectar lo que se haya quedado atrás.
