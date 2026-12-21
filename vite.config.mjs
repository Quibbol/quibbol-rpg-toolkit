import { execFileSync } from 'node:child_process';
import { distribution } from './tools/distribution.mjs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, normalizePath } from 'vite';

const root = dirname(fileURLToPath(import.meta.url));
const pages = [
  'index.html',
  'tools/worldbuilding/index.html',
  'systems/dnd-5e-2024/character/index.html',
  'systems/imperium-maledictum/character/index.html'
];

export default defineConfig({
  root,
  base: './',
  appType: 'mpa',
  publicDir: false,
  // El cambio de la fuente TS ya provoca una recarga al terminar de compilar.
  server: { watch: { ignored: ['**/assets/js/*.js'] } },
  plugins: [
    distribution(),
    {
      name: 'quibbol-local-styles',
      apply: 'build',
      transformIndexHtml: {
        order: 'post',
        handler(html) {
          // file:// no permite solicitudes CORS entre archivos locales.
          return html.replaceAll('<link rel="stylesheet" crossorigin ', '<link rel="stylesheet" ');
        }
      }
    },
    {
      name: 'quibbol-typescript',
      apply: 'serve',
      handleHotUpdate({file, server}) {
        if (normalizePath(file) === normalizePath(resolve(root, 'tools/headers.mjs'))) {
          execFileSync(process.execPath, [file], { cwd: root, stdio: 'inherit' });
          return [];
        }
        if (!normalizePath(file).startsWith(normalizePath(resolve(root, 'src/shared')) + '/') || !file.endsWith('.ts')) return;
        execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.json'], {
          cwd: root, stdio: 'inherit'
        });
        server.ws.send({ type: 'full-reload' });
        return [];
      }
    }
  ],
  build: {
    cssMinify: 'lightningcss',
    assetsInlineLimit: 0,
    rolldownOptions: { input: pages.map(page => resolve(root, page)) }
  }
});
