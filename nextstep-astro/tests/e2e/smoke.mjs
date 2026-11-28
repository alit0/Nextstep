// End-to-end smoke test in the installed Chrome (no browser download).
// It serves dist/ with a tiny built-in server, walks the real flows on desktop and phone,
// then closes the server. Run after a build: npm run test:e2e
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const DIST = fileURLToPath(new URL('../../dist/', import.meta.url));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };
let failures = 0;
const check = (ok, label) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failures++; };

// Minimal static server for dist/, like the hosting: /path/ -> /path/index.html, unknown -> 404.html.
async function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const file = join(DIST, clean.endsWith('/') ? `${clean}index.html` : clean);
  try { if ((await stat(file)).isFile()) return [200, file]; } catch { /* missing */ }
  return [404, join(DIST, '404.html')];
}
// The CSP from dist/.htaccess is sent ENFORCED here, so any violation shows up as a console error.
const CSP = (await readFile(join(DIST, '.htaccess'), 'utf8')).match(/Content-Security-Policy-Report-Only "([^"]+)"/)[1];
const server = createServer(async (req, res) => {
  const [status, file] = await resolveFile(req.url);
  const headers = { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' };
  if (extname(file) === '.html') headers['Content-Security-Policy'] = CSP;
  res.writeHead(status, headers);
  res.end(await readFile(file));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const BASE = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const [width, height, tag] of [[1440, 900, 'desktop'], [390, 844, 'phone']]) {
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: tag === 'phone' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });

    for (const path of ['/', '/preguntas/', '/politicas/', '/eliminacion-datos/']) {
      const res = await page.goto(BASE + path, { waitUntil: 'networkidle' });
      check(res.status() === 200, `${tag} ${path} answers 200`);
    }

    const missing = await page.goto(BASE + '/no-existe/', { waitUntil: 'networkidle' });
    check(missing.status() === 404, `${tag} unknown pages answer 404`);
    errors.length = 0; // that 404 is the expected one

    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(4000);
    check(await page.evaluate(() => getComputedStyle(document.querySelector('.hero-art .foot-r')).opacity === '1'), `${tag} hero feet are drawn`);

    // Pain section: each of the five pains becomes active while scrolling.
    const seen = new Set();
    const steps = 30;
    for (let i = 0; i <= steps; i++) {
      await page.evaluate(([i, steps]) => {
        const sec = document.getElementById('dolores');
        const top = sec.getBoundingClientRect().top + scrollY;
        const travel = window.innerWidth > 900 ? innerHeight * 3.5 : sec.offsetHeight;
        window.scrollTo(0, top + (travel * i) / steps);
      }, [i, steps]);
      await page.waitForTimeout(350);
      seen.add(await page.evaluate(() => document.querySelector('.pain-item.is-on')?.dataset.pain));
    }
    check(seen.size === 5, `${tag} all five pains activate on scroll (${[...seen].join(', ')})`);

    // Tapping a pain jumps to it.
    const keys = await page.$$eval('.pain-item', (els) => els.map((e) => e.dataset.pain));
    let jumps = 0;
    for (const [i, key] of keys.entries()) {
      await page.click(`.pain-item:nth-child(${i + 1}) .pain-q`);
      await page.waitForTimeout(1500);
      if ((await page.evaluate(() => document.querySelector('.pain-item.is-on')?.dataset.pain)) === key) jumps++;
    }
    check(jumps === keys.length, `${tag} tapping each pain shows it (${jumps}/${keys.length})`);

    // Stepbot: answers a known question and hands an unknown one to WhatsApp.
    await page.evaluate(() => NSChat.open());
    await page.fill('.cb-input', 'cuanto sale el estudio');
    await page.press('.cb-input', 'Enter');
    await page.waitForTimeout(1200);
    check((await page.textContent('.cb-body')).includes('$20.000'), `${tag} Stepbot answers the price`);
    await page.fill('.cb-input', 'que colectivo me deja');
    await page.press('.cb-input', 'Enter');
    await page.waitForTimeout(1200);
    const wa = await page.getAttribute('.cb-wa', 'href');
    check(wa?.startsWith('https://wa.me/5491124011312?text=') && wa.includes('colectivo'), `${tag} Stepbot hands unknown questions to WhatsApp`);
    await page.evaluate(() => NSChat.close());

    // Reviews carousel moves on its own.
    await page.evaluate(() => document.getElementById('resenas').scrollIntoView());
    await page.waitForTimeout(800);
    const x0 = await page.evaluate(() => document.getElementById('reviews').scrollLeft);
    await page.waitForTimeout(1500);
    const x1 = await page.evaluate(() => document.getElementById('reviews').scrollLeft);
    check(x1 > x0, `${tag} reviews carousel scrolls by itself`);

    // FAQ accordion opens another answer.
    await page.evaluate(() => document.getElementById('preguntas').scrollIntoView());
    await page.click('[data-acc="faq"] .acc-item:nth-child(2) .acc-q');
    await page.waitForTimeout(600);
    check(await page.evaluate(() => document.querySelector('[data-acc="faq"] .acc-item:nth-child(2)').classList.contains('is-open')), `${tag} FAQ accordion opens`);

    if (tag === 'phone') {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.click('.menu-btn');
      check(await page.isVisible('#menu'), 'phone menu opens');
      await page.click('#menu a[href="#precios"]');
      await page.waitForTimeout(1200);
      check(!(await page.isVisible('#menu')), 'phone menu closes after choosing a section');
    }

    // The FAQ page filter uses Stepbot's search.
    await page.goto(BASE + '/preguntas/', { waitUntil: 'networkidle' });
    await page.fill('#faqFilter', 'botines de futbol');
    await page.waitForTimeout(300);
    const visible = await page.$$eval('.faq-item', (els) => els.filter((e) => !e.hidden).map((e) => e.id));
    check(visible.includes('futbol') && visible.length < 20, `${tag} FAQ filter finds "futbol" (${visible.length} shown)`);

    check(errors.length === 0, `${tag} no console errors or warnings${errors.length ? ': ' + errors.join(' | ') : ''}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
