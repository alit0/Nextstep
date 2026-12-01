# Next Step — sitio web

Sitio de Next Step (plantillas a medida y estudio de la pisada, Belén de Escobar): next-step.com.ar.
Está hecho con Astro y se publica como HTML estático. Cada página llega armada, así que
Google y los buscadores de IA leen todo el contenido sin ejecutar JavaScript.

El diseño es el que aprobó Marcos el 27 de noviembre de 2026 (archivo de Penpot "Nuevo Archivo 1").

## Requisitos

- Node 22.23 o más nuevo (probado con Node 24).
- Google Chrome instalado: las pruebas de punta a punta lo usan y no descargan otro navegador.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias. |
| `npm run dev` | Servidor de desarrollo en http://localhost:4321 con recarga en vivo. |
| `npm run build` | Genera el sitio en `dist/`. Eso es lo que se sube al hosting. |
| `npm run preview` | Sirve `dist/` para revisarlo como en producción. |
| `npm test` | Pruebas unitarias: buscador de Stepbot y datos. |
| `npm run test:build` | Compila y revisa el HTML generado: metadatos, datos estructurados, contenido sin JavaScript. |
| `npm run test:e2e` | Recorre el sitio en Chrome (escritorio y celular): animaciones, Stepbot, carrusel, menú, 404. |
| `npm run test:all` | Las tres anteriores en orden. Correrlas antes de cada commit importante. |

## Dónde se cambia cada cosa

| Quiero cambiar… | Archivo |
|---|---|
| Dirección, teléfono, días de atención, redes, link de reseñas | `src/data/site.js` |
| Precios, reseñas, dolores, pasos del estudio, calzado | `src/data/content.js` |
| Preguntas frecuentes (Stepbot, página `/preguntas/` y `llms.txt`) | `src/data/faq.js` |
| Qué preguntas se ven en la home | `homeFaqIds` en `src/data/content.js` |
| Textos legales | `src/pages/politicas.astro`, `src/pages/eliminacion-datos.astro` (solo con OK) |
| Colores, tipografías, espaciados | `src/styles/global.css` (tokens en `:root`) |
| Dibujos de pies y plantilla | `src/scripts/art.js` y `src/scripts/foot-geometry.js` |
| Dominios externos permitidos (CSP) | `integrations/csp.mjs`; se escribe en `dist/.htaccess` al compilar |

Una pregunta frecuente tiene esta forma:

```js
{ id: 'futbol', q: '¿Hacen plantillas para botines de fútbol?', a: 'Sí. …', k: 'futbol botines tapones', r: ['calzado'] }
```

`k` son palabras extra para que Stepbot la encuentre y `r` son preguntas relacionadas (ids existentes).
`npm test` avisa si un id está repetido o si un relacionado no existe.

## Publicar

`npm run build` y subir el contenido de `dist/` a la carpeta pública del hosting (Hostinger).
El `.htaccess` incluido redirige www a la versión sin www, sirve la página 404 propia y define el caché.
Nada se publica sin el OK de Ale: destino, operación y credencial explícitos.

## Más

- Arquitectura, decisiones y pendientes: [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md)
- Diagrama: `D:\Proyectos\nextstep\diagrama\arquitectura-sitio-astro.html`
