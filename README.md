# acupunturalaura.es

Copia estática de la web [acupunturalaura.es](https://acupunturalaura.es/) — Centre d'Acupuntura i Quiromassatge de Laura Rodríguez en Tossa de Mar.

El sitio desplegable está en `public/` (HTML, CSS, JS e imágenes), sin paso de build ni dependencias. Incluye las cuatro versiones de idioma: español (`/`), catalán (`/ca/`), inglés (`/en/`) y francés (`/fr/`), además de `sitemap.xml`, `robots.txt`, `site.webmanifest` y `404.html`.

Sincronizado desde la web en producción el 15/11/2026.

## Vista previa local

```sh
python3 -m http.server 8080 --directory public
```

Abre `http://localhost:8080`.

## Desplegar en Cloudflare Pages

Es un sitio de **Pages**, no un Worker. Deja el comando de build vacío y usa `public` como directorio de salida, o despliega con Wrangler:

```sh
npx wrangler pages deploy ./public --project-name acupunturalaura --branch main
```

No guardes credenciales de Cloudflare en este repositorio.

## Volver a sincronizar

```sh
wget --mirror --page-requisites --no-parent -e robots=off https://acupunturalaura.es/
```

Después renombra `assets/style.css?v=…` y `assets/site.js?v=…` a `style.css` y `site.js`, y copia el resultado sobre `public/`.
