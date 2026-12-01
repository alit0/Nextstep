// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import csp from './integrations/csp.mjs';

// Static output: every page is plain HTML at build time (what Google and AI bots read).
export default defineConfig({
  site: 'https://next-step.com.ar',
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'always' },
  integrations: [sitemap({ filter: (page) => !page.includes('/404') }), csp()],
});
