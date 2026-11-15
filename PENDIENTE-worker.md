# Pendiente: sincronizar el worker de Cloudflare

La carpeta `public/` ya contiene todo lo que acupunturalaura.es sirve públicamente
(páginas es/ca/en/fr, imágenes, CSS, JS, sitemap, robots, 404). Falta el **código y la
configuración del worker** de Cloudflare (formulario, redirecciones, cabeceras, etc.),
que no se ve desde fuera.

## Pasos desde el escritorio

Requisitos: Node.js instalado y acceso a la cuenta de Cloudflare donde está el worker.

1. Clona el repo y cámbiate a la rama de trabajo:

   ```sh
   git clone https://github.com/fernandezguzmas/acupunturalaura.es
   cd acupunturalaura.es
   git checkout claude/acupuntura-laura-repo-vjyqqc   # o main si el PR #1 ya está fusionado
   ```

2. Inicia sesión en Cloudflare y averigua el nombre del worker:

   ```sh
   npx wrangler login
   npx wrangler deployments list --name <nombre-del-worker>   # comprueba que existe
   ```

   Si no sabes el nombre: panel de Cloudflare → *Workers & Pages* → busca el que tiene
   el dominio `acupunturalaura.es` en *Settings → Domains & Routes*.

3. Descarga el código y la configuración del worker en una carpeta aparte:

   ```sh
   npx wrangler init --from-dash <nombre-del-worker> ../worker-acupunturalaura
   ```

4. Copia al repo lo que haya traído (normalmente `src/`, `wrangler.toml` o
   `wrangler.jsonc`, `package.json`) y revisa que **no incluya secretos** (tokens,
   claves de API). Los secretos se quedan en Cloudflare, no en git.

5. Sube los cambios:

   ```sh
   git add -A
   git commit -m "Añadir código del worker de Cloudflare"
   git push
   ```

## Alternativa: hacerlo con Claude

Crea un token de API de Cloudflare de **solo lectura** con el permiso
*Workers Scripts: Read* y guárdalo en los ajustes del entorno de Claude Code
(menú del entorno → *Edit* → *Network secrets*, host `api.cloudflare.com`).
Después pide a Claude que descargue el worker y lo añada al repo. Nunca pegues el
token en el chat.
