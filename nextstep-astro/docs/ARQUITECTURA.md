# Arquitectura del sitio de Next Step

Última revisión: 27 de noviembre de 2026.

## Por qué Astro

El sitio anterior era React + Vite con un prerender propio. Google lo leía bien, pero el navegador
descargaba e hidrataba React para una página que no lo necesita. La investigación del 27/11
(`research/tecnologia-seo-geo-2026-11-27.md`, con capturas) dejó tres datos que definen la elección:

- Los bots de OpenAI, Anthropic, Perplexity y Meta **no ejecutan JavaScript**: leen el HTML crudo
  (estudio de Vercel, diciembre de 2024). Solo Gemini (vía Googlebot) y Applebot arman la página.
- Google dejó de mostrar el resultado enriquecido de preguntas frecuentes en mayo de 2026, pero las
  respuestas en texto siguen siendo lo que las IA citan.
- En datos de campo de 2023 publicados por Astro, Astro fue el único framework con más de la mitad de
  sus sitios aprobando Core Web Vitals (Next.js, alrededor de 1 de cada 4). El dato es viejo y lo publica
  el propio Astro: sirve como indicio, no como prueba.

Astro genera HTML estático por defecto y solo manda JavaScript donde hace falta (animaciones,
carrusel, Stepbot). El prototipo aprobado ya era HTML, CSS y JS, así que la migración fue casi directa.

## Capas

```
src/data/         Hechos del negocio y contenido (lo que más cambia)
  site.js           dirección, teléfono, días, redes, link de reseñas, whatsappUrl()
  content.js        dolores, pasos, calzado, precios, condiciones, reseñas, preguntas de la home
  faq.js            114 preguntas frecuentes (fuente única de Stepbot, /preguntas/ y llms.txt)
src/layouts/      Base.astro (metadatos, Open Graph, JSON-LD, fuentes, analítica) y Page.astro (páginas de texto)
src/components/   Una sección por componente: Header, Hero, Pains, Study, Insole, Pricing, Reviews, Faq, Booking, Footer, FloatingButtons, Icon
src/pages/        index, preguntas, politicas, eliminacion-datos, 404, llms.txt
src/scripts/      Comportamiento en el navegador, un módulo por sección
  motion.js         GSAP + ScrollTrigger + Lenis y ayudas compartidas (una sola instancia)
  art.js            dibujos SVG (se ejecuta al compilar, no en el navegador)
  foot-geometry.js  forma del pie, compartida por art.js y el botón de Stepbot
  hero.js, pain.js, study.js, insole.js, pricing.js, reviews.js, menu.js
  stepbot/search.js buscador puro, sin DOM (testeable con Node)
  stepbot/ui.js     interfaz del asistente; carga los datos recién cuando alguien lo usa
  analytics.js      Clarity + píxel de Meta, solo en next-step.com.ar
integrations/csp.mjs  arma la Content-Security-Policy al compilar
src/styles/global.css  tokens del sistema de diseño y estilos
src/icons/        los 8 íconos Phosphor que usa el sitio, como SVG (licencia MIT)
public/           robots.txt, .htaccess, favicons, og-image, logos
tests/            unit (Node), build (HTML generado), e2e (Chrome)
```

## Flujo de datos

1. Al compilar, cada componente lee `src/data/` y escribe HTML. Los dibujos de pies y plantilla
   salen de `art.js` como SVG dentro del HTML: no hay saltos de diseño (CLS) ni trabajo extra en el navegador.
2. En el navegador, cada sección carga su módulo. Todos importan `motion.js`, que se ejecuta una sola vez.
3. Stepbot crea su botón al cargar, pero las 114 preguntas y el buscador se descargan recién cuando
   alguien pasa el mouse, toca o abre el chat.
4. Analítica: se carga solo en el dominio real y nunca con navegadores automatizados.
   Envía páginas vistas, clics a WhatsApp (con la sección) y conteos de Stepbot
   (`stepbot_open`, `stepbot_answer`, `stepbot_no_match`). **Nunca** envía el texto que escribe la persona.

## SEO y buscadores de IA

- Cada página: título, descripción, canonical, Open Graph y un solo `h1`.
- JSON-LD `MedicalBusiness` en todas las páginas (dirección, coordenadas, teléfono, email, ofertas con
  precio, zona atendida, redes) y `FAQPage` en `/preguntas/`.
- `/preguntas/` publica las 114 respuestas como texto, con un buscador que usa el mismo motor que Stepbot.
- `robots.txt` permite todo y nombra a los bots de búsqueda de IA.
- `/llms.txt` se genera desde los mismos datos, así nunca queda desactualizado.
- `.htaccess`: www → sin www, `/sitemap.xml` → `/sitemap-index.xml`, 404 real (el sitio anterior devolvía la home
  con código 200), HTML que revalida en cada visita (`FilesMatch`; un `<ElseIf>` por URL no funcionó en Hostinger)
  y caché de un año solo para los archivos con hash de `/_astro/`.

## Movimiento y accesibilidad

- Solo se animan transform, opacity y stroke-dashoffset.
- Con "reducir movimiento" se muestra el estado final, sin animaciones ni scroll suave.
- La clase `js-motion` se pone antes del primer pintado para que el hero no muestre su estado final y luego salte.
- Menú, acordeones y Stepbot se manejan con teclado; Escape cierra.

## Seguridad (revisión del 27/11/2026)

Revisión de solo lectura con un subagente, más `npm audit` (0 vulnerabilidades). Lo aplicado:

- Todo texto que escribe la persona en Stepbot pasa por `esc()` antes de llegar al HTML. El link de WhatsApp
  usa `encodeURIComponent` y un esquema `https://wa.me/` fijo.
- El panel de Stepbot lleva `data-clarity-mask`: lo que la gente escribe (puede ser un dato de salud) no queda
  en las grabaciones de Clarity. Conviene además poner Clarity en modo estricto desde su panel.
- El píxel de Meta tiene `autoConfig` apagado: solo registra los eventos que mandamos.
- `.htaccess` fuerza HTTPS, manda HSTS (sin `preload` por ahora), `nosniff`, `Referrer-Policy`,
  `X-Frame-Options` y `Permissions-Policy`.
- El mapa de Google manda solo el origen como referer.
- La analítica no carga fuera de next-step.com.ar ni con navegadores automatizados.

- **Content-Security-Policy**, por ahora en modo `Report-Only`. La arma `integrations/csp.mjs` al terminar
  `astro build`: busca los scripts inline en `dist/`, calcula su hash SHA-256 y escribe la política en
  `dist/.htaccess` en lugar de `__CSP__`. Si mañana cambia el script `js-motion`, el hash se actualiza solo.
  Permite lo propio, Clarity, el píxel de Meta y el mapa de Google; `object-src 'none'`. Los estilos
  usan `'unsafe-inline'` porque Astro mete el CSS en bloques `<style>`.
  La prueba e2e manda la política **en modo bloqueante**, así que cualquier violación hace fallar el test.
  Se comprobó también al revés: sin el hash, Chrome bloquea el script.
  Para pasar a modo bloqueante (cambiar `-Report-Only` por nada en `public/.htaccess`): abrir el sitio publicado,
  donde sí cargan Clarity y Meta, y confirmar que la consola no muestra avisos de CSP. Los dominios de Clarity
  y Meta salen de su documentación, no de una prueba con la analítica cargada: NO VERIFICADO hasta ese paso.

## Publicación

Publicado en Hostinger (`next-step.com.ar`, carpeta pública del dominio) el 27/11/2026 a la noche, con
`hosting_deploy` del conector de Hostinger sobre `dist/`. El deploy reemplaza todo el contenido.
Después de cada deploy hay que limpiar la caché (`hosting_cache_clear`): la CDN de Hostinger siguió sirviendo
el `robots.txt` viejo hasta la purga.

Copia del sitio React anterior, para volver atrás: `nextstep/backups/sitio-react-2026-11-27/` en el repo
`D:/Proyectos` (commit `eb5eb08`). Los JPG se tomaron de `nextstep-react/dist-deploy` porque la CDN los sirve
recomprimidos; los 29 archivos coinciden byte a byte con esa compilación.

Medido en producción (Lighthouse 12.8.2, 27/11/2026): celular 99 / 97 / 100 / 100, LCP 1,4 s, TBT 20 ms, CLS 0;
escritorio 100 / 97 / 100 / 100, LCP 0,5 s. Consola limpia con Clarity y Meta cargados, sin avisos de CSP.

Medido de nuevo el 28/11/2026, después de las fuentes de respaldo con métricas ajustadas (`Inter Fallback` y
`Outfit Fallback` en `global.css`): inicio en celular 100 / 97 / 100 / 100, CLS 0; `/preguntas/` 100 / 100 / 100 / 100,
CLS 0 (antes 0,174, por el cambio de fuente). El pie tiene margen inferior para que los botones flotantes no tapen los
links, y el sitio declara `color-scheme: only light`. Antes de cada deploy: `npm run test:all`.

## Mediciones (Lighthouse 12.8.2, compilación local, 27/11/2026)

| Página | Dispositivo | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
|---|---|---|---|---|---|
| Inicio | Celular | 98 | 97 | 100 | 100 |
| Inicio | Escritorio | 100 | 97 | 100 | 100 |
| Preguntas | Celular | 98 | 100 | — | 100 |
| Políticas | Celular | 99 | 100 | — | 100 |

Inicio en celular: LCP 2,1 s, TBT 0 ms, CLS 0,029. Son mediciones de laboratorio en local; los datos
reales de campo (CrUX) aparecerán en Search Console unas semanas después de publicar.

## Decisiones y pendientes

- **Pasos del estudio atenuados**: los pasos que todavía no llegaron se ven al 25 % durante la animación.
  Lighthouse lo marca como poco contraste. Es el diseño aprobado; se puede subir la opacidad si se prioriza
  la accesibilidad.
- **Link de reseñas** (28/11): la ficha oficial, `https://g.page/r/CfqO54unxBOyEBM` (y `/review` para escribir una).
  También va en `sameAs`.
- **Horarios** (30/11): el JSON-LD declara jueves de 9:00 a 18:30 (`openingHours` en `site.js`), igual que la ficha de
  Google y la página de Facebook. El texto visible sigue diciendo "jueves, mañana y tarde".
- **WhatsApp por canal** (29/11): los botones del sitio mandan "Hola Marcos, vi la web y…", así Marcos separa los
  pacientes que llegan por la web. La ficha de Google no acepta texto precargado en su link de WhatsApp (probado el 30/11).
  El link "Sitio web" de la ficha lleva `?utm_source=google&utm_medium=organic&utm_campaign=ficha`.
- **Facebook**: la página activa es `facebook.com/nextstep.arg` (vinculada a Instagram @nextsteep). La de Olleros
  ("Next Step Salud") no se administra desde la cuenta de Next Step.
- **Sitio Wix viejo**: movido a la papelera de Wix el 30/11 (404 desde ese día; restaurable hasta el 28/02/2027).
- **Imagen para redes (`og-image.jpg`)**: es la del sitio anterior. Conviene una nueva con el diseño actual.
- **Textos legales**: el 27/11, con OK de Ale, se sumó Stepbot a la política de privacidad y se sacó el bot de
  Messenger (nunca se usó) de las dos páginas legales. Eliminación de datos ahora cubre WhatsApp, email y las
  herramientas de medición, y su fecha es fija (27/11/2026), ya no la de compilación.
- **Hostinger AI Audit** (hPanel → CDN → Auditoría de IA, revisado el 27/11): 0 de 58 rastreadores bloqueados. En las
  últimas 24 h entraron con 200 Claude-User (6), OAI-SearchBot (4), GPTBot (3) y ClaudeBot (2). El 429 que reciben
  GPTBot y meta-externalagent en una prueba con identidad simulada es la CDN rechazando impostores, no un bloqueo.
- **Search Console** (revisado el 27/11): la propiedad de dominio `next-step.com.ar` está verificada (por DNS, por eso
  no hay etiqueta en el código). Tiene cargado el `/sitemap.xml` viejo (leído el 25/11, 3 páginas), que ahora redirige
  a `/sitemap-index.xml`. Indexación: 1 página indexada; sin indexar, 1 "página con redirección" y 1 "duplicada sin
  canónica" (del sitio anterior; el nuevo declara canonical en todas).
  Con OK de Ale, el 27/11 se envió `https://next-step.com.ar/sitemap-index.xml` y se pidió la indexación de la home
  (ya indexada con la versión vieja) y de `/preguntas/` (Google todavía no la conocía). Revisar en unos días.
