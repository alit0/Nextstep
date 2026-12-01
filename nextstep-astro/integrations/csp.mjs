// Content-Security-Policy, built after `astro build`.
// The policy allows our own files, the hash of every inline script found in dist/ and the
// third parties the site really uses (Clarity, Meta Pixel, the Google Maps embed). It is
// written into dist/.htaccess in place of the __CSP__ placeholder, so it can never drift
// from the HTML it protects.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PLACEHOLDER = '__CSP__';

// Executable inline scripts: no src and not a JSON-LD data block (data blocks never run).
const INLINE_SCRIPT = /<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g;

export function inlineScriptHashes(html) {
  return [...html.matchAll(INLINE_SCRIPT)]
    .map((m) => `'sha256-${createHash('sha256').update(m[1], 'utf8').digest('base64')}'`);
}

const CLARITY = ['https://www.clarity.ms', 'https://*.clarity.ms'];
const META = ['https://connect.facebook.net', 'https://www.facebook.com'];

export function buildPolicy(hashes) {
  const directives = {
    'default-src': ["'self'"],
    'script-src': ["'self'", ...hashes, ...CLARITY, 'https://connect.facebook.net'],
    // Astro inlines the CSS as <style> blocks; GSAP writes element.style, which CSP allows anyway.
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'https://*.clarity.ms', 'https://c.bing.com', 'https://www.facebook.com'],
    'font-src': ["'self'"],
    'connect-src': ["'self'", ...CLARITY, ...META],
    'frame-src': ['https://maps.google.com', 'https://www.google.com'],
    'frame-ancestors': ["'self'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'object-src': ["'none'"],
  };
  return Object.entries(directives).map(([k, v]) => `${k} ${[...new Set(v)].join(' ')}`).join('; ');
}

async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await htmlFiles(path));
    else if (entry.name.endsWith('.html')) out.push(path);
  }
  return out;
}

export default function csp() {
  return {
    name: 'nextstep-csp',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const hashes = new Set();
        for (const file of await htmlFiles(root)) {
          for (const h of inlineScriptHashes(await readFile(file, 'utf8'))) hashes.add(h);
        }
        const htaccess = join(root, '.htaccess');
        const source = await readFile(htaccess, 'utf8');
        if (!source.includes(PLACEHOLDER)) throw new Error(`.htaccess has no ${PLACEHOLDER} placeholder`);
        await writeFile(htaccess, source.replace(PLACEHOLDER, buildPolicy([...hashes])));
        logger.info(`CSP written to .htaccess (${hashes.size} inline script hash${hashes.size === 1 ? '' : 'es'})`);
      },
    },
  };
}
