// Checks the built HTML in dist/ the way a crawler sees it: no JavaScript, just the file.
// Run after `astro build` (npm run test:build does both).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { FAQ } from '../../src/data/faq.js';
import { business } from '../../src/data/site.js';

const dist = new URL('../../dist/', import.meta.url);
const read = (p) => readFileSync(new URL(p, dist), 'utf8');
const visibleWords = (html) => html
  .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, ' ')
  .replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const jsonLd = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => [JSON.parse(m[1])].flat());

const PAGES = {
  'index.html': { minWords: 900, h1: 'Leemos tu pisada' },
  'preguntas/index.html': { minWords: 3000, h1: 'Preguntas frecuentes' },
  'politicas/index.html': { minWords: 600, h1: 'Política de privacidad' },
  'eliminacion-datos/index.html': { minWords: 400, h1: 'Eliminación de Datos' },
};

for (const [file, spec] of Object.entries(PAGES)) {
  test(`${file}: metadata, one h1 and content without JavaScript`, () => {
    const html = read(file);
    assert.match(html, /<html lang="es-AR"/);
    assert.match(html, /<title>[^<]{10,}<\/title>/);
    assert.match(html, /<meta name="description" content="[^"]{50,}"/);
    assert.match(html, /<link rel="canonical" href="https:\/\/next-step\.com\.ar\/[^"]*"/);
    assert.match(html, /<meta property="og:image" content="https:\/\/next-step\.com\.ar\//);
    const h1s = html.match(/<h1[\s>]/g) || [];
    assert.equal(h1s.length, 1, 'exactly one h1');
    assert.ok(html.includes(spec.h1), `h1 text "${spec.h1}"`);
    const words = visibleWords(html);
    assert.ok(words >= spec.minWords, `${words} visible words, expected ${spec.minWords}+`);
  });

  test(`${file}: structured data is valid JSON and names the business`, () => {
    const blocks = jsonLd(read(file));
    const biz = blocks.find((b) => b['@type'] === 'MedicalBusiness');
    assert.ok(biz, 'MedicalBusiness block');
    assert.equal(biz.telephone, business.phoneE164);
    assert.equal(biz.address.streetAddress, business.address.street);
  });

  test(`${file}: scripts load only from our own domain`, () => {
    const srcs = [...read(file).matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]);
    for (const src of srcs) assert.ok(src.startsWith('/'), `external script: ${src}`);
  });
}

test('every WhatsApp link uses the business number', () => {
  for (const file of Object.keys(PAGES)) {
    for (const [, href] of read(file).matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)) {
      assert.ok(href.startsWith(`https://wa.me/${business.whatsappNumber}?text=`), href);
    }
  }
});

test('the FAQ page has every answer as text and a FAQPage block', () => {
  const html = read('preguntas/index.html');
  for (const f of FAQ) assert.ok(html.includes(`id="${f.id}"`), f.id);
  const faq = jsonLd(html).find((b) => b['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, FAQ.length);
});

test('home shows the prices, the address and the reviews in plain HTML', () => {
  const html = read('index.html');
  for (const s of ['$20.000', '$100.000', '$180.000', 'Colón 365', 'Ivan G.', 'Pedí tu turno']) assert.ok(html.includes(s), s);
});

test('404 page is not indexable', () => {
  assert.match(read('404.html'), /<meta name="robots" content="noindex"/);
});

test('llms.txt, robots.txt, sitemap and .htaccess are published', () => {
  const llms = read('llms.txt');
  assert.match(llms, /^# Next Step/);
  assert.ok(llms.includes(business.phoneDisplay));
  assert.ok(llms.includes('/preguntas/'));
  const robots = read('robots.txt');
  for (const bot of ['OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot']) assert.ok(robots.includes(bot), bot);
  assert.match(robots, /Sitemap: https:\/\/next-step\.com\.ar\/sitemap-index\.xml/);
  assert.ok(existsSync(new URL('sitemap-index.xml', dist)));
  assert.match(read('.htaccess'), /ErrorDocument 404 \/404\.html/);
});

test('.htaccess carries a CSP that allows every inline script in the build', async () => {
  const { inlineScriptHashes } = await import('../../integrations/csp.mjs');
  const htaccess = read('.htaccess');
  assert.ok(!htaccess.includes('__CSP__'), 'placeholder was replaced');
  const policy = htaccess.match(/Content-Security-Policy-Report-Only "([^"]+)"/)?.[1];
  assert.ok(policy, 'CSP header present');
  assert.match(policy, /object-src 'none'/);
  for (const file of Object.keys(PAGES)) {
    for (const hash of inlineScriptHashes(read(file))) assert.ok(policy.includes(hash), `${file}: ${hash} allowed`);
  }
});
