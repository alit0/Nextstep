import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { compression } from 'vite-plugin-compression2'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

// Secondary routes get their own static copy of index.html with the right
// canonical/title, so Google sees each URL as a distinct page (not a
// duplicate of the home) and the server answers 200 without a redirect.
const SITE = 'https://next-step.com.ar';
const STATIC_ROUTES = [
  { path: 'politicas', title: 'Política de Privacidad | Next Step' },
  { path: 'eliminacion-datos', title: 'Eliminación de Datos | Next Step' },
];

function staticRoutePages() {
  let outDir = 'dist';
  return {
    name: 'static-route-pages',
    apply: 'build',
    configResolved(config) { outDir = config.build.outDir; },
    closeBundle() {
      const base = readFileSync(`${outDir}/index.html`, 'utf8');
      for (const { path, title } of STATIC_ROUTES) {
        const url = `${SITE}/${path}/`;
        const html = base
          .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
          .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
          .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`);
        mkdirSync(`${outDir}/${path}`, { recursive: true });
        writeFileSync(`${outDir}/${path}/index.html`, html);
      }

      // Stamp the sitemap with the build date so Google sees fresh lastmod values.
      const today = new Date().toISOString().slice(0, 10);
      const sitemap = readFileSync(`${outDir}/sitemap.xml`, 'utf8')
        .replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${today}</lastmod>`);
      writeFileSync(`${outDir}/sitemap.xml`, sitemap);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    staticRoutePages(),
    compression({ // Compresión gzip para archivos estáticos
      include: /\.(js|mjs|json|css|html)$/i,
      threshold: 10240, // Solo comprimir archivos mayores a 10KB
    }),
  ],
  build: {
    // Optimizaciones de build
    cssCodeSplit: true, // Separar CSS por componente
    chunkSizeWarningLimit: 1000, // Límite para advertencia de tamaño de chunks
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // Separar los paquetes por dependencias
          if (id.includes('node_modules')) {
            if (id.includes('react')) {
              return 'vendor-react';
            } else if (id.includes('fortawesome')) {
              return 'vendor-icons';
            } else {
              return 'vendor';
            }
          }
        }
      }
    },
    // Minificación
    minify: 'esbuild',
  },
  // Optimización de imágenes
  optimizeDeps: {
    include: ['react', 'react-dom'],
  },
  // Configuración del servidor
  server: {
    open: true, // Abrir automáticamente en el navegador
  },
})
