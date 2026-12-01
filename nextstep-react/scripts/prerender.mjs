// Post-build prerender: open each route in a real browser and save the rendered
// HTML, so crawlers that don't run JavaScript (AI search, social previews) get
// the full content. Uses the locally installed Chrome; no browser download.
//
//   node scripts/prerender.mjs [outDir]   (default: dist)

import { createServer } from 'node:http';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const OUT_DIR = resolve(process.argv[2] || 'dist');
const ROUTES = ['/', '/politicas/', '/eliminacion-datos/'];
const PORT = 4398;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
};

// Minimal static server: /route/ -> /route/index.html, unknown paths -> /index.html.
async function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const candidate = join(OUT_DIR, clean.endsWith('/') ? `${clean}index.html` : clean);
  try {
    if ((await stat(candidate)).isFile()) return candidate;
  } catch { /* fall through to the SPA entry */ }
  return join(OUT_DIR, 'index.html');
}

const server = createServer(async (req, res) => {
  const file = await resolveFile(req.url);
  res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' });
  res.end(await readFile(file));
});

await new Promise((ok) => server.listen(PORT, ok));
const browser = await chromium.launch({ channel: 'chrome' });

try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  // Tell the app it is being prerendered (analytics stay off) and block any
  // third-party request so prerendering never counts as a visit.
  await context.addInitScript(() => { window.__PRERENDER__ = true; });
  await context.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());

  for (const route of ROUTES) {
    const page = await context.newPage();
    await page.goto(`http://localhost:${PORT}${route}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#root > *');
    // React renders "text {value}" as two adjacent text nodes, but HTML serialization
    // merges them into one and hydration then fails. Separate them with an empty
    // comment, the same marker React's own server renderer emits.
    await page.evaluate(() => {
      const walker = document.createTreeWalker(document.getElementById('root'), NodeFilter.SHOW_TEXT);
      const texts = [];
      while (walker.nextNode()) texts.push(walker.currentNode);
      for (const node of texts) {
        if (node.nextSibling?.nodeType === Node.TEXT_NODE) {
          node.parentNode.insertBefore(document.createComment(' '), node.nextSibling);
        }
      }
      // React sets `muted` as a DOM property only, so it never reaches the HTML and
      // hydration does not patch it; without the attribute, autoplay is blocked.
      for (const video of document.querySelectorAll('#root video')) {
        if (video.muted) video.setAttribute('muted', '');
      }
    });
    const html = '<!doctype html>\n' + await page.evaluate(() => document.documentElement.outerHTML);
    const target = join(OUT_DIR, route === '/' ? 'index.html' : `${route}index.html`);
    await writeFile(target, html);
    const words = await page.evaluate(() => document.body.innerText.split(/\s+/).length);
    console.log(`prerendered ${route} -> ${target} (${words} words)`);
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
